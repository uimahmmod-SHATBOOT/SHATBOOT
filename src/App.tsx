import React, { useState, useEffect } from "react";
import LandingPage from "./components/LandingPage";
import AuthScreens from "./components/AuthScreens";
import Sidebar, { ActiveTab } from "./components/Sidebar";
import DashboardOverview from "./components/DashboardOverview";
import BotsManager from "./components/BotsManager";
import ConversationsManager from "./components/ConversationsManager";
import SubscriptionManager from "./components/SubscriptionManager";
import SettingsManager from "./components/SettingsManager";
import AdminConsole from "./components/AdminConsole";
import PublicBotChat from "./components/PublicBotChat";
import { UserProfile, Bot, Subscription } from "./types";
import { dbService } from "./services/db";
import { onAuthStateChanged } from "firebase/auth";
import { auth, isRealFirebase } from "./firebase/config";
import { LogOut } from "lucide-react";

export default function App() {
  // Public Bot View state
  const [publicBotId, setPublicBotId] = useState<string | null>(null);

  // Navigation: "landing" | "login" | "register" | "workspace"
  const [currentScreen, setCurrentScreen] = useState<"landing" | "login" | "register" | "workspace">("landing");
  
  // Tabs inside workspace
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  
  // Auth state
  const [user, setUser] = useState<UserProfile | null>(null);
  
  // Core business data state
  const [bots, setBots] = useState<Bot[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  
  // Responsive sidebar toggle
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Auto load or observe active session from database
  useEffect(() => {
    // Check URL parameters for standalone public bot page redirect
    const params = new URLSearchParams(window.location.search);
    const bId = params.get("bot") || params.get("botId");
    if (bId) {
      setPublicBotId(bId);
    }

    let unsubscribe: (() => void) | undefined;

    const setupAuthObserver = async () => {
      if (isRealFirebase && auth) {
        unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          if (firebaseUser) {
            try {
              let profile = await dbService.getUser(firebaseUser.uid);
              if (!profile) {
                const isAdminEmail = firebaseUser.email === "uimahmmod@gmail.com" || firebaseUser.email?.toLowerCase().includes("admin");
                profile = {
                  uid: firebaseUser.uid,
                  email: firebaseUser.email || "",
                  displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "مستخدم",
                  role: isAdminEmail ? "admin" : "user",
                  status: "active",
                  createdAt: new Date().toISOString()
                };
                await dbService.createUser(profile);
              }

              if (profile.status === "suspended") {
                await dbService.logoutCurrentUser();
                setUser(null);
                setCurrentScreen("login");
                return;
              }

              setUser(profile);
              localStorage.setItem("whatsapp_saas_current_uid", profile.uid);

              const userBots = await dbService.getBots(profile.uid);
              setBots(userBots);

              const sub = await dbService.getSubscription(profile.uid);
              setSubscription(sub);

              setCurrentScreen("workspace");
            } catch (err) {
              console.error("Error evaluating live session:", err);
            }
          } else {
            // Unauthenticated
            localStorage.removeItem("whatsapp_saas_current_uid");
            setUser(null);
            setBots([]);
            setSubscription(null);
            setCurrentScreen(prev => prev === "workspace" ? "landing" : prev);
          }
        });
      } else {
        // Fallback local session loader
        try {
          const stored = await dbService.getCurrentUser();
          if (stored) {
            setUser(stored);
            const userBots = await dbService.getBots(stored.uid);
            setBots(userBots);
            const sub = await dbService.getSubscription(stored.uid);
            setSubscription(sub);
            setCurrentScreen("workspace");
          }
        } catch (err) {
          console.error("Error evaluating fallback session:", err);
        }
      }
    };

    setupAuthObserver();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Fetch / refresh data of logged in user
  const refreshBotsData = async () => {
    if (!user) return;
    try {
      const data = await dbService.getBots(user.uid);
      setBots(data);
    } catch (err) {
      console.error(err);
    }
  };

  const refreshSubscriptionData = async () => {
    if (!user) return;
    try {
      const data = await dbService.getSubscription(user.uid);
      setSubscription(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuthSuccess = async (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
    
    // Fetch associated data pointers
    const userBots = await dbService.getBots(loggedInUser.uid);
    setBots(userBots);
    
    const sub = await dbService.getSubscription(loggedInUser.uid);
    setSubscription(sub);

    setCurrentScreen("workspace");
    setActiveTab("overview");
  };

  const handleLogout = async () => {
    await dbService.logoutCurrentUser();
    setUser(null);
    setBots([]);
    setSubscription(null);
    setCurrentScreen("landing");
  };

  // Rendering screen flows
  if (publicBotId) {
    return (
      <PublicBotChat 
        botId={publicBotId} 
        onGoBack={() => {
          // Clear URL parameter gracefully from address bar
          window.history.pushState({}, document.title, window.location.pathname);
          setPublicBotId(null);
        }}
      />
    );
  }

  if (currentScreen === "landing") {
    return (
      <LandingPage 
        onNavigateToAuth={(mode) => {
          setCurrentScreen(mode === "login" ? "login" : "register");
        }}
        onEnterDemo={() => {
          // If already has cached session, proceed. Otherwise, redirect to login
          if (user) {
            setCurrentScreen("workspace");
          } else {
            setCurrentScreen("login");
          }
        }}
        isLoggedIn={user !== null}
        onLogout={handleLogout}
      />
    );
  }

  if (currentScreen === "login" || currentScreen === "register") {
    return (
      <AuthScreens 
        initialMode={currentScreen === "login" ? "login" : "register"}
        onAuthSuccess={handleAuthSuccess}
        onNavigateBack={() => setCurrentScreen("landing")}
      />
    );
  }

  // Active workspace state dashboard layout
  if (currentScreen === "workspace" && user && subscription) {
    return (
      <div className="min-h-screen bg-[#020205] ambient-glow text-gray-100 flex flex-col md:flex-row font-sans" dir="rtl">
        
        {/* Floating Top-Left Logout Icon Button */}
        <div className="fixed top-4 left-4 z-50">
          <button 
            onClick={handleLogout}
            title="تسجيل الخروج"
            className="p-2.5 bg-[#090a10]/80 hover:bg-red-950/40 border border-[#21253d] hover:border-red-500/50 text-gray-400 hover:text-red-400 rounded-xl transition-all duration-300 cursor-pointer shadow-lg shadow-black/30 backdrop-blur-md flex items-center justify-center group"
          >
            <LogOut className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
            <span className="max-w-0 overflow-hidden group-hover:max-w-20 transition-all duration-300 ease-out whitespace-nowrap text-[10px] font-bold text-red-400 select-none group-hover:mr-1.5 font-sans leading-none">
              خروج
            </span>
          </button>
        </div>

        {/* Right side drawer navigator */}
        <Sidebar 
          user={user}
          activeTab={activeTab as any}
          onTabChange={(tab) => setActiveTab(tab as any)}
          onLogout={handleLogout}
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Primary Content View Canvas */}
        <main className="flex-1 p-6 md:p-8 lg:p-10 max-w-7xl mx-auto w-full overflow-x-hidden min-h-screen pt-20 md:pt-10">
          
          {activeTab === "overview" && (
            <DashboardOverview 
              user={user}
              bots={bots}
              subscription={subscription}
            />
          )}

          {activeTab === "bots" && (
            <BotsManager 
              user={user}
              initialBots={bots}
              onRefreshBots={refreshBotsData}
              botLimit={subscription.botLimit}
            />
          )}

          {activeTab === "conversations" && (
            <ConversationsManager 
              user={user}
              bots={bots}
            />
          )}

          {activeTab === "subscription" && (
            <SubscriptionManager 
              userId={user.uid}
              initialSubscription={subscription}
              onRefreshSubscription={refreshSubscriptionData}
            />
          )}

          {activeTab === "settings" && (
            <SettingsManager 
              user={user}
              onRefreshUser={(updated) => setUser(updated)}
              onLogout={handleLogout}
            />
          )}

          {activeTab === "admin" && user.role === "admin" && (
            <AdminConsole 
              user={user}
            />
          )}

        </main>

      </div>
    );
  }

  // Fallback loading indicator while loading state
  return (
    <div className="min-h-screen bg-[#020205] ambient-glow flex items-center justify-center text-gray-400">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs">جاري تهيئة منصة المساعدين الأذكياء...</p>
      </div>
    </div>
  );
}
