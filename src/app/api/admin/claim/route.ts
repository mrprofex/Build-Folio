import { NextRequest, NextResponse } from 'next/server';
import { isDatabaseConfigured } from '@/db';
import {
  claimFirstAdmin,
  createAdminSession,
  isHttpsRequest,
  setSessionCookie,
} from '@/lib/auth';
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  getClientIp,
  recordFailedLoginAttempt,
  verifySameOrigin,
} from '@/lib/security';
import { claimAdminSchema, formatZodErrors } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: 'Cross-origin request rejected.' },
      { status: 403 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured yet. Please set DATABASE_URL.' },
      { status: 503 }
    );
  }

  const rateLimitKey = `claim:${getClientIp(request)}`;
  const rateStatus = checkLoginRateLimit(rateLimitKey);
  if (!rateStatus.allowed) {
    return NextResponse.json(
      {
        error: `Too many attempts. Please try again in ${Math.ceil(rateStatus.retryAfterSeconds / 60)} minute(s).`,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(rateStatus.retryAfterSeconds),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = claimAdminSchema.safeParse(body);
  if (!parsed.success) {
    recordFailedLoginAttempt(rateLimitKey);
    return NextResponse.json(
      {
        error: 'Please check your email and password.',
        fieldErrors: formatZodErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  try {
    const result = await claimFirstAdmin(parsed.data.email, parsed.data.password);
    if (!result.ok) {
      return NextResponse.json(
        {
          error: 'The admin panel has already been claimed. Please sign in instead.',
        },
        { status: 409 }
      );
    }

    clearLoginRateLimit(rateLimitKey);
    const { token, expiresAt } = await createAdminSession(result.admin.id);

    const response = NextResponse.json(
      {
        admin: {
          id: result.admin.id,
          email: result.admin.email,
        },
      },
      { status: 201 }
    );
    setSessionCookie(response, token, expiresAt, isHttpsRequest(request));
    return response;
  } catch (error) {
    console.error('Admin claim error:', error);
    return NextResponse.json(
      { error: 'Unable to claim the admin account right now. Please try again.' },
      { status: 500 }
    );
  }
}
