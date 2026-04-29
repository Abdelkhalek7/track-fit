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

| #   | Goal                                             | Success Metric                                                          |
| --- | ------------------------------------------------ | ----------------------------------------------------------------------- |
| G1  | Reduce "blank slate" drop-off on the Workout tab | ≥ 80% of new users complete the full flow                               |
| G2  | Capture a user's training structure accurately   | Split + all workout groups + ≥ 1 exercise per group saved on completion |
| G3  | Make the flow feel fast and lightweight          | Median completion time < 4 minutes                                      |
| G4  | Allow recovery from interruption                 | Partially saved drafts are resumed, not restarted                       |
| G5  | Support all common training patterns             | Cover 5 preset splits + open-ended custom split                         |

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

| Split Name               | Days/Week | Description                                      |
| ------------------------ | --------- | ------------------------------------------------ |
| Push / Pull / Legs (PPL) | 6         | Chest/Shoulders/Tris → Back/Bis → Legs, repeated |
| Upper / Lower            | 4         | Upper body alternating with lower body           |
| Full Body                | 3         | Full-body sessions 3× per week                   |
| Bro Split (5-Day)        | 5         | One muscle group per day                         |
| Arnold Split             | 6         | Chest+Back / Shoulders+Arms / Legs, twice weekly |
| Custom Split             | Variable  | User defines groups and names                    |

**UI Elements:**

- Section header: _"How do you train?"_
- Scrollable list of `SplitCard` components (see §3)
- Each card shows: split name, icon/badge, workouts-per-week pill, 1-line description
- Selected card gets an accent-color border + checkmark
- A short info tooltip (ⓘ) per card expands to a 2-line explanation for beginners
- "Custom Split" card is visually distinct (dashed border + pencil icon)
- Sticky bottom bar: **"Next →"** button (disabled until a selection is made)

**UX Notes:**

- Only one split can be active at a time (single-select)
- Tapping an already-selected card deselects it (button returns to disabled state)
- Haptic feedback on selection (`expo-haptics` — `impactAsync(Light)`)

---

### 2.4 Step 2 — Generating Workout Groups

**Purpose:** Instead of scheduling days, the app automatically generates reusable "Workout Groups" (templates) based on the chosen split, and the user can review or customize these generated group names.

**Progress Indicator:** Step 2 of 4 (50% filled)

**For Preset Splits:**

- Based on the selected split, automatically generate the required "Workout Groups."
- _Example:_ If the user selects Push/Pull/Legs, the app defines the groups as: Push 1, Push 2, Pull 1, Pull 2, Leg 1, Leg 2.
- The user sees a list of these generated groups. They can edit the label of a group or add/remove groups to personalize their template.

**For Custom Split:**

- User defines how many workout groups they want in their split.
- For each group, user types a custom name (e.g., "Chest & Tris", "Cardio") — character limit: 30.

**UI Elements:**

- `WorkoutGroupList` component: displays the generated groups.
- `WorkoutGroupPill` in an editable state with the group's label.
- For custom: an `EditableWorkoutLabel` inline text field per group and a stepper for number of groups.
- Bottom: **"← Back"** | **"Next →"** (disabled until ≥ 1 workout group is defined)

**UX Notes:**

- Changes in Step 2 do **not** invalidate Step 3 progress unless the number or identity of workout groups changes. If a workout group is removed, any exercises already added to it are discarded with a warning dialog.

---

### 2.5 Step 3 — Exercise Selection per Workout Group

**Purpose:** Populate each workout group with specific exercises from the master database.

**Progress Indicator:** Step 3 of 4 (75% filled)

**Sub-Navigation:**

- Horizontal tab bar at the top showing each workout group name (e.g., Push 1 / Pull 1 / Legs 1 / …)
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
- Drag handle on selected exercises to reorder within the workout group
- Each workout group must have **at least 1 exercise** before the overall flow can be completed (soft validation — warning, not a hard block)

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
- Accordion or expandable list per workout group: group name → list of exercises
- Edit icon (pencil) on each group → deep-links back to Step 3 on that group's tab
- Primary CTA: **"Save & Start Training"**
- Secondary: **"← Back"**

**On Save:**

- Show a brief success animation (Lottie or checkmark)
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
[Step 2: Group Generation]
     │ Next
     ▼
