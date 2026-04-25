# Milestone 1 — Project Setup & Authentication

> **Duration:** Week 1  
> **Goal:** Bootstrap the React Native project with TypeScript, configure navigation, implement Login and Signup screens, and set up global state management.

---

## 🎯 Objectives

- [ ] Initialize React Native project with TypeScript
- [ ] Configure folder structure and path aliases
- [ ] Set up React Navigation (Stack + Bottom Tabs)
- [ ] Implement Login screen
- [ ] Implement Signup screen
- [ ] Integrate Redux Toolkit + RTK Query
- [ ] Create auth slice (token storage, user state)
- [ ] API service layer skeleton
- [ ] Apply global design tokens (colors, typography, spacing)

---

## 📦 Dependencies to Install

```bash
# Navigation
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context

# State Management
npm install @reduxjs/toolkit react-redux

# Forms & Validation
npm install react-hook-form zod @hookform/resolvers

# Secure Storage
npm install react-native-mmkv
# or
npm install @react-native-async-storage/async-storage

# HTTP
npm install axios

# Icons
npm install react-native-vector-icons
# or
npm install @expo/vector-icons   # if using Expo

# Utilities
npm install date-fns
```

---

## 🗂️ File Structure — This Milestone

```
src/
├── constants/
│   ├── colors.ts
│   ├── typography.ts
│   └── spacing.ts
├── types/
│   ├── auth.types.ts
│   └── navigation.types.ts
├── navigation/
│   ├── AppNavigator.tsx       ← Root navigator (Auth vs Main)
│   ├── AuthNavigator.tsx      ← Stack: Login → Signup
│   └── TabNavigator.tsx       ← Bottom tabs (placeholder screens)
├── store/
│   ├── index.ts               ← Redux store
│   ├── slices/
│   │   └── authSlice.ts
│   └── api/
│       └── baseApi.ts         ← RTK Query base
├── services/
│   └── auth.service.ts
├── hooks/
│   └── useAuth.ts
├── screens/
│   └── auth/
│       ├── LoginScreen.tsx
│       └── SignupScreen.tsx
└── components/
    └── common/
        ├── AppButton.tsx
        ├── AppInput.tsx
        ├── AppText.tsx
        └── ScreenWrapper.tsx
```

---

## 🎨 Screens

### Login Screen

**Layout:**
```
┌─────────────────────────────┐
│                             │
│       [App Logo / Name]     │
│       FitSense              │
│                             │
│   ┌─────────────────────┐   │
│   │  Email              │   │
│   └─────────────────────┘   │
│   ┌─────────────────────┐   │
│   │  Password       👁  │   │
│   └─────────────────────┘   │
│                             │
│        Forgot Password?     │
│                             │
│   ┌─────────────────────┐   │
│   │      LOG IN         │   │  ← Primary CTA (red/blue)
│   └─────────────────────┘   │
│                             │
│   ─────────── or ───────── │
│                             │
│   Don't have an account?   │
│        Sign Up              │
└─────────────────────────────┘
```

**Fields & Validation:**

| Field | Type | Validation |
|---|---|---|
| Email | email input | required, valid email format |
| Password | password input | required, min 8 chars |

**Actions:**
- `LOG IN` → POST `/auth/login` → save token → navigate to MainTabs
- `Sign Up` → navigate to `SignupScreen`
- `Forgot Password` → navigate to `ForgotPasswordScreen` *(optional M1+)*

---

### Signup Screen

**Layout:**
```
┌─────────────────────────────┐
│  ← Back                     │
│                             │
│    Create Your Account      │
│    Start your fitness       │
│    journey today            │
│                             │
│   ┌─────────────────────┐   │
│   │  Full Name          │   │
│   └─────────────────────┘   │
│   ┌─────────────────────┐   │
│   │  Email              │   │
│   └─────────────────────┘   │
│   ┌─────────────────────┐   │
│   │  Password       👁  │   │
│   └─────────────────────┘   │
│   ┌─────────────────────┐   │
│   │  Confirm Password 👁│   │
│   └─────────────────────┘   │
│                             │
│   [Gender] [Age] [Weight]   │  ← Optional onboarding row
│                             │
│   ┌─────────────────────┐   │
│   │    CREATE ACCOUNT   │   │
│   └─────────────────────┘   │
│                             │
│   Already have an account?  │
│        Log In               │
└─────────────────────────────┘
```

**Fields & Validation:**

| Field | Type | Validation |
|---|---|---|
| Full Name | text | required, min 2 chars |
| Email | email | required, valid format |
| Password | password | required, min 8 chars |
| Confirm Password | password | must match password |
| Gender | select (optional) | Male / Female / Other |
| Age | number (optional) | 13–100 |
| Weight | number (optional) | kg or lbs |

---

## 🔧 Implementation Details

### Auth Slice (`authSlice.ts`)

```ts
interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

// Actions
login(credentials)
signup(userData)
logout()
refreshToken()
setUser(user)
```

### User Type (`auth.types.ts`)

```ts
export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  age?: number;
  weight?: number;
  gender?: 'male' | 'female' | 'other';
  dailyCalorieGoal?: number;
  createdAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload extends LoginPayload {
  name: string;
  age?: number;
  weight?: number;
  gender?: string;
}
```

### Navigation Types (`navigation.types.ts`)

```ts
export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Workout: undefined;
  Nutrition: undefined;
  Community: undefined;
  AIAssistant: undefined;
  Activity: undefined;
};
```

### AppNavigator Logic

```ts
// Show AuthNavigator if no token, MainTabs if authenticated
const token = useSelector(selectToken);

return (
  <NavigationContainer>
    {token ? <TabNavigator /> : <AuthNavigator />}
  </NavigationContainer>
);
```

---

## 🧩 Reusable Components

### `AppButton`
```ts
interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}
```

### `AppInput`
```ts
interface AppInputProps {
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  error?: string;
  icon?: string;
}
```

---

## ✅ Acceptance Criteria

- [ ] App launches and shows Login screen when unauthenticated
- [ ] All form fields validate correctly and show error messages
- [ ] Successful login stores JWT and navigates to tab bar
- [ ] Successful signup creates user and auto-logs in
- [ ] Bottom tab bar renders with 5 placeholder screens
- [ ] App persists login state across restarts (token in MMKV)
- [ ] Logout clears token and returns to Login screen
- [ ] Design matches dark navy theme from mockups

---

## 🔗 API Endpoints (Auth)

| Method | Endpoint | Body | Response |
|---|---|---|---|
| POST | `/auth/login` | `{email, password}` | `{token, refreshToken, user}` |
| POST | `/auth/signup` | `{name, email, password, ...}` | `{token, refreshToken, user}` |
| POST | `/auth/logout` | — | `{success}` |
| POST | `/auth/refresh` | `{refreshToken}` | `{token}` |
| GET | `/auth/me` | — | `{user}` |

---

*Next: [Milestone 2 — Workout Screen →](./MILESTONE_2_WORKOUT.md)*
