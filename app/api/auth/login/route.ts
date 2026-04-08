import { NextResponse } from 'next/server';

import { COOKIE_OPTIONS, getApiUrl } from '@/lib/actions/auth/constants';
import { createRateLimiter, RATE_LIMIT_PRESETS } from '@/lib/rate-limit';
import { sanitizeEmail } from '@/lib/sanitize';
import { loginSchema } from '@/lib/validations/auth';
import type { AuthResponse, UserProfile } from '@/types/auth';

const rateLimiter = createRateLimiter('login', RATE_LIMIT_PRESETS.login);

export async function POST(request: Request) {
  // Check rate limit
  const rateLimitResponse = rateLimiter(request);
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const body = await request.json();

    // Validate input
    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: validation.error.flatten() },
        { status: 400 },
      );
    }

    const sanitizedCredentials = {
      email: sanitizeEmail(validation.data.email),
      password: validation.data.password,
    };

    // Call backend API directly
    const loginResponse = await fetch(`${getApiUrl()}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sanitizedCredentials),
    });

    if (!loginResponse.ok) {
      const errorData = await loginResponse.json().catch(() => ({}));
      return NextResponse.json(
        { error: errorData.message || 'Credenciales inválidas' },
        { status: loginResponse.status },
      );
    }

    const authData: AuthResponse = await loginResponse.json();

    // Fetch user profile
    const profileResponse = await fetch(`${getApiUrl()}/auth/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authData.access_token}`,
      },
    });

    if (!profileResponse.ok) {
      return NextResponse.json({ error: 'Error al obtener perfil' }, { status: 500 });
    }

    const profileData: { success: boolean; data: UserProfile } =
      await profileResponse.json();

    // Create response with cookies
    const response = NextResponse.json({
      success: true,
      user: profileData.data,
    });

    // Set cookies directly on the response
    response.cookies.set('access-token', authData.access_token, {
      ...COOKIE_OPTIONS,
      maxAge: authData.expires_in,
    });

    response.cookies.set('refresh-token', authData.refresh_token, {
      ...COOKIE_OPTIONS,
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });

    return response;
  } catch (error) {
    console.error('[API Login] Error:', error);
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
