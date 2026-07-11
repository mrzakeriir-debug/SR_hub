import { useState, useCallback } from 'react';

interface ExtractionHookState {
  isLoading: boolean;
  error: Error | null;
}

/**
 * Hook for managing data extraction workflow
 * @returns Extraction operations and state
 */
export const useExtraction = () => {
  const [state, setState] = useState<ExtractionHookState>({
    isLoading: false,
    error: null,
  });

  const extractData = useCallback(
    async (
      projectId: string,
      paperId: string,
      title: string,
      abstract: string,
      fields: Array<{ id: string; name: string; type: string }>
    ) => {
      setState({ isLoading: true, error: null });
      try {
        const response = await fetch('/api/ai/extract', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            abstract,
            fields,
          }),
        });
        if (!response.ok) throw new Error('Failed to extract data');
        return await response.json();
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        setState({ isLoading: false, error });
        throw error;
      } finally {
        setState({ isLoading: false, error: null });
      }
    },
    []
  );

  const saveExtraction = useCallback(
    async (projectId: string, paperId: string, extractedData: Record<string, any>) => {
      try {
        const response = await fetch('/api/extractions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            projectId,
            paperId,
            extractedData,
          }),
        });
        if (!response.ok) throw new Error('Failed to save extraction');
        return await response.json();
      } catch (err) {
        console.error('Error saving extraction:', err);
        throw err;
      }
    },
    []
  );

  return {
    isLoading: state.isLoading,
    error: state.error,
    extractData,
    saveExtraction,
  };
};
