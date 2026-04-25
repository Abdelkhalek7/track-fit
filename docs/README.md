# 💪 FitSense — AI-Powered Fitness & Nutrition App

> A React Native mobile application that combines real-time workout tracking, nutrition logging, community engagement, and an AI assistant into one seamless fitness experience.

---

## 📱 App Overview

FitSense is a sensor-connected fitness companion that tracks your workouts in real time, monitors your nutrition, connects you with a fitness community, and provides AI-driven coaching — all from your phone.

### Key Features

| Feature | Description |
|---|---|
| 🏋️ Workout Tracker | Real-time rep counting, range of motion, tempo & form feedback |
| 🥗 Nutrition Logger | Caloric intake tracking, macronutrient breakdown, meal logging |
| 👥 Community | Social feed, PR sharing, likes & comments |
| 🤖 AI Assistant | Conversational AI coach for progress insights & recommendations |
| 📊 Activity | Weekly/monthly lifting volume charts, exercise history |
| 🔐 Auth | Secure login & registration with profile management |

---

## 🗂️ Project Structure

```
FitSense/
├── src/
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.tsx
│   │   │   └── SignupScreen.tsx
│   │   ├── workout/
│   │   │   └── WorkoutScreen.tsx
│   │   ├── nutrition/
│   │   │   └── NutritionScreen.tsx
│   │   ├── community/
│   │   │   └── CommunityScreen.tsx
│   │   ├── ai/
│   │   │   └── AIAssistantScreen.tsx
│   │   └── activity/
│   │       └── ActivityScreen.tsx
│   ├── components/
│   │   ├── common/
│   │   ├── workout/
│   │   ├── nutrition/
│   │   ├── community/
│   │   └── activity/
│   ├── navigation/
│   │   ├── AppNavigator.tsx
│   │   ├── AuthNavigator.tsx
│   │   └── TabNavigator.tsx
│   ├── store/
│   │   ├── slices/
│   │   └── index.ts
│   ├── services/
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   ├── sensor.ts
│   │   └── ai.ts
│   ├── hooks/
│   ├── utils/
│   ├── constants/
│   └── types/
├── assets/
├── docs/
│   ├── MILESTONE_1_SETUP_AUTH.md
│   ├── MILESTONE_2_WORKOUT.md
│   ├── MILESTONE_3_NUTRITION.md
│   ├── MILESTONE_4_COMMUNITY.md
│   ├── MILESTONE_5_AI_ASSISTANT.md
│   └── MILESTONE_6_ACTIVITY.md
└── README.md
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native (Expo / bare) |
| Language | TypeScript |
| Navigation | React Navigation v6 (Stack + Bottom Tabs) |
| State Management | Redux Toolkit + RTK Query |
| UI Components | Custom + React Native Paper |
| Charts | Victory Native / react-native-gifted-charts |
| Animations | React Native Reanimated 3 |
| Forms | React Hook Form + Zod |
| Auth | JWT via REST API / Firebase Auth |
| Sensor Comms | BLE via react-native-ble-plx |
| AI API | Anthropic Claude API / OpenAI |
| Storage | MMKV (local), AsyncStorage (fallback) |
| HTTP Client | Axios + RTK Query |
| Testing | Jest + React Native Testing Library |

---

## 🗺️ Milestone Roadmap

| Milestone | Focus Area | Est. Duration |
|---|---|---|
| [M1 — Setup & Auth](./MILESTONE_1_SETUP_AUTH.md) | Project bootstrap, login, signup | Week 1 |
| [M2 — Workout](./MILESTONE_2_WORKOUT.md) | Workout tracking, sensor, motion chart | Week 2–3 |
| [M3 — Nutrition](./MILESTONE_3_NUTRITION.md) | Calorie tracking, meal logging, macros | Week 3–4 |
| [M4 — Community](./MILESTONE_4_COMMUNITY.md) | Social feed, posts, likes, comments | Week 4–5 |
| [M5 — AI Assistant](./MILESTONE_5_AI_ASSISTANT.md) | AI chat, progress insights | Week 5–6 |
| [M6 — Activity](./MILESTONE_6_ACTIVITY.md) | Charts, history, lifting volume | Week 6–7 |
| [M7 — Planner](./MILESTONE_7_PLANNER.md) | Calendar, templates, overload engine | Week 7–9 |

---

## 🎨 Design System

### Color Palette

```ts
export const Colors = {
  background:    '#0D1117',   // Deep navy background
  surface:       '#161B27',   // Card/panel background
  surfaceAlt:    '#1C2333',   // Elevated card
  primary:       '#3B82F6',   // Blue accent (buttons, highlights)
  success:       '#22C55E',   // Green (good status, high protein)
  danger:        '#EF4444',   // Red (failure, alerts, CTA button)
  warning:       '#F59E0B',   // Orange (moderate states)
  textPrimary:   '#FFFFFF',
  textSecondary: '#94A3B8',
  textMuted:     '#475569',
  border:        '#1E2A3A',
  chartBlue:     '#60A5FA',
  chartGreen:    '#4ADE80',
  chartOrange:   '#FB923C',
};
```

### Typography

```ts
export const Typography = {
  heroNumber:  { fontSize: 48, fontWeight: '700' },
  heading1:    { fontSize: 22, fontWeight: '700' },
  heading2:    { fontSize: 18, fontWeight: '600' },
  body:        { fontSize: 14, fontWeight: '400' },
  caption:     { fontSize: 12, fontWeight: '400' },
  label:       { fontSize: 11, fontWeight: '600', letterSpacing: 0.8 },
};
```

### Bottom Tab Bar Icons

| Tab | Icon | Active Color |
|---|---|---|
| Workout | dumbbell | `#3B82F6` |
| Nutrition | fork-knife | `#22C55E` |
| Community | users | `#3B82F6` |
| AI Assistant | robot | `#3B82F6` |
| Activity | bar-chart | `#3B82F6` |

---

## 🚀 Getting Started

```bash
# Clone the repo
git clone https://github.com/yourname/fitsense.git
cd fitsense

# Install dependencies
npm install
# or
yarn install

# iOS
npx pod-install
npx react-native run-ios

# Android
npx react-native run-android
```

---

## 📄 Documentation

Each milestone has a dedicated doc file in `/docs`:

- [`MILESTONE_1_SETUP_AUTH.md`](./MILESTONE_1_SETUP_AUTH.md)
- [`MILESTONE_2_WORKOUT.md`](./MILESTONE_2_WORKOUT.md)
- [`MILESTONE_3_NUTRITION.md`](./MILESTONE_3_NUTRITION.md)
- [`MILESTONE_4_COMMUNITY.md`](./MILESTONE_4_COMMUNITY.md)
- [`MILESTONE_5_AI_ASSISTANT.md`](./MILESTONE_5_AI_ASSISTANT.md)
- [`MILESTONE_6_ACTIVITY.md`](./MILESTONE_6_ACTIVITY.md)
- [`MILESTONE_7_PLANNER.md`](./MILESTONE_7_PLANNER.md)

---

*Built with ❤️ using React Native & TypeScript*