[Step 3: Exercise Selection]  ←──────────────────┐
     │ Finish Setup                               │
     ▼                                            │
[Step 4: Review & Confirm]  ── Edit Group ───────┘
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
            │   ├── GroupGenerationScreen.tsx    # Step 2
            │   ├── ExerciseSelectionScreen.tsx  # Step 3
            │   └── SplitReviewScreen.tsx        # Step 4
            ├── components/
            │   ├── SplitCard.tsx
            │   ├── WorkoutGroupList.tsx
            │   ├── WorkoutGroupPill.tsx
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

- Renders split name, icon, workouts-per-week pill, description
- Animated border scale on selection (react-native-reanimated)

#### `WorkoutGroupList`

```tsx
interface WorkoutGroupListProps {
  groups: WorkoutGroup[];
  onUpdateLabel: (groupId: string, newLabel: string) => void;
  onRemoveGroup?: (groupId: string) => void;
}
```

#### `OnboardingProgressBar`

```tsx
interface OnboardingProgressBarProps {
  currentStep: number; // 1–4
  totalSteps: number; // 4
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
  | "barbell"
  | "dumbbell"
  | "machine"
  | "cable"
  | "bodyweight"
  | "kettlebell"
  | "resistance_band"
  | "other";

export type MuscleGroup =
  | "chest"
  | "back"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "legs"
  | "glutes"
  | "core"
  | "cardio"
  | "full_body";

export interface Exercise {
  id: string; // UUID or slug
  name: string;
  primaryMuscle: MuscleGroup;
  secondaryMuscles?: MuscleGroup[];
  equipment: EquipmentType;
  isCustom: boolean;
  createdAt?: string; // ISO string; only for custom exercises
}

export interface WorkoutGroup {
  id: string; // e.g., "push_1", "upper_1", or user-defined UUID
  label: string; // e.g., "Push 1", "Chest Day"
  exercises: Exercise[];
  order: number; // chronological sort order in the split
}

export interface UserSplit {
  id: string;
  name: string; // "Push/Pull/Legs", "My Custom Split", etc.
  isCustom: boolean;
  presetId?: string; // references presetSplits.ts
  workoutGroups: WorkoutGroup[];
  createdAt: string;
  updatedAt: string;
}
```

### 4.2 Onboarding Draft State

```typescript
// Persisted to AsyncStorage under key: @fit_app/split_onboarding_draft

export interface SplitOnboardingDraft {
  version: number; // for schema migration; start at 1
  currentStep: 1 | 2 | 3 | 4;
  selectedSplitId: string | null;
  isCustomSplit: boolean;
  customSplitName: string;
  workoutGroups: WorkoutGroup[];
  lastSavedAt: string; // ISO timestamp
}
```

### 4.3 Persisted User Data

