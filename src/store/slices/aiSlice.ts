import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChatMessage } from '../../types/ai.types';

export interface AIState {
  messages: ChatMessage[];
  isLoading: boolean;
  isStreaming: boolean;
  error: string | null;
  conversationId: string | null;
  inputText: string;
  suggestedPrompts: string[];
  hasUserSentMessage: boolean;
}

const initialState: AIState = {
  messages: [
    {
      id: 'm1',
      role: 'assistant',
      content: 'Hi! I can see you\'ve been crushing it. How can I help today?',
      timestamp: new Date().toISOString(),
      isStreaming: false
    }
  ],
  isLoading: false,
  isStreaming: false,
  error: null,
  conversationId: 'mock-conv-1',
  inputText: '',
  suggestedPrompts: [
    "What's my progress like?",
    "What should I eat today?",
    "How do I improve my bench press?",
    "Am I overtraining?",
    "Suggest a workout for tomorrow",
    "Show me my weakest muscle groups"
  ],
  hasUserSentMessage: false
};

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.messages.push(action.payload);
      if (action.payload.role === 'user') {
        state.hasUserSentMessage = true;
        state.isLoading = true;
      }
    },
    setStreaming: (state, action: PayloadAction<boolean>) => {
      state.isStreaming = action.payload;
      if (!action.payload) {
        state.isLoading = false;
      }
    },
    updateLastMessage: (state, action: PayloadAction<string>) => {
      const lastMsg = state.messages[state.messages.length - 1];
      if (lastMsg && lastMsg.role === 'assistant') {
        lastMsg.content = action.payload;
      }
    },
    setInputText: (state, action: PayloadAction<string>) => {
      state.inputText = action.payload;
    }
  }
});

export const { addMessage, setStreaming, updateLastMessage, setInputText } = aiSlice.actions;
export default aiSlice.reducer;
