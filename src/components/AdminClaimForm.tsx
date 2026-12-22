'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';

export function AdminClaimForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setFieldErrors({});

    try {
      const response = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'Buildfolio',
        },
        body: JSON.stringify({ email, password, confirmPassword }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok) {
        setErrorMessage(data.error ?? 'Could not claim the admin panel.');
        setFieldErrors(data.fieldErrors ?? {});
        if (response.status === 409) {
          router.refresh();
        }
        setSubmitting(false);
        return;
      }

      router.push('/admin/dashboard');
      router.refresh();
    } catch {
      setErrorMessage('Network error while claiming admin access. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div
        role="status"
        className="rounded-2xl border border-[#d96b24]/25 bg-[#fff2e3] px-4 py-3 text-xs leading-relaxed text-[#7c3d15]"
      >
        First-time setup: the email and password you submit will be saved securely
        (bcrypt-hashed) in your Neon database and permanently lock admin setup to your
        owner account.
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-2xl border border-[#c94a2a]/25 bg-[#fce7e0] px-4 py-3 text-sm font-medium text-[#8f2e17]"
        >
          {errorMessage}
        </div>
      ) : null}

      <div>
        <label
          htmlFor="claim-email"
          className="mb-2 block text-sm font-semibold text-ink-dark"
        >
          Owner Email
        </label>
        <input
          id="claim-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="clay-input min-h-[48px] w-full rounded-2xl px-4 text-sm"
        />
        {fieldErrors.email ? (
          <p className="mt-1.5 text-xs font-medium text-[#b43f1f]">{fieldErrors.email}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="claim-password"
          className="mb-2 block text-sm font-semibold text-ink-dark"
        >
          Create Password
        </label>
        <input
          id="claim-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
          className="clay-input min-h-[48px] w-full rounded-2xl px-4 text-sm"
        />
        {fieldErrors.password ? (
          <p className="mt-1.5 text-xs font-medium text-[#b43f1f]">
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="claim-confirm-password"
          className="mb-2 block text-sm font-semibold text-ink-dark"
        >
          Confirm Password
        </label>
        <input
          id="claim-confirm-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your password"
          className="clay-input min-h-[48px] w-full rounded-2xl px-4 text-sm"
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
        className="clay-button flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold disabled:opacity-60"
      >
        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        {submitting ? 'Claiming Admin Panel...' : 'Claim Admin Panel'}
      </button>
    </form>
  );
}
