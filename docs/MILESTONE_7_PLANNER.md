# Milestone 7 — Planner Screen

> **Duration:** Week 7–9
> **Goal:** Build a comprehensive calendar-driven workout planner with a full exercise library, saved/reusable workout templates, progressive overload intelligence, day-level nutrition integration, and a weekly/monthly calendar overview — giving users complete control over their training schedule.

---

## 🎯 Objectives

- [ ] Weekly calendar strip with horizontal scroll and activity dots
- [ ] Full monthly calendar view (modal or expandable)
- [ ] "Jump to Today" button in header
- [ ] Tap any day to view/edit its plan
- [ ] Full exercise library (all gym exercises, grouped by muscle)
- [ ] Custom workout builder (pick exercises, set reps/weight per set)
- [ ] Saved workout templates (create, edit, delete, reuse)
- [ ] One-tap template insertion into any calendar day
- [ ] Progressive overload engine (auto-suggest weight/rep increases)
- [ ] Set-level tracking with checkboxes, weight, reps, RPE
- [ ] Per-day nutrition summary inline with workout
- [ ] Workout swap/replace from template library
- [ ] Remove workout from a day
- [ ] Rest day marking
- [ ] Empty state with motivating CTAs

---

## 📦 New Dependencies

```bash
# Calendar (for full month view)
npm install react-native-calendars

# Bottom sheet (polished template modal)
npm install @gorhom/bottom-sheet

# Haptic feedback on set completion
# already have expo-haptics
```

---

## 🗂️ File Structure — This Milestone

```
src/
├── screens/
│   └── planner/
│       ├── PlannerScreen.tsx               ← Main orchestrator screen
│       ├── MonthlyCalendarScreen.tsx        ← Full month calendar view
│       ├── ExerciseLibraryScreen.tsx        ← Searchable exercise picker
│       └── WorkoutBuilderScreen.tsx         ← Build custom workout
├── components/
│   └── planner/
│       ├── CalendarStrip.tsx                ← Horizontal weekly strip
│       ├── MonthlyCalendarView.tsx          ← Month grid with dots
│       ├── WorkoutList.tsx                  ← Workout header + exercise cards
│       ├── ExerciseCard.tsx                 ← Single exercise: sets table + overload
│       ├── SetRow.tsx                       ← Editable row: weight × reps × checkbox
│       ├── NutritionDaySummary.tsx          ← Calorie + macro bars
│       ├── EmptyDayState.tsx                ← Rest day / empty day CTAs
│       ├── SavedTemplatesModal.tsx          ← Bottom sheet template picker
│       ├── TemplateCard.tsx                 ← Single template preview card
│       ├── ExerciseLibraryList.tsx          ← Grouped exercise browser
│       ├── OverloadSuggestionBadge.tsx      ← "↑ Add 2.5kg" recommendation
│       └── WorkoutStatsBar.tsx             ← Total volume / sets / exercises
├── store/
│   └── slices/
│       └── plannerSlice.ts
├── services/
│   └── planner.service.ts
├── hooks/
│   └── usePlanner.ts
└── types/
    └── planner.types.ts
```

---

## 🎨 Screen Layout — Planner (Main)

```
┌────────────────────────────────────────────┐
│  PLANNER                    📑  📅          │  ← Header + template btn + today btn
│  Today                                      │
├────────────────────────────────────────────┤
│                                             │
│  APR 2026                                   │
│  ┌──┐ ┌──┐ ┌████┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐    │  ← Calendar strip
│  │Mo│ │Tu│ │ We │ │Th│ │Fr│ │Sa│ │Su│    │
│  │21│ │22│ │ 23 │ │24│ │25│ │26│ │27│    │
│  │🔵│ │  │ │🔵🟢│ │🟢│ │🔵│ │  │ │  │    │  ← Activity dots
│  └──┘ └──┘ └████┘ └──┘ └──┘ └──┘ └──┘    │
│                                             │
├────────────────────────────────────────────┤
│                                             │
│  🏋️  Leg Day           ███████░░░  3/4      │  ← Workout header + progress
│  4 exercises · 0 kg volume                  │
│  ──────────────────────────────────         │
│                                             │
│  ┌────────────────────────────────────┐     │
│  │ QUADS                              │     │
│  │ Barbell Squat                 3/4  │     │
│  │ ↑ Progressive Overload             │     │  ← Overload badge
│  │ Previous: 105kg × 6               │     │
│  │                                    │     │
│  │ SET    KG     REPS    ✓           │     │
│  │  1    100       8    [ ]          │     │
│  │  2    110       6    [ ]          │     │  ← Tappable checkboxes
│  │  3    110       6    [ ]          │     │
│  │  4    120       4    [ ]          │     │
│  │                                    │     │
│  │ Volume: 0 kg                       │     │
│  └────────────────────────────────────┘     │
│                                             │
│  ┌────────────────────────────────────┐     │
│  │ HAMSTRINGS                         │     │
│  │ Romanian Deadlift             0/3  │     │
│  │ ...                                │     │
│  └────────────────────────────────────┘     │
│                                             │
│  ┌─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐       │
│  │  🔄 Swap with template          │       │  ← Dashed swap button
│  └─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘       │
│                                             │
│  🍎 NUTRITION                   650 left    │  ← Nutrition summary
│  2,050 kcal                                 │
│  ████████████████░░░░░░                     │
│  Protein  140/200g  ████████░░              │
│  Carbs    200/250g  ██████████░░            │
│  Fat       55/70g   ██████████░░            │
│                                             │
└────────────────────────────────────────────┘
```

