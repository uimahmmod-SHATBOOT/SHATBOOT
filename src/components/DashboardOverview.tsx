import React, { useState } from "react";
import { 
  Bot, 
  MessageSquare, 
  Zap, 
  CreditCard, 
  CheckCircle, 
  Copy, 
  Check, 
  Info,
  Layers
} from "lucide-react";
import { Bot as BotType, Subscription, UserProfile } from "../types";

interface DashboardOverviewProps {
  user: UserProfile;
  bots: BotType[];
  subscription: Subscription;
}

export default function DashboardOverview({ user, bots, subscription }: DashboardOverviewProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);

  const localHostUrl = window.location.origin;
  const webhookUrl = `${localHostUrl}/api/whatsapp/webhook`;
  const verifyToken = "whatsapp_saas_secure_token_2026";

  const handleCopy = (text: string, setCopied: (v: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Messages percentage calculation
  const limitValue = subscription.messageLimit === 999999 ? "لامحدود" : subscription.messageLimit.toLocaleString();
  const usagePercentage = Math.min((subscription.messagesUsed / subscription.messageLimit) * 100, 100);

  return (
    <div className="space-y-8 animate-fade-in" dir="rtl">
      
      {/* Title greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
        <div>
          <h1 className="text-xl md:text-2xl font-bold font-sans text-white">لوحة تحكم وتساب الذكية</h1>
          <p className="text-gray-400 text-xs mt-1">مرحباً بك يا {user.displayName}، ألقِ نظرة سريعة على كفاءة الرد التلقائي وإشعارات قنوات الربط النشطة.</p>
        </div>
        <div className="flex items-center gap-2 glass-container px-4 py-2 rounded-xl text-xs text-slate-300">
          <Layers className="w-4 h-4 text-purple-400 shrink-0" />
          <span>حالة الاتصال بالمعالج: </span>
          <span className="text-teal-400 font-bold flex items-center gap-1.5 leading-none">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
            نشط ومتحمس للرد
          </span>
        </div>
      </div>

      {/* METRIC CARD GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Card 1: Messages */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-purple-600/5 blur-2xl pointer-events-none rounded-full" />
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-xs text-gray-400 block mb-1">الرسائل المستهلكة</span>
              <h3 className="text-2xl font-extrabold text-white">
                {subscription.messagesUsed.toLocaleString()} <span className="text-gray-500 text-xs">/ {limitValue}</span>
              </h3>
            </div>
            <div className="w-10 h-10 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
            <div 
              style={{ width: `${usagePercentage}%` }}
              className="bg-purple-500 h-1.5 rounded-full transition-all duration-500"
            />
          </div>
          <span className="text-[10px] text-gray-400 mt-2 block">
            {subscription.messageLimit === 999999 ? "استهلاك مرن ضمن باقة الشركات" : `متبقي لك ${(subscription.messageLimit - subscription.messagesUsed).toLocaleString()} رسالة هذا الشهر.`}
          </span>
        </div>

        {/* Card 2: Bots ratio */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-teal-600/5 blur-2xl pointer-events-none rounded-full" />
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-xs text-gray-400 block mb-1">نسبة البوتات النشطة</span>
              <h3 className="text-2xl font-extrabold text-white">
                {bots.length} <span className="text-gray-500 text-xs">/ {subscription.botLimit === 999 ? "لامحدود" : subscription.botLimit}</span>
              </h3>
            </div>
            <div className="w-10 h-10 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-xl flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
            <div 
              style={{ width: `${Math.min((bots.length / subscription.botLimit) * 100, 100)}%` }}
              className="bg-teal-500 h-1.5 rounded-full transition-all duration-500"
            />
          </div>
          <span className="text-[10px] text-gray-400 mt-2 block">
            أنشأت حتى الآن {bots.length} مساعدين حواريين ذكيين ومجهزين.
          </span>
        </div>

        {/* Card 3: Subscription Status */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-blue-600/5 blur-2xl pointer-events-none rounded-full" />
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-xs text-gray-400 block mb-1">باقة الاشتراك الحالية</span>
              <h3 className="text-xl font-extrabold text-white uppercase tracking-wider">
                باقة {subscription.plan === "starter" ? "المبتدئ" : subscription.plan === "pro" ? "المحترف" : "الشركات"}
              </h3>
            </div>
            <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-teal-400 font-medium mt-3.5 select-none">
            <CheckCircle className="w-4 h-4 text-teal-400 fill-teal-400/10" />
            <span>نشط وتلقائي • يتجدد بانتظام</span>
          </div>
        </div>

      </div>

      {/* WEBHOOK SETTINGS DEV GUIDE (CRITICAL FOR SaaS WORKFLOWS) */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-11 h-11 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">ربط وتساب المباشر عبر WhatsApp Cloud API</h3>
            <p className="text-gray-400 text-xs mt-0.5">
              قم بلصق العناوين التالية داخل حساب المطورين الخاص بك في Meta (Meta for Developers) لتفغيل استقبال الردود الفورية تلقائياً على رقمك الخاص.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-white/5">
          
          {/* Clipboard Block 1 */}
          <div className="bg-black/35 border border-white/5 rounded-xl p-4 flex flex-col justify-between">
            <div className="mb-3">
              <span className="text-[10px] text-purple-400 font-bold uppercase tracking-widest block mb-1">رابط معاودة الاتصال (Webhook Callback URL)</span>
              <p className="text-[11px] text-gray-400 font-mono truncate">{webhookUrl}</p>
            </div>
            <button 
              onClick={() => handleCopy(webhookUrl, setCopiedUrl)}
              className="mt-2 text-[11px] font-bold py-1.5 glass-button-secondary rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copiedUrl ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedUrl ? "تم النسخ بنجاح!" : "نسخ عنوان الويب هـوك"}
            </button>
          </div>

          {/* Clipboard Block 2 */}
          <div className="bg-black/35 border border-white/5 rounded-xl p-4 flex flex-col justify-between">
            <div className="mb-3">
              <span className="text-[10px] text-purple-400 font-bold uppercase tracking-widest block mb-1">رمز التحقق المعياري (Verify Token)</span>
              <p className="text-[11px] text-gray-400 font-mono text-left">{verifyToken}</p>
            </div>
            <button 
              onClick={() => handleCopy(verifyToken, setCopiedToken)}
              className="mt-2 text-[11px] font-bold py-1.5 glass-button-secondary rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copiedToken ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedToken ? "تم النسخ بنجاح!" : "نسخ رمز التحقق الفيدرالي"}
            </button>
          </div>

        </div>

        <div className="mt-4 bg-purple-950/20 border border-purple-500/20 rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs text-purple-300">
          <Info className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
          <span>في حال كان لديك أي تساؤل حول خطوات التسجيل في Meta Developers، يرجى مراجعة صفحة الأسئلة الشائعة أو طلب مساعدة فريق الدعم التقني لتوجيه خوادم التوصيل بكفاءة.</span>
        </div>
      </div>

      {/* SVG CUSTOM BAR CHART */}
      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-sm font-bold text-white mb-2">إحصاءات استهلاك المساعدين الحواريين</h3>
        <p className="text-gray-400 text-xs mb-6">يعرض الشكل البياني التالي توزيع حجم الرسائل والمحاورات المعالجة آلياً لكل مساعد نشط.</p>

        {bots.length === 0 ? (
          <div className="py-8 text-center bg-black/10 border border-dashed border-white/5 rounded-xl">
            <Bot className="w-10 h-10 text-gray-500 mx-auto mb-2" />
            <p className="text-xs text-gray-500">لا يتوفر أي مساعدين حالياً لعرض إحصاءاتهم الفردية.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {bots.map((bot) => {
              const maxMsgVal = Math.max(...bots.map(b => b.totalMessages || 0), 1);
              const percent = ((bot.totalMessages || 0) / maxMsgVal) * 100;
              return (
                <div key={bot.id} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-300">{bot.name}</span>
                    <span className="font-mono text-purple-400">{bot.totalMessages || 0} رسالة</span>
                  </div>
                  <div className="w-full bg-black/45 h-3.5 rounded-lg border border-white/5 overflow-hidden flex items-center px-1">
                    <div 
                      style={{ width: `${Math.max(percent, 5)}%` }}
                      className="bg-gradient-to-l from-purple-500 to-indigo-500 h-2 rounded-md transition-all duration-300"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
