import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "../../../../utils/alertUtils";
import {
  Exercise,
  SplitOnboardingDraft,
  WorkoutGroup,
  UserSplit,
  PersistedUserConfig,
} from "../types/splitOnboarding.types";
import { PRESET_SPLITS } from "../constants/presetSplits";
import { store } from "../../../../store";
import { onboardingService } from "../../../../services/onboarding.service";

const DRAFT_STORAGE_KEY = "@fit_app/split_onboarding_draft";
const USER_CONFIG_KEY = "@fit_app/user_split";

interface SplitOnboardingState {
  currentStep: number;
  draft: SplitOnboardingDraft;
  isSaving: boolean;
  isLoading: boolean;
  isHydrated: boolean;

  // Actions
  setStep: (step: number) => void;
  selectSplit: (splitId: string, isCustom: boolean) => void;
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
  hydrate: () => Promise<void>;
  addGroup: () => void;
  removeGroup: (groupId: string) => void;
  skipOnboarding: () => void;
}

const defaultDraft: SplitOnboardingDraft = {
  version: 1,
  currentStep: 0,
  selectedSplitId: null,
  isCustomSplit: false,
  customSplitName: "",
  workoutGroups: [],
  lastSavedAt: new Date().toISOString(),
};

export const useSplitOnboardingStore = create<SplitOnboardingState>(
  (set, get) => ({
    currentStep: 0,
    draft: defaultDraft,
    isSaving: false,
    isLoading: true,
    isHydrated: false,

    hydrate: async () => {
      try {
        const storedDraftStr = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
        let storedDraft: SplitOnboardingDraft | null = null;
        if (storedDraftStr) {
          storedDraft = JSON.parse(storedDraftStr) as SplitOnboardingDraft;
        }

        const token = store.getState().auth.token;

        // Try getting draft from server if authenticated
        if (token) {
          try {
            const serverDraftRes = await onboardingService.getWorkoutDraft(token);
            if (serverDraftRes && serverDraftRes.draft) {
              const serverDraft = serverDraftRes.draft as SplitOnboardingDraft;
              // Sync local with server if server draft has newer state
              if (!storedDraft || new Date(serverDraft.lastSavedAt) > new Date(storedDraft.lastSavedAt)) {
                storedDraft = serverDraft;
                await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(serverDraft));
              }
            }
          } catch (serverErr) {
            console.warn("Failed to retrieve workout draft from server, using local draft:", serverErr);
          }
        }

        // Try getting completed configuration from server if authenticated
        if (token) {
          try {
            const serverConfig = await onboardingService.getWorkoutConfig(token);
            if (serverConfig && serverConfig.splitOnboardingComplete) {
              // Write server config locally to sync
              const localConfig: PersistedUserConfig = {
                splitOnboardingComplete: serverConfig.splitOnboardingComplete,
                activeSplitId: serverConfig.activeSplitId,
                splits: serverConfig.splits || [],
                customExercises: serverConfig.customExercises || [],
              };
              await AsyncStorage.setItem(USER_CONFIG_KEY, JSON.stringify(localConfig));
            }
          } catch (serverErr) {
            console.warn("Failed to retrieve complete workout config from server:", serverErr);
          }
        }

        if (storedDraft) {
          if (storedDraft.version === defaultDraft.version) {
            set({
              draft: storedDraft,
              currentStep: storedDraft.currentStep,
              isHydrated: true,
              isLoading: false,
            });
            return;
          } else {
            await AsyncStorage.removeItem(DRAFT_STORAGE_KEY);
            Alert.alert(
              "App Updated",
              "We updated the setup flow — let's start fresh. It'll only take a minute.",
            );
          }
        }
      } catch (e) {
        console.error("Failed to load draft", e);
      }
      set({ isHydrated: true, isLoading: false });
    },

    setStep: (step: number) => {
      set((state) => ({
        currentStep: step,
        draft: {
          ...state.draft,
          currentStep: step as 0 | 1 | 2 | 3 | 4,
          lastSavedAt: new Date().toISOString(),
        },
      }));
    },

    selectSplit: (splitId: string, isCustom: boolean) => {
      set((state) => {
        let workoutGroups: WorkoutGroup[] = [];

        if (!isCustom) {
          const preset = PRESET_SPLITS.find((p) => p.id === splitId);
          if (preset) {
            workoutGroups = preset.workoutGroups.map((t, index) => ({
              id: t.id,
              label: t.label,
              exercises: [],
              order: index,
            }));
          }
        } else {
          workoutGroups = [
            {
              id: Date.now().toString(),
              label: "Custom Group 1",
              exercises: [],
              order: 0,
            },
          ];
        }

        return {
          draft: {
            ...state.draft,
            selectedSplitId: splitId,
            isCustomSplit: isCustom,
            workoutGroups,
            lastSavedAt: new Date().toISOString(),
          },
        };
      });
    },

    updateGroupLabel: (groupId: string, label: string) => {
      set((state) => {
        const newWorkoutGroups = state.draft.workoutGroups.map((group) => {
          if (group.id === groupId) {
            return { ...group, label };
          }
          return group;
        });
        return {
          draft: {
            ...state.draft,
            workoutGroups: newWorkoutGroups,
            lastSavedAt: new Date().toISOString(),
          },
        };
      });
    },

    addGroup: () => {
      set((state) => {
        const newGroup: WorkoutGroup = {
          id: Date.now().toString(),
          label: `Custom Group ${state.draft.workoutGroups.length + 1}`,
          exercises: [],
          order: state.draft.workoutGroups.length,
        };
        return {
          draft: {
            ...state.draft,
            workoutGroups: [...state.draft.workoutGroups, newGroup],
            lastSavedAt: new Date().toISOString(),
          },
        };
      });
    },

    removeGroup: (groupId: string) => {
      set((state) => {
        const newWorkoutGroups = state.draft.workoutGroups.filter(
          (g) => g.id !== groupId,
        );
        return {
          draft: {
            ...state.draft,
            workoutGroups: newWorkoutGroups,
            lastSavedAt: new Date().toISOString(),
          },
        };
      });
    },

    toggleExercise: (groupId: string, exercise: Exercise) => {
      set((state) => {
        const newWorkoutGroups = state.draft.workoutGroups.map((group) => {
          if (group.id === groupId) {
            const exists = group.exercises.find((e) => e.id === exercise.id);
            if (exists) {
              return {
                ...group,
                exercises: group.exercises.filter((e) => e.id !== exercise.id),
              };
            } else {
              return { ...group, exercises: [...group.exercises, exercise] };
            }
          }
          return group;
        });
        return {
          draft: {
            ...state.draft,
            workoutGroups: newWorkoutGroups,
            lastSavedAt: new Date().toISOString(),
          },
        };
      });
    },

    reorderExercises: (groupId: string, fromIndex: number, toIndex: number) => {
      set((state) => {
        const newWorkoutGroups = state.draft.workoutGroups.map((group) => {
          if (group.id === groupId) {
            const exercises = [...group.exercises];
            const [movedItem] = exercises.splice(fromIndex, 1);
            exercises.splice(toIndex, 0, movedItem);
            return { ...group, exercises };
          }
          return group;
        });
        return {
          draft: {
            ...state.draft,
            workoutGroups: newWorkoutGroups,
            lastSavedAt: new Date().toISOString(),
          },
        };
      });
    },

    saveDraft: async () => {
      const draft = get().draft;
      if (draft.currentStep === 0) return;

      set({ isSaving: true });
      try {
        await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));

        // Sync draft to server if logged in
        const token = store.getState().auth.token;
        if (token) {
          try {
            await onboardingService.saveWorkoutDraft(token, draft);
          } catch (syncErr) {
            console.warn("Failed to sync workout onboarding draft to server:", syncErr);
          }
        }
      } catch (e) {
        console.error("Failed to save draft", e);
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
          name: draft.isCustomSplit
            ? draft.customSplitName || "Custom Split"
            : PRESET_SPLITS.find((p) => p.id === draft.selectedSplitId)?.name ||
              "My Split",
          isCustom: draft.isCustomSplit,
          presetId: draft.isCustomSplit
            ? undefined
            : draft.selectedSplitId || undefined,
          workoutGroups: draft.workoutGroups,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        const userConfigStr = await AsyncStorage.getItem(USER_CONFIG_KEY);
        const userConfig: PersistedUserConfig = userConfigStr
          ? JSON.parse(userConfigStr)
          : {
              splitOnboardingComplete: false,
              activeSplitId: null,
              splits: [],
              customExercises: [],
            };

        userConfig.splits.push(userSplit);
        userConfig.activeSplitId = userSplit.id;
        userConfig.splitOnboardingComplete = true;

        await AsyncStorage.setItem(USER_CONFIG_KEY, JSON.stringify(userConfig));
        await AsyncStorage.removeItem(DRAFT_STORAGE_KEY);

        // Sync completed config to server if logged in
        const token = store.getState().auth.token;
        if (token) {
          try {
            await onboardingService.saveWorkoutConfig(token, userConfig);
          } catch (syncErr) {
            console.warn("Failed to sync completed workout configuration to server:", syncErr);
          }
        }

        set({ draft: defaultDraft, currentStep: 0 });
      } catch (e) {
        console.error("Failed to complete split onboarding", e);
        throw e;
      } finally {
        set({ isSaving: false });
      }
    },

    skipOnboarding: () => {
      set((state) => ({
        draft: { ...state.draft, isSkipped: true },
        currentStep: 0,
      }));
    },

    resetDraft: () => {
      set({ draft: defaultDraft, currentStep: 0 });
      AsyncStorage.removeItem(DRAFT_STORAGE_KEY).catch(console.error);
    },
  }),
);