---

## 🎨 Screen Layout — Empty Day State

```
┌────────────────────────────────────────────┐
│                                             │
│           ┌─────────────────┐               │
│           │                 │               │
│           │    📅+           │               │
│           │                 │               │
│           └─────────────────┘               │
│                                             │
│           Ready to Train?                   │
│     Plan your session or load               │
│         from your templates.                │
│                                             │
│     ┌───────────────────────────┐           │
│     │  📑  Load Template         │           │  ← Primary CTA (gradient)
│     └───────────────────────────┘           │
│     ┌───────────────────────────┐           │
│     │  +   Custom Workout        │           │  ← Secondary CTA (outline)
│     └───────────────────────────┘           │
│                                             │
└────────────────────────────────────────────┘
```

---

## 🎨 Screen Layout — Saved Templates Modal

```
┌────────────────────────────────────────────┐
│              ═══════                        │  ← Drag handle
│                                             │
│  Load Template                         ✕    │
│  Planning for Today                         │
│                                             │
│  ┌─┬──────────────────────────────────┐     │
│  │▌│  💪 Push Day                  +  │     │  ← Accent strip + icon
│  │▌│  ~55 min · 5 exercises           │     │
│  │▌│  Chest, shoulders & triceps.     │     │
│  │▌│  Compound-first for maximum...   │     │
│  │▌│  ┌Chest┐ ┌Shoulders┐ ┌Triceps┐  │     │  ← Muscle chips
│  │▌│  ┌─────────────────────────┐     │     │
│  │▌│  │ • Bench Press   4×8 80kg│     │     │  ← Exercise previews
│  │▌│  │ • OHP           3×10 50k│     │     │
│  │▌│  │ • Incline DB    3×10 30k│     │     │
│  │▌│  │ +2 more                 │     │     │
│  │▌│  └─────────────────────────┘     │     │
│  │▌│  Last used: Apr 22              │     │
│  └─┴──────────────────────────────────┘     │
│                                             │
│  ┌─┬──────────────────────────────────┐     │
│  │▌│  🚣 Pull Day                  +  │     │
│  │▌│  ~50 min · 5 exercises           │     │
│  │▌│  ...                             │     │
│  └─┴──────────────────────────────────┘     │
│                                             │
│  ┌─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐     │
│  │  ✏️+  Create Custom Workout        │     │  ← Dashed outline CTA
│  │  Build from scratch               │     │
│  └─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘     │
│                                             │
└────────────────────────────────────────────┘
```

---

## 🎨 Screen Layout — Monthly Calendar

```
┌────────────────────────────────────────────┐
│  ← Back            April 2026         ▸    │
├────────────────────────────────────────────┤
│  Mon  Tue  Wed  Thu  Fri  Sat  Sun         │
│                  1    2    3    4           │
│                       🔵                    │
│   5    6    7    8    9   10   11           │
│   🔵  🟢  🔵🟢       🔵                    │
│  12   13   14   15   16   17   18          │
│  🔵        🔵        🔵🟢                   │
│  19   20   21   22   23   24   25          │
│  🟢   🔵  🔵🟢  🔵  ████                    │  ← Today highlighted
│  26   27   28   29   30                    │
│                                             │
├────────────────────────────────────────────┤
│  Legend:   🔵 Workout   🟢 Nutrition        │
│                                             │
│  April Stats                                │
│  ────────────────────────────────           │
│  12 workouts  ·  78,400 kg total  ·  🔥8    │
│                                             │
└────────────────────────────────────────────┘
```

---

