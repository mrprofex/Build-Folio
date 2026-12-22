import { redirect } from 'next/navigation';
import { AdminSidebar } from '@/components/AdminSidebar';
import { getCurrentAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen bg-cream-bg">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-12 pt-4 lg:flex-row lg:px-8 lg:pt-6">
        <AdminSidebar adminEmail={admin.email} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
