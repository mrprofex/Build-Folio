import Link from 'next/link';
import { BrandMark } from '@/components/BrandMark';
import { getSafeExternalHref, SITE_CONFIG } from '@/lib/site';

export function Footer() {
  const activeSocials = SITE_CONFIG.socials
    .map((item) => ({
      label: item.label,
      href: getSafeExternalHref(item.href),
    }))
    .filter((item): item is { label: string; href: string } => Boolean(item.href));

  const year = new Date().getFullYear();

  return (
    <footer className="px-4 pb-10 pt-16 sm:px-6 lg:px-8">
      <div className="clay-card mx-auto max-w-6xl rounded-[32px] px-6 py-10 sm:px-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-ink-dark"
            >
              <BrandMark size={32} />
              <span>{SITE_CONFIG.name}</span>
            </Link>
            <p className="mt-2.5 text-sm text-ink-soft">{SITE_CONFIG.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-ink-soft">
            <a href="#home" className="transition-colors hover:text-orange-secondary">
              Home
            </a>
            <a href="#projects" className="transition-colors hover:text-orange-secondary">
              Projects
            </a>
            <a href="#about" className="transition-colors hover:text-orange-secondary">
              About
            </a>
            {activeSocials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-orange-secondary"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-[#927f6d]/18 pt-6 text-xs text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE_CONFIG.name}. All rights reserved.
          </p>
          <Link
            href="/admin/login"
            className="w-fit font-medium text-ink-soft underline-offset-4 transition-colors hover:text-orange-secondary hover:underline"
          >
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