## 🎨 Screen Layout — Exercise Library

```
┌────────────────────────────────────────────┐
│  ← Select Exercises                         │
│  🔍 Search exercises...                     │
├────────────────────────────────────────────┤
│                                             │
│  CHEST                                      │
│  ───────────────────────────────            │
│  ▸ Barbell Bench Press (Flat)               │
│  ▸ Incline Barbell Bench Press              │
│  ▸ Decline Bench Press                      │
│  ▸ Dumbbell Bench Press (Flat)              │
│  ▸ Incline Dumbbell Press                   │
│  ▸ Dumbbell Fly                             │
│  ▸ Cable Fly (Low / Mid / High)             │
│  ▸ Chest Dip                                │
│  ▸ Machine Chest Press                      │
│  ▸ Push-Up (and variations)                 │
│  ▸ Pec Deck Machine                         │
│                                             │
│  BACK                                       │
│  ───────────────────────────────            │
│  ▸ Barbell Row (Bent-Over)                  │
│  ▸ Pendlay Row                              │
│  ▸ Dumbbell Row (Single-Arm)                │
│  ▸ Seated Cable Row                         │
│  ▸ T-Bar Row                                │
│  ▸ Lat Pulldown (Wide / Close)              │
│  ▸ Pull-Up / Chin-Up                        │
│  ▸ Deadlift (Conventional)                  │
│  ▸ Rack Pull                                │
│  ▸ Face Pull                                │
│  ▸ Hyperextension / Back Extension          │
│  ...                                        │
│                                             │
│  [+ Add Selected (3)]                       │  ← Floating action button
│                                             │
└────────────────────────────────────────────┘
```

---

## 🎨 Screen Layout — Workout Builder

```
┌────────────────────────────────────────────┐
│  ← Build Workout             Save Template  │
├────────────────────────────────────────────┤
│                                             │
│  Workout Name                               │
│  ┌──────────────────────────────────────┐   │
│  │  Push Day A                          │   │
│  └──────────────────────────────────────┘   │
│                                             │
│  Exercises (3)                              │
│  ───────────────────────────────            │
│                                             │
│  1. Bench Press                    ✕        │
│     ┌─────┬─────┬─────┬────────┐           │
│     │ SET │  KG │REPS │ RPE    │           │
│     ├─────┼─────┼─────┼────────┤           │
│     │  1  │ 80  │  8  │  7     │           │
│     │  2  │ 85  │  6  │  8     │           │  ← Editable fields
│     │  3  │ 90  │  6  │  9     │           │
│     └─────┴─────┴─────┴────────┘           │
│     [+ Add Set]                             │
│                                             │
│  2. Overhead Press                 ✕        │
│     ...                                     │
│                                             │
│  3. Tricep Pushdown                ✕        │
│     ...                                     │
│                                             │
│  ┌──────────────────────────────────────┐   │
│  │  + Add Exercise from Library         │   │
│  └──────────────────────────────────────┘   │
│                                             │
│  ┌──────────────────────────────────────┐   │
│  │        📅  Apply to Friday Apr 25     │   │  ← Primary CTA
│  └──────────────────────────────────────┘   │
│  ┌──────────────────────────────────────┐   │
│  │        💾  Save as Template           │   │  ← Secondary CTA
│  └──────────────────────────────────────┘   │
│                                             │
└────────────────────────────────────────────┘
```

---

## 🏋️ Full Exercise Library

The exercise library should contain **all standard gym exercises** grouped by muscle. Each exercise entry includes name, primary muscle, secondary muscles, equipment, and a default rep scheme.

### Chest
| Exercise | Equipment | Default Sets×Reps |
|---|---|---|
| Barbell Bench Press (Flat) | Barbell | 4×8 |
| Incline Barbell Bench Press | Barbell | 3×10 |
| Decline Bench Press | Barbell | 3×10 |
| Dumbbell Bench Press (Flat) | Dumbbells | 3×10 |
| Incline Dumbbell Press | Dumbbells | 3×10 |
| Dumbbell Fly | Dumbbells | 3×12 |
| Cable Fly (Low / Mid / High) | Cable | 3×12 |
| Chest Dip | Bodyweight | 3×10 |
| Machine Chest Press | Machine | 3×12 |
| Push-Up (Variations) | Bodyweight | 3×15 |
| Pec Deck Machine | Machine | 3×12 |

