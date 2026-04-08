'use server';

import { fetchWithLogger } from '@/lib/api/fetch-interceptor';
import type { Permission, Role } from '@/types/admin';
import type { AuthResult } from '@/types/auth';

import { logger } from '../../logger';
import { createAuthError, getApiUrl, handleApiError } from '../auth/constants';
import { getAccessToken } from '../auth/session';
import type { UsersPagination } from './users';

export interface RolesListResponse {
  roles: Role[];
  pagination: UsersPagination | null;
}

export async function getRoles(
  page = 1,
  limit = 50,
): Promise<AuthResult<RolesListResponse>> {
  try {
    const tokenResult = await getAccessToken();
    if (!tokenResult.success) {
      return { success: false, error: tokenResult.error };
    }

    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    const requestUrl = `${getApiUrl()}/role?${params}`;

    const response = await fetchWithLogger(requestUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenResult.data}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: handleApiError(response.status, errorData.message),
      };
    }

    const body: {
      success: boolean;
      data: Role[];
      meta: { pagination: UsersPagination } | null;
    } = await response.json();

    if (!body.success || !body.data) {
      return {
        success: false,
        error: createAuthError('SERVER_ERROR', 'Respuesta inválida del servidor'),
      };
    }

    return {
      success: true,
      data: {
        roles: body.data,
        pagination: body.meta?.pagination ?? null,
      },
    };
  } catch (error) {
    logger.error(`Error fetching roles: ${error}`);
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error al obtener roles'),
    };
  }
}

export async function getPermissions(): Promise<AuthResult<Permission[]>> {
  try {
    const tokenResult = await getAccessToken();
    if (!tokenResult.success) {
      return { success: false, error: tokenResult.error };
    }

    const requestUrl = `${getApiUrl()}/roles/permissions`;

    const response = await fetchWithLogger(requestUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenResult.data}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: handleApiError(response.status, errorData.message),
      };
    }

    const body: {
      success: boolean;
      data: Permission[];
      meta: null;
    } = await response.json();

    if (!body.success || !body.data) {
      return {
        success: false,
        error: createAuthError('SERVER_ERROR', 'Respuesta inválida del servidor'),
      };
    }

    return { success: true, data: body.data };
  } catch (error) {
    logger.error(`Error fetching permissions: ${error}`);
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error al obtener permisos'),
    };
  }
}

export interface CreateRolePayload {
  name: string;
  description: string;
  permission_codes: string[];
}

export async function createRole(payload: CreateRolePayload): Promise<AuthResult<Role>> {
  try {
    const tokenResult = await getAccessToken();
    if (!tokenResult.success) {
      return { success: false, error: tokenResult.error };
    }

    const requestUrl = `${getApiUrl()}/role`;

    const response = await fetchWithLogger(requestUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenResult.data}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: handleApiError(response.status, errorData.message),
      };
    }

    const body: { success: boolean; data: Role } = await response.json();

    if (!body.success || !body.data) {
      return {
        success: false,
        error: createAuthError('SERVER_ERROR', 'Respuesta inválida del servidor'),
      };
    }

    return { success: true, data: body.data };
  } catch (error) {
    logger.error(`Error creating role: ${error}`);
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error al crear rol'),
    };
  }
}

export async function getRoleById(id: string): Promise<AuthResult<Role>> {
  try {
    const tokenResult = await getAccessToken();
    if (!tokenResult.success) {
      return { success: false, error: tokenResult.error };
    }

    const requestUrl = `${getApiUrl()}/roles/${id}`;

    const response = await fetchWithLogger(requestUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenResult.data}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: handleApiError(response.status, errorData.message),
      };
    }

    const body: { success: boolean; data: Role } = await response.json();

    if (!body.success || !body.data) {
      return {
        success: false,
        error: createAuthError('SERVER_ERROR', 'Respuesta inválida del servidor'),
      };
    }

    return { success: true, data: body.data };
  } catch (error) {
    logger.error(`Error fetching role: ${error}`);
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error al obtener rol'),
    };
  }
}

export type UpdateRolePayload = CreateRolePayload;

export async function updateRole(
  id: string,
  payload: UpdateRolePayload,
): Promise<AuthResult<Role>> {
  try {
    const tokenResult = await getAccessToken();
    if (!tokenResult.success) {
      return { success: false, error: tokenResult.error };
    }

    const requestUrl = `${getApiUrl()}/roles/${id}`;

    const response = await fetchWithLogger(requestUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenResult.data}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: handleApiError(response.status, errorData.message),
      };
    }

    const body: { success: boolean; data: Role } = await response.json();

    if (!body.success || !body.data) {
      return {
        success: false,
        error: createAuthError('SERVER_ERROR', 'Respuesta inválida del servidor'),
      };
    }

    return { success: true, data: body.data };
  } catch (error) {
    logger.error(`Error updating role: ${error}`);
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error al actualizar rol'),
    };
  }
}
