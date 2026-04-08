/**
 * Auth Actions Barrel File
 * Re-exports all authentication server actions
 */

// Core auth actions
export { login } from './login';
export { logout } from './logout';
export { register } from './register';

// Token management
export { refreshAccessToken } from './refresh';
export { getAccessToken, getSession, getTokenExpiry } from './session';

// User profile
export { getUserProfile } from './profile';

// Password management
export {
  changePassword,
  forgotPassword,
  resetPassword,
  verifySecureCode,
} from './password';

// JWT utilities (for client-side use)
export {
  decodeJWT,
  getRoleFromToken,
  getTokenExpirationTime,
  getUserFromToken,
  hasRole,
  isTokenExpired,
  isValidTokenStructure,
  shouldRefreshToken,
  tokenHasRole,
} from './jwt';
