'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Settings,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { SITE_CONFIG } from '@/lib/site';

interface AdminSidebarProps {
  adminEmail: string;
}

const NAV_ITEMS = [
  { href: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/projects', label: 'All Projects', icon: FolderKanban },
  { href: '/admin/projects/new', label: 'Add New Project', icon: PlusCircle },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminSidebar({ adminEmail }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === '/admin/projects') {
      return pathname === '/admin/projects' || pathname.endsWith('/edit');
    }
    return pathname === href;
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { 'X-Requested-With': 'Buildfolio' },
      });
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/admin/dashboard"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-ink-dark"
        >
          <BrandMark size={34} />
          <span>{SITE_CONFIG.name}</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="clay-button-secondary inline-flex h-10 w-10 items-center justify-center rounded-full lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2 truncate pl-11 text-xs font-medium text-ink-soft" title={adminEmail}>
        {adminEmail}
      </p>

      <nav aria-label="Admin navigation" className="mt-8 flex flex-1 flex-col gap-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex min-h-[44px] items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all ${
                active
                  ? 'clay-button'
                  : 'text-ink-soft hover:bg-[#f5e7d6] hover:text-ink-dark'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 space-y-2 border-t border-[#927f6d]/18 pt-5">
        <Link
          href="/"
          className="flex min-h-[42px] items-center justify-between rounded-2xl px-4 text-sm font-medium text-ink-soft transition-colors hover:bg-[#f5e7d6] hover:text-ink-dark"
        >
          <span>View Public Site</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="clay-button-secondary flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold text-ink-dark disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {loggingOut ? 'Signing out...' : 'Logout'}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 px-4 pt-3 lg:hidden">
        <div className="clay-navbar flex h-14 items-center justify-between rounded-full px-4">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-2 font-display text-base font-bold text-ink-dark"
          >
            <BrandMark size={30} />
            <span>Admin</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="clay-button-secondary inline-flex h-11 w-11 items-center justify-center rounded-full"
            aria-label="Open admin navigation"
            aria-expanded={mobileOpen}
            aria-controls="admin-mobile-drawer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation backdrop"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-[#49382c]/30 backdrop-blur-[2px]"
          />
          <aside
            id="admin-mobile-drawer"
            aria-label="Admin mobile menu"
            className="clay-card fixed inset-y-3 left-3 z-50 w-72 max-w-[calc(100vw-24px)] overflow-y-auto rounded-[28px] p-5"
          >
            {navContent}
          </aside>
        </div>
      ) : null}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="clay-card sticky top-6 min-h-[calc(100vh-48px)] rounded-[32px] p-5">
          {navContent}
        </div>
      </aside>
    </>
  );
}
