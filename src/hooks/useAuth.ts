import { useAuthContext } from '../contexts';

/**
 * Hook for authentication operations
 * @returns Auth context methods and state
 */
export const useAuth = () => {
  const context = useAuthContext();

  return {
    user: context.user,
    isLoading: context.isLoading,
    error: context.error,
    isAuthenticated: context.isAuthenticated,
    login: context.login,
    signup: context.signup,
    logout: context.logout,
    refreshToken: context.refreshToken,
  };
};
