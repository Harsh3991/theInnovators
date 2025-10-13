import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { AuthState, LoginCredentials, SignupData, UserRole } from '../types';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  signup: (signupData: SignupData) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    token: undefined,
  });

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      const [user, token] = await Promise.all([
        authService.getCurrentUser(),
        authService.getToken(),
      ]);

      if (user && token) {
        setAuthState({
          user,
          isAuthenticated: true,
          isLoading: false,
          token,
        });
      } else {
        setAuthState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          token: undefined,
        });
      }
    } catch (error) {
      console.error('Error initializing auth:', error);
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        token: undefined,
      });
    }
  };

  const login = async (credentials: LoginCredentials): Promise<{ success: boolean; error?: string }> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      const response = await authService.login(credentials);
      
      if (response.success && response.user && response.token) {
        setAuthState({
          user: response.user,
          isAuthenticated: true,
          isLoading: false,
          token: response.token,
        });
        return { success: true };
      } else {
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return { success: false, error: response.error || 'Login failed' };
      }
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error: 'An error occurred during login' };
    }
  };

  const signup = async (signupData: SignupData): Promise<{ success: boolean; error?: string }> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      const response = await authService.signup(signupData);
      
      if (response.success && response.user && response.token) {
        setAuthState({
          user: response.user,
          isAuthenticated: true,
          isLoading: false,
          token: response.token,
        });
        return { success: true };
      } else {
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return { success: false, error: response.error || 'Signup failed' };
      }
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error: 'An error occurred during signup' };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      await authService.logout();
      
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        token: undefined,
      });

      // Explicitly navigate to login page after logout
      setTimeout(() => {
        try {
          router.replace('/(tabs)/../login' as any);
        } catch (error) {
          console.error('Navigation error:', error);
          // Fallback to root navigation
          router.replace('/' as any);
        }
      }, 100);
    } catch (error) {
      console.error('Error during logout:', error);
      // Even if logout fails, clear the local state
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        token: undefined,
      });
      
      // Still navigate to login even if logout fails
      setTimeout(() => {
        try {
          router.replace('/(tabs)/../login' as any);
        } catch (error) {
          console.error('Navigation error:', error);
          // Fallback to root navigation
          router.replace('/' as any);
        }
      }, 100);
    }
  };

  const refreshUser = async (): Promise<void> => {
    try {
      const user = await authService.getCurrentUser();
      if (user) {
        setAuthState(prev => ({ ...prev, user }));
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
    }
  };

  const contextValue: AuthContextType = {
    ...authState,
    login,
    signup,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Custom hook for protected routes
export function useRequireAuth() {
  const auth = useAuth();
  
  useEffect(() => {
    if (!auth.isLoading && !auth.isAuthenticated) {
      // In a real app, you might want to redirect to login
      console.warn('User is not authenticated');
    }
  }, [auth.isAuthenticated, auth.isLoading]);

  return auth;
}

// Custom hook for guest-only routes (login/signup pages)
export function useGuestOnly() {
  const auth = useAuth();
  
  useEffect(() => {
    if (!auth.isLoading && auth.isAuthenticated) {
      // In a real app, you might want to redirect to dashboard
      console.log('User is already authenticated');
    }
  }, [auth.isAuthenticated, auth.isLoading]);

  return auth;
}

// Custom hook for role-based access control
export function useRoleAccess(allowedRoles: UserRole[]) {
  const auth = useAuth();
  
  const hasAccess = auth.user ? allowedRoles.includes(auth.user.role) : false;
  
  return {
    ...auth,
    hasAccess,
    userRole: auth.user?.role,
  };
}