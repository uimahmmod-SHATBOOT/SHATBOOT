import React, { useState } from "react";
import { Bot, Mail, Lock, User, ArrowRight, ShieldAlert, CheckCircle2 } from "lucide-react";
import { UserProfile } from "../types";
import { dbService } from "../services/db";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth, isRealFirebase } from "../firebase/config";

interface AuthScreensProps {
  initialMode?: "login" | "register" | "forgot";
  onAuthSuccess: (user: UserProfile) => void;
  onNavigateBack: () => void;
}

export default function AuthScreens({ initialMode = "login", onAuthSuccess, onNavigateBack }: AuthScreensProps) {
  const [mode, setMode] = useState<"login" | "register" | "forgot">(initialMode);
  
  // Fields state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  
  // Interaction response state
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [successText, setSuccessText] = useState("");

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorText("يرجى ملء جميع الحقول المطلوبة.");
      return;
    }
    setErrorText("");
    setLoading(true);

    try {
      if (isRealFirebase && auth) {
        // Real Live Firebase Auth Login
        const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
        const firebaseUser = userCredential.user;
        
        let profile = await dbService.getUser(firebaseUser.uid);
        if (!profile) {
          // Fallback if not written yet
          const isAdminEmail = email.trim() === "uimahmmod@gmail.com" || email.trim().toLowerCase().includes("admin");
          profile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || email.trim(),
            displayName: firebaseUser.displayName || displayName || email.split("@")[0],
            role: isAdminEmail ? "admin" : "user",
            status: "active",
            createdAt: new Date().toISOString()
          };
          await dbService.createUser(profile);
        }

        if (profile.status === "suspended") {
          setErrorText("عذراً، هذا الحساب موقوف حالياً من قبل الإدارة.");
          setLoading(false);
          return;
        }

        localStorage.setItem("whatsapp_saas_current_uid", profile.uid);
        onAuthSuccess(profile);
        setLoading(false);
      } else {
        // Fallback local mock simulation
        setTimeout(async () => {
          const localUsers = await dbService.getAllUsers();
          const found = localUsers.find(u => u.email.toLowerCase() === email.toLowerCase());

          if (found) {
            if (found.status === "suspended") {
              setErrorText("عذراً، هذا الحساب موقوف حالياً من قبل الإدارة.");
              setLoading(false);
              return;
            }
            localStorage.setItem("whatsapp_saas_current_uid", found.uid);
            onAuthSuccess(found);
          } else {
            const isAdminEmail = email === "uimahmmod@gmail.com" || email.toLowerCase().includes("admin");
            const newProfile: UserProfile = {
              uid: "usr_" + Math.random().toString(36).substring(2, 11),
              email: email,
              displayName: displayName || email.split("@")[0],
              role: isAdminEmail ? "admin" : "user",
              status: "active",
              createdAt: new Date().toISOString()
            };
            await dbService.createUser(newProfile);
            localStorage.setItem("whatsapp_saas_current_uid", newProfile.uid);
            onAuthSuccess(newProfile);
          }
          setLoading(false);
        }, 900);
      }
    } catch (err: any) {
      console.error("Auth Failure Error:", err);
      let errMsg = "حدث خطأ أثناء تسجيل الدخول.";
      if (err?.code === "auth/user-not-found" || err?.code === "auth/wrong-password" || err?.code === "auth/invalid-credential") {
        errMsg = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
      } else if (err?.code === "auth/invalid-email") {
        errMsg = "البريد الإلكتروني المُدخل غير صالح.";
      } else if (err?.message) {
        errMsg = err.message;
      }
      setErrorText(errMsg);
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText("");
    setSuccessText("");

    if (!email || !password || !displayName) {
      setErrorText("يرجى تعبئة كافة الحقول المطلوبة للتسجيل.");
      return;
    }
    if (password.length < 6) {
      setErrorText("يجب ألا تقل كلمة المرور عن 6 خانات.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorText("كلمتا المرور غير متطابقتين.");
      return;
    }

    setLoading(true);

    try {
      if (isRealFirebase && auth) {
        // Real Live Firebase Auth Register
        const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const firebaseUser = userCredential.user;
        
        const isAdminEmail = email.trim() === "uimahmmod@gmail.com" || email.trim().toLowerCase().includes("admin");
        const newProfile: UserProfile = {
          uid: firebaseUser.uid,
          email: email.trim(),
          displayName: displayName.trim(),
          role: isAdminEmail ? "admin" : "user",
          status: "active",
          createdAt: new Date().toISOString()
        };

        await dbService.createUser(newProfile);
        localStorage.setItem("whatsapp_saas_current_uid", newProfile.uid);
        setSuccessText("تم إنشاء حسابك بنجاح! جاري تحويلك لوحة التحكم...");
        
        setTimeout(() => {
          onAuthSuccess(newProfile);
          setLoading(false);
        }, 800);
      } else {
        // Fallback local mock simulation
        setTimeout(async () => {
          const isAdminEmail = email === "uimahmmod@gmail.com" || email.toLowerCase().includes("admin");
          const newProfile: UserProfile = {
            uid: "usr_" + Math.random().toString(36).substring(2, 11),
            email: email.trim(),
            displayName: displayName.trim(),
            role: isAdminEmail ? "admin" : "user",
            status: "active",
            createdAt: new Date().toISOString()
          };

          await dbService.createUser(newProfile);
          localStorage.setItem("whatsapp_saas_current_uid", newProfile.uid);
          setSuccessText("تم إنشاء حسابك بنجاح! جاري تحويلك لوحة التحكم...");
          
          setTimeout(() => {
            onAuthSuccess(newProfile);
            setLoading(false);
          }, 800);
        }, 1000);
      }
    } catch (err: any) {
      console.error("Registration Failure:", err);
      let errMsg = "حدث خطأ أثناء التسجيل.";
      if (err?.code === "auth/email-already-in-use") {
        errMsg = "البريد الإلكتروني مستخدم بالفعل.";
      } else if (err?.code === "auth/weak-password") {
        errMsg = "كلمة المرور ضعيفة جداً.";
      } else if (err?.code === "auth/invalid-email") {
        errMsg = "البريد الإلكتروني المُدخل غير صالح.";
      } else if (err?.message) {
        errMsg = err.message;
      }
      setErrorText(errMsg);
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText("");
    setSuccessText("");

    if (!email) {
      setErrorText("يرجى إدخال عنوان البريد الإلكتروني أولاً.");
      return;
    }

    setLoading(true);
    try {
      if (isRealFirebase && auth) {
        await sendPasswordResetEmail(auth, email.trim());
        setSuccessText("تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني بنجاح.");
      } else {
        await new Promise(resolve => setTimeout(resolve, 1100));
        setSuccessText("تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني بنجاح.");
      }
    } catch (err: any) {
      console.error("Forgot Password Link failure:", err);
      setErrorText(err?.message || "حدث خطأ أثناء إرسال الرابط.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020205] ambient-glow text-gray-100 flex flex-col justify-center items-center px-6 relative font-sans selection:bg-purple-500 selection:text-white" dir="rtl">
      
      {/* Floating Header */}
      <button 
        onClick={onNavigateBack}
        className="absolute top-6 right-6 text-xs text-slate-300 hover:text-white transition-all glass-button-secondary px-4 py-2.5 rounded-full cursor-pointer flex items-center gap-1.5"
      >
        <ArrowRight className="w-4 h-4" />
        الرجوع للموقع الرئيسي
      </button>

      {/* Auth Container */}
      <div className="w-full max-w-md glass-card rounded-3xl p-8 shadow-2xl relative z-10 transition-all">
        
        {/* LOGO TITLE */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 bg-gradient-to-tr from-purple-600 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/20 mb-3">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            {mode === "login" && "أهلاً بك مجدداً في منصة البوتات"}
            {mode === "register" && "ابدأ رحلة الأتمتة وصناعة البوت"}
            {mode === "forgot" && "استعادة كلمة المرور المفقودة"}
          </h2>
          <p className="mt-1.5 text-xs text-gray-400">
            {mode === "login" && "أدخل بياناتك للانتقال إلى لوحة التحكم الذكية"}
            {mode === "register" && "حساب مجاني فوري مع ١,٠٠٠ رسالة ذكية شهرياً"}
            {mode === "forgot" && "سوف نرسل لك رابط تصفية آمن لاستعادة حسابك"}
          </p>
        </div>

        {/* FEEDBACK LABELS */}
        {errorText && (
          <div className="mb-5 bg-red-950/40 border border-red-500/30 text-red-300 text-xs px-4 py-3 rounded-xl flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{errorText}</span>
          </div>
        )}

        {successText && (
          <div className="mb-5 bg-teal-950/40 border border-teal-500/30 text-teal-300 text-xs px-4 py-3 rounded-xl flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
            <span>{successText}</span>
          </div>
        )}

        {/* FORMS */}
        {mode === "login" && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full glass-input rounded-xl pr-10 pl-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition-all text-right"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs text-gray-400 font-medium">كلمة المرور</label>
                <button 
                  type="button"
                  onClick={() => setMode("forgot")}
                  className="text-[10px] text-purple-400 hover:text-purple-300 transition-colors"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full glass-input rounded-xl pr-10 pl-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition-all text-right"
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="mt-6 w-full glass-button-primary text-white font-medium text-xs py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? "جاري التحقق من الهوية..." : "الدخول بحسابك"}
            </button>

            <div className="text-center mt-6 text-xs text-gray-500">
              ليس لديك حساب حتى الآن؟{" "}
              <button 
                type="button"
                onClick={() => setMode("register")}
                className="text-purple-400 hover:text-purple-300 font-bold transition-colors cursor-pointer"
              >
                اصنع حساباً جديداً
              </button>
            </div>
          </form>
        )}

        {mode === "register" && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">الاسم الكامل</label>
              <div className="relative">
                <User className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input 
                  type="text" 
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="عبدالله محمد"
                  className="w-full glass-input rounded-xl pr-10 pl-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition-all text-right"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full glass-input rounded-xl pr-10 pl-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition-all text-right"
                  required
                />
              </div>
              <p className="mt-1.5 text-[9px] text-gray-400 select-none">
                استخدم البريد <code className="text-purple-300 bg-white/5 border border-white/5 px-1.5 py-0.5 rounded">uimahmmod@gmail.com</code> تلقائياً للانتقال لمنصب مدير المنصة (Admin).
              </p>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">كلمة المرور</label>
              <div className="relative">
                <Lock className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="أكثر من 6 خانات"
                  className="w-full glass-input rounded-xl pr-10 pl-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition-all text-right"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">تأكيد كلمة المرور</label>
              <div className="relative">
                <Lock className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input 
                  type="password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="أعد كتابة كلمة المرور"
                  className="w-full glass-input rounded-xl pr-10 pl-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition-all text-right"
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="mt-6 w-full glass-button-primary text-white font-medium text-xs py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? "جاري إنشاء الحساب وإعداد وب تيار..." : "تسجيل وإنشاء الحساب"}
            </button>

            <div className="text-center mt-6 text-xs text-gray-500">
              ولديك حساب بالفعل؟{" "}
              <button 
                type="button"
                onClick={() => setMode("login")}
                className="text-purple-400 hover:text-purple-300 font-bold transition-colors cursor-pointer"
              >
                تسجيل الدخول هنا
              </button>
            </div>
          </form>
        )}

        {mode === "forgot" && (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">البريد الإلكتروني للخطاب</label>
              <div className="relative">
                <Mail className="absolute right-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full glass-input rounded-xl pr-10 pl-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none transition-all text-right"
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="mt-6 w-full glass-button-primary text-white font-medium text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? "جاري إرسال رابط التعيين..." : "إرسال رابط الاستعادة"}
            </button>

            <div className="text-center mt-6 text-xs text-gray-500">
              تذكرت كلمة المرور؟{" "}
              <button 
                type="button"
                onClick={() => setMode("login")}
                className="text-purple-400 hover:text-purple-300 font-bold transition-colors cursor-pointer"
              >
                العودة لتسجيل الدخول
              </button>
            </div>
          </form>
        )}

      </div>

    </div>
  );
}
