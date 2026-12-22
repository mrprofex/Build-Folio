import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { ProjectForm } from '@/components/ProjectForm';
import { getProjectById } from '@/lib/projects';
import { isValidUuid } from '@/lib/validation';

export const dynamic = 'force-dynamic';

interface EditProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProjectPage({ params }: EditProjectPageProps) {
  const { id } = await params;
  if (!isValidUuid(id)) {
    notFound();
  }

  const project = await getProjectById(id);
  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-orange-secondary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to All Projects
        </Link>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink-dark sm:text-4xl">
          Edit Project
        </h1>
        <p className="mt-1 text-sm text-ink-soft sm:text-base">
          Update details for <strong className="font-semibold text-ink-dark">{project.name}</strong>.
        </p>
      </div>

      <ProjectForm
        mode="edit"
        initialValues={{
          id: project.id,
          name: project.name,
          slug: project.slug,
          websiteUrl: project.websiteUrl,
          shortDescription: project.shortDescription,
          fullDescription: project.fullDescription,
          category: project.category,
          thumbnailUrl: project.thumbnailUrl,
          isFeatured: project.isFeatured,
          isPublished: project.isPublished,
          displayOrder: project.displayOrder,
        }}
      />
    </div>
  );
}
