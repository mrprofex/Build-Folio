import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { projects } from '@/db/schema';
import { getAdminFromRequest } from '@/lib/auth';
import { getProjectById } from '@/lib/projects';
import { deleteOrphanThumbnailIfUnused } from '@/lib/image-upload';
import { getPgErrorCode, verifySameOrigin } from '@/lib/security';
import { formatZodErrors, isValidUuid, projectPatchSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured. Set DATABASE_URL.' },
      { status: 503 }
    );
  }

  try {
    const project = await getProjectById(id);
    if (!project) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }
    return NextResponse.json({ project });
  } catch (error) {
    console.error('Failed to fetch project:', error);
    return NextResponse.json(
      { error: 'Unable to load the project.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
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

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured. Set DATABASE_URL.' },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = projectPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Please correct the highlighted fields.',
        fieldErrors: formatZodErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const updateValues: Partial<typeof projects.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (parsed.data.name !== undefined) updateValues.name = parsed.data.name;
    if (parsed.data.slug !== undefined) updateValues.slug = parsed.data.slug;
    if (parsed.data.websiteUrl !== undefined) updateValues.websiteUrl = parsed.data.websiteUrl;
    if (parsed.data.shortDescription !== undefined) {
      updateValues.shortDescription = parsed.data.shortDescription;
    }
    if (parsed.data.fullDescription !== undefined) {
      updateValues.fullDescription = parsed.data.fullDescription;
    }
    if (parsed.data.category !== undefined) updateValues.category = parsed.data.category;
    if (parsed.data.thumbnailUrl !== undefined) {
      updateValues.thumbnailUrl = parsed.data.thumbnailUrl;
    }
    if (parsed.data.isFeatured !== undefined) updateValues.isFeatured = parsed.data.isFeatured;
    if (parsed.data.isPublished !== undefined) updateValues.isPublished = parsed.data.isPublished;
    if (parsed.data.displayOrder !== undefined) {
      updateValues.displayOrder = parsed.data.displayOrder;
    }

    const previousThumbnailUrl =
      parsed.data.thumbnailUrl !== undefined
        ? (
            await db
              .select({ thumbnailUrl: projects.thumbnailUrl })
              .from(projects)
              .where(eq(projects.id, id))
              .limit(1)
          )[0]?.thumbnailUrl
        : undefined;

    const [updated] = await db
      .update(projects)
      .set(updateValues)
      .where(eq(projects.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    if (
      previousThumbnailUrl &&
      previousThumbnailUrl !== updated.thumbnailUrl
    ) {
      await deleteOrphanThumbnailIfUnused(previousThumbnailUrl, updated.id);
    }

    revalidatePath('/');
    revalidatePath('/admin/dashboard');
    revalidatePath('/admin/projects');
    revalidatePath('/sitemap.xml');

    return NextResponse.json({ project: updated });
  } catch (error) {
    if (getPgErrorCode(error) === '23505') {
      return NextResponse.json(
        {
          error: 'A project with this slug already exists.',
          fieldErrors: { slug: 'Choose a unique slug.' },
        },
        { status: 409 }
      );
    }
    console.error('Failed to update project:', error);
    return NextResponse.json(
      { error: 'Unable to update the project right now.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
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

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured. Set DATABASE_URL.' },
      { status: 503 }
    );
  }

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(projects)
      .where(eq(projects.id, id))
      .returning({ id: projects.id, thumbnailUrl: projects.thumbnailUrl });

    if (!deleted) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    await deleteOrphanThumbnailIfUnused(deleted.thumbnailUrl, deleted.id);

    revalidatePath('/');
    revalidatePath('/admin/dashboard');
    revalidatePath('/admin/projects');
    revalidatePath('/sitemap.xml');

    return NextResponse.json({ success: true, id: deleted.id });
  } catch (error) {
    console.error('Failed to delete project:', error);
    return NextResponse.json(
      { error: 'Unable to delete the project right now.' },
      { status: 500 }
    );
  }
}
