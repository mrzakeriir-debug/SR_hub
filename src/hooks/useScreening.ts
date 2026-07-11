import { useState, useCallback } from 'react';
import { ScreeningStatus } from '../types';

interface ScreeningHookState {
  isLoading: boolean;
  error: Error | null;
  currentPaperIndex: number;
}

/**
 * Hook for managing screening workflow
 * @returns Screening operations and state
 */
export const useScreening = () => {
  const [state, setState] = useState<ScreeningHookState>({
    isLoading: false,
    error: null,
    currentPaperIndex: 0,
  });

  const screenPaper = useCallback(
    async (
      projectId: string,
      paperId: string,
      decision: ScreeningStatus,
      reasoning: string,
      exclusionReason?: string
    ) => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      try {
        const response = await fetch('/api/screening', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            projectId,
            paperId,
            decision,
            reasoning,
            exclusionReason,
          }),
        });
        if (!response.ok) throw new Error('Failed to save screening decision');
        return await response.json();
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        setState((prev) => ({ ...prev, error }));
        throw error;
      } finally {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    },
    []
  );

  const getScreeningStats = useCallback(async (projectId: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/screening-stats`);
      if (!response.ok) throw new Error('Failed to fetch screening stats');
      return await response.json();
    } catch (err) {
      console.error('Error fetching screening stats:', err);
      return null;
    }
  }, []);

  return {
    isLoading: state.isLoading,
    error: state.error,
    currentPaperIndex: state.currentPaperIndex,
    screenPaper,
    getScreeningStats,
  };
};
