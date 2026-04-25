# Milestone 5 — AI Assistant Screen

> **Duration:** Week 5–6  
> **Goal:** Build a conversational AI coaching assistant that can answer questions about the user's workout history, nutrition, progress, and provide personalized fitness advice — powered by an LLM API.

---

## 🎯 Objectives

- [ ] Chat UI (message bubbles, timestamps)
- [ ] AI typing indicator
- [ ] Context injection (user's workout + nutrition data)
- [ ] Suggested quick prompts
- [ ] AI response streaming support
- [ ] Conversation history (persisted per user)
- [ ] AI model integration (Claude / OpenAI)
- [ ] "What's my progress like?" starter flow

---

## 📦 New Dependencies

```bash
# Markdown rendering for AI responses
npm install react-native-markdown-display

# Haptics feedback
npm install expo-haptics
# or
npm install react-native-haptic-feedback

# Keyboard-aware scroll
npm install react-native-keyboard-controller
# or
npm install react-native-keyboard-aware-scroll-view
```

---

## 🗂️ File Structure — This Milestone

```
src/
├── screens/
│   └── ai/
│       └── AIAssistantScreen.tsx       ← Main chat screen
├── components/
│   └── ai/
│       ├── ChatBubble.tsx              ← Single message bubble
│       ├── TypingIndicator.tsx         ← Animated "..." dots
│       ├── QuickPromptChips.tsx        ← Suggested question pills
│       ├── ChatInput.tsx               ← Message input + send button
│       ├── AIAvatar.tsx                ← Robot avatar for AI messages
│       └── ContextBanner.tsx          ← "Using your data" banner
├── store/
│   └── slices/
│       └── aiSlice.ts
├── services/
│   └── ai.service.ts                  ← LLM API calls
├── hooks/
│   └── useAIChat.ts
└── types/
    └── ai.types.ts
```

---

## 🎨 Screen Layout

```
┌────────────────────────────────────────┐
│  🤖 AI Assistant                  ⚙️   │  ← Header
├────────────────────────────────────────┤
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ 🤖  Hi Michael! I can see        │  │  ← AI bubble
│  │     you've been crushing it.     │  │
│  │     How can I help today?        │  │
│  └──────────────────────────────────┘  │
│                                        │
│           ╔══════════════════════╗     │
│           ║ What's my progress  ║     │  ← User bubble
│           ║ like?               ║     │
│           ╚══════════════════════╝     │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ 🤖  Great question! Here's      │  │
│  │     your week at a glance:      │  │
│  │                                 │  │
│  │  • Total Volume: 12,500 kg      │  │
│  │  • Best Lift: 50 kg × 8 reps   │  │
│  │  • Calories avg: 1,850 kcal    │  │
│  │                                 │  │
│  │  You're on track for your      │  │
│  │  strength goals! 💪            │  │
│  └──────────────────────────────────┘  │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │ 🤖  ● ● ●  (typing)            │  │  ← Typing indicator
│  └──────────────────────────────────┘  │
│                                        │
│  Quick Prompts:                        │
│  [What should I eat today?]            │
│  [How do I improve my bench?]          │
│  [Am I overtraining?]                  │
│                                        │
├────────────────────────────────────────┤
│  [Ask anything about your fitness...]  │  ← Input bar
│                                  [➤]  │
└────────────────────────────────────────┘
```

---

## 🧩 Component Details

### `ChatBubble`

```ts
interface ChatBubbleProps {
  message: ChatMessage;
  isUser: boolean;
  showAvatar?: boolean;
}
```

**User bubble:** right-aligned, blue/navy background, white text  
**AI bubble:** left-aligned, dark card background, with robot avatar, supports Markdown rendering

---

### `TypingIndicator`

Three animated dots that pulse in sequence (dot 1 → 2 → 3 → repeat).  
Appears in an AI bubble when the API is streaming.

```ts
// Uses Reanimated loop animation
const dotAnimation = useSharedValue(0);
// Staggered delay: dot1: 0ms, dot2: 150ms, dot3: 300ms
```

---

### `QuickPromptChips`

```ts
interface QuickPromptChipsProps {
  prompts: string[];
  onSelect: (prompt: string) => void;
}
```

Horizontal scroll row of pill-shaped buttons. Auto-hides after the user sends their first message.

**Default quick prompts:**
- "What's my progress like?"
- "What should I eat today?"
- "How do I improve my bench press?"
- "Am I overtraining?"
- "Suggest a workout for tomorrow"
- "Show me my weakest muscle groups"

---

### `ChatInput`

```ts
interface ChatInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  isLoading: boolean;
  placeholder?: string;
}
```

- Multi-line input, expands up to 4 lines
- Send button disabled when empty or loading
- Send button pulses during streaming

---

## 🤖 AI Service (`ai.service.ts`)

```ts
interface AIRequestPayload {
  messages: ChatMessage[];
  userContext: UserContext;
}

interface UserContext {
  name: string;
  recentWorkouts: WorkoutSummary[];     // last 7 days
  todayNutrition: DailyNutrition;
  weeklyVolume: number;
  bestLifts: Record<string, { weightKg: number; reps: number }>;
  goals: string[];
}

class AIService {
  // Send message with full context, returns response text
  async sendMessage(payload: AIRequestPayload): Promise<string>

  // Streaming version - calls onChunk for each token
  async sendMessageStream(
    payload: AIRequestPayload,
    onChunk: (text: string) => void,
    onComplete: () => void,
    onError: (err: Error) => void
  ): Promise<void>
}
```

**System Prompt Template:**
```
You are FitSense AI, a personal fitness coach for {{userName}}.

The user's current data:
- Weekly lifting volume: {{weeklyVolume}} kg
- Today's calories: {{consumed}}/{{goal}} kcal  
- Protein: {{protein}}g, Carbs: {{carbs}}g, Fat: {{fat}}g
- Recent workouts: {{recentWorkouts}}
- Personal bests: {{bestLifts}}
- Fitness goals: {{goals}}

Provide concise, motivating, and data-driven fitness advice. 
Use their actual stats when relevant. Keep responses under 200 words unless asked for detail.
```

---

## 📊 Data Types (`ai.types.ts`)

```ts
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
```

---

## 🗃️ State Shape (`aiSlice.ts`)

```ts
interface AIState {
  messages: ChatMessage[];
  isLoading: boolean;
  isStreaming: boolean;
  error: string | null;
  conversationId: string | null;
  inputText: string;
  suggestedPrompts: string[];
  hasUserSentMessage: boolean;
}
```

---

## 🔄 Chat Flow

```
User types message
        │
        ▼
Message appended to messages[] with role: 'user'
        │
        ▼
Assemble UserContext from Redux store
(workouts, nutrition, stats)
        │
        ▼
Send to AI API (streaming preferred)
        │
        ▼
Streaming: append partial AI message,
update content on each chunk
        │
        ▼
isStreaming = false on completion
        │
        ▼
Save conversation to backend
        │
        ▼
Show updated message list
```

---

## 🔗 API Endpoints (AI)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/ai/chat` | Send message, get response |
| GET | `/ai/conversations` | List past conversations |
| GET | `/ai/conversations/:id` | Get conversation history |
| DELETE | `/ai/conversations/:id` | Clear a conversation |
| POST | `/ai/conversations/:id/reset` | Start fresh context |

> **Note:** The `/ai/chat` endpoint is a proxy on your backend that calls the LLM provider (Anthropic Claude or OpenAI). Never expose LLM API keys in the mobile app.

---

## ✅ Acceptance Criteria

- [ ] Chat screen renders correctly with message history
- [ ] Quick prompt chips are shown on first open
- [ ] Chips disappear after first user message
- [ ] User messages appear right-aligned with blue background
- [ ] AI messages appear left-aligned with robot avatar
- [ ] Typing indicator shows during AI processing
- [ ] AI response references actual user data (volume, calories, etc.)
- [ ] Markdown in AI responses renders correctly (bullets, bold)
- [ ] Send button is disabled while loading
- [ ] Conversation is persisted and reloaded on re-open
- [ ] Error state shown gracefully if AI API fails

---

*← [Milestone 4](./MILESTONE_4_COMMUNITY.md) | [Milestone 6 →](./MILESTONE_6_ACTIVITY.md)*
