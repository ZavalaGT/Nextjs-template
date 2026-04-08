import { NextResponse } from 'next/server';

import { register } from '@/lib/actions/auth';
import { createRateLimiter, RATE_LIMIT_PRESETS } from '@/lib/rate-limit';
import { registerSchema } from '@/lib/validations/auth';

const rateLimiter = createRateLimiter('register', RATE_LIMIT_PRESETS.register);

export async function POST(request: Request) {
  // Check rate limit
  const rateLimitResponse = rateLimiter(request);
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const body = await request.json();

    // Validate input
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: validation.error.flatten() },
        { status: 400 },
      );
    }

    const result = await register(validation.data);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.message },
        { status: result.error.statusCode || 400 },
      );
    }

    return NextResponse.json({ user: result.data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
