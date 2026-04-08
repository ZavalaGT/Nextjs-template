import { NextResponse } from 'next/server';

import { getSession } from '@/lib/actions/auth';

export async function GET() {
  const result = await getSession();

  if (!result.success) {
    return NextResponse.json({ error: result.error.message }, { status: 401 });
  }

  return NextResponse.json({ user: result.data });
}
