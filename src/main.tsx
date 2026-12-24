import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/theme.css';
import { App } from './App';
import { applyDocumentTheme } from './components/SiteChrome';
import { resolveInitialTheme, type PageId, type WritingBranch } from './data/content';

function getStoredTheme() {
  try {
    return resolveInitialTheme(window.localStorage.getItem('theme'));
  } catch {
    return 'dark' as const;
  }
}

function initArticlePageControls() {
  // Ensure theme is applied consistently on static Markdown article pages
  const initial = getStoredTheme();
  applyDocumentTheme(initial, false);

  const updateThemeButtons = (mode: 'dark' | 'light') => {
    document.querySelectorAll<HTMLButtonElement>('.theme-toggle').forEach((btn) => {
      btn.setAttribute('aria-label', mode === 'dark' ? 'Switch to pale beige light mode' : 'Switch to pure black dark mode');
      btn.setAttribute('data-theme-active', mode);
    });
  };
  updateThemeButtons(initial);

  document.querySelectorAll<HTMLButtonElement>('.theme-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      applyDocumentTheme(next, true);
      updateThemeButtons(next);
    });
  });

  // Mobile navigation drawer on article pages
  const menuToggle = document.querySelector<HTMLButtonElement>('.menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = !mobileNav.hasAttribute('hidden');
      if (isOpen) {
        mobileNav.setAttribute('hidden', '');
        menuToggle.setAttribute('aria-expanded', 'false');
      } else {
        mobileNav.removeAttribute('hidden');
        menuToggle.setAttribute('aria-expanded', 'true');
      }
    });
  }

  // Scroll progress bar on article pages
  const progressBar = document.querySelector<HTMLElement>('.scroll-progress');
  if (progressBar) {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Smooth Apple hover-tracking pill in article page top bar
  const desktopNav = document.querySelector<HTMLElement>('.desktop-nav');
  const hoverPill = desktopNav?.querySelector<HTMLElement>('.nav-hover-pill');
  if (desktopNav && hoverPill) {
    const links = desktopNav.querySelectorAll<HTMLAnchorElement>('.nav-link');
    links.forEach((link) => {
      link.addEventListener('pointerenter', () => {
        if (link.classList.contains('is-active')) {
          hoverPill.style.opacity = '0';
          return;
        }
        const hostRect = desktopNav.getBoundingClientRect();
        const linkRect = link.getBoundingClientRect();
        hoverPill.style.width = `${linkRect.width}px`;
        hoverPill.style.transform = `translate3d(${linkRect.left - hostRect.left}px, 0, 0)`;
        hoverPill.style.opacity = '1';
      });
    });
    desktopNav.addEventListener('pointerleave', () => {
      hoverPill.style.opacity = '0';
    });
  }
}

const rootEl = document.getElementById('root');

if (rootEl) {
  const rawPage = document.body.dataset.page as PageId | undefined;
  const page: PageId =
    rawPage === 'projects' ||
    rawPage === 'writings' ||
    rawPage === 'research' ||
    rawPage === 'connect'
      ? rawPage
      : 'home';

  const rawFilter = document.body.dataset.filter;
  const initialFilter: 'all' | WritingBranch =
    rawFilter === 'technical' || rawFilter === 'essays' ? rawFilter : 'all';

  applyDocumentTheme(getStoredTheme(), false);

  createRoot(rootEl).render(
    <React.StrictMode>
      <App page={page} initialFilter={initialFilter} />
    </React.StrictMode>,
  );
} else {
  initArticlePageControls();
}
