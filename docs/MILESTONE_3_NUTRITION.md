# Milestone 3 — Nutrition Screen

> **Duration:** Week 3–4  
> **Goal:** Build the Nutrition tab with caloric intake tracking, macronutrient progress bars, meal logging by meal type, and diet plan management.

---

## 🎯 Objectives

- [ ] Today's Caloric Intake donut chart
- [ ] Macronutrient progress bars (Protein, Carbs, Fat)
- [ ] Meal Log sections (Breakfast, Lunch, Dinner, Snacks)
- [ ] Individual food item rows with macro breakdown
- [ ] "Log Your Meal" button and food search/add flow
- [ ] Date picker to view past days
- [ ] Manage Diet Plan navigation link
- [ ] Nutrition slice in Redux
- [ ] Backend integration

---

## 📦 New Dependencies

```bash
# Donut / ring chart
npm install react-native-gifted-charts
# or
npm install react-native-svg
npm install react-native-progress

# Date picker
npm install @react-native-community/datetimepicker

# Camera (for meal photo logging — optional)
npm install react-native-vision-camera
```

---

## 🗂️ File Structure — This Milestone

```
src/
├── screens/
│   └── nutrition/
│       ├── NutritionScreen.tsx         ← Main screen
│       ├── LogMealScreen.tsx           ← Food search & logging
│       └── DietPlanScreen.tsx          ← Diet plan management
├── components/
│   └── nutrition/
│       ├── CalorieDonutChart.tsx       ← Ring chart with kcal in center
│       ├── MacroProgressBar.tsx        ← Labeled progress bar per macro
│       ├── MealSection.tsx             ← Meal group (Breakfast, Lunch…)
│       ├── FoodItemRow.tsx             ← Individual food entry
│       ├── MacroBadge.tsx              ← Inline macro pill (25g protein)
│       ├── DateSelector.tsx            ← Horizontal date picker row
│       └── LogMealFAB.tsx              ← Floating "LOG YOUR MEAL" button
├── store/
│   └── slices/
│       └── nutritionSlice.ts
├── services/
│   └── nutrition.service.ts
├── hooks/
│   └── useNutrition.ts
└── types/
    └── nutrition.types.ts
```

---

## 🎨 Screen Layout

```
┌────────────────────────────────────────┐
│  👤 Welcome Back, Michael   📶  🔋  ⚙️ │
│  ✅ Connected to Sensor   April 23  ▾  │ ← Date selector
├────────────────────────────────────────┤
│  Today's Caloric Intake   ● ● ● ●      │ ← Pagination dots
│                                        │
│   ╭───────────╮   1,850 / 2500 kcal   │
│   │  1,850    │   ████████░░ PROTEIN  │
│   │ /2500kcal │   140g / 200g         │
│   ╰───────────╯   High Protein Intake │
│                                        │
│                   ████████░░ CARBS    │
│                   220g / 250g         │
│                   Moderate Carbs      │
│                                        │
│                   ████████░░ FAT      │
│                   60g / 70g           │
│                   Low Fat Intake      │
│                                        │
│         [ LOG YOUR MEAL ]             │
├────────────────────────────────────────┤
│  Meal Log                              │
│                                        │
│  Breakfast            7:40 AM         │
│  🥚 Scrambled Eggs (3 eggs)    270    │
│     25g P │ 1g C │ 19g F             │
│  🍞 Toast (2 slices)           150    │
│     4g P  │ 26g C │ 2g F            │
│  🥜 Peanut Butter              180    │
│     8g P  │ 7g C │ 14g F            │
│                                        │
│  Lunch               12:15 PM         │
│  🍗 Grilled Chicken 180g      350    │
│     47g P │ 5g C │ 16g F            │
│  🍚 Brown Rice 1 cup           200    │
│     5g P  │ 44g C │ 2g F           │
│  🥑 Avocado (1/2)              200    │
│     10g P │ 17g C │ 17g F          │
│                              + Add   │
├────────────────────────────────────────┤
│  📋 Manage Diet Plan              >   │
└────────────────────────────────────────┘
```

---

## 🧩 Component Details

### `CalorieDonutChart`

```ts
interface CalorieDonutChartProps {
  consumed: number;         // e.g. 1850
  goal: number;             // e.g. 2500
  proteinKcal: number;      // for segment coloring
  carbsKcal: number;
  fatKcal: number;
}
```

**Segments (arc colors):**
- Protein → `#3B82F6` (blue)
- Carbs → `#22C55E` (green)
- Fat → `#F59E0B` (orange)
- Remaining → `#1E2A3A` (dark unfilled)

Center text: consumed kcal (large) + `/goal kcal` (small muted)

---

### `MacroProgressBar`

```ts
interface MacroProgressBarProps {
  label: 'PROTEIN' | 'CARBS' | 'FAT';
  consumed: number;   // grams
  goal: number;       // grams
  color: string;
  statusLabel: string; // e.g. "High Protein Intake"
}
```