### Back
| Exercise | Equipment | Default Sets×Reps |
|---|---|---|
| Barbell Row (Bent-Over) | Barbell | 4×8 |
| Pendlay Row | Barbell | 3×6 |
| Dumbbell Row (Single-Arm) | Dumbbell | 3×10 |
| Seated Cable Row | Cable | 3×12 |
| T-Bar Row | Barbell | 3×10 |
| Lat Pulldown (Wide Grip) | Cable | 3×10 |
| Lat Pulldown (Close Grip) | Cable | 3×10 |
| Pull-Up / Chin-Up | Bodyweight | 3×8 |
| Deadlift (Conventional) | Barbell | 4×5 |
| Sumo Deadlift | Barbell | 4×5 |
| Rack Pull | Barbell | 3×6 |
| Face Pull | Cable | 3×15 |
| Hyperextension | Bodyweight | 3×12 |
| Meadows Row | Landmine | 3×10 |

### Shoulders
| Exercise | Equipment | Default Sets×Reps |
|---|---|---|
| Overhead Press (Standing) | Barbell | 4×8 |
| Seated Dumbbell Press | Dumbbells | 3×10 |
| Arnold Press | Dumbbells | 3×10 |
| Lateral Raises | Dumbbells | 3×15 |
| Cable Lateral Raises | Cable | 3×15 |
| Front Raises | Dumbbells | 3×12 |
| Reverse Fly (Bent Over) | Dumbbells | 3×12 |
| Machine Shoulder Press | Machine | 3×10 |
| Upright Row | Barbell | 3×10 |
| Behind-the-Neck Press | Barbell | 3×8 |
| Face Pull | Cable | 3×15 |

### Biceps
| Exercise | Equipment | Default Sets×Reps |
|---|---|---|
| Barbell Curl (Standing) | Barbell | 3×10 |
| EZ-Bar Curl | EZ-Bar | 3×10 |
| Dumbbell Curl (Standing) | Dumbbells | 3×12 |
| Hammer Curl | Dumbbells | 3×12 |
| Incline Dumbbell Curl | Dumbbells | 3×10 |
| Preacher Curl | EZ-Bar | 3×10 |
| Concentration Curl | Dumbbell | 3×12 |
| Cable Curl | Cable | 3×12 |
| Spider Curl | Dumbbells | 3×10 |
| Reverse Curl | Barbell | 3×12 |

### Triceps
| Exercise | Equipment | Default Sets×Reps |
|---|---|---|
| Close-Grip Bench Press | Barbell | 3×8 |
| Tricep Pushdown (Cable) | Cable | 3×12 |
| Overhead Tricep Extension | Dumbbell | 3×12 |
| Skull Crushers (EZ-Bar) | EZ-Bar | 3×10 |
| Tricep Dips | Bodyweight | 3×10 |
| Cable Overhead Extension | Cable | 3×12 |
| Kickbacks | Dumbbells | 3×12 |
| Diamond Push-Ups | Bodyweight | 3×12 |

### Quads
| Exercise | Equipment | Default Sets×Reps |
|---|---|---|
| Barbell Back Squat | Barbell | 4×6 |
| Front Squat | Barbell | 3×8 |
| Leg Press | Machine | 3×12 |
| Hack Squat | Machine | 3×10 |
| Bulgarian Split Squat | Dumbbells | 3×10 |
| Walking Lunges | Dumbbells | 3×12 |
| Leg Extension | Machine | 3×12 |
| Goblet Squat | Dumbbell | 3×12 |
| Sissy Squat | Bodyweight | 3×10 |
| Step-Ups | Dumbbells | 3×10 |

### Hamstrings
| Exercise | Equipment | Default Sets×Reps |
|---|---|---|
| Romanian Deadlift | Barbell | 3×10 |
| Stiff-Leg Deadlift | Barbell | 3×10 |
| Lying Leg Curl | Machine | 3×12 |
| Seated Leg Curl | Machine | 3×12 |
| Nordic Hamstring Curl | Bodyweight | 3×6 |
| Good Mornings | Barbell | 3×10 |
| Single-Leg RDL | Dumbbell | 3×10 |
| Cable Pull-Through | Cable | 3×12 |

### Glutes
| Exercise | Equipment | Default Sets×Reps |
|---|---|---|
| Hip Thrust (Barbell) | Barbell | 4×10 |
| Glute Bridge | Bodyweight | 3×15 |
| Cable Kickback | Cable | 3×12 |
| Sumo Squat | Barbell | 3×10 |
| Frog Pumps | Bodyweight | 3×20 |

