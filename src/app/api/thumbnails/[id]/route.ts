import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { projectThumbnails } from '@/db/schema';
import { ALLOWED_THUMBNAIL_MIME_TYPES } from '@/lib/image-upload';
import { isValidUuid } from '@/lib/validation';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: 'Invalid thumbnail ID.' }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  try {
    const db = getDb();
    const [row] = await db
      .select({
        mimeType: projectThumbnails.mimeType,
        dataBase64: projectThumbnails.dataBase64,
      })
      .from(projectThumbnails)
      .where(eq(projectThumbnails.id, id))
      .limit(1);

    if (!row || !ALLOWED_THUMBNAIL_MIME_TYPES.has(row.mimeType)) {
      return NextResponse.json({ error: 'Thumbnail not found.' }, { status: 404 });
    }

    const buffer = Buffer.from(row.dataBase64, 'base64');

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': row.mimeType,
        'Content-Length': String(buffer.byteLength),
        'Content-Disposition': 'inline',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Failed to serve thumbnail:', error);
    return NextResponse.json({ error: 'Unable to load thumbnail.' }, { status: 500 });
  }
}
