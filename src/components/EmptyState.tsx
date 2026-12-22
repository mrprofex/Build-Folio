import Link from 'next/link';
import { FolderOpen } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  compact?: boolean;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`clay-card mx-auto flex flex-col items-center justify-center rounded-[32px] px-6 text-center ${
        compact ? 'py-12' : 'max-w-2xl py-16 sm:py-20'
      }`}
    >
      <span className="clay-soft inline-flex h-16 w-16 items-center justify-center rounded-3xl text-orange-secondary">
        <FolderOpen className="h-7 w-7" aria-hidden="true" />
      </span>
      <h3 className="mt-6 font-display text-2xl font-bold tracking-tight text-ink-dark">
        {title}
      </h3>
      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-ink-soft sm:text-base">
        {description}
      </p>
      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="clay-button mt-7 inline-flex min-h-[44px] items-center justify-center rounded-full px-6 py-2.5 text-sm font-semibold"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