### Calves
| Exercise | Equipment | Default Sets×Reps |
|---|---|---|
| Standing Calf Raise (Machine) | Machine | 4×15 |
| Seated Calf Raise | Machine | 3×15 |
| Donkey Calf Raise | Machine | 3×15 |
| Smith Machine Calf Raise | Smith | 3×15 |
| Single-Leg Calf Raise | Bodyweight | 3×12 |

### Abs / Core
| Exercise | Equipment | Default Sets×Reps |
|---|---|---|
| Hanging Leg Raise | Bodyweight | 3×12 |
| Cable Crunch | Cable | 3×15 |
| Ab Rollout | Ab Wheel | 3×10 |
| Plank | Bodyweight | 3×60s |
| Russian Twist | Dumbbell | 3×20 |
| Decline Sit-Up | Bodyweight | 3×15 |
| Woodchop (Cable) | Cable | 3×12 |
| Dead Bug | Bodyweight | 3×10 |
| Pallof Press | Cable | 3×12 |

### Forearms
| Exercise | Equipment | Default Sets×Reps |
|---|---|---|
| Wrist Curl | Barbell | 3×15 |
| Reverse Wrist Curl | Barbell | 3×15 |
| Farmer's Walk | Dumbbells | 3×40s |
| Plate Pinch Hold | Plates | 3×30s |

---

## 🧠 Progressive Overload Engine

The overload engine automatically suggests increases based on the user's history. This is the core intelligence that separates FitSense from basic workout loggers.

### Algorithm

```ts
interface OverloadSuggestion {
  type: 'weight_increase' | 'rep_increase' | 'set_increase' | 'maintain';
  message: string;           // e.g. "↑ Add 2.5kg — you hit all target reps last time"
  suggestedWeightKg?: number;
  suggestedReps?: number;
  confidence: 'high' | 'medium' | 'low';
}

function calculateOverload(history: ExerciseHistory[]): OverloadSuggestion {
  const lastSession = history[0];
  const prevSession = history[1];

  // Rule 1: If user completed all sets at target reps → increase weight
  if (allSetsCompleted(lastSession) && allRepsHit(lastSession)) {
    return {
      type: 'weight_increase',
      message: `↑ Add ${getIncrement(lastSession.exercise)}kg — you hit all target reps`,
      suggestedWeightKg: lastSession.weightKg + getIncrement(lastSession.exercise),
      confidence: 'high',
    };
  }

  // Rule 2: If user missed 1-2 reps → try same weight again
  if (missedReps(lastSession) <= 2) {
    return {
      type: 'maintain',
      message: 'Keep this weight — aim for full reps this session',
      confidence: 'medium',
    };
  }

  // Rule 3: If user missed 3+ reps → suggest rep increase at same weight
  return {
    type: 'rep_increase',
    message: 'Focus on hitting more reps before increasing weight',
    suggestedReps: lastSession.targetReps,
    confidence: 'low',
  };
}

// Weight increments by exercise type
function getIncrement(exercise: string): number {
  const compoundLifts = ['Bench Press', 'Squat', 'Deadlift', 'Overhead Press', 'Barbell Row'];
  if (compoundLifts.includes(exercise)) return 2.5; // kg
  return 1.25; // isolation exercises
}
```

### Overload Badge UI

Displayed at the top of each `ExerciseCard`:

```
┌────────────────────────────────────────┐
│ ↑ Progressive Overload                 │
│ Previous: 85kg × 8 → Suggested: 87.5kg│
│ Confidence: HIGH                       │
└────────────────────────────────────────┘
```

Color coding:
- `HIGH` → Green tertiary (`#4ae176`)
- `MEDIUM` → Primary blue (`#4d8eff`)
- `LOW` → Warning orange (`#F59E0B`)

---

## 🗓️ Monthly Calendar Feature

The calendar icon in the header opens a full monthly calendar view.

### Behavior

1. **Header calendar icon** → opens `MonthlyCalendarScreen` (push navigation)
2. Month grid shows 🔵 dots for workout days, 🟢 dots for nutrition days
3. Tapping a day selects it and navigates back to PlannerScreen with that date
4. Left/right arrows or swipe to change month
5. Bottom section: monthly stats (total workouts, volume, streak)

### Data Types

```ts
interface MonthOverview {
  month: number;      // 1-12
  year: number;
  days: MonthDayInfo[];
  stats: {
    totalWorkouts: number;
    totalVolumeKg: number;
    avgSessionMinutes: number;
    streak: number;
  };
}

interface MonthDayInfo {
  date: string;
  hasWorkout: boolean;
  hasNutrition: boolean;
  workoutName?: string;
}
```

---

## 🧩 Component Details

### `CalendarStrip`

