'use client';

import type { ReactNode } from 'react';

import { useAuth } from '@/hooks/use-auth';
import type { UserRole } from '@/types/auth';

interface RoleGateProps {
  /** Required role(s) to view children */
  allowedRoles: UserRole | UserRole[];
  /** Content to show when user has required role */
  children: ReactNode;
  /** Content to show when loading (optional) */
  loadingFallback?: ReactNode;
  /** Content to show when user doesn't have required role (optional) */
  fallback?: ReactNode;
  /** If true, shows nothing instead of fallback when unauthorized */
  hideOnUnauthorized?: boolean;
}

/**
 * Component to conditionally render content based on user role
 * Use this to protect sections within a page, not entire pages
 *
 * @example
 * // Show only to admins
 * <RoleGate allowedRoles="admin">
 *   <AdminPanel />
 * </RoleGate>
 *
 * @example
 * @example
 * // Hide completely if not authorized
 * <RoleGate allowedRoles="admin" hideOnUnauthorized>
 *   <DeleteButton />
 * </RoleGate>
 */
export function RoleGate({
  allowedRoles,
  children,
  loadingFallback = null,
  fallback = null,
  hideOnUnauthorized = false,
}: RoleGateProps) {
  const { isLoading, hasRole, isAuthenticated } = useAuth();

  if (isLoading) {
    return <>{loadingFallback}</>;
  }

  if (!isAuthenticated) {
    return hideOnUnauthorized ? null : <>{fallback}</>;
  }

  const isAllowed = hasRole(allowedRoles);

  if (!isAllowed) {
    return hideOnUnauthorized ? null : <>{fallback}</>;
  }

  return <>{children}</>;
}

/**
 * Component that shows content only to admin users
 */
export function AdminOnly({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return (
    <RoleGate allowedRoles="admin" fallback={fallback} hideOnUnauthorized={!fallback}>
      {children}
    </RoleGate>
  );
}

/**
 * Component that shows content only to regular users
 */
export function UserOnly({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return (
    <RoleGate allowedRoles="user" fallback={fallback} hideOnUnauthorized={!fallback}>
      {children}
    </RoleGate>
  );
}
