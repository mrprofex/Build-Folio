'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { SITE_CONFIG } from '@/lib/site';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Projects', href: '#projects' },
  { label: 'About', href: '#about' },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMenuOpen(false);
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
  }, [menuOpen]);

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMenuOpen(false);
    if (href.startsWith('#')) {
      const target = document.getElementById(href.slice(1));
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.history.replaceState(null, '', href);
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6 lg:px-8">
      {menuOpen ? (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-[#49382c]/25 backdrop-blur-[2px] md:hidden"
        />
      ) : null}

      <div className="relative z-40 mx-auto max-w-6xl">
        <div className="clay-navbar flex h-16 items-center justify-between gap-3 rounded-full px-4 sm:gap-6 sm:px-6 md:gap-8">
          {/* Zone 1: Brand mark & wordmark */}
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-lg font-bold tracking-tight text-ink-dark"
            aria-label={`${SITE_CONFIG.name} home`}
          >
            <BrandMark size={34} />
            <span>{SITE_CONFIG.name}</span>
          </Link>

          {/* Zone 2: Primary navigation links */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-8 md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => handleNavClick(event, link.href)}
                className="shrink-0 whitespace-nowrap text-sm font-medium text-ink-soft transition-colors hover:text-orange-secondary"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single primary action + mobile trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <a
              href="#projects"
              onClick={(event) => handleNavClick(event, '#projects')}
              className="clay-button hidden shrink-0 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold md:inline-flex"
            >
              Explore Projects
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="clay-button-secondary inline-flex h-11 w-11 items-center justify-center rounded-full md:hidden"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-menu"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <nav
            id="mobile-nav-menu"
            aria-label="Mobile navigation"
            className="clay-card absolute inset-x-0 top-[calc(100%+12px)] z-50 flex flex-col gap-1.5 rounded-[28px] p-3.5 md:hidden"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => handleNavClick(event, link.href)}
                className="flex min-h-[46px] items-center rounded-2xl px-4 text-sm font-semibold text-ink-dark transition-colors hover:bg-[#f6ebdd] active:bg-[#f2e1cd]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#projects"
              onClick={(event) => handleNavClick(event, '#projects')}
              className="clay-button mt-1.5 flex min-h-[46px] items-center justify-center rounded-2xl px-5 text-sm font-semibold"
            >
              Explore Projects
            </a>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
