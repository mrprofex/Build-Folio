import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/db';
import { admins } from '@/db/schema';
import {
  destroyAllAdminSessionsForAdmin,
  getAdminFromRequest,
  hashPassword,
  verifyPassword,
} from '@/lib/auth';
import { verifySameOrigin } from '@/lib/security';
import { formatZodErrors, passwordChangeSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: 'Cross-origin request rejected.' },
      { status: 403 }
    );
  }

  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = passwordChangeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Please check the password fields.',
        fieldErrors: formatZodErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const rows = await db
      .select({ id: admins.id, passwordHash: admins.passwordHash })
      .from(admins)
      .where(eq(admins.id, admin.id))
      .limit(1);

    const record = rows[0];
    if (!record) {
      return NextResponse.json({ error: 'Admin account not found.' }, { status: 404 });
    }

    const validCurrent = await verifyPassword(
      parsed.data.currentPassword,
      record.passwordHash
    );
    if (!validCurrent) {
      return NextResponse.json(
        {
          error: 'Current password is incorrect.',
          fieldErrors: { currentPassword: 'Current password is incorrect.' },
        },
        { status: 400 }
      );
    }

    const newHash = await hashPassword(parsed.data.newPassword);
    await db
      .update(admins)
      .set({
        passwordHash: newHash,
        updatedAt: new Date(),
      })
      .where(eq(admins.id, admin.id));

    await destroyAllAdminSessionsForAdmin(admin.id, admin.sessionId);

    return NextResponse.json({
      success: true,
      message: 'Password updated and other active sessions revoked.',
    });
  } catch (error) {
    console.error('Failed to update admin password:', error);
    return NextResponse.json(
      { error: 'Unable to update password right now.' },
      { status: 500 }
    );
  }
}