**Progress fill rules:**
- < 50% of goal → warning orange
- 50–89% of goal → use `color` prop
- ≥ 100% of goal → bright green (over target)

---

### `FoodItemRow`

```ts
interface FoodItemRowProps {
  name: string;
  quantity: string;      // e.g. "3 eggs", "1 cup"
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  imageUrl?: string;
  onPress?: () => void;
  onDelete?: () => void;
}
```

Layout: `[icon] [name + quantity] [calories]` with macro badges below.

---

### `MealSection`

```ts
interface MealSectionProps {
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
  time: string;          // e.g. "7:40 AM"
  items: FoodItem[];
  onAddItem: () => void;
}
```

Shows meal header row, all food items, and an `+ Add` link at the bottom.

---

## 📊 Data Types (`nutrition.types.ts`)

```ts
export interface DailyNutrition {
  date: string;           // ISO date string
  totalCalories: number;
  goalCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  meals: Meal[];
}

export interface Meal {
  id: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  time: string;
  items: FoodItem[];
}

export interface FoodItem {
  id: string;
  name: string;
  brand?: string;
  quantity: number;
  unit: string;           // "g", "ml", "cup", "piece"
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  imageUrl?: string;
}

export interface FoodSearchResult {
  id: string;
  name: string;
  brand?: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  imageUrl?: string;
}
```

---

## 🗃️ State Shape (`nutritionSlice.ts`)

```ts
interface NutritionState {
  selectedDate: string;         // ISO date
  dailyLog: DailyNutrition | null;
  isLoading: boolean;
  error: string | null;
  searchResults: FoodSearchResult[];
  isSearching: boolean;
  dietPlan: DietPlan | null;
}
```

---

## 📱 Log Meal Screen (Modal / Stack)

```
┌─────────────────────────────────┐
│  ← Log Meal                     │
│  🔍 Search food...              │
├─────────────────────────────────┤
│  RECENT FOODS                   │
│  🥚 Scrambled Eggs              │
│  🍗 Grilled Chicken             │
│  🥑 Avocado                     │
├─────────────────────────────────┤
│  MY FOODS / CUSTOM              │
│  + Create Custom Food           │
├─────────────────────────────────┤
│  [SCAN BARCODE]  📷             │  ← optional feature
└─────────────────────────────────┘
```

When a food is selected, show a quantity picker modal:

```
┌────────────────────────────┐
│  Grilled Chicken           │
│  Quantity: [180] g         │
│                            │
│  Calories:    350 kcal     │
│  Protein:     47g          │
│  Carbs:        5g          │
│  Fat:         16g          │
│                            │
│  Meal: [Lunch ▾]           │
│                            │
│  [ ADD TO LOG ]            │
└────────────────────────────┘
```

---

## 📋 Manage Diet Plan Screen

Allows user to set a weekly template for meals.

```
┌──────────────────────────────────┐
│  ← Manage Diet Plan              │
│                                  │
│  Daily Calorie Goal  [2500 kcal] │
│  Protein Goal        [200g]      │
│  Carbs Goal          [250g]      │
│  Fat Goal            [70g]       │
│                                  │
│  WEEKLY TEMPLATE                 │
│  Monday   → Mediterranean Plan  │
│  Tuesday  → High Protein Plan   │
│  ...                             │
│                                  │
│  [ SAVE PLAN ]                   │
└──────────────────────────────────┘
```

---

## 🔗 API Endpoints (Nutrition)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/nutrition/daily?date=YYYY-MM-DD` | Get daily log |
| POST | `/nutrition/meals` | Add a meal entry |
| DELETE | `/nutrition/meals/:id` | Remove a meal |
| POST | `/nutrition/meals/:id/items` | Add food to meal |
| DELETE | `/nutrition/items/:id` | Remove food item |
| GET | `/foods/search?q=chicken` | Search food database |
| GET | `/foods/:id` | Food details |
| GET | `/nutrition/plan` | Get user's diet plan |
| PUT | `/nutrition/plan` | Update diet plan |

---

## ✅ Acceptance Criteria

- [ ] Donut chart correctly shows calorie breakdown by macro
- [ ] All three macro bars show correct values and colors
- [ ] Status labels reflect current intake level (High/Moderate/Low)
- [ ] Breakfast and Lunch sections render with correct food items
- [ ] Calorie totals and macro values are accurate per food
- [ ] `+ Add` opens Log Meal screen
- [ ] Food search returns results and adds item to correct meal
- [ ] Date selector changes the displayed day's log
- [ ] Manage Diet Plan saves goals to backend
- [ ] Empty state shown when no meals logged

---

*← [Milestone 2](./MILESTONE_2_WORKOUT.md) | [Milestone 4 →](./MILESTONE_4_COMMUNITY.md)*
