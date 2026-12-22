import { asc, desc, eq, sql } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from '@/db';
import { projects } from '@/db/schema';

export interface PublicProject {
  id: string;
  name: string;
  slug: string;
  websiteUrl: string;
  shortDescription: string;
  category: string;
  thumbnailUrl: string;
  isFeatured: boolean;
  displayOrder: number;
}

export interface AdminProjectSummary {
  id: string;
  name: string;
  slug: string;
  websiteUrl: string;
  shortDescription: string;
  category: string;
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
}

export interface DashboardStats {
  total: number;
  published: number;
  draft: number;
  featured: number;
}

export interface PublicProjectsResult {
  projects: PublicProject[];
  configured: boolean;
  error: string | null;
}

/**
 * Queries only the fields needed to render public homepage cards
 * (omits fullDescription and timestamps to reduce payload size).
 */
export async function getPublishedProjects(): Promise<PublicProjectsResult> {
  if (!isDatabaseConfigured()) {
    return { projects: [], configured: false, error: null };
  }

  try {
    const db = getDb();
    const rows = await db
      .select({
        id: projects.id,
        name: projects.name,
        slug: projects.slug,
        websiteUrl: projects.websiteUrl,
        shortDescription: projects.shortDescription,
        category: projects.category,
        thumbnailUrl: projects.thumbnailUrl,
        isFeatured: projects.isFeatured,
        displayOrder: projects.displayOrder,
      })
      .from(projects)
      .where(eq(projects.isPublished, true))
      .orderBy(asc(projects.displayOrder), desc(projects.isFeatured), desc(projects.createdAt));

    return { projects: rows, configured: true, error: null };
  } catch (error) {
    console.error('Failed to query published projects:', error);
    return {
      projects: [],
      configured: true,
      error: 'Unable to load projects right now. Please try again shortly.',
    };
  }
}

export async function getLatestPublishedProjectUpdate(): Promise<Date | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }
  try {
    const db = getDb();
    const rows = await db
      .select({
        latest: sql<Date | null>`max(${projects.updatedAt})`,
      })
      .from(projects)
      .where(eq(projects.isPublished, true));

    const latest = rows[0]?.latest;
    return latest ? new Date(latest) : null;
  } catch (error) {
    console.error('Failed to query latest project update:', error);
    return null;
  }
}

export async function getAdminProjectsList(): Promise<AdminProjectSummary[]> {
  const db = getDb();
  return db
    .select({
      id: projects.id,
      name: projects.name,
      slug: projects.slug,
      websiteUrl: projects.websiteUrl,
      shortDescription: projects.shortDescription,
      category: projects.category,
      isFeatured: projects.isFeatured,
      isPublished: projects.isPublished,
      displayOrder: projects.displayOrder,
    })
    .from(projects)
    .orderBy(asc(projects.displayOrder), desc(projects.createdAt));
}

export async function getRecentProjects(limitCount = 6): Promise<AdminProjectSummary[]> {
  const db = getDb();
  return db
    .select({
      id: projects.id,
      name: projects.name,
      slug: projects.slug,
      websiteUrl: projects.websiteUrl,
      shortDescription: projects.shortDescription,
      category: projects.category,
      isFeatured: projects.isFeatured,
      isPublished: projects.isPublished,
      displayOrder: projects.displayOrder,
    })
    .from(projects)
    .orderBy(asc(projects.displayOrder), desc(projects.createdAt))
    .limit(limitCount);
}

export async function getAllProjects() {
  return getAdminProjectsList();
}

export async function getProjectById(id: string) {
  const db = getDb();
  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);
  return rows[0] ?? null;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const db = getDb();
  const rows = await db
    .select({
      total: sql<number>`count(*)::int`,
      published: sql<number>`count(*) filter (where ${projects.isPublished} = true)::int`,
      draft: sql<number>`count(*) filter (where ${projects.isPublished} = false)::int`,
      featured: sql<number>`count(*) filter (where ${projects.isFeatured} = true)::int`,
    })
    .from(projects);

  return (
    rows[0] ?? {
      total: 0,
      published: 0,
      draft: 0,
      featured: 0,
    }
  );
}
