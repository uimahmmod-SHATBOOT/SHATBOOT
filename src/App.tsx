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
import { UserProfile, Bot, Subscription } from "./types";
import { dbService } from "./services/db";

export default function App() {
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

  // Auto load active session from database on mount if any exists
  useEffect(() => {
    const autoLogin = async () => {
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
        console.error(err);
      }
    };
    autoLogin();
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
        <p className="text-xs">جاري تهيئة نظام وتساب SaaS الموحد...</p>
      </div>
    </div>
  );
}
