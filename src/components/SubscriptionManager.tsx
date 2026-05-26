import React, { useState } from "react";
import { 
  Check, 
  CreditCard, 
  Sparkles, 
  AlertCircle, 
  CheckCircle,
  Gem,
  Award
} from "lucide-react";
import { Subscription, SubscriptionPlan } from "../types";
import { dbService } from "../services/db";

interface SubscriptionManagerProps {
  userId: string;
  initialSubscription: Subscription;
  onRefreshSubscription: () => void;
}

export default function SubscriptionManager({ userId, initialSubscription, onRefreshSubscription }: SubscriptionManagerProps) {
  const [subscription, setSubscription] = useState<Subscription>(initialSubscription);
  const [successText, setSuccessText] = useState("");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const handlePlanUpgrade = async (plan: SubscriptionPlan) => {
    setLoadingPlan(plan);
    setSuccessText("");
    
    try {
      setTimeout(async () => {
        const updated = await dbService.updateSubscription(userId, plan);
        setSubscription(updated);
        setSuccessText(`تهانينا الحارة! لقد تم تحويل اشتراكك إلى باقة [${plan === "pro" ? "المحترف Pro" : plan === "business" ? "الشركات Business" : "المبتدئ Starter"}] الفاخرة، وتم فك قيود الحدود بنجاح.`);
        onRefreshSubscription();
        setLoadingPlan(null);
        setTimeout(() => setSuccessText(""), 4000);
      }, 1200);
    } catch (err) {
      console.error(err);
      setLoadingPlan(null);
    }
  };

  const getPlanName = (p: string) => {
    if (p === "starter") return "المبتدئ الروحاني";
    if (p === "pro") return "المحترف الرقمي الجديد";
    return "الشركات والاتصالات الضخمة";
  };

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* HEADER BAR */}
      <div className="select-none">
        <h1 className="text-xl md:text-2xl font-bold font-sans text-white font-sans">باقات الاشتراكات والترقية</h1>
        <p className="text-gray-400 text-xs mt-1">تتبع مستويات استهلاك باقتك الفورية، وتجول عبر الباقات المتاحة لشحن رصيد رسائلك بضغطة زر.</p>
      </div>

      {successText && (
        <div className="bg-teal-950/40 border border-teal-500/30 text-teal-300 text-xs p-4 rounded-xl flex items-start gap-2.5">
          <CheckCircle className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
          <span>{successText}</span>
        </div>
      )}

      {/* CORE ACTIVE TIER STATUS CARD */}
      <div className="bg-[#10121d] border border-[#21253d] rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-32 h-32 bg-purple-600/5 blur-3xl pointer-events-none rounded-full" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-gray-800/40">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-950/40 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider">الباقة النشطة على خادمك</span>
              <h3 className="text-lg font-bold text-white uppercase tracking-tight">باقة {getPlanName(subscription.plan)}</h3>
            </div>
          </div>

          <div className="bg-[#090b14] border border-[#1d2134] px-4 py-2.5 rounded-xl text-xs">
            <span className="text-gray-500">مستوى استهلاك الرسائل: </span>
            <span className="font-bold text-white font-mono">{subscription.messagesUsed.toLocaleString()}</span>
            <span className="text-gray-500"> من </span>
            <span className="font-bold text-purple-400 font-mono">
              {subscription.messageLimit === 999999 ? "لامحدود" : subscription.messageLimit.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 text-xs">
          <div>
            <span className="text-gray-400 block mb-1 font-bold">رصيد البوتات المتبقي</span>
            <p className="text-gray-300">يسمح لك هذا الاشتراك بتدريب وتشغيل حتى <strong className="text-purple-400 font-mono">{subscription.botLimit === 999 ? "لامحدود" : subscription.botLimit}</strong> مساعد آلي فريد بنظام الـ Webhook.</p>
          </div>
          <div>
            <span className="text-gray-400 block mb-1 font-bold">دعم المحتوى والاتصال</span>
            <p className="text-gray-300">يتم معالجة وضخ جميع الرسائل عبر النظم العصبية لـ <strong className="text-purple-400">Gemini 3.5</strong> فائقة القصر والترجمة.</p>
          </div>
        </div>
      </div>

      {/* THREE PLAN COMPARISONS AND ACTION BUTTONS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Starter Plan option */}
        <div className={`bg-[#10121d] border rounded-3xl p-6 relative flex flex-col justify-between ${subscription.plan === "starter" ? "border-purple-500/60 ring-1 ring-purple-500/20" : "border-[#21253d]"}`}>
          {subscription.plan === "starter" && (
            <span className="absolute -top-3 right-6 bg-purple-600 text-white text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">خطتك الحالية</span>
          )}
          <div>
            <div className="flex items-center gap-2 text-white font-bold mb-3">
              <Award className="w-5 h-5 text-gray-400 shrink-0" />
              <h4 className="text-sm">Starter الباقة التمهيدية</h4>
            </div>
            <div className="flex items-baseline gap-1 my-4 text-white">
              <span className="text-3xl font-extrabold">0$</span>
              <span className="text-gray-500 text-xs">/ شهرياً</span>
            </div>
            <p className="text-gray-400 text-xs leading-relaxed mb-6">مناسب لاستعراض مسببات الربط وتهيئة المجموعات الصغيرة.</p>
            
            <div className="space-y-3 pt-4 border-t border-gray-800/40 text-xs text-gray-300">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400 shrink-0" />
                <span>سقف ١,٠٠٠ رسالة ذكية شهرياً</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400 shrink-0" />
                <span>مساعد ذكي نشط واحد فقط</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400 shrink-0" />
                <span>روابط مشاركة مستقلة مع كود QR مدمج</span>
              </div>
            </div>
          </div>

          <button 
            disabled={subscription.plan === "starter" || loadingPlan !== null}
            onClick={() => handlePlanUpgrade("starter")}
            className="mt-6 w-full py-2 bg-gray-800 text-gray-300 hover:text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 select-none cursor-pointer"
          >
            {loadingPlan === "starter" ? "جاري تفعيل الباقة..." : subscription.plan === "starter" ? "الاشتراك مفعل" : "الرجوع للباقة المجانية"}
          </button>
        </div>

        {/* Pro Plan Option */}
        <div className={`bg-[#131526] border-2 rounded-3xl p-6 relative flex flex-col justify-between ${subscription.plan === "pro" ? "border-purple-500" : "border-[#21253d] hover:border-purple-500/30"}`}>
          {subscription.plan === "pro" && (
            <span className="absolute -top-3 right-6 bg-purple-600 text-white text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">خطتك الحالية</span>
          )}
          <div>
            <div className="flex items-center gap-2 text-white font-bold mb-3">
              <Gem className="w-5 h-5 text-purple-400 shrink-0" />
              <h4 className="text-sm">Pro الباقة الاحترافية</h4>
            </div>
            <div className="flex items-baseline gap-1 my-4 text-white">
              <span className="text-3xl font-extrabold">29$</span>
              <span className="text-gray-500 text-xs">/ شهرياً</span>
            </div>
            <p className="text-gray-400 text-xs leading-relaxed mb-6">ممتازة للمنشآت التجارية والعيادات والمتاجر الصغيرة.</p>
            
            <div className="space-y-3 pt-4 border-t border-gray-850/40 text-xs text-gray-200">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400 shrink-0" />
                <span>سقف ١٠,٠٠٠ رسالة ذكية شهرياً</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400 shrink-0" />
                <span>حتى ٥ مساعدين حواريين مع محاكي مدمج</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400 shrink-0" />
                <span>أولوية الاتصال بالنموذج السريع</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400 shrink-0" />
                <span>رابط محادثة مستقل مع QR لكل مساعد</span>
              </div>
            </div>
          </div>

          <button 
            disabled={subscription.plan === "pro" || loadingPlan !== null}
            onClick={() => handlePlanUpgrade("pro")}
            className="mt-6 w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 select-none cursor-pointer"
          >
            {loadingPlan === "pro" ? "جاري تفعيل الاشتراك..." : subscription.plan === "pro" ? "الاشتراك الاحترافي مفعل" : "الترقية للباقة الاحترافية"}
          </button>
        </div>

        {/* Business Plan Option */}
        <div className={`bg-[#10121d] border rounded-3xl p-6 relative flex flex-col justify-between ${subscription.plan === "business" ? "border-purple-500/60 ring-1 ring-purple-500/20" : "border-[#21253d]"}`}>
          {subscription.plan === "business" && (
            <span className="absolute -top-3 right-6 bg-purple-600 text-white text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">خطتك الحالية</span>
          )}
          <div>
            <div className="flex items-center gap-2 text-white font-bold mb-3">
              <Sparkles className="w-5 h-5 text-teal-400 shrink-0" />
              <h4 className="text-sm">Business الشركات</h4>
            </div>
            <div className="flex items-baseline gap-1 my-4 text-white">
              <span className="text-3xl font-extrabold">79$</span>
              <span className="text-gray-500 text-xs">/ شهرياً</span>
            </div>
            <p className="text-gray-400 text-xs leading-relaxed mb-6">سعة تضخمية ضخمة للمجمعات الطبية والمؤسسات الخدمية.</p>
            
            <div className="space-y-3 pt-4 border-t border-gray-800/40 text-xs text-gray-300">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400 shrink-0" />
                <span>حجم رسائل ذكية شهري لامحدود</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400 shrink-0" />
                <span>توليد وتدريب عدد غير محدود من البوتات</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400 shrink-0" />
                <span>لوحة تحكم وتحليلات كاملة</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-purple-400 shrink-0" />
                <span>دعم مخصص ومستشار ربط تقني</span>
              </div>
            </div>
          </div>

          <button 
            disabled={subscription.plan === "business" || loadingPlan !== null}
            onClick={() => handlePlanUpgrade("business")}
            className="mt-6 w-full py-2 bg-gray-800 text-gray-300 hover:text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 select-none cursor-pointer"
          >
            {loadingPlan === "business" ? "جاري تعيين الخطة..." : subscription.plan === "business" ? "خطة الشركات نشطة" : "ترقية الحساب لخطة الشركات"}
          </button>
        </div>

      </div>

    </div>
  );
}
