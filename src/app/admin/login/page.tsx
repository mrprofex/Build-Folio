import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { AdminClaimForm } from '@/components/AdminClaimForm';
import { AdminLoginForm } from '@/components/AdminLoginForm';
import { BrandMark } from '@/components/BrandMark';
import { getAuthSetupStatus, getCurrentAdmin } from '@/lib/auth';
import { SITE_CONFIG } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const admin = await getCurrentAdmin();
  if (admin) {
    redirect('/admin/dashboard');
  }

  const status = await getAuthSetupStatus();
  const showClaimForm = status.databaseConfigured && !status.adminClaimed;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-md">
        <div className="clay-card overflow-hidden rounded-[34px]">
          <div className="clay-orange-panel px-7 pb-8 pt-9 text-center text-white">
            <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-[#fff9f1] shadow-lg">
              <BrandMark size={44} />
            </span>
            <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight">
              {showClaimForm ? 'Claim Admin Panel' : `${SITE_CONFIG.name} Admin`}
            </h1>
            <p className="mt-1.5 text-sm text-white/90">
              {showClaimForm
                ? 'One-time owner setup saved to Neon'
                : 'Private workspace for the site owner'}
            </p>
          </div>

          <div className="p-7 sm:p-8">
            {showClaimForm ? (
              <AdminClaimForm />
            ) : (
              <AdminLoginForm databaseConfigured={status.databaseConfigured} />
            )}

            <div className="mt-6 text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-orange-secondary"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to public showcase
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
