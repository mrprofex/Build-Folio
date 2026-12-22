'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Pencil,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { DeleteConfirmationDialog } from '@/components/DeleteConfirmationDialog';
import { EmptyState } from '@/components/EmptyState';
import { getDisplayHost, getSafeExternalHref } from '@/lib/site';

export interface AdminProjectItem {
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

interface AdminProjectsTableProps {
  initialProjects: AdminProjectItem[];
}

const ADMIN_PAGE_SIZE = 15;

export function AdminProjectsTable({ initialProjects }: AdminProjectsTableProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<AdminProjectItem[]>(initialProjects);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<AdminProjectItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((item) => {
      if (statusFilter === 'published' && !item.isPublished) return false;
      if (statusFilter === 'draft' && item.isPublished) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    });
  }, [projects, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ADMIN_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(
    () =>
      filtered.slice(
        (currentPage - 1) * ADMIN_PAGE_SIZE,
        currentPage * ADMIN_PAGE_SIZE
      ),
    [filtered, currentPage]
  );

  const patchProject = async (
    id: string,
    body: Partial<Pick<AdminProjectItem, 'isPublished' | 'isFeatured' | 'displayOrder'>>,
    successText: string
  ) => {
    setBusyId(id);
    setFeedback(null);
    try {
      const response = await fetch(`/api/admin/projects/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'Buildfolio',
        },
        body: JSON.stringify(body),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        project?: AdminProjectItem;
      };

      if (!response.ok || !data.project) {
        if (response.status === 401) {
          router.push('/admin/login');
          return;
        }
        setFeedback({ type: 'error', text: data.error ?? 'Failed to update project.' });
        return;
      }

      setProjects((prev) =>
        prev
          .map((item) => (item.id === id ? { ...item, ...data.project } : item))
          .sort((a, b) => a.displayOrder - b.displayOrder)
      );
      setFeedback({ type: 'success', text: successText });
      router.refresh();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while updating project.' });
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setFeedback(null);
    try {
      const response = await fetch(`/api/admin/projects/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'X-Requested-With': 'Buildfolio' },
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/admin/login');
          return;
        }
        setFeedback({ type: 'error', text: data.error ?? 'Failed to delete project.' });
        return;
      }

      setProjects((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setFeedback({ type: 'success', text: `Deleted "${deleteTarget.name}".` });
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while deleting project.' });
    } finally {
      setDeleting(false);
    }
  };

  if (projects.length === 0) {
    return (
      <EmptyState
        title="No projects in your database yet"
        description="Add your first website or digital product to start curating Buildfolio."
        actionLabel="Add New Project"
        actionHref="/admin/projects/new"
      />
    );
  }

  return (
    <div className="space-y-5">
      {feedback ? (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'error'
              ? 'border-[#c94a2a]/25 bg-[#fce7e0] text-[#8f2e17]'
              : 'border-[#2c7a4b]/25 bg-[#e5f5eb] text-[#1f5e39]'
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="clay-card flex flex-col gap-3 rounded-[26px] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, category, or slug..."
            aria-label="Search projects"
            className="clay-input min-h-[42px] w-full rounded-full pl-10 pr-4 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'published', 'draft'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              className={`min-h-[38px] rounded-full px-4 text-xs font-semibold capitalize ${
                statusFilter === status
                  ? 'clay-button'
                  : 'clay-button-secondary text-ink-soft'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching projects"
          description="Try a different search term or status filter."
          compact
        />
      ) : (
        <div className="clay-card overflow-hidden rounded-[28px]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#927f6d]/18 text-xs font-semibold text-ink-soft">
                  <th className="px-5 py-4">Project</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Order</th>
                  <th className="px-4 py-4">Visibility</th>
                  <th className="px-4 py-4">Featured</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#927f6d]/14">
                {paginated.map((project) => {
                  const safeHref = getSafeExternalHref(project.websiteUrl);
                  const isBusy = busyId === project.id;
                  return (
                    <tr
                      key={project.id}
                      className="transition-colors hover:bg-[#fff3e4]/60"
                    >
                      <td className="px-5 py-4">
                        <div className="flex flex-col">
                          <span className="font-display font-bold text-ink-dark">
                            {project.name}
                          </span>
                          {safeHref ? (
                            <a
                              href={safeHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-0.5 inline-flex w-fit items-center gap-1 font-mono text-xs text-ink-soft hover:text-orange-secondary"
                            >
                              {getDisplayHost(project.websiteUrl)}
                              <ArrowUpRight className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="font-mono text-xs text-ink-soft">
                              {project.slug}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-ink-soft">{project.category}</td>
                      <td className="px-4 py-4">
                        <div className="inline-flex items-center gap-1.5">
                          <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums text-ink-dark">
                            {project.displayOrder}
                          </span>
                          <button
                            type="button"
                            disabled={isBusy || project.displayOrder <= 0}
                            onClick={() =>
                              patchProject(
                                project.id,
                                { displayOrder: Math.max(0, project.displayOrder - 1) },
                                `Updated display order for "${project.name}".`
                              )
                            }
                            aria-label={`Move ${project.name} up`}
                            className="clay-button-secondary inline-flex h-8 w-8 items-center justify-center rounded-full disabled:opacity-40"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              patchProject(
                                project.id,
                                { displayOrder: project.displayOrder + 1 },
                                `Updated display order for "${project.name}".`
                              )
                            }
                            aria-label={`Move ${project.name} down`}
                            className="clay-button-secondary inline-flex h-8 w-8 items-center justify-center rounded-full disabled:opacity-40"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            patchProject(
                              project.id,
                              { isPublished: !project.isPublished },
                              !project.isPublished
                                ? `Published "${project.name}".`
                                : `Moved "${project.name}" back to draft.`
                            )
                          }
                          className={`min-h-[34px] rounded-full px-3.5 text-xs font-semibold disabled:opacity-50 ${
                            project.isPublished
                              ? 'clay-button'
                              : 'clay-button-secondary text-ink-soft'
                          }`}
                        >
                          {project.isPublished ? 'Published' : 'Draft'}
                        </button>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            patchProject(
                              project.id,
                              { isFeatured: !project.isFeatured },
                              !project.isFeatured
                                ? `Marked "${project.name}" as featured.`
                                : `Removed featured flag from "${project.name}".`
                            )
                          }
                          aria-label={
                            project.isFeatured
                              ? `Unfeature ${project.name}`
                              : `Feature ${project.name}`
                          }
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors disabled:opacity-50 ${
                            project.isFeatured
                              ? 'clay-orange-panel text-white'
                              : 'clay-button-secondary text-ink-soft'
                          }`}
                        >
                          <Star
                            className="h-4 w-4"
                            fill={project.isFeatured ? 'currentColor' : 'none'}
                          />
                        </button>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/admin/projects/${project.id}/edit`}
                            aria-label={`Edit ${project.name}`}
                            className="clay-button-secondary inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-ink-dark"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Link>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(project)}
                            aria-label={`Delete ${project.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#fce4d8] text-[#b43f1f] transition-colors hover:bg-[#f7d2c0] disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-between gap-4 border-t border-[#927f6d]/16 px-5 py-3.5 text-xs text-ink-soft">
              <span className="tabular-nums">
                Page {currentPage} of {totalPages} ({filtered.length} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="clay-button-secondary min-h-[36px] rounded-full px-4 font-semibold text-ink-dark disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                  className="clay-button-secondary min-h-[36px] rounded-full px-4 font-semibold text-ink-dark disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      <DeleteConfirmationDialog
        open={Boolean(deleteTarget)}
        projectName={deleteTarget?.name ?? ''}
        deleting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
