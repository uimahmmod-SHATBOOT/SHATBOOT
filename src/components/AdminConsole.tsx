import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, 
  Users, 
  Bot, 
  MessageSquare, 
  Search, 
  CheckCircle, 
  AlertTriangle,
  Lock,
  Unlock,
  RefreshCw,
  Clock
} from "lucide-react";
import { UserProfile, Bot as BotType } from "../types";
import { dbService } from "../services/db";

interface AdminConsoleProps {
  user: UserProfile;
}

export default function AdminConsole({ user }: AdminConsoleProps) {
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [systemBots, setSystemBots] = useState<BotType[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionSuccessText, setActionSuccessText] = useState("");

  const loadAdminMetrics = async () => {
    setLoading(true);
    try {
      const allUsers = await dbService.getAllUsers();
      // Ensure the logged in user exists in the system list
      if (!allUsers.find(u => u.uid === user.uid)) {
        allUsers.push(user);
      }
      setUsersList(allUsers);
      
      const allBots = await dbService.getAllSystemBots();
      setSystemBots(allBots);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminMetrics();
  }, []);

  // Block or unblock a user
  const toggleUserStatus = async (targetUser: UserProfile) => {
    const nextStatus = targetUser.status === "active" ? "suspended" : "active";
    const statusText = nextStatus === "active" ? "تفعيل" : "إيقاف وحظر";
    if (!window.confirm(`هل أنت متأكد من رغبتك في ${statusText} حساب العميل [${targetUser.displayName}]؟`)) return;

    try {
      const updatedUser: UserProfile = { ...targetUser, status: nextStatus };
      await dbService.createUser(updatedUser); // write lock / state
      
      setActionSuccessText(`تم تعديل حالة الحساب للعميل [${targetUser.displayName}] بنجاح إلى [${nextStatus === "active" ? "نشط" : "موقوف"}].`);
      
      // Update local state smoothly
      setUsersList(prev => prev.map(u => u.uid === targetUser.uid ? updatedUser : u));
      
      setTimeout(() => setActionSuccessText(""), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredUsers = usersList.filter(u => 
    u.displayName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* HEADER ELEMENT */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
        <div>
          <div className="flex items-center gap-2 text-teal-400 font-bold text-sm mb-1.5 font-mono">
            <ShieldCheck className="w-5 h-5 text-teal-400" />
            <span>لوحة التحكم الإدارية الفيدرالية للأنظمة</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold font-sans text-white">إحصائيات المنشآت والشركاء</h1>
          <p className="text-gray-400 text-xs mt-1">تتيح لك كمدير عام مراقبة الحسابات المنضمة، وتوزيع الخطط الاستهلاك وبلوك الحسابات المخالفة تلقائياً.</p>
        </div>
        <button 
          onClick={loadAdminMetrics}
          className="px-4 py-2 bg-[#10121d] border border-[#21253d] text-gray-400 hover:text-white text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          تحديث إحصاءات النظام
        </button>
      </div>

      {actionSuccessText && (
        <div className="bg-teal-950/40 border border-teal-500/30 text-teal-300 text-xs p-4 rounded-xl flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-teal-400 shrink-0" />
          <span>{actionSuccessText}</span>
        </div>
      )}

      {/* CORE ADMIN METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        {/* Metric 1 */}
        <div className="bg-[#10121d] border border-[#21253d] rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-teal-950/40 border border-teal-500/20 text-teal-400 rounded-xl flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 block mb-0.5">إجمالي الشركاء المنضمين</span>
            <h3 className="text-xl font-bold text-white font-mono">{usersList.length} عملاء</h3>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-[#10121d] border border-[#21253d] rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-950/40 border border-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center shrink-0">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 block mb-0.5">إجمالي البوتات النشطة بالنظام</span>
            <h3 className="text-xl font-bold text-white font-mono">{systemBots.length} مساعدين</h3>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-[#10121d] border border-[#21253d] rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-950/40 border border-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center shrink-0">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 block mb-0.5">معدل الرسائل المعالجة من Gemini</span>
            <h3 className="text-xl font-bold text-white font-mono">
              {systemBots.reduce((sum, b) => sum + (b.totalMessages || 0), 0).toLocaleString()} رسالة
            </h3>
          </div>
        </div>

      </div>

      {/* DETAILED USERS DATATABLE */}
      <div className="bg-[#10121d] border border-[#21253d] rounded-2xl p-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h3 className="text-sm font-bold text-white">قائمة المنشآت وعملاء الـ SaaS</h3>
          <div className="relative w-full sm:w-64">
            <Search className="absolute right-3 top-2 w-4 h-4 text-gray-500" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالاسم أو البريد..."
              className="w-full bg-[#080911] border border-[#21253d] rounded-xl pr-9 pl-4 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500 transition-all text-right"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs text-gray-300">
            <thead>
              <tr className="border-b border-gray-800 text-gray-500 pb-3">
                <th className="font-bold py-3 pr-2">الاسم</th>
                <th className="font-bold py-3">البريد الإلكتروني</th>
                <th className="font-bold py-3">المنصب (Role)</th>
                <th className="font-bold py-3">تاريخ الانضمام</th>
                <th className="font-bold py-3">حالة الحساب</th>
                <th className="font-bold py-3 pl-2 text-left">إجراءات الحظر</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {filteredUsers.map((u) => {
                const signupDate = u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "غير محدد";
                return (
                  <tr key={u.uid} className="hover:bg-[#131526]/40 transition-all">
                    <td className="py-3.5 pr-2 font-bold text-white">{u.displayName}</td>
                    <td className="py-3.5 font-mono">{u.email}</td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] ${u.role === "admin" ? "bg-purple-950/50 text-purple-300" : "bg-gray-800 text-gray-400"}`}>
                        {u.role === "admin" ? "مدير النظام" : "شريك SaaS"}
                      </span>
                    </td>
                    <td className="py-3.5 text-gray-500 flex items-center gap-1 mt-1.5 font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{signupDate}</span>
                    </td>
                    <td className="py-3.5">
                      <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${u.status === "active" ? "text-teal-400" : "text-amber-500"}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.status === "active" ? "bg-teal-400 animate-pulse" : "bg-amber-500"}`} />
                        {u.status === "active" ? "نشط ومصرح" : "موقوف مؤقتاً"}
                      </span>
                    </td>
                    <td className="py-3.5 pl-2 text-left">
                      {u.uid === user.uid ? (
                        <span className="text-[10px] text-gray-500">حسابك الشخصي</span>
                      ) : (
                        <button
                          onClick={() => toggleUserStatus(u)}
                          className={`py-1 px-3 text-[10px] font-bold rounded-lg border transition-all cursor-pointer inline-flex items-center gap-1 ${
                            u.status === "active" 
                              ? "bg-amber-950/15 text-amber-400 hover:bg-amber-950/30 border-amber-900/20" 
                              : "bg-teal-950/15 text-teal-400 hover:bg-teal-950/30 border-teal-900/20"
                          }`}
                        >
                          {u.status === "active" ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                          {u.status === "active" ? "حظر الوصول" : "فك الحظر"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
