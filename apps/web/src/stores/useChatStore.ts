import { create } from 'zustand';

export interface Message {
  id: string;
  userId: string;
  username: string;
  avatar: string;
  content: string;
  messageType: 'user' | 'ai' | 'system';
  timestamp: Date;
  citations?: string[];
}

interface ChatState {
  currentRoomId: string | null;
  messages: Record<string, Message[]>;
  isConnected: boolean;
  isAiResponding: boolean;
  
  setCurrentRoom: (roomId: string) => void;
  addMessage: (roomId: string, message: Message) => void;
  setMessages: (roomId: string, messages: Message[]) => void;
  setConnected: (connected: boolean) => void;
  setAiResponding: (responding: boolean) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  currentRoomId: 'general-study-room',
  messages: {
    'general-study-room': [
      {
        id: '1',
        userId: 'user2',
        username: 'jane_smith',
        avatar: 'JS',
        content: 'Welcome to the General Study room! Let\'s discuss John 3:16.',
        messageType: 'user',
        timestamp: new Date(Date.now() - 120000),
      },
      {
        id: '2',
        userId: 'user1',
        username: 'john_doe',
        avatar: 'JD',
        content: 'Great topic! I\'ve been studying that passage this week.',
        messageType: 'user',
        timestamp: new Date(Date.now() - 60000),
      },
    ],
    'new-testament-room': [],
  },
  isConnected: false,
  isAiResponding: false,

  setCurrentRoom: (roomId) => set({ currentRoomId: roomId }),
  
  addMessage: (roomId, message) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [roomId]: [...(state.messages[roomId] || []), message],
      },
    })),
  
  setMessages: (roomId, messages) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [roomId]: messages,
      },
    })),
  
  setConnected: (connected) => set({ isConnected: connected }),
  
  setAiResponding: (responding) => set({ isAiResponding: responding }),
}));
