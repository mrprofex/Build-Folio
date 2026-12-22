'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Globe } from 'lucide-react';
import type { PublicProject } from '@/lib/projects';
import {
  getDisplayHost,
  getSafeExternalHref,
  getSafeThumbnailSrc,
} from '@/lib/site';

interface ProjectCardProps {
  project: PublicProject;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const [imageError, setImageError] = useState(false);

  const safeHref = getSafeExternalHref(project.websiteUrl);
  const safeThumb = getSafeThumbnailSrc(project.thumbnailUrl);
  const displayHost = getDisplayHost(project.websiteUrl);
  const showImage = Boolean(safeThumb) && !imageError;

  const cardInner = (
    <article className="clay-card clay-card-hover group flex h-full flex-col rounded-[26px] p-4 sm:p-5">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] bg-[#f4e4d2]">
        {showImage ? (
          <Image
            src={safeThumb!}
            alt={`${project.name} preview`}
            fill
            sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="clay-orange-panel flex h-full w-full flex-col items-center justify-center px-6 text-center text-white">
            <Globe className="h-8 w-8 opacity-90" />
            <span className="mt-2 line-clamp-1 font-display text-base font-bold">
              {project.name}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-4 sm:pt-5">
        <div className="flex items-center justify-between gap-3 text-xs font-medium text-ink-soft">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate">{project.category}</span>
            {project.isFeatured ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="shrink-0 font-semibold text-orange-secondary">
                  Featured
                </span>
              </>
            ) : null}
          </div>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-orange-secondary transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </div>

        <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-ink-dark">
          {project.name}
        </h3>

        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-soft">
          {project.shortDescription}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#927f6d]/18 pt-4">
          <span className="min-w-0 truncate font-mono text-xs text-ink-soft">
            {displayHost}
          </span>
          <span className="clay-button inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold">
            Visit Website
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  );

  if (!safeHref) {
    return cardInner;
  }

  return (
    <a
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Visit ${project.name} live website (opens in a new tab)`}
      className="block h-full rounded-[26px] focus-visible:outline-offset-4"
    >
      {cardInner}
    </a>
  );
}
