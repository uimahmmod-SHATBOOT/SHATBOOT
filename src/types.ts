export type UserRole = "user" | "admin";
export type UserStatus = "active" | "suspended";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export type SubscriptionPlan = "starter" | "pro" | "business";

export interface Subscription {
  userId: string;
  plan: SubscriptionPlan;
  messagesUsed: number;
  messageLimit: number;
  botLimit: number;
  status: "active" | "cancelled" | "expired";
  updatedAt: string;
}

export interface Bot {
  id: string;
  name: string;
  businessDescription: string;
  personality: string;
  customPrompt: string;
  ownerId: string;
  createdAt: string;
  phoneInput: string;
  isActive: boolean;
  totalMessages: number;
}

export interface Conversation {
  id: string;
  botId: string;
  customerName: string;
  customerPhone: string;
  lastMessage: string;
  lastMessageTime: string;
  status: "replied" | "pending";
}

export interface Message {
  id: string;
  conversationId: string;
  text: string;
  sender: "bot" | "customer";
  timestamp: string;
}

export interface SystemStats {
  totalUsers: number;
  totalBots: number;
  totalMessages: number;
  activeSubscriptions: Record<string, number>;
}
