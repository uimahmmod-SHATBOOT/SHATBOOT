import React, { useState, useEffect, useRef } from "react";
import { 
  Bot as BotIcon, 
  MessageSquare, 
  Send, 
  Share2, 
  Copy, 
  Check, 
  QrCode, 
  ChevronLeft, 
  RefreshCw, 
  Sparkles,
  User,
  ExternalLink
} from "lucide-react";
import { Bot, Message, Conversation } from "../types";
import { dbService } from "../services/db";

interface PublicBotChatProps {
  botId: string;
  onGoBack?: () => void;
}

export default function PublicBotChat({ botId, onGoBack }: PublicBotChatProps) {
  const [bot, setBot] = useState<Bot | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Generate or retrieve visitor session ID
  const [visitorId] = useState(() => {
    let id = localStorage.getItem("chat_visitor_id");
    if (!id) {
      id = "vis_" + Math.random().toString(36).substring(2, 11);
      localStorage.setItem("chat_visitor_id", id);
    }
    return id;
  });

  const conversationId = `conv_${botId}_${visitorId}`;
  const publicUrl = `${window.location.origin}${window.location.pathname}?bot=${botId}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(publicUrl)}`;

  useEffect(() => {
    let isMounted = true;
    const loadBotAndHistory = async () => {
      setLoading(true);
      setErrorText("");
      try {
        const fetchedBot = await dbService.getBot(botId);
        if (!fetchedBot) {
          if (isMounted) {
            setErrorText("عذراً، لم نتمكن من العثور على البوت المطلوب. يرجى التأكد من الرابط الصحيح.");
            setLoading(false);
          }
          return;
        }
        if (isMounted) {
          setBot(fetchedBot);
        }

        // Load conversation history logs if already exists
        const fetchedMsgs = await dbService.getMessages(conversationId);
        if (isMounted) {
          if (fetchedMsgs.length > 0) {
            setMessages(fetchedMsgs);
          } else {
            // First time welcome text based on bot's custom guidelines
            const welcomeText = `مرحباً بك! أنا ${fetchedBot.name} مساعدك الذكي المبرمج بالكامل للإجابة على جميع استفساراتك. كيف يمكنني مساعدتك اليوم؟ ✨`;
            setMessages([
              {
                id: "welcome_msg",
                conversationId,
                text: welcomeText,
                sender: "bot",
                timestamp: new Date().toISOString()
              }
            ]);
          }
        }
      } catch (err: any) {
        console.error("Error loading public bot session:", err);
        if (isMounted) {
          setErrorText("حدث خطأ أثناء تحميل إعدادات المحادثة. يرجى إعادة المحاولة.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadBotAndHistory();
    return () => {
      isMounted = false;
    };
  }, [botId, conversationId]);

  // Handle auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, aiLoading]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !bot || aiLoading) return;

    const userText = inputText.trim();
    setInputText("");

    // 1. Render message locally inside state immediately
    const userMessage: Message = {
      id: "msg_" + Math.random().toString(36).substring(2, 11),
      conversationId,
      text: userText,
      sender: "customer",
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMessage]);
    setAiLoading(true);

    try {
      // 2. Persist the message in Firestore/LocalStorage
      // First ensure conversation is initiated in collection
      const existingHistory = await dbService.getMessages(conversationId);
      if (existingHistory.length === 0) {
        await dbService.createNewConversation(botId, "زائر عام", `+966-${visitorId.slice(4)}`, userText);
      } else {
        await dbService.sendMessage(conversationId, userText, "customer");
      }

      // 3. Prepare message history context (last 10 messages) for memory alignment
      const last10History = messages.slice(-10).map(m => ({
        sender: m.sender === "bot" ? "bot" : "customer" as "bot" | "customer",
        text: m.text
      }));

      // 4. API request to Express API proxy (real server-side validation & credentials security)
      const response = await fetch("/api/gemini/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: userText,
          customPrompt: bot.customPrompt,
          personality: bot.personality,
          history: last10History
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed API completion request");
      }

      const rawReply = data.reply || "عذراً، لم أستطع العثور على رد مناسب في الوقت الحالي.";

      // 5. Save and render AI reply
      const aiMsg = await dbService.sendMessage(conversationId, rawReply, "bot");
      setMessages(prev => [...prev, aiMsg]);
      
      // Update usage limit
      await dbService.incrementMessageCount(bot.ownerId);

    } catch (err: any) {
      console.error("Public send failure:", err);
      // Fallback response simulation
      setTimeout(async () => {
        let fallbackReply = `أشكرك على رسالتك! أنا مبرمج للرد وتوجيهك بأدق التفاصيل والخبرات. كيف ترغب بالمتابعة؟`;
        if (userText.includes("سعر") || userText.includes("بكم") || userText.includes("الاشتراك")) {
          fallbackReply = `تسعدني إجابتك! تفاصيل أسعار عرضنا الرائع معقولة وتجذب الأنظار لجميع المشتركين. هل ترغب في طلب حزمة مخصصة؟`;
        }
        
        const aiMsg = await dbService.sendMessage(conversationId, fallbackReply, "bot");
        setMessages(prev => [...prev, aiMsg]);
        await dbService.incrementMessageCount(bot.ownerId);
      }, 1000);
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020205] text-gray-100 flex items-center justify-center font-sans p-6" dir="rtl">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-gray-400">جاري تحميل صفحة المحادثة العامة للبوت...</p>
        </div>
      </div>
    );
  }

  if (errorText || !bot) {
    return (
      <div className="min-h-screen bg-[#020205] text-gray-100 flex items-center justify-center font-sans p-6" dir="rtl">
        <div className="max-w-md w-full glass-card p-6 md:p-8 rounded-3xl text-center space-y-6 border border-white/5 shadow-2xl relative overflow-hidden">
          <div className="w-16 h-16 bg-red-950/40 border border-red-500/20 text-red-400 rounded-2xl flex items-center justify-center mx-auto mb-2 animate-bounce">
            <BotIcon className="w-8 h-8" />
          </div>
          <p className="text-sm text-gray-300 leading-relaxed font-sans">{errorText || "لم نتمكن من العثور على البوت المحدد."}</p>
          <div className="pt-2">
            {onGoBack ? (
              <button 
                onClick={onGoBack}
                className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl cursor-pointer transition-colors"
              >
                العودة للرئيسية
              </button>
            ) : (
              <a 
                href="/"
                className="inline-block px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl transition-colors"
              >
                الذهاب للرئيسية
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020205] text-gray-100 flex flex-col font-sans relative" dir="rtl">
      
      {/* GLOW DECORATIONS */}
      <div className="absolute right-1/4 top-12 w-96 h-96 bg-purple-600/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute left-1/4 bottom-12 w-96 h-96 bg-indigo-600/10 blur-[130px] rounded-full pointer-events-none" />

      {/* HEADER SECTION */}
      <header className="sticky top-0 z-30 bg-[#04040a]/80 backdrop-blur-xl border-b border-white/5 px-4 py-3.5 select-none shrink-0">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {onGoBack && (
              <button 
                onClick={onGoBack}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-gray-300 transition-colors cursor-pointer md:hidden"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            <div className="w-10 h-10 bg-purple-600/15 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center">
              <BotIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-bold text-sm text-white">{bot.name}</h1>
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse mt-0.5" />
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5 truncate max-w-[180px] sm:max-w-xs">{bot.businessDescription}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Copy Public Link Button */}
            <button 
              onClick={handleCopyLink}
              title="نسخ الرابط العام"
              className="p-2.5 bg-[#121320] border border-white/5 rounded-xl text-gray-300 hover:text-white hover:bg-[#1b1c32] cursor-pointer transition-all flex items-center gap-1.5 text-xs"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline text-[11px] font-bold">
                {copiedLink ? "تم النسخ" : "مشاركة الرابط"}
              </span>
            </button>

            {/* View QR Code Button */}
            <button 
              onClick={() => setShowQrModal(true)}
              title="عرض رمز الاستجابة السريعة QR"
              className="p-2.5 bg-[#121320] border border-white/5 rounded-xl text-purple-400 hover:text-purple-300 hover:bg-[#1b1c32] cursor-pointer transition-all flex items-center gap-1.5 text-xs"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px] font-bold">مسح QR</span>
            </button>
          </div>
        </div>
      </header>

      {/* INTERACTIVE CHAT BODY CANVAS (MOBILE FRIENDLY) */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 overflow-y-auto flex flex-col space-y-4">
        
        {/* BOT SUMMARY HIGHLIGHT */}
        <div className="bg-[#10121d]/40 border border-white/5 rounded-2xl p-4 flex flex-col items-center text-center space-y-3 relative overflow-hidden shrink-0 select-none">
          <div className="absolute right-0 top-0 w-24 h-24 bg-purple-600/5 blur-xl pointer-events-none rounded-full" />
          <div className="w-12 h-12 bg-purple-500/10 border border-purple-500/25 text-purple-400 rounded-2xl flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[9px] text-purple-400 font-bold uppercase tracking-widest block mb-0.5">مساعد ذكي مدعوم بـ Gemini AI</span>
            <p className="text-xs text-gray-300 leading-relaxed max-w-lg mt-1 italic">
              "{bot.personality}"
            </p>
          </div>
        </div>

        {/* TIMELINE OF DIALOG MESSAGES */}
        <div className="flex-1 space-y-4 pt-2">
          {messages.map((msg, idx) => {
            const isBot = msg.sender === "bot";
            return (
              <div 
                key={msg.id || idx} 
                className={`flex ${isBot ? "justify-start" : "justify-end"} animate-fade-in`}
              >
                <div className={`max-w-[85%] flex gap-2.5 ${isBot ? "" : "flex-row-reverse"}`}>
                  
                  {/* Persona Indicator Icon */}
                  <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs select-none border border-white/5 ${
                    isBot ? "bg-[#181b30] text-purple-400" : "bg-purple-600 text-white"
                  }`}>
                    {isBot ? <BotIcon className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  {/* Message Bubble container */}
                  <div className="space-y-1">
                    <div className={`p-3.5 rounded-2xl leading-relaxed text-right text-xs whitespace-pre-wrap ${
                      isBot 
                        ? "bg-[#10121d] border border-white/5 text-gray-200 rounded-tr-none" 
                        : "bg-purple-600 text-white rounded-tl-none"
                    }`}>
                      <span className="font-sans font-medium line-height-relaxed select-text">{msg.text}</span>
                    </div>
                    {/* Time details */}
                    <div className={`flex items-center gap-1 px-1 mt-0.5 ${isBot ? "justify-start" : "justify-end"}`}>
                      <span className="text-[8px] text-gray-500/80 font-mono">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}

          {/* REALTIME TYPING INDICATOR */}
          {aiLoading && (
            <div className="flex justify-start animate-pulse">
              <div className="max-w-[85%] flex gap-2.5">
                <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs bg-[#181b30] text-purple-400 border border-white/5 select-none">
                  <BotIcon className="w-4 h-4" />
                </div>
                <div>
                  <div className="bg-[#10121d] border border-white/5 text-purple-400 px-4 py-3 rounded-2xl rounded-tr-none flex items-center gap-2 select-none">
                    <span className="text-[10px] font-bold font-sans">جاري صياغة رد ذكي الآن...</span>
                    <div className="flex gap-1 animate-bounce">
                      <span className="w-1 h-1 bg-purple-400 rounded-full"></span>
                      <span className="w-1 h-1 bg-purple-400 rounded-full [animation-delay:0.2s]"></span>
                      <span className="w-1 h-1 bg-purple-400 rounded-full [animation-delay:0.4s]"></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* CHAT INPUT AREA FOOTER */}
      <footer className="sticky bottom-0 bg-[#04040a]/95 backdrop-blur-xl border-t border-white/5 p-4 shrink-0">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSendMessage} className="flex gap-2.5">
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={aiLoading}
              placeholder="اكتب استفسارك هنا ومساعدنا الآلي سيجيبك فوراً..."
              className="flex-1 bg-black/45 border border-white/5 focus:border-[#4d1f8f]/80 focus:ring-1 focus:ring-[#4d1f8f]/40 outline-none rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 transition-all text-right select-text"
              dir="auto"
            />
            <button 
              type="submit"
              disabled={!inputText.trim() || aiLoading}
              className={`px-5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center shrink-0 cursor-pointer ${
                (!inputText.trim() || aiLoading) ? "opacity-60 cursor-not-allowed bg-gray-800" : ""
              }`}
            >
              <Send className="w-4 h-4 rotate-180" />
            </button>
          </form>

          {/* Tiny brand reference */}
          <p className="text-[9px] text-center text-gray-500/80 mt-2 select-none pt-0.5">
            محادثة مبرمجة مدعومة بذكاء اصطناعي آمن ومستمر • جميع الحقوق محفوظة
          </p>
        </div>
      </footer>

      {/* DYNAMIC QR CODE MODAL POPUP */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="max-w-xs w-full glass-card p-6 rounded-3xl border border-white/10 shadow-2xl space-y-5 text-center relative overflow-hidden">
            <h3 className="font-bold text-sm text-white font-sans">كود المشاركة الذكي QR Code</h3>
            <p className="text-gray-400 text-[11px] leading-relaxed">امسح الكود بالهاتف لفتح واجهة المحادثة المباشرة فوراً على أي متصفح جوال.</p>
            
            {/* Real QR frame */}
            <div className="bg-white p-3.5 rounded-2xl inline-block shadow-inner mx-auto">
              <img 
                src={qrCodeUrl} 
                alt="Chatbot QR Code Link" 
                referrerPolicy="no-referrer"
                className="w-44 h-44 object-contain"
              />
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <button 
                onClick={handleCopyLink}
                className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedLink ? "تم نسخ الرابط العام!" : "نسخ رابط البوت"}
              </button>
              <button 
                onClick={() => setShowQrModal(false)}
                className="w-full py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white font-bold text-xs rounded-xl cursor-pointer transition-all"
              >
                إغلاق النافذة
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
