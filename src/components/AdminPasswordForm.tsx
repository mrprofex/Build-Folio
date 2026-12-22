'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

export function AdminPasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    setFieldErrors({});

    try {
      const response = await fetch('/api/admin/settings/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'Buildfolio',
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok) {
        setErrorMessage(data.error ?? 'Failed to update password.');
        setFieldErrors(data.fieldErrors ?? {});
        return;
      }

      setSuccessMessage(data.message ?? 'Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setErrorMessage('Network error while updating password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {errorMessage ? (
        <div
          role="alert"
          className="rounded-2xl border border-[#c94a2a]/25 bg-[#fce7e0] px-4 py-3 text-sm font-medium text-[#8f2e17]"
        >
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-[#2c7a4b]/25 bg-[#e5f5eb] px-4 py-3 text-sm font-medium text-[#1f5e39]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      ) : null}

      <div>
        <label
          htmlFor="current-password"
          className="mb-2 block text-sm font-semibold text-ink-dark"
        >
          Current Password
        </label>
        <input
          id="current-password"
          type="password"
          autoComplete="current-password"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="clay-input min-h-[46px] w-full rounded-2xl px-4 text-sm"
        />
        {fieldErrors.currentPassword ? (
          <p className="mt-1.5 text-xs font-medium text-[#b43f1f]">
            {fieldErrors.currentPassword}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="new-password"
          className="mb-2 block text-sm font-semibold text-ink-dark"
        >
          New Password
        </label>
        <input
          id="new-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="clay-input min-h-[46px] w-full rounded-2xl px-4 text-sm"
        />
        <p className="mt-1.5 text-xs text-ink-soft">Minimum 8 characters.</p>
        {fieldErrors.newPassword ? (
          <p className="mt-1.5 text-xs font-medium text-[#b43f1f]">
            {fieldErrors.newPassword}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="confirm-password"
          className="mb-2 block text-sm font-semibold text-ink-dark"
        >
          Confirm New Password
        </label>
        <input
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="clay-input min-h-[46px] w-full rounded-2xl px-4 text-sm"
        />
        {fieldErrors.confirmPassword ? (
          <p className="mt-1.5 text-xs font-medium text-[#b43f1f]">
            {fieldErrors.confirmPassword}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="clay-button min-h-[46px] rounded-full px-7 py-2.5 text-sm font-semibold disabled:opacity-60"
      >
        {submitting ? 'Updating...' : 'Update Password'}
      </button>
    </form>
  );
}
