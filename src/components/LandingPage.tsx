import React, { useState } from "react";
import { 
  Bot, 
  MessageSquare, 
  Zap, 
  Settings, 
  Users, 
  Check, 
  HelpCircle, 
  ArrowLeft, 
  Send,
  PhoneCall,
  ShieldCheck,
  Smartphone
} from "lucide-react";
import { SubscriptionPlan } from "../types";

interface LandingPageProps {
  onNavigateToAuth: (mode: "login" | "register") => void;
  onEnterDemo: () => void;
  isLoggedIn: boolean;
  onLogout?: () => void;
}

export default function LandingPage({ onNavigateToAuth, onEnterDemo, isLoggedIn, onLogout }: LandingPageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  
  // Interactive bot preview state
  const [demoMessage, setDemoMessage] = useState("");
  const [demoChat, setDemoChat] = useState<Array<{ sender: "user" | "bot"; text: string }>>([
    { sender: "bot", text: "مرحباً بك! أنا مساعدك الذكي لمتجركم الفاخر. كيف يمكنني إرشادك اليوم؟ ✨" },
    { sender: "user", text: "هل يتوفر عطر صيفي منعش؟" },
    { sender: "bot", text: "بكل تأكيد! نقترح عليك عطر 'نسيم الصيف' بعبق الليمون والمحيط البارد. متوفر الآن بخصم خاص ٢٠٪ ليصبح ٢٤٠ ريال فقط مع توصيل مجاني. هل ترغب بحجز عينة؟" }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const handleDemoSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoMessage.trim()) return;

    const newChat = [...demoChat, { sender: "user", text: demoMessage }];
    setDemoChat(newChat);
    const sentText = demoMessage;
    setDemoMessage("");
    setIsTyping(true);

    // Simulate bot thinking and replying
    setTimeout(() => {
      let reply = "يسعدنا جداً استفسارك! نود إفادتك بأن جميع منتجاتنا معززة بالضمان الذهبي وتصلك أينما كنت في غضون ٢٤ ساعة. هل لديك استفسار آخر بخصوص الأسعار أو التوصيل؟";
      const lower = sentText.toLowerCase();
      if (lower.includes("خصم") || lower.includes("عرض") || lower.includes("سعر")) {
        reply = "نعم! لدينا خصم حصري لعملاء البوت بنسبة ١٥٪ باستخدام الكود: SALE15 عند الدفع. يسري العرض حتى نهاية الأسبوع الحالي.";
      } else if (lower.includes("رقم") || lower.includes("تواصل")) {
        reply = "يمكنك دائماً التواصل مع ممثلي الدعم الفني البشريين مباشرة بالضغط على خيار تحويل المحادثة في القائمة، أو الاتصال بالرقم العام 920000000.";
      }
      setDemoChat(prev => [...prev, { sender: "bot", text: reply }]);
      setIsTyping(false);
    }, 1200);
  };

  const faqs = [
    {
      q: "كيف يمكنني مشاركة المساعد واستخدامه مع زواري؟",
      a: "يمكنك الحصول فوراً على رابط مشاركة فريد لكل مساعد تقوم بإنشائه، مع كود استجابة سريعة تلقائي (QR Code). يمكنك مشاركة الرابط عبر وسائل التواصل، أو إدراجه في موقعك، أو طباعة كود الـ QR في محلك أو عيادتك ليمسحه العملاء بالهاتف ويبدأوا محاورة فورية."
    },
    {
      q: "هل أحتاج إلى خبرة في البرمجة لتهيئة توجيهات الذكاء الاصطناعي؟",
      a: "كلّا، الإعداد في غاية البساطة! كل ما عليك هو كتابة وصف نشاطك التجاري باللغة العربية البسيطة واختيار شخصية البوت (مثال: ودود، جاد، مساعد مبيعات سريع). وسيقوم نموذج Gemini AI المتطور بصياغة ردود فائقة الدقة والذكاء تلقائياً."
    },
    {
      q: "ما الفرق بين الباقات المتاحة؟",
      a: "الباقة المجانية (Starter) تمنحك بوتاً واحداً بسعة ١٠٠٠ رسالة شهرياً وهي مثالية لتجربة الخدمة. الباقة الاحترافية (Pro) تمنحك ٥ بوتات مع ١٠,٠٠٠ رسالة، بينما باقة الشركات (Business) لا تفرض أي قيود وتوفر دعماً فنياً مخصصاً لمبيعات كبيرة."
    },
    {
      q: "هل يستطيع البوت الرد على اللهجات العامية العربية؟",
      a: "نعم وبكفاءة مذهلة! بفضل دمج أقوى طرازات الذكاء الاصطناعي Gemini، يفهم البوت اللهجة السعودية، الخليجية، المصرية، ويصيغ ردوداً دافئة ومخصصة تزيد من ولاء عملائك وترفع قيمة المبيعات."
    }
  ];

  return (
    <div className="min-h-screen bg-[#020205] ambient-glow text-gray-100 flex flex-col font-sans selection:bg-purple-500 selection:text-white" dir="rtl">
      
      {/* Dynamic Background Accents */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-purple-950/10 blur-[150px] pointer-events-none rounded-full" />
      <div className="absolute top-[20%] left-0 w-[350px] h-[350px] bg-blue-950/10 blur-[130px] pointer-events-none rounded-full" />

      {/* Header element */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-black/40 border-b border-white/5 px-6 py-4 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-tr from-purple-600 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <span className="font-sans font-bold text-lg tracking-tight text-white">
              SaaS <span className="text-purple-400">Smart Bots</span>
            </span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8 text-sm text-gray-400 font-medium">
            <a href="#features" className="hover:text-white transition-colors">الميزات</a>
            <a href="#demo" className="hover:text-white transition-colors">التجربة المباشرة</a>
            <a href="#pricing" className="hover:text-white transition-colors">الأسعار</a>
            <a href="#faq" className="hover:text-white transition-colors">الأسئلة الشائعة</a>
          </nav>

          <div className="flex items-center gap-3">
            {isLoggedIn ? (
              <>
                <button 
                  onClick={onEnterDemo}
                  className="px-5 py-2 glass-button-secondary text-sm text-purple-400 rounded-full transition-all cursor-pointer font-medium flex items-center gap-1.5"
                >
                  انتقل للوحة التحكم
                  <ArrowLeft className="w-4 h-4 rotate-180" />
                </button>
                <button 
                  onClick={onLogout}
                  className="px-4 py-2 bg-red-950/20 hover:bg-red-900/30 border border-red-500/20 hover:border-red-500 text-xs text-red-400 hover:text-red-300 rounded-full transition-all cursor-pointer font-medium"
                >
                  تسجيل الخروج
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={() => onNavigateToAuth("login")}
                  className="text-sm font-medium text-gray-300 hover:text-white transition-colors cursor-pointer"
                >
                  تسجيل الدخول
                </button>
                <button 
                  onClick={() => onNavigateToAuth("register")}
                  className="glass-button-primary text-white text-sm font-medium px-5 py-2.5 rounded-full transition-all cursor-pointer shadow-md shadow-purple-500/10"
                >
                  ابدأ مجاناً
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative px-6 pt-16 pb-20 md:py-24 max-w-7xl mx-auto flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 bg-purple-950/40 border border-purple-500/30 text-purple-300 text-xs px-4 py-1.5 rounded-full mb-8 backdrop-blur-sm shadow-inner">
          <Zap className="w-3.5 h-3.5 text-purple-400 fill-purple-400" />
          <span>منصة الويب الفاخرة المعتمدة على Gemini AI الرسمي لعام 2026</span>
        </div>

        <h1 className="text-3xl md:text-5xl lg:text-6xl font-sans font-bold tracking-tight text-white max-w-4xl leading-[1.2] md:leading-[1.15]">
          اصنع <span className="text-transparent bg-clip-text bg-gradient-to-l from-purple-400 to-indigo-400">مساعدين حواريين خارقين</span> يعملون معك على مدار الساعة!
        </h1>

        <p className="mt-6 text-gray-400 text-sm md:text-lg max-w-2xl leading-relaxed">
          قم بإنشاء وتدريب بوتات محادثة ذكية تفهم نشاطك التجاري بالكامل، وتجيب على استفسارات زوارك بدقة مذهلة، مع روابط مشاركة عامة وأكواد QR حيوية.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
          <button 
            onClick={() => onNavigateToAuth("register")}
            className="w-full sm:w-auto bg-purple-600 hover:bg-purple-500 text-white font-medium px-8 py-3.5 rounded-full text-sm transition-all shadow-lg shadow-purple-500/25 flex items-center justify-center gap-2"
          >
            ابدأ صناعة بوتك الأول مجاناً
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button 
            onClick={onEnterDemo}
            className="w-full sm:w-auto bg-[#121520] hover:bg-[#191d2c] text-teal-300 border border-[#23293e] font-medium px-8 py-3.5 rounded-full text-sm transition-all flex items-center justify-center gap-2"
          >
            استكشاف المحاكي الفوري
            <Smartphone className="w-4 h-4 text-teal-400" />
          </button>
        </div>

        <div className="mt-6 text-xs text-gray-500 flex items-center gap-4">
          <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-purple-400" /> ممتثل لأحدث معايير الأمان والخصوصية</span>
          <span>•</span>
          <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-purple-400" /> تفعيل فوري بـ ٣ خطوات</span>
        </div>
      </section>

      {/* CORE FEATURES SECTION */}
      <section id="features" className="py-20 bg-[#07080c] border-y border-[#121521] px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-2xl md:text-4xl lg:text-5xl font-sans font-bold text-white">
              أقوى حزمة ذكاء اصطناعي تفاعلية في مكان واحد
            </h2>
            <p className="mt-4 text-gray-400 text-sm md:text-base leading-relaxed">
              نوفر لك واجهات حديثة وقوية تنافس كبرى الأنظمة العالمية لتمنح نشاطك التجاري قفزة تنافسية حقيقية.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Feature 1 */}
            <div className="bg-[#10121d] border border-[#1b1e2e]/60 p-6 rounded-2xl hover:border-purple-500/40 transition-all group">
              <div className="w-11 h-11 bg-purple-950/50 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">تدريب فائق السهولة</h3>
              <p className="text-gray-400 text-xs leading-relaxed">
                اكتب معلومات عملك وسياق الشركة باللغة العادية ومن لغة تواصلك اليومية، وسيرد البوت كما لو كان بشرياً متمرساً.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-[#10121d] border border-[#1b1e2e]/60 p-6 rounded-2xl hover:border-purple-500/40 transition-all group">
              <div className="w-11 h-11 bg-purple-950/50 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">روابط المشاركة السريعة</h3>
              <p className="text-gray-400 text-xs leading-relaxed">
                أنشأنا نظام مشاركة قوي يولّد روابط مستقلة وكود استجابة QR لكل مساعد ذكي لتتمكن من نشره لعملائك بالثانية.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-[#10121d] border border-[#1b1e2e]/60 p-6 rounded-2xl hover:border-purple-500/40 transition-all group">
              <div className="w-11 h-11 bg-purple-950/50 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">محادثات تفاعلية حية</h3>
              <p className="text-gray-400 text-xs leading-relaxed">
                لوحة تحكم كاملة تتيح لك قراءة تيار المحادثات النشطة والتدخل البشري للكتابة المباشرة للعميل لإتمام الصفقات الفاخرة.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-[#10121d] border border-[#1b1e2e]/60 p-6 rounded-2xl hover:border-purple-500/40 transition-all group">
              <div className="w-11 h-11 bg-purple-950/50 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">تحليلات وإدارة عليا</h3>
              <p className="text-gray-400 text-xs leading-relaxed">
                رصد دقيق لمستوى استهلاك الرسائل وحجم حوارات البوتات مع تفاصيل إدارية للأدمن لرصف تقدم الخطة التسويقية.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* CHAT DEMO PLAYGROUND SECTION */}
      <section id="demo" className="py-20 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-6 flex flex-col text-right">
            <div className="w-10 h-10 bg-purple-950/50 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center mb-4">
              <Smartphone className="w-5 h-5" />
            </div>
            <h2 className="text-2xl md:text-4xl font-sans font-bold text-white leading-tight">
              جرّب الذكاء الحواري <br />للمساعد الذكي الآن!
            </h2>
            <p className="mt-4 text-gray-400 text-sm md:text-base leading-relaxed">
              هذه محاكاة حية لطريقة عمل البوت على هاتف العميل. اكتب سؤالاً حول 'شراء عطر' أو 'الحصول على خصم' وشاهد كيف تفهم خوارزمياتنا رغبات العميل وصياغة رد مخصص يدفعه للشراء بسعادة.
            </p>

            <div className="mt-6 space-y-3">
              <div className="flex items-start gap-2.5">
                <div className="p-1 rounded bg-purple-950/40 border border-purple-500/20 text-purple-400 mt-1">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span className="text-gray-300 text-sm">ردود ذكية معززة بدعم اللغات الطبيعية واللهجات العربية.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="p-1 rounded bg-purple-950/40 border border-purple-500/20 text-purple-400 mt-1">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span className="text-gray-300 text-sm">تضمين تفاصيل عرض الصيف الفوري للشركة.</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-[#121422] border border-[#22263a] rounded-3xl overflow-hidden shadow-2xl max-w-md mx-auto relative">
              
              {/* Phone Header Mockup */}
              <div className="bg-[#181b2f] p-4 border-b border-[#22263a] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-500/20 rounded-full border border-purple-500/30 flex items-center justify-center text-purple-300">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">المساعد الذكي الفاخر</h4>
                    <span className="text-[10px] text-teal-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
                      متصل الآن • بوت ذكي
                    </span>
                  </div>
                </div>
                <div className="text-gray-400 hover:text-white cursor-pointer p-1.5 rounded-lg bg-[#0f111f]">
                  <PhoneCall className="w-4 h-4" />
                </div>
              </div>

              {/* Chat Canvas */}
              <div className="p-4 h-[300px] overflow-y-auto space-y-4 flex flex-col bg-[#0b0c14]">
                {demoChat.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`max-w-[85%] text-xs p-3 rounded-2xl leading-relaxed ${
                      msg.sender === "user" 
                        ? "bg-purple-600 text-white rounded-br-none self-end" 
                        : "bg-[#181b2e] text-gray-200 border border-[#232840] rounded-bl-none self-start"
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
                {isTyping && (
                  <div className="text-[11px] text-gray-500 self-start bg-[#181b2e] px-3 py-2 rounded-xl flex items-center gap-1">
                    <span>البوت يكتب الآن</span>
                    <span className="animate-bounce">.</span>
                    <span className="animate-bounce [animation-delay:0.2s]">.</span>
                    <span className="animate-bounce [animation-delay:0.4s]">.</span>
                  </div>
                )}
              </div>

              {/* Input section */}
              <form onSubmit={handleDemoSend} className="p-3 bg-[#181b2f] border-t border-[#22263a] flex items-center gap-2">
                <input 
                  type="text" 
                  value={demoMessage}
                  onChange={(e) => setDemoMessage(e.target.value)}
                  placeholder="اكتب رسالة للعميل ليدردش مع البوت..."
                  className="flex-1 bg-[#0b0c14] border border-[#22263a] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 transition-all text-right"
                />
                <button 
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-500 p-2.5 rounded-xl text-white transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4 rotate-180" />
                </button>
              </form>

            </div>
          </div>

        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="py-20 bg-[#07080c] border-t border-[#121521] px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-2xl md:text-4xl lg:text-5xl font-sans font-bold text-white">
              باقات مرنة تناسب طموحك
            </h2>
            <p className="mt-4 text-gray-400 text-sm md:text-base">
              ابدأ مجاناً وقم بالترقية متى ما ازدادت محادثاتك ومبيعاتك الفاخرة.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            
            {/* Package 1 */}
            <div className="bg-[#10121d] border border-[#1b1e2e] rounded-3xl p-8 relative flex flex-col justify-between">
              <div>
                <span className="text-xs text-purple-400 font-bold tracking-widest uppercase block mb-2">الباقة التمهيدية</span>
                <h3 className="text-xl font-bold text-white">Starter</h3>
                <div className="my-5 flex items-baseline gap-1 text-white">
                  <span className="text-3xl font-extrabold">0$</span>
                  <span className="text-gray-400 text-xs">/ شهرياً</span>
                </div>
                <p className="text-gray-400 text-xs leading-relaxed mb-6">
                  مثالية للمتاجر الناشئة والمهندسين الراغبين في استكشاف كفاءة الرد التلقائي.
                </p>

                <div className="space-y-3.5 border-t border-gray-800/60 pt-6">
                  <div className="flex items-center gap-2.5 text-xs text-gray-300">
                    <Check className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>سقف ١,٠٠٠ رسالة ذكية شهرياً</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-gray-300">
                    <Check className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>مساعد ذكي نشط واحد</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-gray-400 line-through">
                    <Check className="w-4 h-4 text-gray-600 shrink-0" />
                    <span>فريق إداري متعدد الحسابات</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => onNavigateToAuth("register")}
                className="mt-8 w-full bg-[#1b1e2e] hover:bg-gray-800 text-white font-medium text-xs py-3 rounded-full transition-all"
              >
                تفعيل الباقة المجانية
              </button>
            </div>

            {/* Package 2 */}
            <div className="bg-[#131525] border-2 border-purple-500/60 rounded-3xl p-8 relative flex flex-col justify-between shadow-xl shadow-purple-500/5">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                الأكثر اختياراً 🔥
              </div>
              <div>
                <span className="text-xs text-purple-400 font-bold tracking-widest uppercase block mb-2">لباقة مبيعات متفوقة</span>
                <h3 className="text-xl font-bold text-white">Pro</h3>
                <div className="my-5 flex items-baseline gap-1 text-white">
                  <span className="text-3xl font-extrabold">29$</span>
                  <span className="text-gray-400 text-xs">/ شهرياً</span>
                </div>
                <p className="text-gray-400 text-xs leading-relaxed mb-6">
                  تناسب أصحاب المشاريع الرقمية وعيادات الخدمات الساعية لأتمتة حجز المواعيد والطلب.
                </p>

                <div className="space-y-3.5 border-t border-purple-950/40 pt-6">
                  <div className="flex items-center gap-2.5 text-xs text-gray-200">
                    <Check className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>سقف ١٠,٠٠٠ رسالة ذكية شهرياً</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-gray-200">
                    <Check className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>حتى ٥ بوتات مع محاكي playground مدمج</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-gray-200">
                    <Check className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>روابط مشاركة مستقلة مع كود QR مدمج</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-gray-200">
                    <Check className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>دعم فني أولوي سريع</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => onNavigateToAuth("register")}
                className="mt-8 w-full bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs py-3 rounded-full transition-all shadow-md shadow-purple-500/20"
              >
                اشترك الآن بالباقة الاحترافية
              </button>
            </div>

            {/* Package 3 */}
            <div className="bg-[#10121d] border border-[#1b1e2e] rounded-3xl p-8 relative flex flex-col justify-between">
              <div>
                <span className="text-xs text-purple-400 font-bold tracking-widest uppercase block mb-2">للشركات والمجمعات الكبرى</span>
                <h3 className="text-xl font-bold text-white">Business</h3>
                <div className="my-5 flex items-baseline gap-1 text-white">
                  <span className="text-3xl font-extrabold">79$</span>
                  <span className="text-gray-400 text-xs">/ شهرياً</span>
                </div>
                <p className="text-gray-400 text-xs leading-relaxed mb-6">
                  باقة استيعابية للمؤسسات التجارية ذات تدفق رسائل عملاء ضخم.
                </p>

                <div className="space-y-3.5 border-t border-gray-800/60 pt-6">
                  <div className="flex items-center gap-2.5 text-xs text-gray-300">
                    <Check className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>عدد رسائل ومحاورات غير محدود</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-gray-300">
                    <Check className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>عدد بوتات غير محدود لحسابات متعددة</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-gray-300">
                    <Check className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>توفير تجميعات إحصائية ومصادقة حية</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-gray-300">
                    <Check className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>مدير علاقات مخصص وحلول ربط متقدمة</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => onNavigateToAuth("register")}
                className="mt-8 w-full bg-[#1b1e2e] hover:bg-gray-800 text-white font-medium text-xs py-3 rounded-full transition-all"
              >
                تواصل معنا لتأكيد الربط
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-20 max-w-4xl mx-auto px-6">
        <div className="text-center mb-12">
          <HelpCircle className="w-10 h-10 text-purple-400 mx-auto mb-3" />
          <h2 className="text-2xl md:text-4xl font-sans font-bold text-white">الأسئلة الشائعة</h2>
          <p className="mt-2 text-gray-400 text-xs md:text-sm">توضيحات سريعة حول الموثوقية والمقاصد الفنية للمنصة دقيقة.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div 
              key={idx} 
              className="bg-[#10121d] border border-[#1b1e2e]/80 rounded-2xl overflow-hidden transition-all duration-300"
            >
              <button 
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full text-right p-5 flex items-center justify-between text-sm md:text-base font-bold text-white hover:bg-gray-800/20 transition-all focus:outline-none"
              >
                <span>{faq.q}</span>
                <span className={`text-purple-400 transition-transform font-bold ${activeFaq === idx ? "rotate-90" : ""}`}>
                  ←
                </span>
              </button>
              
              {activeFaq === idx && (
                <div className="px-5 pb-5 text-xs md:text-sm text-gray-400 leading-relaxed border-t border-gray-800/40 pt-4">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mt-auto bg-[#07080c] border-t border-[#121521] py-8 text-center px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-purple-600/20 text-purple-400 rounded-lg flex items-center justify-center">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-white">AI Smart Bots Platform</span>
          </div>
          <p>© {new Date().getFullYear()} جميع الحقوق محفوظة لـ SaaS Smart Bots. صمم بأعلى معايير الإتقان.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-gray-300 transition-colors">سياسة الخصوصية</a>
            <span>•</span>
            <a href="#" className="hover:text-gray-300 transition-colors">شروط الخدمة</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