```ts
interface CalendarStripProps {
  selectedDate: string;
  dayInfos: CalendarDayInfo[];
  onSelectDate: (date: string) => void;
}
```

- Horizontal scroll showing 21 days (±10 from today)
- Auto-scrolls to selected date on mount
- Blue pill highlight for selected day
- Outline border for today (if not selected)
- Activity dots: 🔵 workout, 🟢 nutrition

---

### `WorkoutList`

```ts
interface WorkoutListProps {
  workout: WorkoutSession;
  onToggleSet: (exerciseId: string, setId: string) => void;
  onRemoveWorkout?: () => void;
  readonly?: boolean;
}
```

- Workout name + exercise count + volume in header
- Progress bar (completed exercises / total)
- Completion badge when all sets done
- Remove button (×) for non-readonly days
- Renders list of `ExerciseCard` components

---

### `ExerciseCard`

```ts
interface ExerciseCardProps {
  exercise: PlannedExercise;
  onToggleSet: (setId: string) => void;
  onUpdateWeight?: (setId: string, weightKg: number) => void;
  onUpdateReps?: (setId: string, reps: number) => void;
  onAddSet?: () => void;
  readonly?: boolean;
}
```

- Muscle group tag (pill badge)
- Exercise name
- Progress counter (completed/total sets)
- Progressive overload badge with previous best
- Set table: SET | KG | REPS | ✓
- Each row is tappable to toggle completion
- Weight and reps are editable (inline text inputs)
- "+ Add Set" button at the bottom
- Volume total at the footer

---

### `SetRow` (Editable)

```ts
interface SetRowProps {
  setNumber: number;
  weightKg: number;
  reps: number;
  rpe?: number;
  completed: boolean;
  onToggle: () => void;
  onWeightChange: (kg: number) => void;
  onRepsChange: (reps: number) => void;
  readonly?: boolean;
}
```

- Inline editable weight and reps fields
- Checkbox toggles set completion
- Completed rows get a subtle green tint
- RPE column (optional, 1-10 scale)
- Haptic feedback on toggle

---

### `SavedTemplatesModal`

```ts
interface SavedTemplatesModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectTemplate: (templateId: string) => void;
  templates: SavedTemplate[];
  targetDate: string;
}
```

- Bottom sheet (85% height) with drag handle
- Header shows target date
- Template cards with accent strip, icon, description, chips, exercise preview
- "Create Custom Workout" dashed CTA at bottom
- Tapping a template applies it to the selected day

---

### `EmptyDayState`

```ts
interface EmptyDayStateProps {
  isRestDay: boolean;
  isPast: boolean;
  onPlanWorkout: () => void;
  onLoadTemplate: () => void;
}
```

Two modes:
- **Rest day:** 😴 emoji, recovery message, subtle "override" button
- **No workout:** Calendar+ icon, "Load Template" (primary gradient), "Custom Workout" (outlined)

---

### `OverloadSuggestionBadge`

```ts
interface OverloadSuggestionBadgeProps {
  suggestion: OverloadSuggestion;
  previousBest: { weightKg: number; reps: number; date: string };
}
```

- Compact badge inside ExerciseCard
- Shows trend icon (↑ / → / ↓)
- Previous best weight × reps
- Suggested new weight
- Color-coded by confidence

---

## 📊 Data Types (`planner.types.ts`)

```ts
export interface PlannedSet {
  id: string;
  reps: number;
  weightKg: number;
  rpe?: number;
  completed: boolean;
}

export interface PlannedExercise {
  id: string;
  exerciseName: string;
  muscleGroup: string;
  sets: PlannedSet[];
  notes?: string;
  previousBest?: {
    weightKg: number;
    reps: number;
    date: string;
  };
  overloadSuggestion?: OverloadSuggestion;
}

export interface WorkoutSession {
  id: string;
  name: string;
  exercises: PlannedExercise[];
  startTime?: string;
  endTime?: string;
  totalVolume: number;
  completed: boolean;
}

export interface DayPlan {
  date: string;
  workout: WorkoutSession | null;
  nutrition: DayNutritionSummary | null;
  restDay: boolean;
}

export interface DayNutritionSummary {
  totalCalories: number;
  goalCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface SavedTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  muscleGroups: string[];
  exercises: TemplateExercise[];
  estimatedDurationMin: number;
  lastUsed?: string;
  createdAt: string;
}

export interface TemplateExercise {
  exerciseName: string;
  muscleGroup: string;
  targetSets: number;
  targetReps: number;
  suggestedWeightKg: number;
}

export interface ExerciseDefinition {
  id: string;
  name: string;
  primaryMuscle: string;
  secondaryMuscles: string[];
  equipment: 'Barbell' | 'Dumbbells' | 'Cable' | 'Machine' | 'Bodyweight' | 'EZ-Bar' | 'Landmine' | 'Smith' | 'Ab Wheel' | 'Plates';
  defaultSets: number;
  defaultReps: number;
  category: 'compound' | 'isolation';
  weightIncrementKg: number;  // 2.5 for compound, 1.25 for isolation
}

export interface OverloadSuggestion {
  type: 'weight_increase' | 'rep_increase' | 'set_increase' | 'maintain';
  message: string;
  suggestedWeightKg?: number;
  suggestedReps?: number;
  confidence: 'high' | 'medium' | 'low';
}

export interface CalendarDayInfo {
  date: string;
  dotType: 'workout' | 'nutrition' | 'both' | 'rest';
  hasWorkout: boolean;
  hasNutrition: boolean;
}
```

