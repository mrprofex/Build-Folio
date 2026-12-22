import { and, eq, ne } from 'drizzle-orm';
import { getDb } from '@/db';
import { projectThumbnails, projects } from '@/db/schema';

export const MAX_THUMBNAIL_BYTES = 2 * 1024 * 1024; // 2 MB

export type AllowedThumbnailMimeType = 'image/jpeg' | 'image/png' | 'image/webp';

export const ALLOWED_THUMBNAIL_MIME_TYPES = new Set<string>([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const UPLOADED_THUMBNAIL_PATH_REGEX =
  /^\/api\/thumbnails\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

/**
 * Detects real raster image format via magic bytes instead of trusting file extension or Content-Type.
 * Explicitly rejects SVG, HTML, and other active formats to prevent stored XSS.
 */
export function detectImageMimeType(
  bytes: Uint8Array
): AllowedThumbnailMimeType | null {
  if (bytes.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WebP: "RIFF"...."WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

export function extractUploadedThumbnailId(url: string): string | null {
  const match = url.trim().match(UPLOADED_THUMBNAIL_PATH_REGEX);
  return match ? match[1] : null;
}

/**
 * Best-effort cleanup of an uploaded thumbnail when no other project references it.
 */
export async function deleteOrphanThumbnailIfUnused(
  thumbnailUrl: string,
  excludeProjectId?: string
): Promise<void> {
  const thumbId = extractUploadedThumbnailId(thumbnailUrl);
  if (!thumbId) return;

  try {
    const db = getDb();
    const whereClause = excludeProjectId
      ? and(eq(projects.thumbnailUrl, thumbnailUrl), ne(projects.id, excludeProjectId))
      : eq(projects.thumbnailUrl, thumbnailUrl);

    const existing = await db
      .select({ id: projects.id })
      .from(projects)
      .where(whereClause)
      .limit(1);

    if (existing.length === 0) {
      await db.delete(projectThumbnails).where(eq(projectThumbnails.id, thumbId));
    }
  } catch (error) {
    console.error('Non-fatal thumbnail cleanup error:', error);
  }
}
