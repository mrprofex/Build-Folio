import Link from 'next/link';
import { ArrowUpRight, PlusCircle } from 'lucide-react';
import { DashboardStatsGrid } from '@/components/DashboardStats';
import { EmptyState } from '@/components/EmptyState';
import { getAllProjects, getDashboardStats } from '@/lib/projects';
import { getDisplayHost, getSafeExternalHref } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [stats, allProjects] = await Promise.all([
    getDashboardStats(),
    getAllProjects(),
  ]);

  const recentProjects = allProjects.slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink-dark sm:text-4xl">
            Overview
          </h1>
          <p className="mt-1 text-sm text-ink-soft sm:text-base">
            Live project statistics synced directly from Neon PostgreSQL.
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

      <DashboardStatsGrid stats={stats} />

      <section aria-labelledby="recent-projects-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="recent-projects-heading"
            className="font-display text-xl font-bold text-ink-dark"
          >
            Recent Projects
          </h2>
          {allProjects.length > 0 ? (
            <Link
              href="/admin/projects"
              className="text-sm font-semibold text-orange-secondary hover:underline"
            >
              Manage all
            </Link>
          ) : null}
        </div>

        {recentProjects.length === 0 ? (
          <EmptyState
            title="Start building your showcase"
            description="Create your first project entry, add its live URL and preview image, then publish it to appear on the homepage."
            actionLabel="Add New Project"
            actionHref="/admin/projects/new"
            compact
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {recentProjects.map((project) => {
              const safeHref = getSafeExternalHref(project.websiteUrl);
              return (
                <div
                  key={project.id}
                  className="clay-card flex flex-col justify-between rounded-[26px] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 text-xs font-medium text-ink-soft">
                      <span>{project.category}</span>
                      <span
                        className={
                          project.isPublished
                            ? 'font-semibold text-orange-secondary'
                            : 'text-ink-soft'
                        }
                      >
                        {project.isPublished ? 'Published' : 'Draft'}
                        {project.isFeatured ? ' · Featured' : ''}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold text-ink-dark">
                      {project.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-ink-soft">
                      {project.shortDescription}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#927f6d]/16 pt-3.5 text-xs">
                    {safeHref ? (
                      <a
                        href={safeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-w-0 items-center gap-1 truncate font-mono text-ink-soft hover:text-orange-secondary"
                      >
                        <span className="truncate">
                          {getDisplayHost(project.websiteUrl)}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    ) : (
                      <span className="truncate font-mono text-ink-soft">
                        {project.slug}
                      </span>
                    )}

                    <Link
                      href={`/admin/projects/${project.id}/edit`}
                      className="clay-button-secondary shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 font-semibold text-ink-dark"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
