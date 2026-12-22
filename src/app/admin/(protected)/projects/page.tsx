import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { AdminProjectsTable } from '@/components/AdminProjectsTable';
import { getAllProjects } from '@/lib/projects';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  const allProjects = await getAllProjects();

  const items = allProjects.map((project) => ({
    id: project.id,
    name: project.name,
    slug: project.slug,
    websiteUrl: project.websiteUrl,
    shortDescription: project.shortDescription,
    category: project.category,
    isFeatured: project.isFeatured,
    isPublished: project.isPublished,
    displayOrder: project.displayOrder,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink-dark sm:text-4xl">
            All Projects
          </h1>
          <p className="mt-1 text-sm text-ink-soft sm:text-base">
            Publish, feature, reorder, edit, or remove projects saved in Neon.
          </p>
        </div>

        <Link
          href="/admin/projects/new"
          className="clay-button inline-flex min-h-[46px] w-fit shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-6 py-2.5 text-sm font-semibold"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Add New Project
        </Link>
      </div>

      <AdminProjectsTable initialProjects={items} />
    </div>
  );
}
