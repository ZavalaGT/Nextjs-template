'use server';

import { fetchWithLogger } from '@/lib/api/fetch-interceptor';
import type { AuthResult, UserProfile } from '@/types/auth';

import { logger } from '../../logger';
import { createAuthError, getApiUrl, handleApiError } from '../auth/constants';
import { getAccessToken } from '../auth/session';

export interface UsersPagination {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface UsersListResponse {
  users: UserProfile[];
  pagination: UsersPagination;
}

export async function getUsers(
  page = 1,
  limit = 10,
): Promise<AuthResult<UsersListResponse>> {
  try {
    const tokenResult = await getAccessToken();
    if (!tokenResult.success) {
      return { success: false, error: tokenResult.error };
    }

    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    const requestUrl = `${getApiUrl()}/admin/users?${params}`;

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
      data: UserProfile[];
      meta: { pagination: UsersPagination };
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
        users: body.data,
        pagination: body.meta.pagination,
      },
    };
  } catch (error) {
    logger.error(`Error fetching users: ${error}`);
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error al obtener lista de usuarios'),
    };
  }
}

export async function blockUser(userId: string): Promise<AuthResult<void>> {
  try {
    const tokenResult = await getAccessToken();
    if (!tokenResult.success) {
      return { success: false, error: tokenResult.error };
    }

    const requestUrl = `${getApiUrl()}/admin/users/${userId}/block`;
    logger.debug(`Blocking user ${userId}`);

    const response = await fetchWithLogger(requestUrl, {
      method: 'PATCH',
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

    return { success: true, data: undefined };
  } catch (error) {
    logger.error(`Error blocking user: ${error}`);
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error al bloquear usuario'),
    };
  }
}
