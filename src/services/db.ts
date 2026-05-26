import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  addDoc,
  getDocFromServer
} from "firebase/firestore";
import { db, isRealFirebase, auth } from "../firebase/config";
import { Bot, Conversation, Message, Subscription, UserProfile, SystemStats, UserStatus, SubscriptionPlan } from "../types";

// Standard Error Handler conforming to the Firebase Integration Skill guidelines
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    timestamp: new Date().toISOString()
  };
  console.error('Firestore Error Detailed: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// ----------------------------------------------------
// DEFAULT SAMPLE DATA
// ----------------------------------------------------
const defaultBots: Bot[] = [
  {
    id: "bot_1",
    name: "مساعد متجر العطور الفاخرة",
    businessDescription: "بوت للرد على استفسارات العملاء واقتراح العطور الفاخرة المناسبة لذوقهم وتنسيق الطلبات.",
    personality: "ودود، راقي، محترف ومتحدث لبق باللغة العربية الفصحى واللهجة السعودية.",
    customPrompt: "أنت المساعد الذكي لمتجر 'عطور النخبة'. مهمتك هي مساعدة وتوجيه العملاء لاختيار العطور المناسبة، وتوضيح الأسعار (تتراوح بين ٢٠٠ إلى ٥٠٠ ريال)، وتأكيد تفاصيل التوصيل. اجعل الردود مختصرة ومفعمة بالترحاب والمودة وتجنب التذمر.",
    ownerId: "demo_user_1",
    createdAt: "2026-05-20T10:00:00Z",
    phoneInput: "+966500000001",
    isActive: true,
    totalMessages: 142
  },
  {
    id: "bot_2",
    name: "خدمة عملاء عيادة دنتال كير",
    businessDescription: "مساعد حواري ذكي لحجز المواعيد واستشارة أوقات الدوام والخدمات المقدمة في العيادة.",
    personality: "مهذب، منظم، دقيق ومتعاطف.",
    customPrompt: "أنت المساعد الطبي لعيادة دنتال كير لطب الأسنان. أجب عن استفسارات المواعيد، خدماتنا تشمل تبييض الأسنان (٩٠٠ ريال)، زراعة الأسنان، والتقويم. دوامنا من السبت إلى الخميس من ١ ظهراً إلى ٩ مساءً. اطلب من المريض اسمه ورقم جواله للتنسيق في حال رغب بالحجز.",
    ownerId: "demo_user_1",
    createdAt: "2026-05-22T14:30:00Z",
    phoneInput: "+966500000002",
    isActive: true,
    totalMessages: 85
  }
];

const defaultConversations: Conversation[] = [
  {
    id: "conv_1",
    botId: "bot_1",
    customerName: "أحمد بن علي",
    customerPhone: "+966541234567",
    lastMessage: "أبحث عن عطر صيفي منعش وثابت، ماذا تقترح؟",
    lastMessageTime: "2026-05-26T18:45:00Z",
    status: "pending"
  },
  {
    id: "conv_2",
    botId: "bot_1",
    customerName: "سارة العتيبي",
    customerPhone: "+966567891234",
    lastMessage: "شكراً جزيلاً، تم تأكيد الطلب وسوف أقوم بالدفع عند الاستلام.",
    lastMessageTime: "2026-05-26T15:20:00Z",
    status: "replied"
  },
  {
    id: "conv_3",
    botId: "bot_2",
    customerName: "عبدالرحمن الشمري",
    customerPhone: "+966559876543",
    lastMessage: "هل يتوفر لديكم موعد غداً لتنظيف الأسنان؟",
    lastMessageTime: "2026-05-26T19:30:00Z",
    status: "pending"
  }
];

const defaultMessages: Message[] = [
  {
    id: "m_1",
    conversationId: "conv_1",
    text: "مرحباً بك في متجر عطور النخبة! كيف يمكنني مساعدتك اليوم؟",
    sender: "bot",
    timestamp: "2026-05-26T18:40:00Z"
  },
  {
    id: "m_2",
    conversationId: "conv_1",
    text: "أبحث عن عطر صيفي منعش وثابت، ماذا تقترح؟",
    sender: "customer",
    timestamp: "2026-05-26T18:45:00Z"
  },
  {
    id: "m_3",
    conversationId: "conv_2",
    text: "مرحباً سارة، عطر الورد الطائفي والمسك الأبيض متوفر الآن بخصم ٢٠٪ ليصبح ٣٢٠ ريال فقط.",
    sender: "bot",
    timestamp: "2026-05-26T15:15:00Z"
  },
  {
    id: "m_4",
    conversationId: "conv_2",
    text: "شكراً جزيلاً، تم تأكيد الطلب وسوف أقوم بالدفع عند الاستلام.",
    sender: "customer",
    timestamp: "2026-05-26T15:20:00Z"
  },
  {
    id: "m_5",
    conversationId: "conv_3",
    text: "مرحباً عبدالرحمن! أهلاً بك في دنتال كير. تفضل بسؤالك.",
    sender: "bot",
    timestamp: "2026-05-26T19:28:00Z"
  },
  {
    id: "m_6",
    conversationId: "conv_3",
    text: "هل يتوفر لديكم موعد غداً لتنظيف الأسنان؟",
    sender: "customer",
    timestamp: "2026-05-26T19:30:00Z"
  }
];

const defaultSubscriptions: Subscription[] = [
  {
    userId: "demo_user_1",
    plan: "pro",
    messagesUsed: 2360,
    messageLimit: 10000,
    botLimit: 5,
    status: "active",
    updatedAt: "2026-05-20T00:00:00Z"
  }
];

const defaultUsers: UserProfile[] = [
  {
    uid: "demo_user_1",
    email: "uimahmmod@gmail.com",
    displayName: "المهندس محمود",
    role: "admin",
    status: "active",
    createdAt: "2026-05-20T00:00:00Z"
  },
  {
    uid: "demo_user_2",
    email: "customer@example.com",
    displayName: "علي الغامدي",
    role: "user",
    status: "active",
    createdAt: "2026-05-24T12:00:00Z"
  }
];

// Initialize local storage support
if (!localStorage.getItem("whatsapp_saas_bots")) {
  localStorage.setItem("whatsapp_saas_bots", JSON.stringify(defaultBots));
  localStorage.setItem("whatsapp_saas_conversations", JSON.stringify(defaultConversations));
  localStorage.setItem("whatsapp_saas_messages", JSON.stringify(defaultMessages));
  localStorage.setItem("whatsapp_saas_subscriptions", JSON.stringify(defaultSubscriptions));
  localStorage.setItem("whatsapp_saas_users", JSON.stringify(defaultUsers));
}

// Helper to test if Firebase can be queried before making operations
export async function validateFirebaseConnection(): Promise<boolean> {
  if (!isRealFirebase) return false;
  try {
    const ref = doc(db, 'test', 'connection');
    await getDocFromServer(ref);
    return true;
  } catch (error) {
    console.warn("Firebase client is offline or permissions pending. Defaulting safely to premium local storage state.");
    return false;
  }
}

export const dbService = {
  // ----------------------------------------------------
  // SESSION AUTH HELPERS
  // ----------------------------------------------------
  async getCurrentUser(): Promise<UserProfile | null> {
    if (isRealFirebase && auth?.currentUser) {
      return this.getUser(auth.currentUser.uid);
    }
    const cachedUid = localStorage.getItem("whatsapp_saas_current_uid");
    if (!cachedUid) return null;
    return this.getUser(cachedUid);
  },

  async logoutCurrentUser(): Promise<void> {
    localStorage.removeItem("whatsapp_saas_current_uid");
    if (isRealFirebase && auth) {
      try {
        await auth.signOut();
      } catch (err) {
        console.error("Firebase Auth SignOut Error:", err);
      }
    }
  },

  async clearConversations(userId: string): Promise<void> {
    const userBots = await this.getBots(userId);
    const botIds = userBots.map(b => b.id);
    
    const localConvs: Conversation[] = JSON.parse(localStorage.getItem("whatsapp_saas_conversations") || "[]");
    const remainingConvs = localConvs.filter(c => !botIds.includes(c.botId));
    localStorage.setItem("whatsapp_saas_conversations", JSON.stringify(remainingConvs));

    const localMsgs: Message[] = JSON.parse(localStorage.getItem("whatsapp_saas_messages") || "[]");
    const remainingMsgs = localMsgs.filter(m => {
      const conv = localConvs.find(c => c.id === m.conversationId);
      return !conv || !botIds.includes(conv.botId);
    });
    localStorage.setItem("whatsapp_saas_messages", JSON.stringify(remainingMsgs));
  },

  async getAllSystemBots(): Promise<Bot[]> {
    if (isRealFirebase) {
      try {
        const snap = await getDocs(collection(db, "bots"));
        return snap.docs.map(doc => doc.data() as Bot);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, "bots");
      }
    }
    return JSON.parse(localStorage.getItem("whatsapp_saas_bots") || "[]");
  },

  // ----------------------------------------------------
  // AUTHENTICATION & USERS
  // ----------------------------------------------------
  async getUser(uid: string): Promise<UserProfile | null> {
    if (isRealFirebase) {
      try {
        const uDoc = await getDoc(doc(db, "users", uid));
        if (uDoc.exists()) {
          return uDoc.data() as UserProfile;
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      }
    }
    const localUsers: UserProfile[] = JSON.parse(localStorage.getItem("whatsapp_saas_users") || "[]");
    return localUsers.find(u => u.uid === uid) || null;
  },

  async createUser(profile: UserProfile): Promise<void> {
    if (isRealFirebase) {
      try {
        await setDoc(doc(db, "users", profile.uid), profile);
        // Also build a default subscription
        const sub: Subscription = {
          userId: profile.uid,
          plan: "starter",
          messagesUsed: 0,
          messageLimit: 1000,
          botLimit: 1,
          status: "active",
          updatedAt: new Date().toISOString()
        };
        await setDoc(doc(db, "subscriptions", profile.uid), sub);
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${profile.uid}`);
      }
    }

    const localUsers: UserProfile[] = JSON.parse(localStorage.getItem("whatsapp_saas_users") || "[]");
    if (!localUsers.some(u => u.uid === profile.uid)) {
      localUsers.push(profile);
      localStorage.setItem("whatsapp_saas_users", JSON.stringify(localUsers));

      // Starter subscription setup
      const localSubs: Subscription[] = JSON.parse(localStorage.getItem("whatsapp_saas_subscriptions") || "[]");
      const sub: Subscription = {
        userId: profile.uid,
        plan: "starter",
        messagesUsed: 0,
        messageLimit: 1000,
        botLimit: 1,
        status: "active",
        updatedAt: new Date().toISOString()
      };
      localSubs.push(sub);
      localStorage.setItem("whatsapp_saas_subscriptions", JSON.stringify(localSubs));
    }
  },

  async getAllUsers(): Promise<UserProfile[]> {
    if (isRealFirebase) {
      try {
        const snap = await getDocs(collection(db, "users"));
        return snap.docs.map(doc => doc.data() as UserProfile);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, "users");
      }
    }
    return JSON.parse(localStorage.getItem("whatsapp_saas_users") || "[]");
  },

  async updateUserStatus(uid: string, status: UserStatus): Promise<void> {
    if (isRealFirebase) {
      try {
        await updateDoc(doc(db, "users", uid), { status });
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }
    }
    const localUsers: UserProfile[] = JSON.parse(localStorage.getItem("whatsapp_saas_users") || "[]");
    const updated = localUsers.map(u => u.uid === uid ? { ...u, status } : u);
    localStorage.setItem("whatsapp_saas_users", JSON.stringify(updated));
  },

  // ----------------------------------------------------
  // BOTS MANAGEMENT
  // ----------------------------------------------------
  async getBot(botId: string): Promise<Bot | null> {
    if (isRealFirebase) {
      try {
        const docSnap = await getDoc(doc(db, "bots", botId));
        if (docSnap.exists()) {
          return docSnap.data() as Bot;
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `bots/${botId}`);
      }
    }
    const localBots: Bot[] = JSON.parse(localStorage.getItem("whatsapp_saas_bots") || "[]");
    return localBots.find(b => b.id === botId) || null;
  },

  async getBots(ownerId: string): Promise<Bot[]> {
    if (isRealFirebase) {
      try {
        const q = query(collection(db, "bots"), where("ownerId", "==", ownerId));
        const snap = await getDocs(q);
        return snap.docs.map(doc => doc.data() as Bot);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, `bots (filter owner=${ownerId})`);
      }
    }
    const localBots: Bot[] = JSON.parse(localStorage.getItem("whatsapp_saas_bots") || "[]");
    return localBots.filter(b => b.ownerId === ownerId);
  },

  async saveBot(bot: Bot): Promise<void> {
    if (isRealFirebase) {
      try {
        await setDoc(doc(db, "bots", bot.id), bot);
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `bots/${bot.id}`);
      }
    }
    const localBots: Bot[] = JSON.parse(localStorage.getItem("whatsapp_saas_bots") || "[]");
    const idx = localBots.findIndex(b => b.id === bot.id);
    if (idx > -1) {
      localBots[idx] = bot;
    } else {
      localBots.push(bot);
    }
    localStorage.setItem("whatsapp_saas_bots", JSON.stringify(localBots));
  },

  async deleteBot(botId: string): Promise<void> {
    if (isRealFirebase) {
      try {
        await deleteDoc(doc(db, "bots", botId));
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `bots/${botId}`);
      }
    }
    const localBots: Bot[] = JSON.parse(localStorage.getItem("whatsapp_saas_bots") || "[]");
    const filtered = localBots.filter(b => b.id !== botId);
    localStorage.setItem("whatsapp_saas_bots", JSON.stringify(filtered));
  },

  // ----------------------------------------------------
  // CONVERSATIONS & CHATS MESSAGE FLOWS
  // ----------------------------------------------------
  async getConversations(userId: string): Promise<Conversation[]> {
    // Collect conversations that belong to bots owned by user
    const userBots = await this.getBots(userId);
    const botIds = userBots.map(b => b.id);

    if (isRealFirebase) {
      try {
        // Fetch all conversations then filter (to prevent complicated composite indexes before user configures Firestore)
        const snap = await getDocs(collection(db, "conversations"));
        return snap.docs
          .map(doc => doc.data() as Conversation)
          .filter(c => botIds.includes(c.botId));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, "conversations");
      }
    }

    const localConvs: Conversation[] = JSON.parse(localStorage.getItem("whatsapp_saas_conversations") || "[]");
    return localConvs.filter(c => botIds.includes(c.botId));
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    if (isRealFirebase) {
      try {
        const snap = await getDocs(collection(db, "conversations", conversationId, "messages"));
        return snap.docs
          .map(doc => doc.data() as Message)
          .sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, `conversations/${conversationId}/messages`);
      }
    }
    const localMsgs: Message[] = JSON.parse(localStorage.getItem("whatsapp_saas_messages") || "[]");
    return localMsgs
      .filter(m => m.conversationId === conversationId)
      .sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  },

  async sendMessage(conversationId: string, text: string, sender: "bot" | "customer"): Promise<Message> {
    const messageObj: Message = {
      id: "msg_" + Math.random().toString(36).substring(2, 11),
      conversationId,
      text,
      sender,
      timestamp: new Date().toISOString()
    };

    if (isRealFirebase) {
      try {
        await setDoc(doc(db, "conversations", conversationId, "messages", messageObj.id), messageObj);
        // Update conversation summary
        const convRef = doc(db, "conversations", conversationId);
        await updateDoc(convRef, {
          lastMessage: text,
          lastMessageTime: messageObj.timestamp,
          status: sender === "bot" ? "replied" : "pending"
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `conversations/${conversationId}/messages/${messageObj.id}`);
      }
    }

    // Save locally always for robust state management
    const localMsgs: Message[] = JSON.parse(localStorage.getItem("whatsapp_saas_messages") || "[]");
    localMsgs.push(messageObj);
    localStorage.setItem("whatsapp_saas_messages", JSON.stringify(localMsgs));

    const localConvs: Conversation[] = JSON.parse(localStorage.getItem("whatsapp_saas_conversations") || "[]");
    const cIdx = localConvs.findIndex(c => c.id === conversationId);
    if (cIdx > -1) {
      localConvs[cIdx].lastMessage = text;
      localConvs[cIdx].lastMessageTime = messageObj.timestamp;
      localConvs[cIdx].status = sender === "bot" ? "replied" : "pending";
      localStorage.setItem("whatsapp_saas_conversations", JSON.stringify(localConvs));

      // Increment messages statistics
      const botId = localConvs[cIdx].botId;
      const localBots = JSON.parse(localStorage.getItem("whatsapp_saas_bots") || "[]");
      const bIdx = localBots.findIndex((b: Bot) => b.id === botId);
      if (bIdx > -1) {
        localBots[bIdx].totalMessages = (localBots[bIdx].totalMessages || 0) + 1;
        localStorage.setItem("whatsapp_saas_bots", JSON.stringify(localBots));
      }
    }

    return messageObj;
  },

  async createNewConversation(botId: string, customerName: string, customerPhone: string, firstMessage: string): Promise<Conversation> {
    const convId = "conv_" + Math.random().toString(36).substring(2, 11);
    const conv: Conversation = {
      id: convId,
      botId,
      customerName,
      customerPhone,
      lastMessage: firstMessage,
      lastMessageTime: new Date().toISOString(),
      status: "pending"
    };

    if (isRealFirebase) {
      try {
        await setDoc(doc(db, "conversations", convId), conv);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `conversations/${convId}`);
      }
    }

    // Local save
    const localConvs: Conversation[] = JSON.parse(localStorage.getItem("whatsapp_saas_conversations") || "[]");
    localConvs.unshift(conv);
    localStorage.setItem("whatsapp_saas_conversations", JSON.stringify(localConvs));

    // Store first message
    await this.sendMessage(convId, firstMessage, "customer");

    return conv;
  },

  // ----------------------------------------------------
  // SUBSCRIPTIONS SYSTEM
  // ----------------------------------------------------
  async getSubscription(userId: string): Promise<Subscription> {
    if (isRealFirebase) {
      try {
        const docSnap = await getDoc(doc(db, "subscriptions", userId));
        if (docSnap.exists()) {
          return docSnap.data() as Subscription;
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `subscriptions/${userId}`);
      }
    }

    const localSubs: Subscription[] = JSON.parse(localStorage.getItem("whatsapp_saas_subscriptions") || "[]");
    let sub = localSubs.find(s => s.userId === userId);
    if (!sub) {
      sub = {
        userId,
        plan: "starter",
        messagesUsed: 0,
        messageLimit: 1000,
        botLimit: 1,
        status: "active",
        updatedAt: new Date().toISOString()
      };
      localSubs.push(sub);
      localStorage.setItem("whatsapp_saas_subscriptions", JSON.stringify(localSubs));
    }
    return sub;
  },

  async updateSubscription(userId: string, plan: SubscriptionPlan): Promise<Subscription> {
    const limits = {
      starter: { messageLimit: 1000, botLimit: 1 },
      pro: { messageLimit: 10000, botLimit: 5 },
      business: { messageLimit: 999999, botLimit: 999 }
    };

    const newSub: Subscription = {
      userId,
      plan,
      messagesUsed: 0,
      messageLimit: limits[plan].messageLimit,
      botLimit: limits[plan].botLimit,
      status: "active",
      updatedAt: new Date().toISOString()
    };

    if (isRealFirebase) {
      try {
        await setDoc(doc(db, "subscriptions", userId), newSub);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `subscriptions/${userId}`);
      }
    }

    const localSubs: Subscription[] = JSON.parse(localStorage.getItem("whatsapp_saas_subscriptions") || "[]");
    const idx = localSubs.findIndex(s => s.userId === userId);
    if (idx > -1) {
      localSubs[idx] = newSub;
    } else {
      localSubs.push(newSub);
    }
    localStorage.setItem("whatsapp_saas_subscriptions", JSON.stringify(localSubs));
    return newSub;
  },

  // Increment user messages used counter
  async incrementMessageCount(userId: string): Promise<void> {
    if (isRealFirebase) {
      try {
        const subRef = doc(db, "subscriptions", userId);
        const subSnap = await getDoc(subRef);
        if (subSnap.exists()) {
          const current = subSnap.data() as Subscription;
          await updateDoc(subRef, {
            messagesUsed: (current.messagesUsed || 0) + 1,
            updatedAt: new Date().toISOString()
          });
        }
      } catch (error) {
        console.warn("Could not increment Firestore counters:", error.message);
      }
    }

    const localSubs: Subscription[] = JSON.parse(localStorage.getItem("whatsapp_saas_subscriptions") || "[]");
    const idx = localSubs.findIndex(s => s.userId === userId);
    if (idx > -1) {
      localSubs[idx].messagesUsed = (localSubs[idx].messagesUsed || 0) + 1;
      localSubs[idx].updatedAt = new Date().toISOString();
      localStorage.setItem("whatsapp_saas_subscriptions", JSON.stringify(localSubs));
    }
  },

  // ----------------------------------------------------
  // TELEMETRY & SYSTEM-WIDE ADMINISTRATIVE STATS
  // ----------------------------------------------------
  async getSystemWideAdminStats(): Promise<SystemStats> {
    const users = await this.getAllUsers();
    
    // Get all bots in localStorage
    const bots: Bot[] = JSON.parse(localStorage.getItem("whatsapp_saas_bots") || "[]");
    const subs: Subscription[] = JSON.parse(localStorage.getItem("whatsapp_saas_subscriptions") || "[]");
    
    // Sum total messages
    const systemMessagesTotal = bots.reduce((sum, b) => sum + (b.totalMessages || 0), 0);

    const activeSubscriptions: Record<string, number> = {
      starter: subs.filter(s => s.plan === "starter").length,
      pro: subs.filter(s => s.plan === "pro").length,
      business: subs.filter(s => s.plan === "business").length,
    };

    return {
      totalUsers: users.length,
      totalBots: bots.length,
      totalMessages: systemMessagesTotal,
      activeSubscriptions
    };
  }
};
