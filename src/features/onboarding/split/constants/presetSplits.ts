import { MuscleGroup } from '../types/splitOnboarding.types';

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
    dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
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
  {
    id: 'upper_lower',
    name: 'Upper / Lower',
    shortDescription: 'A 4-day split alternating upper and lower body.',
    daysPerWeek: 4,
    icon: '⚖️',
    workoutDayTemplates: [
      { id: 'upper_a', label: 'Upper A', suggestedMuscleGroups: ['chest', 'back', 'shoulders', 'biceps', 'triceps'] },
      { id: 'lower_a', label: 'Lower A', suggestedMuscleGroups: ['legs', 'glutes', 'core'] },
      { id: 'upper_b', label: 'Upper B', suggestedMuscleGroups: ['chest', 'back', 'shoulders', 'biceps', 'triceps'] },
      { id: 'lower_b', label: 'Lower B', suggestedMuscleGroups: ['legs', 'glutes', 'core'] },
    ],
    defaultWeekSchedule: [
      { dayOfWeek: 1, workoutDayTemplateId: 'upper_a' },
      { dayOfWeek: 2, workoutDayTemplateId: 'lower_a' },
      { dayOfWeek: 3, workoutDayTemplateId: null },
      { dayOfWeek: 4, workoutDayTemplateId: 'upper_b' },
      { dayOfWeek: 5, workoutDayTemplateId: 'lower_b' },
      { dayOfWeek: 6, workoutDayTemplateId: null },
      { dayOfWeek: 0, workoutDayTemplateId: null },
    ],
  },
  {
    id: 'full_body',
    name: 'Full Body',
    shortDescription: 'A 3-day split hitting every muscle group each session.',
    daysPerWeek: 3,
    icon: '🏋️‍♂️',
    workoutDayTemplates: [
      { id: 'full_a', label: 'Full Body A', suggestedMuscleGroups: ['full_body'] },
      { id: 'full_b', label: 'Full Body B', suggestedMuscleGroups: ['full_body'] },
      { id: 'full_c', label: 'Full Body C', suggestedMuscleGroups: ['full_body'] },
    ],
    defaultWeekSchedule: [
      { dayOfWeek: 1, workoutDayTemplateId: 'full_a' },
      { dayOfWeek: 2, workoutDayTemplateId: null },
      { dayOfWeek: 3, workoutDayTemplateId: 'full_b' },
      { dayOfWeek: 4, workoutDayTemplateId: null },
      { dayOfWeek: 5, workoutDayTemplateId: 'full_c' },
      { dayOfWeek: 6, workoutDayTemplateId: null },
      { dayOfWeek: 0, workoutDayTemplateId: null },
    ],
  },
  {
    id: 'bro_split',
    name: 'Bro Split',
    shortDescription: 'A 5-day split targeting one muscle group per day.',
    daysPerWeek: 5,
    icon: '💪',
    workoutDayTemplates: [
      { id: 'chest', label: 'Chest', suggestedMuscleGroups: ['chest'] },
      { id: 'back', label: 'Back', suggestedMuscleGroups: ['back'] },
      { id: 'shoulders', label: 'Shoulders', suggestedMuscleGroups: ['shoulders'] },
      { id: 'legs', label: 'Legs', suggestedMuscleGroups: ['legs', 'glutes'] },
      { id: 'arms', label: 'Arms', suggestedMuscleGroups: ['biceps', 'triceps'] },
    ],
    defaultWeekSchedule: [
      { dayOfWeek: 1, workoutDayTemplateId: 'chest' },
      { dayOfWeek: 2, workoutDayTemplateId: 'back' },
      { dayOfWeek: 3, workoutDayTemplateId: 'shoulders' },
      { dayOfWeek: 4, workoutDayTemplateId: 'legs' },
      { dayOfWeek: 5, workoutDayTemplateId: 'arms' },
      { dayOfWeek: 6, workoutDayTemplateId: null },
      { dayOfWeek: 0, workoutDayTemplateId: null },
    ],
  },
  {
    id: 'arnold_split',
    name: 'Arnold Split',
    shortDescription: 'A high-volume 6-day split pioneered by Arnold.',
    daysPerWeek: 6,
    icon: '🏆',
    workoutDayTemplates: [
      { id: 'chest_back_a', label: 'Chest & Back A', suggestedMuscleGroups: ['chest', 'back'] },
      { id: 'shoulders_arms_a', label: 'Shoulders & Arms A', suggestedMuscleGroups: ['shoulders', 'biceps', 'triceps'] },
      { id: 'legs_a', label: 'Legs A', suggestedMuscleGroups: ['legs', 'glutes'] },
      { id: 'chest_back_b', label: 'Chest & Back B', suggestedMuscleGroups: ['chest', 'back'] },
      { id: 'shoulders_arms_b', label: 'Shoulders & Arms B', suggestedMuscleGroups: ['shoulders', 'biceps', 'triceps'] },
      { id: 'legs_b', label: 'Legs B', suggestedMuscleGroups: ['legs', 'glutes'] },
    ],
    defaultWeekSchedule: [
      { dayOfWeek: 1, workoutDayTemplateId: 'chest_back_a' },
      { dayOfWeek: 2, workoutDayTemplateId: 'shoulders_arms_a' },
      { dayOfWeek: 3, workoutDayTemplateId: 'legs_a' },
      { dayOfWeek: 4, workoutDayTemplateId: 'chest_back_b' },
      { dayOfWeek: 5, workoutDayTemplateId: 'shoulders_arms_b' },
      { dayOfWeek: 6, workoutDayTemplateId: 'legs_b' },
      { dayOfWeek: 0, workoutDayTemplateId: null },
    ],
  }
];
