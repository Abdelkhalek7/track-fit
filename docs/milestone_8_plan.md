# Milestone 8: Workout Split Onboarding Flow

> **Project:** Fitness Tracking Mobile App (React Native + Expo)
> **Milestone:** 8
> **Status:** 🟡 Planning
> **Estimated Effort:** ~13–18 dev days
> **Target Platforms:** iOS & Android

---

## Table of Contents

1. [Feature Overview & Goals](#1-feature-overview--goals)
2. [Enhanced UI/UX Flow](#2-enhanced-uiux-flow)
3. [Component Architecture](#3-component-architecture)
4. [Data Structure / Schema](#4-data-structure--schema)
5. [State Management Strategy](#5-state-management-strategy)
6. [Edge Cases & Error Handling](#6-edge-cases--error-handling)
7. [Task Breakdown](#7-task-breakdown)
8. [Open Questions & Future Considerations](#8-open-questions--future-considerations)

---

## 1. Feature Overview & Goals

### Summary

Milestone 8 introduces the **Workout Split Onboarding Flow** — a first-time-use (FTU) wizard that activates the moment a new user navigates to the **Workout** tab. Its purpose is to guide users through configuring their personal training structure before they ever log a single rep.

Without this flow, the Workout tab is an empty, meaningless surface. With it, every subsequent screen — workout logging, history, progress charts — has a personalized context to anchor to.

### Goals

| # | Goal | Success Metric |
|---|------|----------------|
| G1 | Reduce "blank slate" drop-off on the Workout tab | ≥ 80% of new users complete the full flow |
| G2 | Capture a user's training structure accurately | Split + all workout days + ≥ 1 exercise per day saved on completion |
| G3 | Make the flow feel fast and lightweight | Median completion time < 4 minutes |
| G4 | Allow recovery from interruption | Partially saved drafts are resumed, not restarted |
| G5 | Support all common training patterns | Cover 5 preset splits + open-ended custom split |

### Non-Goals (Out of Scope for M8)

- Editing a split post-onboarding (covered in a future "Manage Split" milestone)
- AI-generated or recommended splits
- Logging or tracking workouts (separate feature)
- Social/sharing features

---

## 2. Enhanced UI/UX Flow

### 2.1 Entry Point Logic

```
User opens "Workout" tab
        │
        ▼
Has user completed split onboarding?
   (check: AsyncStorage / DB flag `splitOnboardingComplete`)
        │
   ┌────┴────┐
  YES        NO
   │          │
   ▼          ▼
Show       Show Gate Screen
Workout    (Step 0 — Welcome)
Dashboard
```

The gate check should be near-instant (local flag). The onboarding stack is rendered as a **full-screen modal** over the main tab navigator so the back gesture is suppressed and context is preserved.

---

### 2.2 Step 0 — Welcome / Gate Screen

**Purpose:** Soft introduction; sets expectations; provides an escape hatch.

**UI Elements:**
- Full-screen illustration or Lottie animation (e.g., a dumbbell or calendar graphic)
- Headline: _"Let's build your training plan"_
- Subheadline: _"This takes about 2 minutes. You can always edit it later."_
- Primary CTA button: **"Get Started"**
- Secondary link: **"Skip for now"** → navigates to an empty Workout dashboard with a persistent banner prompting setup

**UX Notes:**
- If a draft exists (incomplete previous session), replace primary CTA with **"Continue Setup"** and show a subtle badge: _"You were on Step 2 of 4"_
- "Skip for now" should not permanently dismiss; the banner re-appears each session until setup is complete

---

### 2.3 Step 1 — Split Selection

**Purpose:** The user chooses the macro structure of their weekly training.

**Progress Indicator:** Step 1 of 4 (top progress bar, 25% filled)

**Preset Splits Offered:**

| Split Name | Days/Week | Description |
|---|---|---|
| Push / Pull / Legs (PPL) | 6 | Chest/Shoulders/Tris → Back/Bis → Legs, repeated |
| Upper / Lower | 4 | Upper body alternating with lower body |
| Full Body | 3 | Full-body sessions 3× per week |
| Bro Split (5-Day) | 5 | One muscle group per day |
| Arnold Split | 6 | Chest+Back / Shoulders+Arms / Legs, twice weekly |
| Custom Split | Variable | User defines days and names |

**UI Elements:**
- Section header: _"How do you train?"_
- Scrollable list of `SplitCard` components (see §3)
- Each card shows: split name, icon/badge, days-per-week pill, 1-line description
- Selected card gets an accent-color border + checkmark
- A short info tooltip (ⓘ) per card expands to a 2-line explanation for beginners
- "Custom Split" card is visually distinct (dashed border + pencil icon)
- Sticky bottom bar: **"Next →"** button (disabled until a selection is made)

**UX Notes:**
- Only one split can be active at a time (single-select)
- Tapping an already-selected card deselects it (button returns to disabled state)
- Haptic feedback on selection (`expo-haptics` — `impactAsync(Light)`)

---

### 2.4 Step 2 — Workout Day Assignment

**Purpose:** Map the split's workouts to actual days of the week and allow the user to label each day.

**Progress Indicator:** Step 2 of 4 (50% filled)

**For Preset Splits:**
- Show the 7-day week grid (Mon–Sun) as a horizontal scroll or vertical list
- Preset splits pre-populate a suggested schedule (e.g., PPL auto-fills Mon–Sat, Sunday = Rest)
- User can drag-and-drop workout labels onto different days or tap a day to reassign
- Each day slot shows a pill: either a coloured workout label (e.g., "Push A") or a greyed-out **"Rest"** pill

**For Custom Split:**
- User first defines how many workout days per week (stepper: 1–7)
- For each workout day, user types a custom name (e.g., "Chest & Tris", "Cardio") — character limit: 30
- Remaining days default to Rest; user can toggle any day between Workout and Rest

**Rest Day Handling:**
- Every unassigned day is implicitly a Rest day
- Users can explicitly mark a day as Rest by tapping the slot → Rest is shown as a distinct visual state (grey, moon icon)
- At least 1 workout day must be assigned to proceed

**UI Elements:**
- `WeekDayGrid` component: 7 columns, tap-to-assign
- `WorkoutDayPill` in two states: assigned (coloured) / rest (grey)
- For custom: an `EditableWorkoutLabel` inline text field per day
- Reorder handle icon on each workout day (react-native-reanimated drag)
- Bottom: **"← Back"** | **"Next →"** (disabled until ≥ 1 workout day is assigned)

**UX Notes:**
- Changes in Step 2 do **not** invalidate Step 3 progress unless the number of workout days changes. If a workout day is removed, any exercises already added to it are discarded with a warning dialog.

---

### 2.5 Step 3 — Exercise Selection per Workout Day

**Purpose:** Populate each workout day with specific exercises.

**Progress Indicator:** Step 3 of 4 (75% filled)

**Sub-Navigation:**
- Horizontal tab bar at the top showing each workout day name (e.g., Push A / Pull A / Legs A / …)
- Active tab is highlighted; completed tabs (≥ 1 exercise added) show a ✓ badge
- User can swipe between tabs or tap

**Master Exercise List:**
- Searchable + filterable flat list of common exercises
- Categorised by primary muscle group: Chest, Back, Shoulders, Arms, Legs, Core, Cardio
- Each `ExerciseListItem` shows: name, primary muscle chip, equipment icon (barbell / dumbbell / machine / bodyweight / cable)

**Filtering:**
- Filter drawer or horizontal filter chips: by muscle group, by equipment type
- Search bar with debounce (300ms) — searches exercise name
- "Favourites" filter tab (pinned exercises from previous workouts, if any)

**Adding Exercises:**
- Tap an exercise → it moves to a "Selected" section at the top of the list (or a bottom drawer) with a filled checkmark
- Tap again to deselect
- Drag handle on selected exercises to reorder within the workout day
- Each workout day must have **at least 1 exercise** before the overall flow can be completed (soft validation — warning, not a hard block)

**Custom Exercise:**
- "Add Custom Exercise" button at the bottom of the list
- Opens a bottom sheet: Name (required), Primary Muscle (required), Equipment (optional), Notes (optional)
- Custom exercises are saved to the user's personal exercise library

**UI Elements:**
- `ExerciseSearchBar` with debounce
- `FilterChipRow` (horizontal scroll)
- `ExerciseListItem` (name, muscle chip, equipment icon, add/remove toggle)
- `SelectedExercisesList` (draggable, reorderable)
- `AddCustomExerciseSheet` (bottom sheet)
- Sticky bottom bar: **"← Back"** | **"Finish Setup →"**

---

### 2.6 Step 4 — Review & Confirm

**Purpose:** Give the user a final summary before committing the plan to storage.

**Progress Indicator:** Step 4 of 4 (100% filled)

**UI Elements:**
- Headline: _"Here's your plan"_
- Accordion or expandable list per workout day: day name → list of exercises
- Rest days shown as collapsed greyed-out rows
- Edit icon (pencil) on each day → deep-links back to Step 3 on that day's tab
- Primary CTA: **"Save & Start Training"**
- Secondary: **"← Back"**

**On Save:**
- Show a brief success animation (Lottie confetti or checkmark)
- Set `splitOnboardingComplete = true` in storage
- Dismiss the modal
- Navigate to the fully populated Workout Dashboard

---

### 2.7 Navigation Flow Summary

```
[Gate Screen]
     │ Get Started / Continue
     ▼
[Step 1: Split Selection]
     │ Next
     ▼
[Step 2: Day Assignment]
     │ Next
     ▼
[Step 3: Exercise Selection]  ←──────────────────┐
     │ Finish Setup                               │
     ▼                                            │
[Step 4: Review & Confirm]  ── Edit Day ─────────┘
     │ Save & Start Training
     ▼
[Workout Dashboard]
```

---

## 3. Component Architecture

### 3.1 Screen Components (Pages)

```
src/
└── features/
    └── onboarding/
        └── split/
            ├── screens/
            │   ├── SplitGateScreen.tsx          # Step 0
            │   ├── SplitSelectionScreen.tsx     # Step 1
            │   ├── DayAssignmentScreen.tsx      # Step 2
            │   ├── ExerciseSelectionScreen.tsx  # Step 3
            │   └── SplitReviewScreen.tsx        # Step 4
            ├── components/
            │   ├── SplitCard.tsx
            │   ├── WeekDayGrid.tsx
            │   ├── WorkoutDayPill.tsx
            │   ├── EditableWorkoutLabel.tsx
            │   ├── ExerciseSearchBar.tsx
            │   ├── FilterChipRow.tsx
            │   ├── ExerciseListItem.tsx
            │   ├── SelectedExercisesList.tsx
            │   ├── AddCustomExerciseSheet.tsx
            │   ├── OnboardingProgressBar.tsx
            │   └── OnboardingBottomBar.tsx
            ├── hooks/
            │   ├── useSplitOnboarding.ts        # Orchestrator hook
            │   ├── useExerciseSearch.ts         # Search + filter logic
            │   └── useDraftPersistence.ts       # Auto-save draft to storage
            ├── constants/
            │   ├── presetSplits.ts              # Preset split definitions
            │   └── masterExerciseList.ts        # Seeded exercise data
            └── types/
                └── splitOnboarding.types.ts
```

### 3.2 Component Details

#### `SplitCard`
```tsx
interface SplitCardProps {
  split: PresetSplit | CustomSplitOption;
  isSelected: boolean;
  onSelect: (splitId: string) => void;
}
```
- Renders split name, icon, days-per-week pill, description
- Animated border scale on selection (react-native-reanimated)

#### `WeekDayGrid`
```tsx
interface WeekDayGridProps {
  days: WorkoutDayAssignment[];           // Mon–Sun, 7 items
  workoutLabels: WorkoutLabel[];          // Available labels from the split
  onAssign: (dayIndex: number, labelId: string | 'rest') => void;
}
```

#### `OnboardingProgressBar`
```tsx
interface OnboardingProgressBarProps {
  currentStep: number;   // 1–4
  totalSteps: number;    // 4
}
```
- Animated width transition using `react-native-reanimated` `withTiming`

#### `ExerciseListItem`
```tsx
interface ExerciseListItemProps {
  exercise: Exercise;
  isSelected: boolean;
  onToggle: (exerciseId: string) => void;
}
```

#### `AddCustomExerciseSheet`
- Built with `@gorhom/bottom-sheet`
- Controlled form using `react-hook-form`

---

## 4. Data Structure / Schema

### 4.1 Core Types

```typescript
// types/splitOnboarding.types.ts

export type EquipmentType =
  | 'barbell' | 'dumbbell' | 'machine' | 'cable'
  | 'bodyweight' | 'kettlebell' | 'resistance_band' | 'other';

export type MuscleGroup =
  | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps'
  | 'legs' | 'glutes' | 'core' | 'cardio' | 'full_body';

export interface Exercise {
  id: string;                    // UUID or slug
  name: string;
  primaryMuscle: MuscleGroup;
  secondaryMuscles?: MuscleGroup[];
  equipment: EquipmentType;
  isCustom: boolean;
  createdAt?: string;            // ISO string; only for custom exercises
}

export interface WorkoutDay {
  id: string;                    // e.g., "push_a", "upper_1", or user-defined UUID
  label: string;                 // e.g., "Push A", "Chest Day"
  exercises: Exercise[];
  order: number;                 // position within the split cycle
}

export interface WorkoutDayAssignment {
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;  // 0 = Sunday
  workoutDayId: string | null;             // null = Rest Day
}

export interface UserSplit {
  id: string;
  name: string;                            // "Push/Pull/Legs", "My Custom Split", etc.
  isCustom: boolean;
  presetId?: string;                       // references presetSplits.ts
  workoutDays: WorkoutDay[];
  weekSchedule: WorkoutDayAssignment[];    // 7 entries, one per day of week
  createdAt: string;
  updatedAt: string;
}
```

### 4.2 Onboarding Draft State

```typescript
// Persisted to AsyncStorage under key: @fit_app/split_onboarding_draft

export interface SplitOnboardingDraft {
  version: number;               // for schema migration; start at 1
  currentStep: 1 | 2 | 3 | 4;
  selectedSplitId: string | null;
  isCustomSplit: boolean;
  customSplitName: string;
  workoutDays: WorkoutDay[];
  weekSchedule: WorkoutDayAssignment[];
  lastSavedAt: string;           // ISO timestamp
}
```

### 4.3 Persisted User Data

```typescript
// AsyncStorage key: @fit_app/user_split
// (later: synced to backend via REST/GraphQL mutation)

export interface PersistedUserConfig {
  splitOnboardingComplete: boolean;
  activeSplitId: string | null;
  splits: UserSplit[];           // allows multiple splits in future
  customExercises: Exercise[];
}
```

### 4.4 Preset Split Definitions (Constants)

```typescript
// constants/presetSplits.ts

export interface PresetSplit {
  id: string;
  name: string;
  shortDescription: string;
  daysPerWeek: number;
  icon: string;                         // emoji or icon name
  workoutDayTemplates: {
    id: string;
    label: string;
    suggestedMuscleGroups: MuscleGroup[];
  }[];
  defaultWeekSchedule: {
    dayOfWeek: number;
    workoutDayTemplateId: string | null;
  }[];
}

export const PRESET_SPLITS: PresetSplit[] = [
  {
    id: 'ppl',
    name: 'Push / Pull / Legs',
    shortDescription: 'A classic 6-day split for hypertrophy and strength.',
    daysPerWeek: 6,
    icon: '🔁',
    workoutDayTemplates: [
      { id: 'push_a', label: 'Push A', suggestedMuscleGroups: ['chest', 'shoulders', 'triceps'] },
      { id: 'pull_a', label: 'Pull A', suggestedMuscleGroups: ['back', 'biceps'] },
      { id: 'legs_a', label: 'Legs A', suggestedMuscleGroups: ['legs', 'glutes'] },
      { id: 'push_b', label: 'Push B', suggestedMuscleGroups: ['chest', 'shoulders', 'triceps'] },
      { id: 'pull_b', label: 'Pull B', suggestedMuscleGroups: ['back', 'biceps'] },
      { id: 'legs_b', label: 'Legs B', suggestedMuscleGroups: ['legs', 'glutes'] },
    ],
    defaultWeekSchedule: [
      { dayOfWeek: 1, workoutDayTemplateId: 'push_a' },
      { dayOfWeek: 2, workoutDayTemplateId: 'pull_a' },
      { dayOfWeek: 3, workoutDayTemplateId: 'legs_a' },
      { dayOfWeek: 4, workoutDayTemplateId: 'push_b' },
      { dayOfWeek: 5, workoutDayTemplateId: 'pull_b' },
      { dayOfWeek: 6, workoutDayTemplateId: 'legs_b' },
      { dayOfWeek: 0, workoutDayTemplateId: null },
    ],
  },
  // ... (upper_lower, full_body, bro_split, arnold_split)
];
```

---

## 5. State Management Strategy

### 5.1 Local Onboarding State

Use a **dedicated Zustand store** (or React Context) scoped to the onboarding flow:

```typescript
// store/splitOnboardingStore.ts

interface SplitOnboardingState {
  currentStep: number;
  draft: SplitOnboardingDraft;
  isSaving: boolean;

  // Actions
  setStep: (step: number) => void;
  selectSplit: (splitId: string, isCustom: boolean) => void;
  assignDay: (dayOfWeek: number, workoutDayId: string | null) => void;
  updateWorkoutLabel: (workoutDayId: string, label: string) => void;
  toggleExercise: (workoutDayId: string, exercise: Exercise) => void;
  reorderExercises: (workoutDayId: string, fromIndex: number, toIndex: number) => void;
  saveDraft: () => Promise<void>;
  completeSplit: () => Promise<void>;
  resetDraft: () => void;
}
```

### 5.2 Auto-Save Behaviour

- The `useDraftPersistence` hook subscribes to store changes and **debounces writes to AsyncStorage** (1000ms debounce)
- On app launch, the store initialiser checks for an existing draft and hydrates state
- Draft is cleared only after `completeSplit()` succeeds

### 5.3 Master Exercise List

- Seeded as a static JSON file bundled with the app (`constants/masterExerciseList.ts`, ~200–300 exercises)
- Custom exercises from `customExercises[]` are merged in at runtime
- `useExerciseSearch` hook handles filtering/search in memory (no network call required)

---

## 6. Edge Cases & Error Handling

| # | Scenario | Handling |
|---|---|---|
| E1 | **User closes app mid-setup** | Draft is auto-saved to AsyncStorage. On re-entry to the Workout tab, Gate Screen detects the draft and offers "Continue Setup" |
| E2 | **Custom split with no workout days named** | "Next" button stays disabled. Inline validation message: _"Name at least one workout day to continue"_ |
| E3 | **Workout day has no exercises assigned** | Allowed — but Step 4 (Review) flags these days with a warning icon: _"No exercises added"_. User can proceed but receives a toast on save: _"Some days have no exercises. You can add them later."_ |
| E4 | **Custom exercise submitted with empty name** | `react-hook-form` inline error: _"Exercise name is required"_. Save button disabled. |
| E5 | **User removes a workout day in Step 2 that already has exercises in Step 3** | Alert dialog: _"Removing 'Push B' will also remove the 3 exercises assigned to it. Continue?"_ — Yes clears them, No cancels the removal |
| E6 | **User selects a preset, goes to Step 2, then goes back and changes the preset** | Alert dialog on Step 1: _"Changing your split will reset your day assignments and exercises. Continue?"_ — confirmed change resets Steps 2–3 draft data |
| E7 | **AsyncStorage write fails (device storage full)** | Show a non-blocking toast: _"Couldn't save your progress. Free up some space and try again."_ Log error to crash reporting (e.g., Sentry) |
| E8 | **Duplicate custom exercise name** | Warn the user with a yellow inline note: _"You already have an exercise with this name."_ Allow save (no hard block — slight name variations are valid) |
| E9 | **User taps "Skip for now"** | `splitOnboardingComplete` stays `false`. A persistent setup banner appears in the Workout tab header each session. Banner is dismissible per-session but not permanently. |
| E10 | **Draft schema version mismatch** (after app update) | On hydration, compare `draft.version` to current schema version. If mismatch, discard the draft, reset to Step 0, and show a one-time message: _"We updated the setup flow — let's start fresh. It'll only take a minute."_ |

---

## 7. Task Breakdown

### Phase A — Foundation & Data Layer

- [ ] **A1** Define all TypeScript types in `splitOnboarding.types.ts`
- [ ] **A2** Populate `presetSplits.ts` with all 5 preset splits and their default schedules
- [ ] **A3** Create and curate `masterExerciseList.ts` (~200 exercises across all muscle groups)
- [ ] **A4** Set up the Zustand store (`splitOnboardingStore.ts`) with all actions
- [ ] **A5** Implement `useDraftPersistence` hook with debounced AsyncStorage writes
- [ ] **A6** Implement draft hydration on app launch (rehydrate store from AsyncStorage)
- [ ] **A7** Wire up the onboarding gate logic in the Workout tab navigator

### Phase B — Navigation Shell

- [ ] **B1** Create the onboarding modal stack navigator (full-screen, no back gesture)
- [ ] **B2** Implement `OnboardingProgressBar` component with animated fill
- [ ] **B3** Implement `OnboardingBottomBar` (Back / Next / Finish) with disabled states
- [ ] **B4** Write navigation guard: redirect to Gate Screen if `splitOnboardingComplete === false`

### Phase C — Screen Implementation

- [ ] **C1** Build `SplitGateScreen` (Step 0) — welcome copy, Continue/Skip CTAs, draft detection
- [ ] **C2** Build `SplitCard` component with selection animation
- [ ] **C3** Build `SplitSelectionScreen` (Step 1) — render preset + custom cards, single-select logic
- [ ] **C4** Build `WeekDayGrid` component — 7-day grid, tap-to-assign, rest day state
- [ ] **C5** Build `WorkoutDayPill` component — coloured (assigned) and grey (rest) variants
- [ ] **C6** Build `EditableWorkoutLabel` — inline text input with character limit for custom split
- [ ] **C7** Build `DayAssignmentScreen` (Step 2) — preset pre-fill, drag-to-reorder, rest day toggling
- [ ] **C8** Build `ExerciseSearchBar` with 300ms debounce
- [ ] **C9** Build `FilterChipRow` — muscle group + equipment filters
- [ ] **C10** Build `ExerciseListItem` — name, muscle chip, equipment icon, add/remove toggle
- [ ] **C11** Build `SelectedExercisesList` — draggable reorderable list of added exercises
- [ ] **C12** Build `AddCustomExerciseSheet` — bottom sheet with `react-hook-form` form + validation
- [ ] **C13** Build `useExerciseSearch` hook — in-memory search + multi-filter logic
- [ ] **C14** Build `ExerciseSelectionScreen` (Step 3) — day tab bar, exercise list, sub-navigation
- [ ] **C15** Build `SplitReviewScreen` (Step 4) — accordion summary, edit links, save CTA
- [ ] **C16** Implement success animation (Lottie or animated checkmark) on save

### Phase D — Edge Cases & Validation

- [ ] **D1** Implement "changing preset resets Steps 2–3" confirmation dialog (Edge Case E6)
- [ ] **D2** Implement "removing a day clears its exercises" confirmation dialog (Edge Case E5)
- [ ] **D3** Add exercise-less day warnings on Step 4 Review (Edge Case E3)
- [ ] **D4** Handle AsyncStorage write failure with toast + Sentry logging (Edge Case E7)
- [ ] **D5** Implement draft version migration check on hydration (Edge Case E10)
- [ ] **D6** Add duplicate custom exercise name soft-warning (Edge Case E8)

### Phase E — Polish & QA

- [ ] **E1** Add haptic feedback on split selection and exercise toggle (`expo-haptics`)
- [ ] **E2** Ensure all interactive elements have proper `accessibilityLabel` and `accessibilityRole`
- [ ] **E3** Test flow on iOS and Android — verify keyboard avoiding, bottom sheet behaviour
- [ ] **E4** Test draft persistence: kill app at each step, reopen, verify correct step is restored
- [ ] **E5** Test preset → custom switch flow and data reset confirmation
- [ ] **E6** Performance audit: ensure exercise list scrolls at 60 fps with 300+ items (use `FlashList`)
- [ ] **E7** Write unit tests for `useExerciseSearch` (filter + search logic)
- [ ] **E8** Write unit tests for `splitOnboardingStore` actions
- [ ] **E9** Write integration test for the full happy path (Step 0 → Step 4 → Dashboard)
- [ ] **E10** UX walkthrough with at least 2 internal testers; capture friction points

---

## 8. Open Questions & Future Considerations

### Open Questions (Resolve Before Dev Starts)

| ID | Question | Owner | Due |
|---|---|---|---|
| Q1 | Will splits be synced to a remote backend in M8, or is local-only acceptable for this milestone? | Product | Before M8 kickoff |
| Q2 | Should the master exercise list be hardcoded or fetched from an API (to allow updates without an app release)? | Tech Lead | Before A3 |
| Q3 | Is drag-to-reorder for workout day assignment in scope, or can that ship in a later polish pass? | Product | Before B1 |
| Q4 | What analytics events should be fired at each step? (e.g., `split_selection_completed`, `onboarding_abandoned_step_2`) | Analytics / Product | Before C1 |

### Future Considerations (Post-M8)

- **Edit Split flow:** A settings screen to modify the active split, add/remove exercises, or switch splits entirely
- **Multiple active splits:** Let users define and switch between e.g., a "Bulk" split and a "Cut" split
- **AI Split Recommendation:** Based on user's stated goals (entered at account setup), pre-select the most suitable preset and explain why
- **Exercise Library Management:** A standalone screen to browse, add, edit, and delete custom exercises outside the onboarding flow
- **Template Marketplace:** Community-shared split templates users can clone and customise
- **Progressive Overload Integration:** After M8, each exercise in a workout day gains set/rep/weight targets

---

*Document authored for Milestone 8 planning. Update the Status field as work progresses.*
*Last updated: 2026-04-29*
