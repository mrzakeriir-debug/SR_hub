import { useProjectContext } from '../contexts';
import { SystematicReviewProject } from '../types';

/**
 * Hook for managing project operations
 * @returns Project context methods and state
 */
export const useProject = () => {
  const context = useProjectContext();

  return {
    project: context.project,
    isLoading: context.isLoading,
    error: context.error,
    updateProject: context.updateProject,
    createProject: context.createProject,
    deleteProject: context.deleteProject,
    loadProject: context.loadProject,
  };
};
