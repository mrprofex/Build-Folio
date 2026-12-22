'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';

interface AdminLoginFormProps {
  databaseConfigured: boolean;
}

export function AdminLoginForm({ databaseConfigured }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'Buildfolio',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        setErrorMessage(data.error ?? 'Sign in failed. Please check your credentials.');
        setSubmitting(false);
        return;
      }

      router.push('/admin/dashboard');
      router.refresh();
    } catch {
      setErrorMessage('Network error while signing in. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {!databaseConfigured ? (
        <div
          role="status"
          className="rounded-2xl border border-[#d96b24]/25 bg-[#fff2e3] px-4 py-3 text-xs leading-relaxed text-[#7c3d15]"
        >
          Neon database connection is not configured yet. Add{' '}
          <code className="font-mono font-semibold">DATABASE_URL</code> and{' '}
          <code className="font-mono font-semibold">SESSION_SECRET</code> to your
          environment variables, then run the Drizzle migration to claim your admin panel.
        </div>
      ) : null}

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
          htmlFor="admin-email"
          className="mb-2 block text-sm font-semibold text-ink-dark"
        >
          Email
        </label>
        <input
          id="admin-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="owner@example.com"
          className="clay-input min-h-[48px] w-full rounded-2xl px-4 text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-2 block text-sm font-semibold text-ink-dark"
        >
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          className="clay-input min-h-[48px] w-full rounded-2xl px-4 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="clay-button flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold disabled:opacity-60"
      >
        <Lock className="h-4 w-4" aria-hidden="true" />
        {submitting ? 'Signing in...' : 'Login'}
      </button>
    </form>
  );
}
