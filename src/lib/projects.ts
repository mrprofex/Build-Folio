import { asc, desc, eq, sql } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from '@/db';
import { projects, type Project } from '@/db/schema';

export interface PublicProject {
  id: string;
  name: string;
  slug: string;
  websiteUrl: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  thumbnailUrl: string;
  isFeatured: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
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
        fullDescription: projects.fullDescription,
        category: projects.category,
        thumbnailUrl: projects.thumbnailUrl,
        isFeatured: projects.isFeatured,
        displayOrder: projects.displayOrder,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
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

export async function getAllProjects(): Promise<Project[]> {
  const db = getDb();
  return db
    .select()
    .from(projects)
    .orderBy(asc(projects.displayOrder), desc(projects.createdAt));
}

export async function getProjectById(id: string): Promise<Project | null> {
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
