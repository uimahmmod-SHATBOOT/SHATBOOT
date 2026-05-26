import React from "react";
import { 
  Home, 
  Bot, 
  MessageSquare, 
  CreditCard, 
  Settings, 
  LogOut, 
  ShieldCheck, 
  Menu, 
  X 
} from "lucide-react";
import { UserProfile } from "../types";

export type ActiveTab = "overview" | "bots" | "conversations" | "subscription" | "settings" | "admin";

interface SidebarProps {
  user: UserProfile;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onLogout: () => void;
  isOpen: boolean;
  onToggle: () => void;
}

export default function Sidebar({ user, activeTab, onTabChange, onLogout, isOpen, onToggle }: SidebarProps) {
  
  const menuItems = [
    { id: "overview", label: "الرئيسية والتحليلات", icon: Home },
    { id: "bots", label: "مساعدين الذكاء الاصطناعي", icon: Bot },
    { id: "conversations", label: "محادثات العملاء الحية", icon: MessageSquare },
    { id: "subscription", label: "باقات الاشتراك والترقية", icon: CreditCard },
    { id: "settings", label: "الإعدادات العامة لمطوري الخدمة", icon: Settings },
  ];

  const isAdmin = user.role === "admin";

  const handleItemClick = (id: ActiveTab) => {
    onTabChange(id);
    if (isOpen) onToggle(); // close mobile overlay on selection
  };

  return (
    <>
      {/* Mobile Toggle Trigger floating */}
      <div className="md:hidden fixed top-4 right-4 z-50">
        <button 
          onClick={onToggle}
          className="p-2.5 glass-card rounded-xl text-white hover:bg-white/10 focus:outline-none focus:ring-1 focus:ring-purple-400"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Backdrop overlay for mobile screens */}
      {isOpen && (
        <div 
          onClick={onToggle}
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
        />
      )}

      {/* Structural Sidebar wrapper */}
      <aside 
        className={`fixed md:sticky top-0 right-0 h-screen w-64 bg-black/45 border-l border-white/5 backdrop-blur-md z-45 md:z-10 flex flex-col justify-between transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"
        }`}
        dir="rtl"
      >
        <div className="flex flex-col">
          {/* Logo Brand Header */}
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-gradient-to-tr from-purple-600 to-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-purple-500/20">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <span className="font-sans font-bold text-base text-white tracking-tight">
                منصة <span className="text-purple-400">البوتات الذكية AI</span>
              </span>
            </div>
          </div>

          {/* Connected User identity context */}
          <div className="p-4 mx-4 mt-4 glass-card rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500/10 border border-purple-500/20 text-purple-300 rounded-xl flex items-center justify-center font-bold text-sm">
                {user.displayName.substring(0, 2)}
              </div>
              <div className="overflow-hidden">
                <h4 className="text-xs font-bold text-white truncate">{user.displayName}</h4>
                <p className="text-[9px] text-gray-400 truncate mt-0.5">{user.email}</p>
                <span className="inline-flex mt-1 bg-purple-950/40 border border-purple-500/20 text-[8px] text-purple-300 font-bold px-2 py-0.5 rounded-full">
                  {isAdmin ? "مدير المنصة (Admin)" : "حساب شريك (SaaS)"}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Items menu */}
          <nav className="mt-6 px-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item.id as ActiveTab)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-medium tracking-tight transition-all text-right cursor-pointer border ${
                    isActive 
                      ? "bg-gradient-to-tr from-purple-600/70 to-indigo-600/70 text-white border-white/10 shadow-lg shadow-purple-500/5 font-bold backdrop-blur-sm" 
                      : "text-slate-400 border-transparent hover:bg-white/5 hover:text-white hover:border-white/5"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? "text-white" : "text-gray-400"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* Special Administrative override console */}
            {isAdmin && (
              <div className="pt-4 mt-4 border-t border-white/5">
                <span className="block px-3.5 text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-2">إدارة العملاء والمنشآت</span>
                <button
                  onClick={() => handleItemClick("admin")}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-medium tracking-tight transition-all text-right cursor-pointer border ${
                    activeTab === "admin" 
                      ? "bg-teal-600/20 text-teal-300 border-teal-500/35 font-bold backdrop-blur-sm" 
                      : "text-teal-400 border-transparent hover:bg-teal-950/20 hover:text-teal-300 hover:border-teal-500/10"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>لوحة إدارة النظام الفنية</span>
                </button>
              </div>
            )}
          </nav>
        </div>

        {/* Footprint Signout menu */}
        <div className="p-4 border-t border-white/5 select-none">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-medium text-red-400 border border-transparent hover:bg-red-950/15 hover:border-red-500/10 hover:text-red-300 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-red-400 shrink-0" />
            <span>تسجيل الخروج الآمن</span>
          </button>
        </div>
      </aside>
    </>
  );
}
