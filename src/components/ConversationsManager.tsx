import React, { useState, useEffect } from "react";
import { 
  MessageSquare, 
  Send, 
  Smartphone, 
  User, 
  Play, 
  Search, 
  AlertCircle, 
  Sparkles,
  RefreshCw,
  Clock,
  CheckCheck,
  Zap
} from "lucide-react";
import { Bot, Conversation, Message, UserProfile } from "../types";
import { dbService } from "../services/db";

interface ConversationsManagerProps {
  user: UserProfile;
  bots: Bot[];
}

export default function ConversationsManager({ user, bots }: ConversationsManagerProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  
  // Search and filter
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "pending" | "replied">("all");

  // Interaction variables
  const [manualReply, setManualReply] = useState("");
  const [refreshLoading, setRefreshLoading] = useState(false);

  // Webhook Simulator variables
  const [webhookBotId, setWebhookBotId] = useState(bots[0]?.id || "");
  const [simName, setSimName] = useState("خالد السديري");
  const [simPhone, setSimPhone] = useState("+96658" + Math.floor(1000000 + Math.random() * 9000000));
  const [simMessage, setSimMessage] = useState("بكم تسوون زراعة السن الواحد؟ وهل تتوفر أقساط؟");
  const [simulatingWebhook, setSimulatingWebhook] = useState(false);

  // Load conversations belonging to the user's bots
  const loadConversationsData = async () => {
    setRefreshLoading(true);
    try {
      const data = await dbService.getConversations(user.uid);
      setConversations(data);
      if (data.length > 0 && !selectedConv) {
        setSelectedConv(data[0]);
      } else if (selectedConv) {
        // Refresh selected conversation logs
        const updated = data.find(c => c.id === selectedConv.id);
        if (updated) setSelectedConv(updated);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRefreshLoading(false);
    }
  };

  useEffect(() => {
    loadConversationsData();
  }, [bots]);

  // Load messages for chosen conversation
  useEffect(() => {
    if (!selectedConv) {
      setMessages([]);
      return;
    }
    const loadLogs = async () => {
      try {
        const logs = await dbService.getMessages(selectedConv.id);
        setMessages(logs);
      } catch (err) {
        console.error(err);
      }
    };
    loadLogs();
  }, [selectedConv]);

  // Handle manual business operator intervention reply
  const handleManualSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualReply.trim() || !selectedConv) return;

    try {
      const msgText = manualReply;
      setManualReply("");
      
      // Save message and toggle conversation status to "replied"
      const sentMsg = await dbService.sendMessage(selectedConv.id, msgText, "bot");
      setMessages(prev => [...prev, sentMsg]);
      
      // Incrememnt billing used counters
      await dbService.incrementMessageCount(user.uid);
      
      // Refresh list to show updated summary
      const updatedList = await dbService.getConversations(user.uid);
      setConversations(updatedList);
    } catch (err) {
      console.error(err);
    }
  };

  // Execute Simulated Incoming WhatsApp webhook call to server.ts!
  const triggerWebhookSimulation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simMessage.trim() || !webhookBotId) return;

    setSimulatingWebhook(true);
    const targetBot = bots.find(b => b.id === webhookBotId);

    try {
      // 1. Send simulated Meta event payload to our Express Webhook API `/api/whatsapp/webhook`
      const response = await fetch("/api/whatsapp/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          manualSimulated: true,
          customerName: simName,
          customerPhone: simPhone,
          messageText: simMessage,
          botId: webhookBotId,
          botConfig: targetBot // provide sytemPrompt parameters if locally mocked
        })
      });

      const data = await response.json();
      console.log("Webhook processed response logs:", data);

      if (data.success) {
        // 2. Add conversation container mapping in client db
        const conversationsList = await dbService.getConversations(user.uid);
        const existingConv = conversationsList.find(c => c.customerPhone === simPhone && c.botId === webhookBotId);
        
        let targetConvId = "";
        if (existingConv) {
          targetConvId = existingConv.id;
          // Input client message
          await dbService.sendMessage(targetConvId, simMessage, "customer");
        } else {
          // Build new conversation
          const createdConv = await dbService.createNewConversation(webhookBotId, simName, simPhone, simMessage);
          targetConvId = createdConv.id;
        }

        // 3. Write AI response transcript payload
        const rawAiReply = data.aiReply;
        const aiMsg = await dbService.sendMessage(targetConvId, rawAiReply, "bot");
        
        // 4. Update total usage volume and system flags
        await dbService.incrementMessageCount(user.uid);
        
        // Refresh view completely
        const finalConvs = await dbService.getConversations(user.uid);
        setConversations(finalConvs);
        
        const active = finalConvs.find(c => c.id === targetConvId);
        if (active) setSelectedConv(active);

        setSimMessage("");
        setSimPhone("+96658" + Math.floor(1000000 + Math.random() * 9000000)); // Rotate mock number
      }
    } catch (err) {
      console.error("Simulation failure:", err);
    } finally {
      setSimulatingWebhook(false);
    }
  };

  // Filter conversations
  const filteredConvs = conversations.filter(c => {
    const matchesSearch = c.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.customerPhone.includes(searchQuery);
    if (activeFilter === "all") return matchesSearch;
    return matchesSearch && c.status === activeFilter;
  });

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
        <div>
          <h1 className="text-xl md:text-2xl font-bold font-sans text-white">إدارة محادثات وتساب الحية</h1>
          <p className="text-gray-400 text-xs mt-1">عرض المحاورات الجارية مع عملائك بالثانية، ومراقبة ردود الذكاء الاصطناعي مع حرية التدخل اليدوي البشري.</p>
        </div>
        <button 
          onClick={loadConversationsData}
          disabled={refreshLoading}
          className="px-4 py-2 bg-[#10121d] border border-[#21253d] text-gray-400 hover:text-white text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-55"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshLoading ? "animate-spin" : ""}`} />
          تحديث تيار الرسائل
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFTSIDE: WEBHOOK SIMULATOR & PLAYGROUND */}
        <div className="lg:col-span-4 bg-[#10121d] border border-[#21253d] rounded-2xl p-5 space-y-5">
          <div className="flex items-center gap-2 text-purple-400 font-bold text-xs border-b border-gray-800/40 pb-3">
            <Zap className="w-5 h-5 text-purple-400" />
            <span>محاكي تيار الـ Webhook لواتساب</span>
          </div>

          <p className="text-gray-400 text-[11px] leading-relaxed">
            محاكاة استقبال رسالة وتساب جديدة من عميل حقيقي. سيقوم هذا الإجراء بإرسال طلب Webhook حقيقي لخادم Express الخاص بك، واستدعاء نموذج Gemini AI بالموجهات التي قمت بضبطها ومعالجة الرد آلياً.
          </p>

          {bots.length === 0 ? (
            <div className="p-4 bg-purple-950/20 border border-purple-500/10 rounded-xl text-center text-xs text-purple-400">
              يرجى إنشاء مساعد واحد على الأقل أولاً لاستخدام المحاكاة الحية.
            </div>
          ) : (
            <form onSubmit={triggerWebhookSimulation} className="space-y-4">
              <div>
                <label className="block text-[10px] text-gray-500 mb-1 font-bold">المساعد المطلوب المحاكاة عليه</label>
                <select 
                  value={webhookBotId}
                  onChange={(e) => setWebhookBotId(e.target.value)}
                  className="w-full bg-[#080911] border border-[#21253d] rounded-xl px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-purple-500 transition-all text-right cursor-pointer"
                >
                  {bots.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-gray-500 mb-1 font-bold">اسم العميل الوهمي (WhatsApp Profile)</label>
                <input 
                  type="text" 
                  value={simName}
                  onChange={(e) => setSimName(e.target.value)}
                  placeholder="مثال: فيصل الخالدي"
                  className="w-full bg-[#080911] border border-[#21253d] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 transition-all text-right"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-500 mb-1 font-bold">رقم جوال العميل (Simulated Phone)</label>
                <input 
                  type="text" 
                  value={simPhone}
                  onChange={(e) => setSimPhone(e.target.value)}
                  placeholder="مثال: +966501234567"
                  className="w-full bg-[#080911] border border-[#21253d] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 transition-all text-right"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-500 mb-1 font-bold">مضمون الرسالة المكتوبة (Message Body)</label>
                <textarea 
                  value={simMessage}
                  onChange={(e) => setSimMessage(e.target.value)}
                  placeholder="مثال: هل يتوفر لديكم خصم للمشتري الأول؟"
                  rows={3}
                  className="w-full bg-[#080911] border border-[#21253d] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-500 transition-all text-right resize-none"
                  required
                />
              </div>

              <button 
                type="submit"
                disabled={simulatingWebhook}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-purple-900 text-white font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                {simulatingWebhook ? "جاري معالجة الويب هوك..." : "إرسال المحاكاة لـ Webhook"}
                <Play className="w-3.5 h-3.5 fill-white" />
              </button>
            </form>
          )}

        </div>

        {/* MIDSECTION: CONVERSATION THREAD SELECTED OR EMPTY */}
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-12 gap-5">
          
          {/* Chats sidebar */}
          <div className="md:col-span-5 bg-[#10121d] border border-[#21253d] rounded-2xl p-4 space-y-4 h-[550px] flex flex-col justify-start">
            
            {/* Search utility */}
            <div className="relative">
              <Search className="absolute right-3 top-2.5 w-4 h-4 text-gray-500" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث برقم الرأر أو الاسم..."
                className="w-full bg-[#080911] border border-[#21253d] rounded-xl pr-9 pl-4 py-2 text-[11px] text-white focus:outline-none focus:border-purple-500 transition-all text-right"
              />
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-1 bg-[#080911] border border-[#21253d]/50 p-1 rounded-lg text-[10px]">
              <button 
                onClick={() => setActiveFilter("all")}
                className={`flex-1 py-1 text-center rounded transition-all cursor-pointer ${activeFilter === "all" ? "bg-[#1f233f] text-white" : "text-gray-500 hover:text-gray-300"}`}
              >
                الكل
              </button>
              <button 
                onClick={() => setActiveFilter("pending")}
                className={`flex-1 py-1 text-center rounded transition-all cursor-pointer ${activeFilter === "pending" ? "bg-[#1f233f] text-white" : "text-gray-500 hover:text-gray-300"}`}
              >
                المعلق كليا
              </button>
              <button 
                onClick={() => setActiveFilter("replied")}
                className={`flex-1 py-1 text-center rounded transition-all cursor-pointer ${activeFilter === "replied" ? "bg-[#1f233f] text-white" : "text-gray-500 hover:text-gray-300"}`}
              >
                تم الرد
              </button>
            </div>

            {/* Chats Listing */}
            <div className="flex-1 overflow-y-auto space-y-2.5 no-scrollbar">
              {filteredConvs.length === 0 ? (
                <div className="py-12 text-center text-xs text-gray-500 select-none">
                  لا يتوفر أي محادثات مطابقة.
                </div>
              ) : (
                filteredConvs.map((conv) => {
                  const isChosen = selectedConv?.id === conv.id;
                  const activeBot = bots.find(b => b.id === conv.botId);
                  return (
                    <button
                      key={conv.id}
                      onClick={() => setSelectedConv(conv)}
                      className={`w-full p-3 rounded-xl border text-right transition-all flex items-start gap-2.5 cursor-pointer ${
                        isChosen 
                          ? "bg-[#1b1c31] border-purple-500/50" 
                          : "bg-[#090b14] border-transparent hover:bg-[#131627]/60"
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 flex items-center justify-center font-bold text-xs mt-0.5 shrink-0">
                        {conv.customerName.substring(0, 1)}
                      </div>
                      <div className="overflow-hidden flex-1">
                        <div className="flex justify-between items-baseline gap-2">
                          <h4 className="text-xs font-bold text-white truncate">{conv.customerName}</h4>
                          <span className="text-[8px] text-gray-500 shrink-0 font-mono">
                            {new Date(conv.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-500 mb-1 truncate">{conv.customerPhone}</p>
                        <p className="text-[10px] text-gray-400 truncate leading-tight italic">
                          {conv.lastMessage}
                        </p>
                        <div className="flex items-center justify-between gap-1.5 mt-2">
                          <span className="text-[8px] text-purple-400 font-bold bg-purple-950/30 px-1.5 py-0.5 rounded">
                            {activeBot?.name || "بوت نشط"}
                          </span>
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${
                            conv.status === "replied" ? "bg-teal-950/50 text-teal-300" : "bg-amber-950/50 text-amber-300 animate-pulse"
                          }`}>
                            {conv.status === "replied" ? "تم الرد" : "انتظار رد"}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

          </div>

          {/* Chat Window */}
          <div className="md:col-span-7 bg-[#10121d] border border-[#21253d] rounded-2xl h-[550px] flex flex-col justify-between overflow-hidden">
            {selectedConv ? (
              <>
                {/* Chat window Header */}
                <div className="p-4 bg-[#181b2f] border-b border-[#21253d] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-500/10 text-purple-300 border border-purple-500/20 rounded-full flex items-center justify-center font-bold text-xs select-none">
                      {selectedConv.customerName.substring(0, 2)}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">{selectedConv.customerName}</h4>
                      <p className="text-[10px] text-gray-500 font-mono mt-0.5">{selectedConv.customerPhone}</p>
                    </div>
                  </div>
                  
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded flex items-center gap-1 border ${
                    selectedConv.status === "replied" 
                      ? "bg-teal-950/40 border-teal-500/25 text-teal-300" 
                      : "bg-amber-950/40 border-amber-500/25 text-amber-300"
                  }`}>
                    <Clock className="w-3 h-3" />
                    {selectedConv.status === "replied" ? "تم الرد آلياً" : "في انتظار استجابة البوت"}
                  </span>
                </div>

                {/* Messages Timeline canvas */}
                <div className="flex-1 p-4 bg-[#090a13] overflow-y-auto space-y-4 flex flex-col">
                  {messages.map((msg) => {
                    const isBot = msg.sender === "bot";
                    return (
                      <div 
                        key={msg.id}
                        className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed flex flex-col ${
                          isBot 
                            ? "bg-[#181b30] border border-[#232947]/70 text-gray-200 rounded-bl-none self-start" 
                            : "bg-purple-600 text-white rounded-br-none self-end"
                        }`}
                      >
                        <span className="text-[10.5px] font-sans break-words">{msg.text}</span>
                        <div className="flex items-center justify-end gap-1.5 mt-1">
                          <span className="text-[8px] text-gray-500 font-mono">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isBot && <CheckCheck className="w-3 h-3 text-teal-400" />}
                        </div>
                      </div>
                    );
                  })}
                  
                  {messages.length === 0 && (
                    <div className="m-auto text-center text-xs text-gray-500 py-6 select-none">
                      تحميل تفاصيل تيار المحادثة للعميل...
                    </div>
                  )}
                </div>

                {/* Sender form input operator intervention */}
                <form onSubmit={handleManualSend} className="p-3 bg-[#181b2f] border-t border-[#21253d] flex items-center gap-2">
                  <input 
                    type="text" 
                    value={manualReply}
                    onChange={(e) => setManualReply(e.target.value)}
                    placeholder="تدخل كتابياً وأرسل للعميل مباشرة..."
                    className="flex-1 bg-[#090b14] border border-[#21253d] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 transition-all text-right"
                    required
                  />
                  <button 
                    type="submit"
                    className="bg-purple-600 hover:bg-purple-500 p-2.5 rounded-xl text-white transition-all cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4 rotate-180" />
                  </button>
                </form>
              </>
            ) : (
              <div className="m-auto text-center flex flex-col items-center select-none py-12">
                <MessageSquare className="w-12 h-12 text-gray-700 mb-3" />
                <h4 className="text-sm font-bold text-gray-400">لم يتم اختيار محادثة عميل نشطة</h4>
                <p className="text-xs text-gray-600 px-4 mt-1.5 max-w-sm">
                  الرجاء تحديد زبون من اللوحة اليمنى لاستعراض سجل الرسائل بالكامل أو استخدام محاكي الويب هـوك لضرب رسائل وهمية.
                </p>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
