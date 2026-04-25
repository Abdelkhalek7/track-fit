export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isStreaming?: boolean;
}

export interface Conversation {
  id: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface UserContext {
  name: string;
  recentWorkouts?: any[];
  todayNutrition?: any;
  weeklyVolume: number;
  bestLifts: Record<string, { weightKg: number; reps: number }>;
  goals: string[];
}
