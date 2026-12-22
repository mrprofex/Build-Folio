import { AdminPasswordForm } from '@/components/AdminPasswordForm';
import { getAuthSetupStatus, getCurrentAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const [admin, status] = await Promise.all([
    getCurrentAdmin(),
    getAuthSetupStatus(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink-dark sm:text-4xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-ink-soft sm:text-base">
          Manage your private Buildfolio owner account and session security.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="clay-card rounded-[30px] p-6 sm:p-8 xl:col-span-7">
          <h2 className="font-display text-xl font-bold text-ink-dark">
            Change Password
          </h2>
          <p className="mt-1 mb-6 text-sm text-ink-soft">
            Updating your password stores a new bcrypt hash in Neon and signs out all
            other active sessions.
          </p>
          <AdminPasswordForm />
        </section>

        <section className="clay-card rounded-[30px] p-6 sm:p-8 xl:col-span-5">
          <h2 className="font-display text-xl font-bold text-ink-dark">
            Account & Environment
          </h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="border-b border-[#927f6d]/16 pb-3">
              <dt className="text-xs font-medium text-ink-soft">Owner Email</dt>
              <dd className="mt-1 font-semibold text-ink-dark">
                {admin?.email ?? 'Unavailable'}
              </dd>
            </div>
            <div className="border-b border-[#927f6d]/16 pb-3">
              <dt className="text-xs font-medium text-ink-soft">Session Expires</dt>
              <dd className="mt-1 font-mono text-xs text-ink-dark">
                {admin?.expiresAt ? new Date(admin.expiresAt).toLocaleString() : '—'}
              </dd>
            </div>
            <div className="border-b border-[#927f6d]/16 pb-3">
              <dt className="text-xs font-medium text-ink-soft">Neon Database</dt>
              <dd className="mt-1 font-semibold text-ink-dark">
                {status.databaseConfigured ? 'Connected via DATABASE_URL' : 'Not configured'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-ink-soft">Session Secret</dt>
              <dd className="mt-1 font-semibold text-ink-dark">
                {status.sessionSecretConfigured
                  ? 'Configured via SESSION_SECRET'
                  : 'Set SESSION_SECRET for persistent restarts'}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
