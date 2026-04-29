import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { Exercise, SplitOnboardingDraft, WorkoutDay, WorkoutDayAssignment, UserSplit, PersistedUserConfig } from '../types/splitOnboarding.types';
import { PRESET_SPLITS } from '../constants/presetSplits';

const DRAFT_STORAGE_KEY = '@fit_app/split_onboarding_draft';
const USER_CONFIG_KEY = '@fit_app/user_split';

interface SplitOnboardingState {
  currentStep: number;
  draft: SplitOnboardingDraft;
  isSaving: boolean;
  isLoading: boolean;
  isHydrated: boolean;

  // Actions
  setStep: (step: number) => void;
  selectSplit: (splitId: string, isCustom: boolean) => void;
  assignDay: (dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6, workoutDayId: string | null) => void;
  updateWorkoutLabel: (workoutDayId: string, label: string) => void;
  toggleExercise: (workoutDayId: string, exercise: Exercise) => void;
  reorderExercises: (workoutDayId: string, fromIndex: number, toIndex: number) => void;
  saveDraft: () => Promise<void>;
  completeSplit: () => Promise<void>;
  resetDraft: () => void;
  hydrate: () => Promise<void>;
  addWorkoutDay: () => void;
  removeWorkoutDay: (workoutDayId: string) => void;
  skipOnboarding: () => void;
}

const defaultDraft: SplitOnboardingDraft = {
  version: 1,
  currentStep: 0,
  selectedSplitId: null,
  isCustomSplit: false,
  customSplitName: '',
  workoutDays: [],
  weekSchedule: [
    { dayOfWeek: 1, workoutDayId: null },
    { dayOfWeek: 2, workoutDayId: null },
    { dayOfWeek: 3, workoutDayId: null },
    { dayOfWeek: 4, workoutDayId: null },
    { dayOfWeek: 5, workoutDayId: null },
    { dayOfWeek: 6, workoutDayId: null },
    { dayOfWeek: 0, workoutDayId: null },
  ],
  lastSavedAt: new Date().toISOString(),
};

