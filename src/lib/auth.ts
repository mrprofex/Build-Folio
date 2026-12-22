import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { and, eq, gt, lt } from 'drizzle-orm';
import type { NextRequest, NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { admins, adminSessions } from '@/db/schema';
import { getPgErrorCode } from '@/lib/security';

export const SESSION_COOKIE_NAME = 'buildfolio_session';
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

declare global {
  var __buildfolioEphemeralSessionSecret: string | undefined;
}

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (!globalThis.__buildfolioEphemeralSessionSecret) {
    globalThis.__buildfolioEphemeralSessionSecret = crypto
      .randomBytes(32)
      .toString('hex');
  }
  return globalThis.__buildfolioEphemeralSessionSecret;
}

export function hashSessionToken(token: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(token)
    .digest('hex');
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function isHttpsRequest(request: NextRequest): boolean {
  const forwardedProto = request.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto) return forwardedProto === 'https';
  try {
    return new URL(request.url).protocol === 'https:';
  } catch {
    return process.env.NODE_ENV === 'production';
  }
}

export function setSessionCookie(
  response: NextResponse,
  token: string,
  expiresAt: Date,
  secure: boolean
): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure,
    sameSite: (secure ? 'none' : 'lax') as 'none' | 'lax',
    path: '/',
    expires: expiresAt,
    ...(secure ? { partitioned: true } : {}),
  });
}

export function clearSessionCookie(
  response: NextResponse,
  secure: boolean
): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    secure,
    sameSite: (secure ? 'none' : 'lax') as 'none' | 'lax',
    path: '/',
    maxAge: 0,
    ...(secure ? { partitioned: true } : {}),
  });
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  if (!passwordHash || !password) return false;
  return bcrypt.compare(password, passwordHash);
}

export async function isAdminClaimed(): Promise<boolean> {
  if (!isDatabaseConfigured()) {
    return false;
  }
  try {
    const db = getDb();
    const rows = await db.select({ id: admins.id }).from(admins).limit(1);
    return rows.length > 0;
  } catch (error) {
    console.error('Failed to check admin claim status:', error);
    return false;
  }
}

export type ClaimAdminResult =
  | { ok: true; admin: { id: string; email: string } }
  | { ok: false; reason: 'already_claimed' };

/**
 * One-time owner claim: stores the first admin email and bcrypt-hashed password
 * directly in Neon PostgreSQL. Protected by the database unique index
 * `admins_single_owner_idx` so only one admin record can ever exist.
 */
export async function claimFirstAdmin(
  email: string,
  password: string
): Promise<ClaimAdminResult> {
  const db = getDb();
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await db.select({ id: admins.id }).from(admins).limit(1);
  if (existing.length > 0) {
    return { ok: false, reason: 'already_claimed' };
  }

  const passwordHash = await hashPassword(password);

  try {
    const [created] = await db
      .insert(admins)
      .values({
        email: normalizedEmail,
        passwordHash,
      })
      .returning({
        id: admins.id,
        email: admins.email,
      });

    if (!created) {
      return { ok: false, reason: 'already_claimed' };
    }

    return { ok: true, admin: created };
  } catch (error) {
    if (getPgErrorCode(error) === '23505') {
      return { ok: false, reason: 'already_claimed' };
    }
    throw error;
  }
}

export async function authenticateAdmin(email: string, password: string) {
  const db = getDb();
  const normalizedEmail = email.trim().toLowerCase();

  const rows = await db
    .select({
      id: admins.id,
      email: admins.email,
      passwordHash: admins.passwordHash,
    })
    .from(admins)
    .where(eq(admins.email, normalizedEmail))
    .limit(1);

  const admin = rows[0];
  if (!admin) {
    // Constant-time mitigation against user enumeration
    await bcrypt.compare(
      password,
      '$2b$12$CwTycUXWue0Thq9StjUM0uJ8u1Z8K6P7M9wE5K8bQ1a5y7f9h2j4K'
    );
    return null;
  }

  const matches = await verifyPassword(password, admin.passwordHash);
  if (!matches) {
    return null;
  }

  return {
    id: admin.id,
    email: admin.email,
  };
}

export async function createAdminSession(adminId: string): Promise<{
  token: string;
  expiresAt: Date;
}> {
  const db = getDb();
  const token = generateSessionToken();
  const sessionTokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await db
    .delete(adminSessions)
    .where(lt(adminSessions.expiresAt, new Date()));

  await db.insert(adminSessions).values({
    adminId,
    sessionTokenHash,
    expiresAt,
  });

  return { token, expiresAt };
}

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  sessionId: string;
  expiresAt: Date;
}

export async function getAdminFromToken(
  token: string | undefined
): Promise<AuthenticatedAdmin | null> {
  if (!token || !isDatabaseConfigured()) {
    return null;
  }

  try {
    const db = getDb();
    const tokenHash = hashSessionToken(token);
    const now = new Date();

    const rows = await db
      .select({
        sessionId: adminSessions.id,
        expiresAt: adminSessions.expiresAt,
        adminId: admins.id,
        email: admins.email,
      })
      .from(adminSessions)
      .innerJoin(admins, eq(adminSessions.adminId, admins.id))
      .where(
        and(
          eq(adminSessions.sessionTokenHash, tokenHash),
          gt(adminSessions.expiresAt, now)
        )
      )
      .limit(1);

    const row = rows[0];
    if (!row) return null;

    return {
      id: row.adminId,
      email: row.email,
      sessionId: row.sessionId,
      expiresAt: row.expiresAt,
    };
  } catch (error) {
    console.error('Session verification failed:', error);
    return null;
  }
}

export async function getCurrentAdmin(): Promise<AuthenticatedAdmin | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return getAdminFromToken(token);
}

export async function getAdminFromRequest(
  request: NextRequest
): Promise<AuthenticatedAdmin | null> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  return getAdminFromToken(token);
}

export async function destroyAdminSession(token: string | undefined): Promise<void> {
  if (!token || !isDatabaseConfigured()) return;
  try {
    const db = getDb();
    const tokenHash = hashSessionToken(token);
    await db
      .delete(adminSessions)
      .where(eq(adminSessions.sessionTokenHash, tokenHash));
  } catch (error) {
    console.error('Failed to destroy session:', error);
  }
}

export async function destroyAllAdminSessionsForAdmin(
  adminId: string,
  exceptSessionId?: string
): Promise<void> {
  const db = getDb();
  const sessions = await db
    .select({ id: adminSessions.id })
    .from(adminSessions)
    .where(eq(adminSessions.adminId, adminId));

  for (const session of sessions) {
    if (session.id !== exceptSessionId) {
      await db.delete(adminSessions).where(eq(adminSessions.id, session.id));
    }
  }
}

export async function getAuthSetupStatus() {
  const databaseConfigured = isDatabaseConfigured();
  const adminClaimed = databaseConfigured ? await isAdminClaimed() : false;
  return {
    databaseConfigured,
    adminClaimed,
    sessionSecretConfigured: Boolean(
      process.env.SESSION_SECRET?.trim() && process.env.SESSION_SECRET.trim().length >= 16
    ),
  };
}
