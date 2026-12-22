import { NextRequest, NextResponse } from 'next/server';
import {
  clearSessionCookie,
  destroyAdminSession,
  isHttpsRequest,
  SESSION_COOKIE_NAME,
} from '@/lib/auth';
import { verifySameOrigin } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: 'Cross-origin request rejected.' },
      { status: 403 }
    );
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  await destroyAdminSession(token);

  const response = NextResponse.json({ success: true });
  clearSessionCookie(response, isHttpsRequest(request));
  return response;
}
