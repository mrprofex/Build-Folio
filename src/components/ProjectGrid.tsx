'use client';

import { useMemo, useState } from 'react';
import type { PublicProject } from '@/lib/projects';
import { ProjectCard } from '@/components/ProjectCard';
import { EmptyState } from '@/components/EmptyState';

interface ProjectGridProps {
  projects: PublicProject[];
  configured: boolean;
  error: string | null;
}

const PAGE_SIZE = 12;

export function ProjectGrid({ projects, configured, error }: ProjectGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const project of projects) {
      if (project.category.trim()) unique.add(project.category.trim());
    }
    return ['All', ...Array.from(unique)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const displayedProjects = useMemo(
    () => filteredProjects.slice(0, visibleCount),
    [filteredProjects, visibleCount]
  );

  const remaining = filteredProjects.length - displayedProjects.length;

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setVisibleCount(PAGE_SIZE);
  };

  if (error) {
    return (
      <EmptyState
        title="Projects couldn't be loaded"
        description={error}
      />
    );
  }

  if (!configured) {
    return (
      <EmptyState
        title="No published projects yet"
        description="Connect your Neon PostgreSQL database using DATABASE_URL and run the Drizzle migration to start showcasing live projects here."
      />
    );
  }

  if (projects.length === 0) {
    return (
      <EmptyState
        title="New builds coming soon"
        description="There are no published projects on display just yet. Check back soon as new websites and digital products go live."
      />
    );
  }

  return (
    <div>
      {categories.length > 2 ? (
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="mb-8 flex flex-wrap items-center gap-2"
        >
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategorySelect(category)}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${
                  isActive
                    ? 'clay-button'
                    : 'clay-button-secondary text-ink-soft hover:text-ink-dark'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      ) : null}

      {filteredProjects.length === 0 ? (
        <EmptyState
          title="No matching projects"
          description={`No published projects are listed under "${selectedCategory}" right now.`}
          compact
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {displayedProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>

          {remaining > 0 ? (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="clay-button-secondary min-h-[46px] rounded-full px-7 py-2.5 text-sm font-semibold text-ink-dark"
              >
                Show More Projects ({remaining} remaining)
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
