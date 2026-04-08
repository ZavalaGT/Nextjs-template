/**
 * Authentication Types
 * Defines all types related to authentication with external backend
 */

/** Role types supported by the application */
export type UserRole = 'user' | 'admin' | 'administrator';

/** Response from the authentication API */
export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

/** JWT Payload structure (decoded from access_token) */
export interface JWTPayload {
  sub: string;
  type: string;
  scopes: string[];
  iss: string;
  iat: number;
  exp: number;
  token_type: string;
  company_id: string;
}

/** User entity (from JWT token) */
export interface User {
  id: string;
  email: string;
  role: UserRole;
}

/** User profile from API /auth/me */
export interface UserProfile {
  id: string;
  email: string;
  first_name: string;
  last_name_paternal: string;
  last_name_maternal: string;
  full_name: string;
  phone: string;
  user_type: string;
  is_active: boolean;
  company_id: string;
  role_id: string;
  scopes: string[];
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
  status: string;
}

/** Login credentials */
export interface LoginCredentials {
  email: string;
  password: string;
}

/** Registration data */
export interface RegisterData {
  email: string;
  password: string;
  confirmPassword: string;
  name?: string;
}

/** Forgot password request */
export interface ForgotPasswordRequest {
  email: string;
}

/** Reset password request */
export interface ResetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

/** Change password request (for authenticated users) */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/** Auth session stored in cookies */
export interface AuthSession {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

/** Auth error types */
export type AuthErrorType =
  | 'INVALID_CREDENTIALS'
  | 'TOKEN_EXPIRED'
  | 'TOKEN_INVALID'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NETWORK_ERROR'
  | 'SERVER_ERROR'
  | 'VALIDATION_ERROR';

/** Auth error response */
export interface AuthError {
  type: AuthErrorType;
  message: string;
  statusCode?: number;
}

/** Auth action result */
export type AuthResult<T> =
  | { success: true; data: T }
  | { success: false; error: AuthError };

/** Protected route configuration */
export interface RouteConfig {
  path: string;
  roles?: UserRole[];
  requireAuth: boolean;
}
