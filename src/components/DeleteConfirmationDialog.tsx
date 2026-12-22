'use client';

import { useEffect } from 'react';
import { Trash2, X } from 'lucide-react';

interface DeleteConfirmationDialogProps {
  open: boolean;
  projectName: string;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmationDialog({
  open,
  projectName,
  deleting,
  onCancel,
  onConfirm,
}: DeleteConfirmationDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !deleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, deleting, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
    >
      <button
        type="button"
        aria-label="Close dialog"
        onClick={deleting ? undefined : onCancel}
        className="fixed inset-0 bg-[#49382c]/35 backdrop-blur-[2px]"
      />
      <div className="clay-card relative z-10 w-full max-w-md rounded-[30px] p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#fce4d8] text-[#b43f1f]">
            <Trash2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Cancel deletion"
            className="clay-button-secondary inline-flex h-9 w-9 items-center justify-center rounded-full disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3
          id="delete-dialog-title"
          className="mt-5 font-display text-2xl font-bold text-ink-dark"
        >
          Delete Project?
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          You are about to permanently remove{' '}
          <strong className="font-semibold text-ink-dark">{projectName}</strong> from
          your Buildfolio showcase and Neon database. This action cannot be undone.
        </p>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="clay-button-secondary min-h-[44px] rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="min-h-[44px] rounded-full bg-[#c94a2a] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_10px_20px_rgba(201,74,42,0.28)] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
          >
            {deleting ? 'Deleting...' : 'Delete Project'}
          </button>
        </div>
      </div>
    </div>
  );
}
