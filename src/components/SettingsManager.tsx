import React, { useState } from "react";
import { 
  Settings, 
  User, 
  Sparkles, 
  Trash2, 
  Check, 
  Key, 
  CheckCircle,
  Database,
  LogOut
} from "lucide-react";
import { UserProfile } from "../types";
import { dbService } from "../services/db";

interface SettingsManagerProps {
  user: UserProfile;
  onRefreshUser: (updatedUser: UserProfile) => void;
  onLogout: () => void;
}

export default function SettingsManager({ user, onRefreshUser, onLogout }: SettingsManagerProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [email, setEmail] = useState(user.email);
  const [geminiModel, setGeminiModel] = useState("gemini-1.5-flash");
  
  // Feedback
  const [successText, setSuccessText] = useState("");
  const [errorText, setErrorText] = useState("");
  const [saving, setSaving] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || !email.trim()) {
      setErrorText("لا يمكن ترك اسم الحساب أو البريد فارغاً.");
      return;
    }

    setSaving(true);
    setSuccessText("");
    setErrorText("");

    try {
      setTimeout(async () => {
        const payload: UserProfile = {
          ...user,
          displayName: displayName.trim(),
          email: email.trim()
        };
        await dbService.createUser(payload); // overwrites/saves user
        onRefreshUser(payload);
        setSuccessText("تم خزن إعدادات الملف التعريفي الخاص بك بنجاح!");
        setSaving(false);
        setTimeout(() => setSuccessText(""), 3000);
      }, 1000);
    } catch (err) {
      setErrorText("حدث كبوة تواصل مع المخدم المساعد.");
      setSaving(false);
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm("تحذير: هل تود مسح كافة محادثات العملاء وتيار الـ Webhook المسجل؟ لا يمكن التراجع عن هذا الإجراء.")) return;
    try {
      await dbService.clearConversations(user.uid);
      setSuccessText("تم حذف وإعادة تهيئة جدول المحادثات المسجلة بنجاح.");
      setTimeout(() => setSuccessText(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* HEADER */}
      <div className="select-none">
        <h1 className="text-xl md:text-2xl font-bold text-white font-sans">الإعدادات العامة للربط والذكاء</h1>
        <p className="text-gray-400 text-xs mt-1">تحديث بيانات ملفك الشخصي كشريك في المنصة، التحكم بنماذج Gemini المستهدفة، وإدارة قواعد التخزين الفوري.</p>
      </div>

      {successText && (
        <div className="bg-teal-950/40 border border-teal-500/30 text-teal-300 text-xs p-4 rounded-xl flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-teal-400 shrink-0" />
          <span>{successText}</span>
        </div>
      )}

      {errorText && (
        <div className="bg-red-950/40 border border-red-500/30 text-red-300 text-xs p-4 rounded-xl flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-red-400 shrink-0" />
          <span>{errorText}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* RIGHTSIDE: Profile details Form */}
        <form onSubmit={handleUpdateProfile} className="lg:col-span-6 bg-[#10121d] border border-[#21253d] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-purple-400 font-bold text-xs border-b border-gray-800/40 pb-3 select-none">
            <User className="w-5 h-5 text-purple-400" />
            <span>معلومات الشريك المسؤول</span>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <label className="block text-[10px] text-gray-500 mb-1 font-bold">الاسم الشخصي الكامل</label>
              <input 
                type="text" 
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="عبدالله محمد"
                className="w-full bg-[#080911] border border-[#21253d] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 transition-all text-right"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] text-gray-500 mb-1 font-bold">البريد الإلكتروني المخدم</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@domain.com"
                className="w-full bg-[#080911] border border-[#21253d] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 transition-all text-right"
                required
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-800/40 select-none">
            <button 
              type="submit"
              disabled={saving}
              className="bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800 text-white font-bold text-xs px-6 py-2 rounded-xl transition-all cursor-pointer"
            >
              {saving ? "جاري ترحيل التعديلات..." : "حفظ ملف الشريك"}
            </button>
          </div>
        </form>

        {/* LEFTSIDE: Model selector & Danger Zone clear configs */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* AI Settings Block */}
          <div className="bg-[#10121d] border border-[#21253d] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-purple-400 font-bold text-xs border-b border-gray-800/40 pb-3 select-none">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <span>تهيئة محرك الذكاء الاصطناعي المفصل</span>
            </div>

            <div className="space-y-3.5 pt-2">
              <div>
                <label className="block text-[10px] text-gray-400 mb-1 font-bold">الطراز العصبي المستهدف (Gemini API Model)</label>
                <select 
                  value={geminiModel}
                  onChange={(e) => setGeminiModel(e.target.value)}
                  className="w-full bg-[#080911] border border-[#21253d] rounded-xl px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-purple-500 transition-all text-right cursor-pointer"
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (سرعة فائقة مبيعات يومية - مقترح)</option>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro (تحليل لغات وحجز مواعيد طبي معقد)</option>
                </select>
                <span className="text-[9px] text-gray-550 select-none block mt-1.5">
                  يضمن محاكي الـ Webhook لدينا صياغة المحاورات وفق مخرجات هذا النموذج بالتحديد.
                </span>
              </div>
            </div>
          </div>

          {/* Active Session Block */}
          <div className="bg-[#10121d] border border-[#21253d] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-red-400 font-bold text-xs border-b border-gray-800/40 pb-3 select-none">
              <LogOut className="w-5 h-5 text-red-450" />
              <span>إدارة جلسة الاتصال الحالية</span>
            </div>

            <p className="text-gray-400 text-[11px] leading-relaxed select-none">
              إذا كنت تود الخروج من هذا الحساب الآمن والدخول بحساب شريك آخر أو العودة للصفحة الرئيسية للمنصة.
            </p>

            <button
              type="button"
              onClick={onLogout}
              className="w-full py-2.5 px-4 bg-red-650/10 hover:bg-red-600 border border-red-500/20 hover:border-red-500 text-red-400 hover:text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 select-none"
            >
              <LogOut className="w-4 h-4" />
              <span>تسجيل الخروج الآمن</span>
            </button>
          </div>

          {/* Danger zone block */}
          <div className="bg-[#10121d] border border-red-950/15 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-red-400 font-bold text-xs border-b border-red-950/20 pb-3 select-none">
              <Database className="w-5 h-5 text-red-400" />
              <span>منطقة التحكم والمسح (Danger Zone)</span>
            </div>

            <p className="text-gray-400 text-[11px] leading-relaxed select-none">
              مسح تيار المحادثات المخزن بالكامل لتوطيد بيئة اختبارات نظيفة وخالية من الأرقام الوهمية المسبقة.
            </p>

            <button
              onClick={handleClearHistory}
              className="py-2.5 px-4 bg-red-950/10 hover:bg-red-950/35 text-red-400 border border-red-900/10 hover:border-red-500/20 rounded-xl text-xs font-bold transition-all cursor-pointer block select-none"
            >
              تصفير ومسح تيار سجل المحادثات
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
