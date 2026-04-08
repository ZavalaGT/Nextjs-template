'use client';

import { useRouter } from 'next/navigation';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import { SessionExpiryDialog } from '@/components/session-expiry-dialog';
import { getUserProfile, logout as logoutAction } from '@/lib/actions/auth';
import type { UserProfile, UserRole } from '@/types/auth';

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  hasRole: (role: UserRole | UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const result = await getUserProfile();
      if (result.success) {
        setUser(result.data);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const logout = useCallback(async () => {
    try {
      await logoutAction();
      setUser(null);
      router.push('/auth/login');
      router.refresh();
    } catch {
      // Force logout on client even if server action fails
      setUser(null);
      router.push('/auth/login');
    }
  }, [router]);

  const hasRole = useCallback(
    (role: UserRole | UserRole[]) => {
      if (!user) return false;
      const roles = Array.isArray(role) ? role : [role];
      return roles.includes(user.user_type as UserRole);
    },
    [user],
  );

  const value: AuthContextValue = {
    user,
    isLoading,
    isAuthenticated: !!user,
    logout,
    refreshSession,
    hasRole,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      {!isLoading && !!user && <SessionExpiryDialog />}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

/**
 * Hook to check if user has required role
 */
export function useRole(requiredRole: UserRole | UserRole[]) {
  const { user, isLoading, hasRole } = useAuth();
  return {
    isAllowed: hasRole(requiredRole),
    isLoading,
    user,
  };
}

/**
 * Hook to protect client components that require authentication
 */
export function useRequireAuth(redirectTo = '/auth/login') {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push(redirectTo);
    }
  }, [isAuthenticated, isLoading, redirectTo, router]);

  return { isAuthenticated, isLoading, user };
}

interface UseRequireRoleOptions {
  /** URL to redirect if not authenticated */
  loginRedirect?: string;
  /** URL to redirect if authenticated but wrong role */
  unauthorizedRedirect?: string;
}

/**
 * Hook to protect client components that require specific role(s)
 * Combines authentication check with role verification
 */
export function useRequireRole(
  requiredRole: UserRole | UserRole[],
  options: UseRequireRoleOptions = {},
) {
  const { loginRedirect = '/auth/login', unauthorizedRedirect = '/unauthorized' } =
    options;
  const { isAuthenticated, isLoading, user, hasRole } = useAuth();
  const router = useRouter();
  const isAllowed = hasRole(requiredRole);

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.push(loginRedirect);
      return;
    }

    if (!isAllowed) {
      router.push(unauthorizedRedirect);
    }
  }, [
    isAuthenticated,
    isLoading,
    isAllowed,
    loginRedirect,
    unauthorizedRedirect,
    router,
  ]);

  return {
    isLoading,
    isAuthenticated,
    isAllowed,
    user,
  };
}