---

## 🗃️ State Shape (`plannerSlice.ts`)

```ts
interface PlannerState {
  selectedDate: string;
  dayPlans: Record<string, DayPlan>;
  savedTemplates: SavedTemplate[];
  exerciseLibrary: ExerciseDefinition[];
  isTemplateModalVisible: boolean;
  isBuilderOpen: boolean;
  builderDraft: Partial<WorkoutSession> | null;
}
```

### Actions

| Action | Description |
|---|---|
| `setSelectedDate` | Change currently viewed day |
| `setTemplateModalVisible` | Show/hide template bottom sheet |
| `toggleSetCompleted` | Toggle a set's checkbox |
| `updateSetWeight` | Change weight on a specific set |
| `updateSetReps` | Change reps on a specific set |
| `addSetToExercise` | Add another set to an exercise |
| `removeSetFromExercise` | Remove a set |
| `addExerciseToDay` | Add an exercise to a day's workout |
| `removeExerciseFromDay` | Remove an exercise from a day |
| `applyTemplateToDay` | Hydrate a template into a day's workout |
| `removeWorkoutFromDay` | Clear a day's workout entirely |
| `createTemplate` | Save a workout as a reusable template |
| `updateTemplate` | Edit an existing template |
| `deleteTemplate` | Remove a template |
| `setBuilderDraft` | Store in-progress workout being built |

---

## 🔄 User Flows

### Flow 1: Load Template into a Day

```
User taps empty day on calendar
        │
        ▼
EmptyDayState shown → "Load Template" button
        │
        ▼
SavedTemplatesModal opens (bottom sheet)
        │
        ▼
User taps "Push Day" template
        │
        ▼
applyTemplateToDay(date, templateId) dispatched
  ├── Hydrates template exercises → PlannedExercises
  ├── Sets all sets to uncompleted
  ├── Updates calendar dots
  └── Closes modal
        │
        ▼
PlannerScreen shows Push Day workout for that date
```

### Flow 2: Build Custom Workout

```
User taps "Custom Workout" on EmptyDayState
        │
        ▼
Navigate to WorkoutBuilderScreen
        │
        ▼
User names workout → "Upper Hypertrophy"
        │
        ▼
User taps "+ Add Exercise from Library"
        │
        ▼
ExerciseLibraryScreen opens
  ├── User searches or browses by muscle group
  ├── Selects exercises (multi-select)
  └── Taps "Add Selected (3)"
        │
        ▼
Back to WorkoutBuilder with exercises added
        │
        ▼
User adjusts sets, reps, weight per exercise
        │
        ▼
User taps "Apply to Friday Apr 25"
  └── OR: "Save as Template" → creates reusable template
```

### Flow 3: Monthly Calendar Overview

```
User taps 📅 icon in PlannerScreen header
        │
        ▼
MonthlyCalendarScreen opens
  ├── Month grid with activity dots
  ├── Monthly stats at bottom
  └── User can swipe between months
        │
        ▼
User taps a specific day (e.g., Apr 18)
        │
        ▼
Navigate back to PlannerScreen with selectedDate = "2026-04-18"
```

### Flow 4: Progressive Overload Feedback

```
User opens a day with planned workout
        │
        ▼
For each exercise with history:
  ├── Fetch last 2 sessions of this exercise
  ├── Run overload algorithm
  └── Display OverloadSuggestionBadge
        │
        ▼
Badge shows: "↑ Add 2.5kg — you hit all target reps"
        │
        ▼
Sets are pre-filled with suggested weight
User can accept or modify
```

---

