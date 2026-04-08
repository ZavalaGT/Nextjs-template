import { NextResponse } from 'next/server';

import { COOKIE_OPTIONS, getApiUrl } from '@/lib/actions/auth/constants';
import type { AuthResponse } from '@/types/auth';

export async function POST(request: Request) {
  try {
    const refreshToken = request.headers
      .get('cookie')
      ?.split(';')
      .map((c) => c.trim().split('='))
      .find(([name]) => name === 'refresh-token')?.[1];

    if (!refreshToken) {
      return NextResponse.json({ error: 'No refresh token' }, { status: 401 });
    }

    const refreshResponse = await fetch(`${getApiUrl()}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!refreshResponse.ok) {
      return NextResponse.json(
        { error: 'No se pudo renovar la sesión' },
        { status: refreshResponse.status },
      );
    }

    const data: AuthResponse = await refreshResponse.json();

    const response = NextResponse.json({ success: true });

    response.cookies.set('access-token', data.access_token, {
      ...COOKIE_OPTIONS,
      maxAge: data.expires_in,
    });

    response.cookies.set('refresh-token', data.refresh_token, {
      ...COOKIE_OPTIONS,
      maxAge: 30 * 24 * 60 * 60,
    });

    return response;
  } catch {
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
