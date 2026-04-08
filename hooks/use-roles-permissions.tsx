'use client';

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import { getPermissions, getRoles } from '@/lib/actions/admin/roles';
import type { Permission, Role } from '@/types/admin';

interface RolesPermissionsContextValue {
  roles: Role[];
  permissions: Permission[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getRoleById: (id: string) => Role | undefined;
  getPermissionsByModule: (module: string) => Permission[];
}

const RolesPermissionsContext = createContext<RolesPermissionsContextValue | null>(null);

interface RolesPermissionsProviderProps {
  children: ReactNode;
}

export function RolesPermissionsProvider({ children }: RolesPermissionsProviderProps) {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const [rolesResult, permissionsResult] = await Promise.all([
      getRoles(),
      getPermissions(),
    ]);

    if (rolesResult.success) {
      setRoles(rolesResult.data.roles);
    } else {
      setError(rolesResult.error.message);
    }

    if (permissionsResult.success) {
      setPermissions(permissionsResult.data);
    } else {
      setError((prev) => prev ?? permissionsResult.error.message);
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const getRoleById = useCallback(
    (id: string) => roles.find((r) => r.id === id),
    [roles],
  );

  const getPermissionsByModule = useCallback(
    (module: string) => permissions.filter((p) => p.module === module),
    [permissions],
  );

  const value: RolesPermissionsContextValue = {
    roles,
    permissions,
    isLoading,
    error,
    refresh,
    getRoleById,
    getPermissionsByModule,
  };

  return (
    <RolesPermissionsContext.Provider value={value}>
      {children}
    </RolesPermissionsContext.Provider>
  );
}

export function useRolesPermissions() {
  const context = useContext(RolesPermissionsContext);
  if (!context) {
    throw new Error('useRolesPermissions must be used within a RolesPermissionsProvider');
  }
  return context;
}