```typescript
// AsyncStorage key: @fit_app/user_split
// (later: synced to backend via REST/GraphQL mutation)

export interface PersistedUserConfig {
  splitOnboardingComplete: boolean;
  activeSplitId: string | null;
  splits: UserSplit[]; // allows multiple splits in future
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
  icon: string; // emoji or icon name
  workoutGroups: {
    id: string;
    label: string;
    suggestedMuscleGroups: MuscleGroup[];
  }[];
}

export const PRESET_SPLITS: PresetSplit[] = [
  {
    id: "ppl",
    name: "Push / Pull / Legs",
    shortDescription: "A classic 6-day split for hypertrophy and strength.",
    daysPerWeek: 6,
    icon: "🔁",
    workoutGroups: [
      {
        id: "push_1",
        label: "Push 1",
        suggestedMuscleGroups: ["chest", "shoulders", "triceps"],
      },
      {
        id: "pull_1",
        label: "Pull 1",
        suggestedMuscleGroups: ["back", "biceps"],
      },
      {
        id: "legs_1",
        label: "Legs 1",
        suggestedMuscleGroups: ["legs", "glutes"],
      },
      {
        id: "push_2",
        label: "Push 2",
        suggestedMuscleGroups: ["chest", "shoulders", "triceps"],
      },
      {
        id: "pull_2",
        label: "Pull 2",
        suggestedMuscleGroups: ["back", "biceps"],
      },
      {
        id: "legs_2",
        label: "Legs 2",
        suggestedMuscleGroups: ["legs", "glutes"],
      },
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
  addGroup: () => void;
  removeGroup: (groupId: string) => void;
  updateGroupLabel: (groupId: string, label: string) => void;
  toggleExercise: (groupId: string, exercise: Exercise) => void;
  reorderExercises: (
    groupId: string,
    fromIndex: number,
    toIndex: number,
  ) => void;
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

| #   | Scenario                                                                         | Handling                                                                                                                                                                                                                    |
| --- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E1  | **User closes app mid-setup**                                                    | Draft is auto-saved to AsyncStorage. On re-entry to the Workout tab, Gate Screen detects the draft and offers "Continue Setup"                                                                                              |
| E2  | **Custom split with no workout groups named**                                    | "Next" button stays disabled. Inline validation message: _"Name at least one workout group to continue"_                                                                                                                    |
| E3  | **Workout group has no exercises assigned**                                      | Allowed — but Step 4 (Review) flags these groups with a warning icon: _"No exercises added"_. User can proceed but receives a toast on save: _"Some groups have no exercises. You can add them later."_                     |
| E4  | **Custom exercise submitted with empty name**                                    | `react-hook-form` inline error: _"Exercise name is required"_. Save button disabled.                                                                                                                                        |
| E5  | **User removes a workout group in Step 2 that already has exercises in Step 3**  | Alert dialog: _"Removing 'Push 2' will also remove the 3 exercises assigned to it. Continue?"_ — Yes clears them, No cancels the removal                                                                                    |
| E6  | **User selects a preset, goes to Step 2, then goes back and changes the preset** | Alert dialog on Step 1: _"Changing your split will reset your generated groups and exercises. Continue?"_ — confirmed change resets Steps 2–3 draft data                                                                    |
| E7  | **AsyncStorage write fails (device storage full)**                               | Show a non-blocking toast: _"Couldn't save your progress. Free up some space and try again."_ Log error to crash reporting (e.g., Sentry)                                                                                   |
| E8  | **Duplicate custom exercise name**                                               | Warn the user with a yellow inline note: _"You already have an exercise with this name."_ Allow save (no hard block — slight name variations are valid)                                                                     |
| E9  | **User taps "Skip for now"**                                                     | `splitOnboardingComplete` stays `false`. A persistent setup banner appears in the Workout tab header each session. Banner is dismissible per-session but not permanently.                                                   |
| E10 | **Draft schema version mismatch** (after app update)                             | On hydration, compare `draft.version` to current schema version. If mismatch, discard the draft, reset to Step 0, and show a one-time message: _"We updated the setup flow — let's start fresh. It'll only take a minute."_ |

---

## 7. Task Breakdown

### Phase A — Foundation & Data Layer

- [x] **A1** Define all TypeScript types in `splitOnboarding.types.ts`
- [x] **A2** Populate `presetSplits.ts` with all 5 preset splits and their default templates
- [x] **A3** Create and curate `masterExerciseList.ts` (~200 exercises across all muscle groups)
- [x] **A4** Set up the Zustand store (`splitOnboardingStore.ts`) with all actions
- [x] **A5** Implement `useDraftPersistence` hook with debounced AsyncStorage writes
- [x] **A6** Implement draft hydration on app launch (rehydrate store from AsyncStorage)
- [x] **A7** Wire up the onboarding gate logic in the Workout tab navigator

### Phase B — Navigation Shell

- [x] **B1** Create the onboarding modal stack navigator (full-screen, no back gesture)
- [x] **B2** Implement `OnboardingProgressBar` component with animated fill
- [x] **B3** Implement `OnboardingBottomBar` (Back / Next / Finish) with disabled states
- [x] **B4** Write navigation guard: redirect to Gate Screen if `splitOnboardingComplete === false`

### Phase C — Screen Implementation

- [x] **C1** Build `SplitGateScreen` (Step 0) — welcome copy, Continue/Skip CTAs, draft detection
- [x] **C2** Build `SplitCard` component with selection animation
- [x] **C3** Build `SplitSelectionScreen` (Step 1) — render preset + custom cards, single-select logic
- [x] **C4** Build `WorkoutGroupList` component — displays generated workout groups
- [x] **C5** Build `WorkoutGroupPill` component — visually represents a workout group
- [x] **C6** Build `EditableWorkoutLabel` — inline text input with character limit for custom split
- [x] **C7** Build `GroupGenerationScreen` (Step 2) — preset pre-fill, add/remove, rename groups
- [x] **C8** Build `ExerciseSearchBar` with 300ms debounce
- [x] **C9** Build `FilterChipRow` — muscle group + equipment filters
- [x] **C10** Build `ExerciseListItem` — name, muscle chip, equipment icon, add/remove toggle
- [x] **C11** Build `SelectedExercisesList` — draggable reorderable list of added exercises
- [x] **C12** Build `AddCustomExerciseSheet` — bottom sheet with `react-hook-form` form + validation
- [x] **C13** Build `useExerciseSearch` hook — in-memory search + multi-filter logic
- [x] **C14** Build `ExerciseSelectionScreen` (Step 3) — group tab bar, exercise list, sub-navigation
- [x] **C15** Build `SplitReviewScreen` (Step 4) — accordion summary, edit links, save CTA
- [x] **C16** Implement success animation (Lottie or animated checkmark) on save

### Phase D — Edge Cases & Validation

- [x] **D1** Implement "changing preset resets Steps 2–3" confirmation dialog (Edge Case E6)
- [x] **D2** Implement "removing a group clears its exercises" confirmation dialog (Edge Case E5)
- [x] **D3** Add exercise-less group warnings on Step 4 Review (Edge Case E3)
- [x] **D4** Handle AsyncStorage write failure with toast + Sentry logging (Edge Case E7)
- [x] **D5** Implement draft version migration check on hydration (Edge Case E10)
- [ ] **D6** Add duplicate custom exercise name soft-warning (Edge Case E8)

### Phase E — Polish & QA

- [x] **E1** Add haptic feedback on split selection and exercise toggle (`expo-haptics`)
- [x] **E2** Ensure all interactive elements have proper `accessibilityLabel` and `accessibilityRole`
- [ ] **E3** Test flow on iOS and Android — verify keyboard avoiding, bottom sheet behaviour
- [ ] **E4** Test draft persistence: kill app at each step, reopen, verify correct step is restored
- [ ] **E5** Test preset → custom switch flow and data reset confirmation
- [x] **E6** Performance audit: ensure exercise list scrolls at 60 fps with 300+ items (use `FlashList`)
- [ ] **E7** Write unit tests for `useExerciseSearch` (filter + search logic)
- [ ] **E8** Write unit tests for `splitOnboardingStore` actions
- [ ] **E9** Write integration test for the full happy path (Step 0 → Step 4 → Dashboard)
- [ ] **E10** UX walkthrough with at least 2 internal testers; capture friction points

---

## 8. Open Questions & Future Considerations

### Open Questions (Resolve Before Dev Starts)

| ID  | Question                                                                                                               | Owner               | Due               |
| --- | ---------------------------------------------------------------------------------------------------------------------- | ------------------- | ----------------- |
| Q1  | Will splits be synced to a remote backend in M8, or is local-only acceptable for this milestone?                       | Product             | Before M8 kickoff |
| Q2  | Should the master exercise list be hardcoded or fetched from an API (to allow updates without an app release)?         | Tech Lead           | Before A3         |
| Q3  | Is drag-to-reorder for workout groups in scope, or can that ship in a later polish pass?                               | Product             | Before B1         |
| Q4  | What analytics events should be fired at each step? (e.g., `split_selection_completed`, `onboarding_abandoned_step_2`) | Analytics / Product | Before C1         |

### Future Considerations (Post-M8)

- **Edit Split flow:** A settings screen to modify the active split, add/remove exercises, or switch splits entirely
- **Multiple active splits:** Let users define and switch between e.g., a "Bulk" split and a "Cut" split
- **AI Split Recommendation:** Based on user's stated goals (entered at account setup), pre-select the most suitable preset and explain why
- **Exercise Library Management:** A standalone screen to browse, add, edit, and delete custom exercises outside the onboarding flow
- **Template Marketplace:** Community-shared split templates users can clone and customise
- **Progressive Overload Integration:** After M8, each exercise in a workout group gains set/rep/weight targets

---

_Document authored for Milestone 8 planning. Update the Status field as work progresses._
_Last updated: 2026-04-29_
