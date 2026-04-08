import type { JWTPayload, User, UserRole } from '@/types/auth';

/**
 * JWT Utilities
 * Functions for handling JWT tokens without external dependencies
 */

/** Buffer time before token expiration to trigger refresh (30 seconds) */
const TOKEN_REFRESH_THRESHOLD = 30 * 1000;

/**
 * Decodes a JWT token and returns the payload
 * Does NOT verify the signature (verification should be done server-side)
 */
export function decodeJWT(token: string): JWTPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const payload = parts[1] as string;
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded) as JWTPayload;
  } catch {
    return null;
  }
}

/**
 * Checks if a JWT token is expired
 */
export function isTokenExpired(token: string): boolean {
  const payload = decodeJWT(token);
  if (!payload) {
    return true;
  }

  const now = Date.now();
  const expirationTime = payload.exp * 1000;

  return now >= expirationTime;
}

/**
 * Checks if a token will expire soon and should be refreshed
 */
export function shouldRefreshToken(token: string): boolean {
  const payload = decodeJWT(token);
  if (!payload) {
    return true;
  }

  const now = Date.now();
  const expirationTime = payload.exp * 1000;

  return now >= expirationTime - TOKEN_REFRESH_THRESHOLD;
}

/**
 * Gets the remaining time until token expiration in milliseconds
 */
export function getTokenExpirationTime(token: string): number | null {
  const payload = decodeJWT(token);
  if (!payload) {
    return null;
  }

  const now = Date.now();
  const expirationTime = payload.exp * 1000;

  return Math.max(0, expirationTime - now);
}

/**
 * Extracts the role (type) from a JWT token
 */
export function getRoleFromToken(token: string): UserRole | null {
  const payload = decodeJWT(token);
  if (!payload) {
    return null;
  }

  return payload.type as UserRole;
}

/**
 * Extracts user information from a JWT token
 */
export function getUserFromToken(token: string): User | null {
  const payload = decodeJWT(token);
  if (!payload) {
    return null;
  }

  return {
    id: payload.sub,
    email: '',
    role: payload.type as UserRole,
  };
}

/**
 * Validates a JWT token structure (not cryptographic verification)
 */
export function isValidTokenStructure(token: string): boolean {
  if (!token || typeof token !== 'string') {
    return false;
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return false;
  }

  try {
    const payload = decodeJWT(token);
    if (!payload) {
      return false;
    }

    // Check required fields
    return !!(
      payload.sub &&
      payload.type &&
      typeof payload.iat === 'number' &&
      typeof payload.exp === 'number'
    );
  } catch {
    return false;
  }
}

/**
 * Checks if a user has the required role(s)
 */
export function hasRole(userRole: UserRole, requiredRoles: UserRole[]): boolean {
  if (requiredRoles.length === 0) {
    return true;
  }

  return requiredRoles.includes(userRole);
}

/**
 * Checks if a token grants access to a specific role requirement
 */
export function tokenHasRole(token: string, requiredRoles: UserRole[]): boolean {
  const role = getRoleFromToken(token);
  if (!role) {
    return false;
  }

  return hasRole(role, requiredRoles);
}
