import { create } from "zustand";

interface Message {
  id: string;
  type: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  metadata?: {
    questions?: string[];
    strategies?: Strategy[];
  };
}

interface Strategy {
  id: string;
  name: string;
  description: string;
  estimated_duration: number;
  effectiveness_score: number;
  steps: string[];
}

interface InterventionSession {
  session_id: string;
  strategy_id: string;
  status: string;
  current_step: number;
  total_steps: number;
}

interface ChatState {
  messages: Message[];
  isTyping: boolean;
  currentSession: InterventionSession | null;
  selectedStrategy: Strategy | null;
  addMessage: (message: Omit<Message, "id" | "timestamp">) => void;
  setTyping: (isTyping: boolean) => void;
  setSession: (session: InterventionSession | null) => void;
  setStrategy: (strategy: Strategy | null) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isTyping: false,
  currentSession: null,
  selectedStrategy: null,

  addMessage: (message) =>
    set((state) => ({
      messages: [
        ...state.messages,
        {
          ...message,
          id: Math.random().toString(36).substring(2, 11),
          timestamp: new Date(),
        },
      ],
    })),

  setTyping: (isTyping) => set({ isTyping }),
  setSession: (currentSession) => set({ currentSession }),
  setStrategy: (selectedStrategy) => set({ selectedStrategy }),
  clearMessages: () => set({ messages: [] }),
}));