## 🔗 API Endpoints (Planner)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/planner/days?from=&to=` | Get day plans for a date range |
| GET | `/planner/day/:date` | Get single day plan |
| PUT | `/planner/day/:date` | Update a day's plan |
| DELETE | `/planner/day/:date/workout` | Remove workout from day |
| GET | `/planner/templates` | List all saved templates |
| POST | `/planner/templates` | Create a new template |
| PUT | `/planner/templates/:id` | Update a template |
| DELETE | `/planner/templates/:id` | Delete a template |
| GET | `/planner/exercises` | Full exercise library |
| GET | `/planner/exercises/search?q=` | Search exercises |
| GET | `/planner/overload/:exerciseId` | Get overload suggestion for exercise |
| GET | `/planner/month/:year/:month` | Monthly overview with stats |

---

## ✅ Acceptance Criteria

### Calendar & Navigation
- [ ] Calendar strip renders 21 days with correct day names and numbers
- [ ] Tapping a day selects it and shows that day's content
- [ ] Selected day has blue pill highlight with ambient shadow
- [ ] Today has an outline border when not selected
- [ ] "Jump to Today" header button works correctly
- [ ] Activity dots (🔵 workout, 🟢 nutrition) appear on correct days
- [ ] Monthly calendar opens from header icon
- [ ] Monthly calendar shows dots for all planned days
- [ ] Tapping a day in monthly view returns to planner with that date

### Workout Templates
- [ ] Saved Templates modal opens from header button and empty state CTA
- [ ] At least 4 templates visible (Push, Pull, Legs, Upper)
- [ ] Each template card shows icon, name, duration, exercise count, description
- [ ] Muscle group chips render correctly
- [ ] Exercise preview shows first 3 exercises with sets×reps
- [ ] Tapping a template applies it to the selected day
- [ ] Applied template creates proper PlannedExercises with uncompleted sets
- [ ] Modal closes after selection
- [ ] "Swap with template" replaces existing workout

### Custom Workout Builder
- [ ] Exercise Library shows all exercises grouped by muscle
- [ ] Search filters exercises in real-time
- [ ] Multi-select allows adding multiple exercises
- [ ] Workout builder shows all selected exercises with editable sets
- [ ] Can add/remove sets per exercise
- [ ] Can edit weight and reps inline
- [ ] "Apply to Day" inserts workout into selected calendar day
- [ ] "Save as Template" creates reusable template

### Progressive Overload
- [ ] Each exercise with history shows an overload badge
- [ ] Badge shows previous best weight × reps
- [ ] Overload suggestion calculated based on completion history
- [ ] Suggested weight pre-fills in new sets
- [ ] Confidence indicator (high/medium/low) renders in correct color

### Set Tracking
- [ ] Set table renders SET | KG | REPS | ✓ columns
- [ ] Tapping checkbox toggles set completion
- [ ] Completed sets show green tint
- [ ] Weight and reps are editable inline
- [ ] Volume recalculates on toggle
- [ ] Total workout volume updates in header
- [ ] RPE column visible (optional)
- [ ] Past days are read-only (no toggling or editing)

### Nutrition Integration
- [ ] Nutrition summary card shows below workout section
- [ ] Calorie progress bar renders correctly
- [ ] Macro bars (protein/carbs/fat) show progress
- [ ] "Remaining" badge shows correct surplus/deficit
- [ ] Days with no nutrition show empty nutrition state

### Empty & Rest States
- [ ] Empty day (no plan) shows calendar+ icon with CTAs
- [ ] Rest day shows 😴 emoji with recovery message
- [ ] "Override with workout" on rest days opens template modal
- [ ] Past empty days show read-only message (no CTAs)

---

## 🏁 Project Completion Checklist

After Milestone 7, the app should have:

- [x] M1 — Auth (Login + Signup)
- [x] M2 — Workout (live tracking + sensor)
- [x] M3 — Nutrition (calorie + meal logging)
- [x] M4 — Community (social feed + interactions)
- [x] M5 — AI Assistant (contextual chat coach)
- [x] M6 — Activity (charts + history + PRs)
- [x] M7 — Planner (calendar + templates + overload)

**Post-M7 considerations:**
- Workout timer / rest timer between sets
- Superset & circuit support
- Workout sharing to community feed
- AI-generated workout suggestions based on goals
- Export workout data (CSV / PDF)
- Apple Watch / WearOS live set tracking
- Push notifications (workout reminders, overload alerts)

---

*← [Milestone 6](./MILESTONE_6_ACTIVITY.md) | [Back to README →](./README.md)*
