import { NextRequest, NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { projectThumbnails } from '@/db/schema';
import { getAdminFromRequest } from '@/lib/auth';
import {
  detectImageMimeType,
  MAX_THUMBNAIL_BYTES,
} from '@/lib/image-upload';
import { verifySameOrigin } from '@/lib/security';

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

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured. Set DATABASE_URL.' },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: 'Invalid upload request. Expected multipart form data.' },
      { status: 400 }
    );
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: 'Please select an image file to upload.' },
      { status: 400 }
    );
  }

  if (file.size === 0) {
    return NextResponse.json(
      { error: 'The selected image file is empty.' },
      { status: 400 }
    );
  }

  if (file.size > MAX_THUMBNAIL_BYTES) {
    return NextResponse.json(
      { error: 'Image is too large. Please upload an image under 2 MB.' },
      { status: 413 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mimeType = detectImageMimeType(bytes);
  if (!mimeType) {
    return NextResponse.json(
      { error: 'Unsupported file format. Please upload a PNG, JPG, or WebP image.' },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const dataBase64 = Buffer.from(bytes).toString('base64');
    const [stored] = await db
      .insert(projectThumbnails)
      .values({
        mimeType,
        dataBase64,
        sizeBytes: bytes.byteLength,
      })
      .returning({
        id: projectThumbnails.id,
        mimeType: projectThumbnails.mimeType,
        sizeBytes: projectThumbnails.sizeBytes,
      });

    return NextResponse.json(
      {
        id: stored.id,
        url: `/api/thumbnails/${stored.id}`,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to store uploaded thumbnail:', error);
    return NextResponse.json(
      { error: 'Unable to save the uploaded image right now.' },
      { status: 500 }
    );
  }
}
