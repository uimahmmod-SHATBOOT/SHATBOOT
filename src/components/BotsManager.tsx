import React, { useState } from "react";
import { 
  Bot as BotIcon, 
  Plus, 
  Trash2, 
  Check, 
  AlertCircle, 
  Play, 
  Eye, 
  Pencil, 
  Send,
  Sparkles,
  Info
} from "lucide-react";
import { Bot, UserProfile } from "../types";
import { dbService } from "../services/db";

interface BotsManagerProps {
  user: UserProfile;
  initialBots: Bot[];
  onRefreshBots: () => void;
  botLimit: number;
}

export default function BotsManager({ user, initialBots, onRefreshBots, botLimit }: BotsManagerProps) {
  const [bots, setBots] = useState<Bot[]>(initialBots);
  
  // Navigation states inside BotsManager
  const [view, setView] = useState<"list" | "create" | "sandbox">("list");
  
  // Selected Bot for playground sandbox testing
  const [selectedBot, setSelectedBot] = useState<Bot | null>(null);

  // Form states
  const [botId, setBotId] = useState("");
  const [name, setName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [personality, setPersonality] = useState("ودود، مرحّب، راقٍ ومقنع.");
  const [customPrompt, setCustomPrompt] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  
  // Feedback states
  const [errorText, setErrorText] = useState("");
  const [successText, setSuccessText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Sandbox testing chat log
  const [sandboxMessage, setSandboxMessage] = useState("");
  const [sandboxResponseLoading, setSandboxResponseLoading] = useState(false);
  const [sandboxLogs, setSandboxLogs] = useState<Array<{ sender: "user" | "bot"; text: string }>>([
    { sender: "bot", text: "أهلاً بك في مختبر محاكاة المساعد الحواري! اكتب واستفسر اليوم لتجربة وفهم نبرة الذكاء الاصطناعي وقدرته على الإقناع والدعم التقني." }
  ]);

  const handleOpenCreate = () => {
    if (bots.length >= botLimit) {
      setErrorText(`عذراً، لقد بلغت الحد الأقصى للباقة الحالية (${botLimit} بوت). يرجى ترقية خطتك لإنشاء المزيد.`);
      setTimeout(() => setErrorText(""), 4000);
      return;
    }
    setErrorText("");
    setBotId("");
    setName("");
    setBusinessDescription("");
    setPersonality("معالج مبيعات ذكي، ودود ولبق باللغة العربية.");
    setCustomPrompt("");
    setPhoneInput("+96650" + Math.floor(1000000 + Math.random() * 9000000));
    setView("create");
  };

  const handleOpenEdit = (bot: Bot) => {
    setErrorText("");
    setBotId(bot.id);
    setName(bot.name);
    setBusinessDescription(bot.businessDescription);
    setPersonality(bot.personality);
    setCustomPrompt(bot.customPrompt);
    setPhoneInput(bot.phoneInput);
    setView("create");
  };

  const handleOpenSandbox = (bot: Bot) => {
    setSelectedBot(bot);
    setSandboxLogs([
      { sender: "bot", text: `أهلاً بك! أنا مساعدك الذكي '${bot.name}'. كيف يمكنني إرشادك اليوم بناءً على قواعد البوت المحدثة؟ ✨` }
    ]);
    setView("sandbox");
  };

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !businessDescription.trim() || !customPrompt.trim()) {
      setErrorText("يرجى إكمال الحقول الإلزامية لتأكيد المساعد.");
      return;
    }

    setSubmitting(true);
    setErrorText("");
    setSuccessText("");

    const bId = botId || "bot_" + Math.random().toString(36).substring(2, 11);
    
    const botPayload: Bot = {
      id: bId,
      name: name.trim(),
      businessDescription: businessDescription.trim(),
      personality: personality.trim(),
      customPrompt: customPrompt.trim(),
      ownerId: user.uid,
      createdAt: new Date().toISOString(),
      phoneInput: phoneInput.trim() || "+966500000000",
      isActive: true,
      totalMessages: botId ? (bots.find(b => b.id === botId)?.totalMessages || 0) : 0
    };

    try {
      await dbService.saveBot(botPayload);
      setSuccessText("تم تعديل وحفظ المساعد بنجاح!");
      setTimeout(() => {
        setSuccessText("");
        onRefreshBots();
        setView("list");
        setSubmitting(false);
      }, 1000);
    } catch (err) {
      setErrorText("فشل حفظ البوت، يرجى ملء البيانات وإعادة المحاولة.");
      setSubmitting(false);
    }
  };

  const handleDelete = async (targetId: string) => {
    if (!window.confirm("هل أنت متأكد تماماً من رغبتك في حذف هذا البوت بالكامل؟ لا يمكن التراجع عن هذا الإجراء.")) return;
    try {
      await dbService.deleteBot(targetId);
      onRefreshBots();
      setView("list");
    } catch (err) {
      console.error(err);
    }
  };

  // Submit test message in playground sandbox
  const handleSandboxSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sandboxMessage.trim() || !selectedBot) return;

    const userMsg = sandboxMessage;
    setSandboxLogs(prev => [...prev, { sender: "user", text: userMsg }]);
    setSandboxMessage("");
    setSandboxResponseLoading(true);

    try {
      // Create snapshot of current history before appending the current message response
      const historyContext = sandboxLogs.map(log => ({
        sender: log.sender === "user" ? "customer" : "bot",
        text: log.text
      }));

      // Call Gemini real completion API proxy on the Express server
      const response = await fetch("/api/gemini/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: userMsg,
          customPrompt: selectedBot.customPrompt,
          personality: selectedBot.personality,
          history: historyContext
        })
      });

      const data = await response.json();
      const botReply = data.reply || "مرحباً! لقد طرأ ارتباك فني بسيط أثناء الاتصال بالمخدم الأساسي.";
      setSandboxLogs(prev => [...prev, { sender: "bot", text: botReply }]);
    } catch (err) {
      setSandboxLogs(prev => [...prev, { sender: "bot", text: "فشل استدعاء الذكاء الاصطناعي، يرجى التأكد من تشغيل مخدم Express الرئيسي." }]);
    } finally {
      setSandboxResponseLoading(false);
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
        <div>
          <h1 className="text-xl md:text-2xl font-bold font-sans text-white">إدارة البوتات الذكية</h1>
          <p className="text-gray-400 text-xs mt-1">أشرف على شخصية البوت، اضبط التعليمات والمطالبات، واختبر المساعدين واعرف رابط المشاركة العام.</p>
        </div>
        {view === "list" && (
          <button 
            onClick={handleOpenCreate}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs rounded-xl transition-all shadow-md shadow-purple-500/10 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            إنشاء مساعد آلي جديد
          </button>
        )}
      </div>

      {errorText && (
        <div className="bg-red-950/40 border border-red-500/30 text-red-300 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorText}</span>
        </div>
      )}

      {successText && (
        <div className="bg-teal-950/40 border border-teal-500/30 text-teal-300 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-teal-400 shrink-0" />
          <span>{successText}</span>
        </div>
      )}

      {/* VIEW: BOTS LIST */}
      {view === "list" && (
        <>
          {initialBots.length === 0 ? (
            <div className="py-20 text-center bg-[#10121d] border border-dashed border-[#242940] rounded-3xl">
              <div className="w-14 h-14 bg-purple-950/40 border border-purple-500/20 text-purple-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <BotIcon className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">لا يتوفر أي مساعدين حتى الآن</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6">
                البوتات تساعدك على الرد التلقائي السريع على زوارك وعملائك. قم بصناعة أول مساعد ذكي وتلقيمه بالتوجيه الآن!
              </p>
              <button 
                onClick={handleOpenCreate}
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs rounded-xl"
              >
                اصنع مساعدك الأول
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {initialBots.map((bot) => (
                <div key={bot.id} className="bg-[#10121d] border border-[#21253d] rounded-2xl p-6 flex flex-col justify-between hover:border-purple-600/40 transition-all group relative overflow-hidden">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 bg-purple-950/50 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                          <BotIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white">{bot.name}</h3>
                          <span className="text-[10px] text-gray-500 truncate block mt-0.5">معرف البوت: {bot.id}</span>
                        </div>
                      </div>
                      
                      <span className="text-[10px] bg-purple-950/50 border border-purple-500/25 text-purple-300 px-2.5 py-1 rounded-full">
                        {bot.totalMessages || 0} رسالة معالجة
                      </span>
                    </div>

                    <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-4">
                      {bot.businessDescription}
                    </p>

                    <div className="bg-[#090b14] border border-[#1b1f32] rounded-xl p-3.5 mb-5 flex flex-col">
                      <span className="text-[9px] text-purple-400 font-bold tracking-widest uppercase mb-1 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> الشخصية الحوارية المختارة
                      </span>
                      <p className="text-[11px] text-gray-400 leading-relaxed italic">
                        "{bot.personality}"
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 pt-4 border-t border-gray-800/40 select-none">
                    <button 
                      onClick={() => handleOpenSandbox(bot)}
                      className="text-[10px] py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      اختبار البوت
                    </button>
                    <button 
                      onClick={() => handleOpenEdit(bot)}
                      className="text-[10px] py-2 bg-[#1b1e2e] text-gray-300 hover:text-white rounded-lg flex items-center justify-center gap-1 hover:bg-[#252a42] transition-all cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      تعديل السياق
                    </button>
                    <button 
                      onClick={() => handleDelete(bot.id)}
                      className="text-[10px] py-2 bg-red-950/20 hover:bg-red-950/40 text-red-400 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer border border-red-900/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      حذف المساعد
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* VIEW: CREATE/EDIT FORM */}
      {view === "create" && (
        <form onSubmit={handleSaveSubmit} className="bg-[#10121d] border border-[#21253d] rounded-2xl p-6 md:p-8 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-gray-800/40 select-none">
            <h3 className="text-sm font-bold text-white">
              {botId ? "تعديل تفاعلات المساعد" : "إنشاء نموذج مساعد حواري فريد"}
            </h3>
            <button 
              type="button" 
              onClick={() => setView("list")}
              className="text-xs text-gray-400 hover:text-white transition-colors"
            >
              إلغاء والعودة للقائمة
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1.5 font-bold">اسم المساعد (المتجر أو العيادة)</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: خدمة عملاء عطور النخبة"
                  className="w-full bg-[#080911] border border-[#21253d] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 transition-all text-right"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1.5 font-bold">الكود التعريفي للبوت (أو رقم الجوال المرجعي)</label>
                <input 
                  type="text" 
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="مثال: +966500000001"
                  className="w-full bg-[#080911] border border-[#21253d] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 transition-all text-right"
                />
                <span className="text-[10px] text-gray-500 mt-1 block select-none">
                  يمكنك استخدام رقم هاتف أو كود مميز لتمييز البوت والعملاء المستفيدين.
                </span>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1.5 font-bold">وصف طبيعة النشاط التجاري بالكامل</label>
                <textarea 
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  placeholder="اكتب بالتفصيل: ماذا تبيعون؟ ما هي مواعيد العمل؟ ما الأسعار؟ كيف يتواصل العملاء؟ لكي يستعين بها الذكاء الاصطناعي في الرد."
                  rows={4}
                  className="w-full bg-[#080911] border border-[#21253d] rounded-xl p-4 text-xs text-white focus:outline-none focus:border-purple-500 transition-all text-right resize-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1.5 font-bold">نبرة وشخصية المساعد (Personality Tone)</label>
                <input 
                  type="text" 
                  value={personality}
                  onChange={(e) => setPersonality(e.target.value)}
                  placeholder="مثال: هادئ، متعاطف، منظم ولبق في الإقناع."
                  className="w-full bg-[#080911] border border-[#21253d] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 transition-all text-right"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1.5 font-bold">التعليمات الموجهة والقواعد الأساسية للبوت (Custom System Prompt)</label>
                <textarea 
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="مثال: أنت مساعد مبيعات ذكي ومحبوب لمتجر عطور ممتاز. أجب دائماً باختصار، قدم الأسعار بدقة، وجه الزوار لترك أرقام تواصلهم للمتابعة بنية الشراء المطلوبة."
                  rows={6}
                  className="w-full bg-[#080911] border border-[#21253d] rounded-xl p-4 text-xs text-white focus:outline-none focus:border-purple-500 transition-all text-right resize-none font-mono"
                  required
                />
              </div>
            </div>

          </div>

          <div className="bg-purple-950/15 border border-purple-500/10 rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs text-purple-300">
            <Info className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
            <span>يتم دراسة وتمرير هذه التوجيهات فوراً لخادم الذكاء الاصطناعي Gemini 3.5 لضمان معالجة دقيقة وسلسة للمستهلكين.</span>
          </div>

          <div className="pt-4 border-t border-gray-800/40 flex items-center gap-4 select-none">
            <button 
              type="submit"
              disabled={submitting}
              className="bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800 text-white font-semibold text-xs px-8 py-3 rounded-xl transition-all cursor-pointer"
            >
              {submitting ? "جاري تجميع وحفظ..." : "تأكيد وحفظ المساعد"}
            </button>
            <button 
              type="button" 
              onClick={() => setView("list")}
              className="text-xs text-gray-400 hover:text-white transition-colors"
            >
              تراجع وإلغاء
            </button>
          </div>
        </form>
      )}

      {/* VIEW: LIVE BOT PLAYGROUND SANDBOX */}
      {view === "sandbox" && selectedBot && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          <div className="lg:col-span-4 bg-[#10121d] border border-[#21253d] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-purple-400 font-bold text-sm">
              <Sparkles className="w-5 h-5" />
              <span>مواصفات المساعد المختار</span>
            </div>
            
            <div className="space-y-3.5 pt-3 border-t border-gray-800/40">
              <div>
                <span className="text-[10px] text-gray-500 block">اسم البوت التجاري</span>
                <span className="text-xs text-white font-bold">{selectedBot.name}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block">الشخصية المصممة</span>
                <span className="text-xs text-gray-300 italic">"{selectedBot.personality}"</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block">القواعد والتلقيمات الأساسية</span>
                <div className="bg-[#080910] border border-[#1b1f32] p-3 rounded-xl text-[11px] text-gray-400 leading-relaxed font-mono whitespace-pre-wrap select-all">
                  {selectedBot.customPrompt}
                </div>
              </div>
            </div>

            <button 
              onClick={() => setView("list")}
              className="w-full text-center py-2 bg-[#1b1e2e] text-gray-300 hover:text-white rounded-xl text-xs transition-colors cursor-pointer block"
            >
              ← العودة لإدارة البوتات
            </button>
          </div>

          <div className="lg:col-span-8">
            <div className="bg-[#121422] border border-[#22263a] rounded-3xl overflow-hidden shadow-2xl relative max-w-lg mx-auto">
              
              {/* Phone Simulator Head */}
              <div className="bg-[#181b2f] p-4 border-b border-[#22263a] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-500/20 rounded-full border border-purple-500/30 flex items-center justify-center text-purple-300">
                    <BotIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">{selectedBot.name}</h4>
                    <span className="text-[10px] text-purple-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                      مختبر المحاكاة الفردي (Playground)
                    </span>
                  </div>
                </div>
              </div>

              {/* Chat Canvas screen */}
              <div className="p-4 h-[350px] overflow-y-auto space-y-4 flex flex-col bg-[#0b0c14] scroll-smooth">
                {sandboxLogs.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`max-w-[85%] text-xs p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap text-right font-sans ${
                      msg.sender === "user" 
                        ? "bg-purple-600 text-white rounded-br-none self-end" 
                        : "bg-[#181b2e] text-gray-200 border border-[#232840] rounded-bl-none self-start"
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
                {sandboxResponseLoading && (
                  <div className="text-[10px] text-purple-400 self-start bg-[#181b2e] px-4 py-3 rounded-2xl border border-[#232840]/60 rounded-bl-none flex items-center gap-2 select-none animate-pulse">
                    <span className="font-bold flex items-center gap-1.5 font-sans">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                      </span>
                      جاري صياغة الرد الذكي الآن...
                    </span>
                    <div className="flex gap-1">
                      <span className="w-1 h-1 bg-purple-400 rounded-full animate-bounce"></span>
                      <span className="w-1 h-1 bg-purple-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="w-1 h-1 bg-purple-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    </div>
                  </div>
                )}
              </div>

              {/* Message composer form footer */}
              <form onSubmit={handleSandboxSend} className="p-3 bg-[#181b2f] border-t border-[#22263a] flex items-center gap-2">
                <input 
                  type="text" 
                  value={sandboxMessage}
                  onChange={(e) => setSandboxMessage(e.target.value)}
                  placeholder="جرب محادثة المساعد الذكي واختبر ردوده..."
                  className="flex-1 bg-[#0b0c14] border border-[#22263a] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 transition-all text-right"
                  required
                />
                <button 
                  type="submit"
                  disabled={sandboxResponseLoading}
                  className="bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800 p-2.5 rounded-xl text-white transition-all cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4 rotate-180" />
                </button>
              </form>

            </div>
          </div>

        </div>
      )}

    </div>
  );
}
