/* eslint-disable no-duplicate-imports */
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

/**
 * JWT Payload structure (matches actual backend JWT)
 */
interface JWTPayload {
  sub: string;
  type: string;
  scopes: string[];
  iss: string;
  iat: number;
  exp: number;
  token_type: string;
  company_id: string;
}

/**
 * Protected routes that require authentication.
 * Role-based access is handled by server layouts via /auth/me.
 */
const PROTECTED_PATHS = ['/home', '/profile', '/admin'];

/**
 * Public routes that should redirect authenticated users
 */
const AUTH_ROUTES = ['/auth/login', '/auth/register', '/auth/forgot-password'];

/**
 * Decode JWT token without verification (verification should be done server-side)
 */
function decodeJWT(token: string): JWTPayload | null {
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
 * Check if token is expired
 */
function isTokenExpired(payload: JWTPayload): boolean {
  const now = Date.now();
  const expirationTime = payload.exp * 1000;
  return now >= expirationTime;
}

/**
 * Check if path is protected
 */
function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

/**
 * Check if path is an auth route
 */
function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some((route) => pathname.startsWith(route));
}

/**
 * Main proxy function
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const tokenCookie = request.cookies.get('access-token');
  const accessToken = tokenCookie?.value;

  // If not a protected route, allow access
  if (!isProtectedPath(pathname)) {
    // Redirect authenticated users away from auth pages
    if (isAuthRoute(pathname) && accessToken) {
      const payload = decodeJWT(accessToken);
      if (payload && !isTokenExpired(payload)) {
        return NextResponse.redirect(new URL('/home', request.url));
      }
    }
    return NextResponse.next();
  }

  // Protected route - check authentication
  if (!accessToken) {
    const callbackUrl = encodeURIComponent(pathname);
    return NextResponse.redirect(
      new URL(`/auth/login?callbackUrl=${callbackUrl}`, request.url),
    );
  }

  // Decode and validate token
  const payload = decodeJWT(accessToken);

  if (!payload) {
    // Invalid token structure - clear and redirect
    const response = NextResponse.redirect(new URL('/auth/login', request.url));
    response.cookies.delete('access-token');
    response.cookies.delete('refresh-token');
    return response;
  }

  // Check token expiration
  if (isTokenExpired(payload)) {
    const callbackUrl = encodeURIComponent(pathname);
    const response = NextResponse.redirect(
      new URL(`/auth/login?callbackUrl=${callbackUrl}&expired=true`, request.url),
    );
    response.cookies.delete('access-token');
    response.cookies.delete('refresh-token');
    return response;
  }

  // Token is valid - allow access. Role checks are handled by server layouts.
  const response = NextResponse.next();
  response.headers.set('x-user-id', payload.sub);
  return response;
}

export const config = {
  matcher: [
    // Protected routes
    '/home/:path*',
    '/profile/:path*',
    '/admin/:path*',
    // Auth routes (to redirect authenticated users)
    '/auth/:path*',
    // Catch-all for root protected paths
    '/home',
    '/profile',
    '/admin',
  ],
};
