import { useEffect, useRef } from 'react';
import { useSplitOnboardingStore } from '../store/splitOnboardingStore';

export const useDraftPersistence = () => {
  const { draft, saveDraft } = useSplitOnboardingStore();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (draft.currentStep === 0) return;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      saveDraft();
    }, 1000) as unknown as NodeJS.Timeout; // 1s debounce

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [draft, saveDraft]);
};
