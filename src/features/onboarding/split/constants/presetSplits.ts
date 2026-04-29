import { MuscleGroup } from "../types/splitOnboarding.types";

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
  {
    id: "upper_lower",
    name: "Upper / Lower",
    shortDescription: "A 4-day split alternating upper and lower body.",
    daysPerWeek: 4,
    icon: "⚖️",
    workoutGroups: [
      {
        id: "upper_1",
        label: "Upper 1",
        suggestedMuscleGroups: [
          "chest",
          "back",
          "shoulders",
          "biceps",
          "triceps",
        ],
      },
      {
        id: "lower_1",
        label: "Lower 1",
        suggestedMuscleGroups: ["legs", "glutes", "core"],
      },
      {
        id: "upper_2",
        label: "Upper 2",
        suggestedMuscleGroups: [
          "chest",
          "back",
          "shoulders",
          "biceps",
          "triceps",
        ],
      },
      {
        id: "lower_2",
        label: "Lower 2",
        suggestedMuscleGroups: ["legs", "glutes", "core"],
      },
    ],
  },
  {
    id: "full_body",
    name: "Full Body",
    shortDescription: "A 3-day split hitting every muscle group each session.",
    daysPerWeek: 3,
    icon: "🏋️‍♂️",
    workoutGroups: [
      {
        id: "full_1",
        label: "Full Body 1",
        suggestedMuscleGroups: ["full_body"],
      },
      {
        id: "full_2",
        label: "Full Body 2",
        suggestedMuscleGroups: ["full_body"],
      },
      {
        id: "full_3",
        label: "Full Body 3",
        suggestedMuscleGroups: ["full_body"],
      },
    ],
  },
  {
    id: "bro_split",
    name: "Bro Split",
    shortDescription: "A 5-day split targeting one muscle group per day.",
    daysPerWeek: 5,
    icon: "💪",
    workoutGroups: [
      { id: "chest_1", label: "Chest", suggestedMuscleGroups: ["chest"] },
      { id: "back_1", label: "Back", suggestedMuscleGroups: ["back"] },
      {
        id: "shoulders_1",
        label: "Shoulders",
        suggestedMuscleGroups: ["shoulders"],
      },
      {
        id: "legs_1",
        label: "Legs",
        suggestedMuscleGroups: ["legs", "glutes"],
      },
      {
        id: "arms_1",
        label: "Arms",
        suggestedMuscleGroups: ["biceps", "triceps"],
      },
    ],
  },
  {
    id: "arnold_split",
    name: "Arnold Split",
    shortDescription: "A high-volume 6-day split pioneered by Arnold.",
    daysPerWeek: 6,
    icon: "🏆",
    workoutGroups: [
      {
        id: "chest_back_1",
        label: "Chest & Back 1",
        suggestedMuscleGroups: ["chest", "back"],
      },
      {
        id: "shoulders_arms_1",
        label: "Shoulders & Arms 1",
        suggestedMuscleGroups: ["shoulders", "biceps", "triceps"],
      },
      {
        id: "legs_1",
        label: "Legs 1",
        suggestedMuscleGroups: ["legs", "glutes"],
      },
      {
        id: "chest_back_2",
        label: "Chest & Back 2",
        suggestedMuscleGroups: ["chest", "back"],
      },
      {
        id: "shoulders_arms_2",
        label: "Shoulders & Arms 2",
        suggestedMuscleGroups: ["shoulders", "biceps", "triceps"],
      },
      {
        id: "legs_2",
        label: "Legs 2",
        suggestedMuscleGroups: ["legs", "glutes"],
      },
    ],
  },
];
