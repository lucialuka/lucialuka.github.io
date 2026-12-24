import React, { useEffect, useState } from 'react';
import { GlassStyles } from '@/components/liquid-glass/glass-layer';
import { NAV_ITEMS, PROFILE, getNextTheme, type PageId, type ThemeMode } from '../data/content';
import {
  BrandMark,
  CloseIcon,
  EmailIcon,
  GitHubIcon,
  LinkedInIcon,
  MenuIcon,
  MoonIcon,
  OpenReviewIcon,
  ScholarIcon,
  SunIcon,
} from './BrandIcons';
import { LiquidTopNav } from './LiquidTopNav';

export function applyDocumentTheme(theme: ThemeMode, persist: boolean) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle('dark', theme === 'dark');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'dark' ? '#000000' : '#f5f0e6');
  }
  if (persist) {
    try {
      window.localStorage.setItem('theme', theme);
    } catch {
      // ignore storage failure in restricted frames
    }
  }
}

export function useSiteTheme(): [ThemeMode, () => void] {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof document === 'undefined') return 'dark';
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    applyDocumentTheme(theme, false);
  }, [theme]);

  const toggle = () => {
    setTheme((prev) => {
      const next = getNextTheme(prev);
      applyDocumentTheme(next, true);
      return next;
    });
  };

  return [theme, toggle];
}

interface SiteChromeProps {
  activePage: PageId;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (page: PageId) => void;
  children: React.ReactNode;
}

export function SiteChrome({ activePage, theme, onToggleTheme, onNavigate, children }: SiteChromeProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkNavigate = (event: React.MouseEvent<HTMLAnchorElement>, targetId: PageId) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    setMobileOpen(false);
    onNavigate(targetId);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--page-bg)] text-[var(--ink)]">
      <GlassStyles />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[var(--ink)] focus:px-4 focus:py-2 focus:text-sm focus:text-[var(--page-bg)]"
      >
        Skip to content
      </a>

      <header
        className={`sticky top-0 z-40 w-full border-b transition-[background-color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled || mobileOpen
            ? 'border-[var(--border)] bg-[var(--page-bg)]/92'
            : 'border-transparent bg-[var(--page-bg)]/85'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-6 px-5 sm:px-8">
          {/* Zone 1: Minimal Brand Mark (single element) */}
          <a
            href="/"
            onClick={(event) => handleLinkNavigate(event, 'home')}
            aria-label="Qingyang (Lucas) Fang — Home"
            className="inline-flex items-center gap-2.5 text-[var(--ink)] hover:opacity-80 transition-opacity whitespace-nowrap shrink-0"
          >
            <BrandMark className="size-6" />
          </a>

          {/* Zone 2: Floating Apple Liquid Glass Navigation (exact order: Home, Projects, Writings, Research, Connect) */}
          <LiquidTopNav activePage={activePage} theme={theme} onNavigate={onNavigate} />

          {/* Zone 3: Compact icon actions + Sliding Theme Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              title="GitHub"
              className="icon-circle"
            >
              <GitHubIcon className="size-4" />
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              title="LinkedIn"
              className="icon-circle hidden sm:inline-flex"
            >
              <LinkedInIcon className="size-4" />
            </a>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to pale beige light mode' : 'Switch to pure black dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="relative inline-flex h-[38px] items-center rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-1 left-1 size-7 rounded-full bg-[var(--ink)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  theme === 'dark' ? 'translate-x-7' : 'translate-x-0'
                }`}
              />
              <span
                className={`relative z-10 inline-flex size-7 items-center justify-center rounded-full transition-colors duration-200 ${
                  theme === 'light' ? 'text-[var(--page-bg)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                <SunIcon className="size-3.5" />
              </span>
              <span
                className={`relative z-10 inline-flex size-7 items-center justify-center rounded-full transition-colors duration-200 ${
                  theme === 'dark' ? 'text-[var(--page-bg)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                <MoonIcon className="size-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-drawer"
              className="icon-circle md:hidden"
            >
              {mobileOpen ? <CloseIcon className="size-4" /> : <MenuIcon className="size-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer with Apple smooth height/opacity reveal */}
        <div
          id="mobile-drawer"
          aria-hidden={!mobileOpen}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
            mobileOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
          }`}
        >
          <div className="overflow-hidden">
            <nav
              aria-label="Mobile navigation"
              className="border-t border-[var(--border)] bg-[var(--page-bg)] px-5 py-4"
            >
              <ul className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = item.id === activePage;
                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        tabIndex={mobileOpen ? 0 : -1}
                        onClick={(event) => handleLinkNavigate(event, item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-medium transition-colors duration-200 ${
                          isActive
                            ? 'bg-[var(--surface-elevated)] text-[var(--ink)]'
                            : 'text-[var(--ink-secondary)] hover:bg-[var(--surface)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <span>{item.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="mt-24 border-t border-[var(--border)]">
        <div className="mx-auto max-w-[1120px] px-5 py-14 sm:px-8">
          <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-lg">
              <p className="font-editorial text-2xl leading-snug text-[var(--ink)]">
                Built to be understood, verified, and kept in human hands.
              </p>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                {PROFILE.fullName} · {PROFILE.location}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5" aria-label="Social links">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                title="GitHub"
                className="icon-circle"
              >
                <GitHubIcon className="size-4" />
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className="icon-circle"
              >
                <LinkedInIcon className="size-4" />
              </a>
              <a
                href={PROFILE.scholarUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Google Scholar"
                title="Google Scholar"
                className="icon-circle"
              >
                <ScholarIcon className="size-4" />
              </a>
              <a
                href={PROFILE.openReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="OpenReview"
                title="OpenReview"
                className="icon-circle"
              >
                <OpenReviewIcon className="size-4" />
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                aria-label={`Email ${PROFILE.email}`}
                title={PROFILE.email}
                className="icon-circle"
              >
                <EmailIcon className="size-4" />
              </a>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  className="hover:text-[var(--ink)] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <p className="m-0 font-mono-data">© 2026 {PROFILE.fullName}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
