# Milestone 9: Active Daily Workout Logging

## 1. Feature Overview & Goals
**Milestone 9** focuses on the core daily functional loop of the app: allowing the user to select their daily routine, perform the workout, and actively log their progress. Building on the templates from Milestone 8, this phase brings those templates to life.

**Goals**:
- Provide an intuitive "Daily Dashboard" for routine selection.
- Create an "Active Logging Session" interface for recording weight, reps, and sets.
- Enhance UX with features like progressive overload indicators, dynamic set management, and active state tracking.
- Securely store the logged data as unique historical entries.

## 2. Enhanced UI/UX Flow

### Step 1: The Daily Dashboard
- **Header**: Prominently displays "Today" and the current date (e.g., *Today, Oct 12*).
- **Workout Selection**: A visually appealing list or carousel of the "Workout Groups" created in M8 (e.g., *Push 1, Pull 1*).
- **Action**: Selecting a group loads a preview of the exercises. A bold **"Start Workout"** button begins the session.

### Step 2: The Active Logging Session
Once started, the view shifts to the active session. This screen contains:
- **Session Header**: Displays the workout name and a running timer. A prominent **"Finish Workout"** button is top-right.
- **Exercise Cards**: A scrollable list of exercises for the routine. Each card contains:
  - **Title**: Exercise Name.
  - **Previous Performance Indicator**: Immediately under the title, displaying past performance (e.g., *Last: 135 lbs x 10*).
  - **Log Table**: Columns for Set #, Previous (read-only), Weight (input), Reps (input), and a Checkmark.
  - **Interaction**:
    - **Mark Completed**: Tapping the checkmark completes the set. The row visually changes (e.g., dims, turns green) to indicate completion. Rest timer auto-starts (optional enhancement).
    - **Dynamic Sets**: An **"+ Add Set"** button at the bottom of the table. Swiping left on a row reveals a **"Delete"** button.
    - **Swap/Options Menu**: A 3-dot menu on the exercise card to allow "Swap Exercise" or "Skip Exercise".

### Step 3: Workout Summary (Completion)
- Tapping "Finish Workout" prompts a confirmation.
- Shows a brief summary: Total Volume, Duration, and PRs achieved.

## 3. Component Architecture

We will build the following main React Native components:

- **`DailyDashboardScreen`**: Top-level screen for selecting today's routine.
- **`WorkoutGroupCard`**: Touchable component representing a template.
- **`ActiveWorkoutScreen`**: Top-level screen for the active session. Contains the `SessionTimer` and flatlist of exercises.
- **`SessionTimer`**: Hook-driven component for tracking active workout duration.
- **`ExerciseLogCard`**: Reusable card component mapped for each exercise in the routine.
- **`SetInputRow`**: Component representing a single set row. Handles its own local state for weight/reps before syncing to the main store. Includes the completion checkbox.
- **`SwapExerciseModal`**: Bottom sheet modal allowing the user to select an alternative exercise from the database.

## 4. Data Structure / Schema

We need to differentiate between a **Template** (M8) and a **Completed Session** (M9).

```typescript
// From M8 (Reference)
type WorkoutTemplate = {
  id: string;
  name: string; // e.g. "Push 1"
  exercises: TemplateExercise[];
};

// New for M9
type WorkoutSession = {
  id: string;
  templateId: string | null; // Null if free-form
  name: string;
  date: string; // ISO Date
  startTime: string;
  endTime: string | null;
  status: 'IN_PROGRESS' | 'COMPLETED';
  exercises: SessionExercise[];
};

type SessionExercise = {
  id: string; // Unique to this session
  exerciseId: string; // Refers to the global exercise catalog
  name: string;
  sets: WorkoutSet[];
};

type WorkoutSet = {
  id: string;
  setNumber: number;
  weight: number;
  reps: number;
  isCompleted: boolean;
};
```

## 5. Edge Cases & Error Handling

- **App Backgrounding/Termination**: Use a local persistence layer (like AsyncStorage, MMKV, or SQLite) to save the `WorkoutSession` object with `status: 'IN_PROGRESS'` on every state change. If the app closes and reopens, prompt the user: *"Resume workout in progress?"*
- **Swapping Exercises**: If a user swaps an exercise, replace the `SessionExercise` object inside the current `WorkoutSession` but do *not* mutate the original `WorkoutTemplate`.
- **Empty Constraints**: Prevent finishing a workout if 0 sets are completed. If the user hits "Finish" with partial data, ignore uncompleted sets or prompt to discard them.
- **Invalid Data**: Ensure keyboard type is `numeric` for weight/reps. Validate inputs (e.g., cannot lift 9999 lbs or do 0 reps).

## 6. Task Breakdown

- [ ] **Data Layer Setup**: 
  - Define `WorkoutSession` and `WorkoutSet` types in Redux/Zustand or local DB.
  - Create functions to instantiate a session from a template.
- [ ] **UI: Daily Dashboard**:
  - Build `DailyDashboardScreen` to display today's date and fetch M8 templates.
  - Implement selection logic and transition to the active session.
- [ ] **UI: Active Session Core**:
  - Build `ActiveWorkoutScreen` with a FlatList of `ExerciseLogCard`s.
  - Build `SetInputRow` ensuring smooth numeric input handling.
- [ ] **Feature: Dynamic Sets & Completion**:
  - Implement adding/deleting sets logic within the active session state.
  - Implement visual toggle for "Completed" sets.
- [ ] **Feature: Previous Performance**:
  - Create a query/selector to fetch the most recent `Completed` session for a given `exerciseId` and display it in the `ExerciseLogCard`.
- [ ] **Feature: Mid-Workout Edits**:
  - Create the `SwapExerciseModal` and logic to update the current session's exercise list.
- [ ] **Persistence & Edge Cases**:
  - Implement auto-save for `IN_PROGRESS` workouts.
  - Handle app resume logic.
- [ ] **Summary Screen**:
  - Build the simple completion route and calculate volume.
