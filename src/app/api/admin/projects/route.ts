import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { projects } from '@/db/schema';
import { getAdminFromRequest } from '@/lib/auth';
import { getAllProjects, getDashboardStats } from '@/lib/projects';
import { getPgErrorCode, verifySameOrigin } from '@/lib/security';
import { formatZodErrors, projectSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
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

  try {
    const [allProjects, stats] = await Promise.all([
      getAllProjects(),
      getDashboardStats(),
    ]);
    return NextResponse.json({ projects: allProjects, stats });
  } catch (error) {
    console.error('Failed to list admin projects:', error);
    return NextResponse.json(
      { error: 'Unable to load projects from the database.' },
      { status: 500 }
    );
  }
}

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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = projectSchema.safeParse(body);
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
    const now = new Date();
    const [created] = await db
      .insert(projects)
      .values({
        name: parsed.data.name,
        slug: parsed.data.slug,
        websiteUrl: parsed.data.websiteUrl,
        shortDescription: parsed.data.shortDescription,
        fullDescription: parsed.data.fullDescription,
        category: parsed.data.category,
        thumbnailUrl: parsed.data.thumbnailUrl,
        isFeatured: parsed.data.isFeatured,
        isPublished: parsed.data.isPublished,
        displayOrder: parsed.data.displayOrder,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    revalidatePath('/');
    revalidatePath('/admin/dashboard');
    revalidatePath('/admin/projects');
    revalidatePath('/sitemap.xml');

    return NextResponse.json({ project: created }, { status: 201 });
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
    console.error('Failed to create project:', error);
    return NextResponse.json(
      { error: 'Unable to save the project right now.' },
      { status: 500 }
    );
  }
}
