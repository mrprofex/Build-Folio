import { NextRequest, NextResponse } from 'next/server';
import { isDatabaseConfigured } from '@/db';
import {
  authenticateAdmin,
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
import { formatZodErrors, loginSchema } from '@/lib/validation';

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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Please check your email and password.',
        fieldErrors: formatZodErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);
  const rateLimitKey = `${ip}:${parsed.data.email}`;
  const rateStatus = checkLoginRateLimit(rateLimitKey);
  if (!rateStatus.allowed) {
    return NextResponse.json(
      {
        error: `Too many login attempts. Please try again in ${Math.ceil(rateStatus.retryAfterSeconds / 60)} minute(s).`,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(rateStatus.retryAfterSeconds),
        },
      }
    );
  }

  try {
    const admin = await authenticateAdmin(parsed.data.email, parsed.data.password);
    if (!admin) {
      recordFailedLoginAttempt(rateLimitKey);
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    clearLoginRateLimit(rateLimitKey);
    const { token, expiresAt } = await createAdminSession(admin.id);

    const response = NextResponse.json({
      admin: {
        id: admin.id,
        email: admin.email,
      },
    });
    setSessionCookie(response, token, expiresAt, isHttpsRequest(request));
    return response;
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { error: 'Authentication failed. Please check your database configuration.' },
      { status: 500 }
    );
  }
}
