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

export function ProjectGrid({ projects, configured, error }: ProjectGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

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
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-all ${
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
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
