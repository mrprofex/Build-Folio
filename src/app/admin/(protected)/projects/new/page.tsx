import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ProjectForm } from '@/components/ProjectForm';

export default function NewProjectPage() {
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
          Add New Project
        </h1>
        <p className="mt-1 text-sm text-ink-soft sm:text-base">
          Save a new live website or digital product to your Buildfolio showcase.
        </p>
      </div>

      <ProjectForm mode="create" />
    </div>
  );
}