export const useSplitOnboardingStore = create<SplitOnboardingState>((set, get) => ({
  currentStep: 0,
  draft: defaultDraft,
  isSaving: false,
  isLoading: true,
  isHydrated: false,

  hydrate: async () => {
    try {
      const storedDraftStr = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
      if (storedDraftStr) {
        const storedDraft = JSON.parse(storedDraftStr) as SplitOnboardingDraft;
        if (storedDraft.version === defaultDraft.version) {
          set({ draft: storedDraft, currentStep: storedDraft.currentStep, isHydrated: true, isLoading: false });
          return;
        } else {
          await AsyncStorage.removeItem(DRAFT_STORAGE_KEY);
          Alert.alert(
            'App Updated',
            'We updated the setup flow — let\'s start fresh. It\'ll only take a minute.'
          );
        }
      }
    } catch (e) {
      console.error('Failed to load draft', e);
    }
    set({ isHydrated: true, isLoading: false });
  },

  setStep: (step: number) => {
    set((state) => ({
      currentStep: step,
      draft: { ...state.draft, currentStep: step as 0 | 1 | 2 | 3 | 4, lastSavedAt: new Date().toISOString() },
    }));
  },

  selectSplit: (splitId: string, isCustom: boolean) => {
    set((state) => {
      let workoutDays: WorkoutDay[] = [];
      let weekSchedule: WorkoutDayAssignment[] = defaultDraft.weekSchedule.map(s => ({...s}));

      if (!isCustom) {
        const preset = PRESET_SPLITS.find((p) => p.id === splitId);
        if (preset) {
          workoutDays = preset.workoutDayTemplates.map((t, index) => ({
            id: t.id,
            label: t.label,
            exercises: [],
            order: index,
          }));
          weekSchedule = preset.defaultWeekSchedule.map((s) => ({
            dayOfWeek: s.dayOfWeek as any,
            workoutDayId: s.workoutDayTemplateId,
          }));
        }
      } else {
        workoutDays = [
          { id: Date.now().toString(), label: 'Custom Day 1', exercises: [], order: 0 }
        ];
        weekSchedule[0].workoutDayId = workoutDays[0].id;
      }

      return {
        draft: {
          ...state.draft,
          selectedSplitId: splitId,
          isCustomSplit: isCustom,
          workoutDays,
          weekSchedule,
          lastSavedAt: new Date().toISOString(),
        },
      };
    });
  },

  assignDay: (dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6, workoutDayId: string | null) => {
    set((state) => {
      const newSchedule = state.draft.weekSchedule.map((day) => {
        if (day.dayOfWeek === dayOfWeek) {
          return { ...day, workoutDayId };
        }
        return day;
      });
      return {
        draft: {
          ...state.draft,
          weekSchedule: newSchedule,
          lastSavedAt: new Date().toISOString(),
        },
      };
    });
  },

  updateWorkoutLabel: (workoutDayId: string, label: string) => {
    set((state) => {
      const newWorkoutDays = state.draft.workoutDays.map((day) => {
        if (day.id === workoutDayId) {
          return { ...day, label };
        }
        return day;
      });
      return {
        draft: {
          ...state.draft,
          workoutDays: newWorkoutDays,
          lastSavedAt: new Date().toISOString(),
        },
      };
    });
  },

  addWorkoutDay: () => {
    set((state) => {
      const newDay: WorkoutDay = {
        id: Date.now().toString(),
        label: `Custom Day ${state.draft.workoutDays.length + 1}`,
        exercises: [],
        order: state.draft.workoutDays.length,
      };
      return {
        draft: {
          ...state.draft,
          workoutDays: [...state.draft.workoutDays, newDay],
          lastSavedAt: new Date().toISOString(),
        },
      };
    });
  },

  removeWorkoutDay: (workoutDayId: string) => {
     set((state) => {
      const newWorkoutDays = state.draft.workoutDays.filter(d => d.id !== workoutDayId);
      const newSchedule = state.draft.weekSchedule.map(s => {
          if(s.workoutDayId === workoutDayId) return {...s, workoutDayId: null};
          return s;
      });
      return {
        draft: {
          ...state.draft,
          workoutDays: newWorkoutDays,
          weekSchedule: newSchedule,
          lastSavedAt: new Date().toISOString(),
        },
      };
    });
  },


  toggleExercise: (workoutDayId: string, exercise: Exercise) => {
    set((state) => {
      const newWorkoutDays = state.draft.workoutDays.map((day) => {
        if (day.id === workoutDayId) {
          const exists = day.exercises.find((e) => e.id === exercise.id);
          if (exists) {
            return { ...day, exercises: day.exercises.filter((e) => e.id !== exercise.id) };
          } else {
            return { ...day, exercises: [...day.exercises, exercise] };
          }
        }
        return day;
      });
      return {
        draft: {
          ...state.draft,
          workoutDays: newWorkoutDays,
          lastSavedAt: new Date().toISOString(),
        },
      };
    });
  },

  reorderExercises: (workoutDayId: string, fromIndex: number, toIndex: number) => {
    set((state) => {
      const newWorkoutDays = state.draft.workoutDays.map((day) => {
        if (day.id === workoutDayId) {
          const exercises = [...day.exercises];
          const [movedItem] = exercises.splice(fromIndex, 1);
          exercises.splice(toIndex, 0, movedItem);
          return { ...day, exercises };
        }
        return day;
      });
      return {
        draft: {
          ...state.draft,
          workoutDays: newWorkoutDays,
          lastSavedAt: new Date().toISOString(),
        },
      };
    });
  },

  saveDraft: async () => {
    const draft = get().draft;
    if (draft.currentStep === 0) return; // Don't save if haven't started

    set({ isSaving: true });
    try {
      await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch (e) {
      console.error('Failed to save draft', e);
    } finally {
      set({ isSaving: false });
    }
  },

  completeSplit: async () => {
    const { draft } = get();
    set({ isSaving: true });
    try {
      const userSplit: UserSplit = {
        id: Date.now().toString(),
        name: draft.isCustomSplit ? draft.customSplitName || 'Custom Split' : PRESET_SPLITS.find(p => p.id === draft.selectedSplitId)?.name || 'My Split',
        isCustom: draft.isCustomSplit,
        presetId: draft.isCustomSplit ? undefined : draft.selectedSplitId || undefined,
        workoutDays: draft.workoutDays,
        weekSchedule: draft.weekSchedule,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const userConfigStr = await AsyncStorage.getItem(USER_CONFIG_KEY);
      const userConfig: PersistedUserConfig = userConfigStr ? JSON.parse(userConfigStr) : {
        splitOnboardingComplete: false,
        activeSplitId: null,
        splits: [],
        customExercises: []
      };

      userConfig.splits.push(userSplit);
      userConfig.activeSplitId = userSplit.id;
      userConfig.splitOnboardingComplete = true;

      await AsyncStorage.setItem(USER_CONFIG_KEY, JSON.stringify(userConfig));
      await AsyncStorage.removeItem(DRAFT_STORAGE_KEY);
      
      set({ draft: defaultDraft, currentStep: 0 });
    } catch (e) {
      console.error('Failed to complete split onboarding', e);
      throw e;
    } finally {
      set({ isSaving: false });
    }
  },
  
  skipOnboarding: () => {
     set((state) => ({ 
       draft: { ...state.draft, isSkipped: true }, 
       currentStep: 0 
     }));
  },

  resetDraft: () => {
    set({ draft: defaultDraft, currentStep: 0 });
    AsyncStorage.removeItem(DRAFT_STORAGE_KEY).catch(console.error);
  },
}));
