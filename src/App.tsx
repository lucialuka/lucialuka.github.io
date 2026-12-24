import React, { useCallback, useEffect, useState } from 'react';
import {
  PAGE_TITLES,
  getHrefForPage,
  resolveRouteFromPath,
  type PageId,
  type WritingBranch,
} from './data/content';
import { SiteChrome, useSiteTheme } from './components/SiteChrome';
import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { WritingsPage } from './pages/WritingsPage';
import { ResearchPage } from './pages/ResearchPage';
import { ConnectPage } from './pages/ConnectPage';

interface AppProps {
  page: PageId;
  initialFilter?: 'all' | WritingBranch;
}

interface RouteState {
  page: PageId;
  filter: 'all' | WritingBranch;
}

export function App({ page, initialFilter = 'all' }: AppProps) {
  const [theme, toggleTheme] = useSiteTheme();
  const [route, setRoute] = useState<RouteState>({
    page,
    filter: initialFilter,
  });

  const navigateTo = useCallback(
    (
      nextPage: PageId,
      options?: {
        filter?: 'all' | WritingBranch;
        href?: string;
        push?: boolean;
      },
    ) => {
      const nextFilter = options?.filter ?? 'all';
      const targetHref = options?.href ?? getHrefForPage(nextPage);

      setRoute((prev) => {
        if (prev.page === nextPage && prev.filter === nextFilter) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return prev;
        }
        return { page: nextPage, filter: nextFilter };
      });

      if (options?.push !== false && typeof window !== 'undefined') {
        const currentFull = `${window.location.pathname}${window.location.hash}`;
        if (currentFull !== targetHref) {
          window.history.pushState({ page: nextPage, filter: nextFilter }, '', targetHref);
        }
      }

      if (typeof document !== 'undefined') {
        document.title = PAGE_TITLES[nextPage];
        document.body.dataset.page = nextPage;
      }

      if (typeof window !== 'undefined' && route.page !== nextPage) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [route.page],
  );

  // Sync browser Back / Forward with live Liquid Glass top bar transition
  useEffect(() => {
    const onPopState = () => {
      const resolved = resolveRouteFromPath(window.location.pathname);
      if (!resolved) return;
      setRoute({ page: resolved.page, filter: resolved.filter });
      document.title = resolved.title;
      document.body.dataset.page = resolved.page;
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Intercept internal top-level anchor links (e.g. "All projects", "All writings", footer nav)
  // so clicking them also glides the top bar's Apple Liquid Glass lens without a hard reload.
  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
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

      const target = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(target instanceof HTMLAnchorElement)) return;
      if (target.target && target.target !== '_self') return;
      if (target.hasAttribute('download')) return;

      const rawHref = target.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      let url: URL;
      try {
        url = new URL(target.href, window.location.origin);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      const resolved = resolveRouteFromPath(url.pathname);
      if (!resolved) return;

      event.preventDefault();
      navigateTo(resolved.page, { filter: resolved.filter, href: resolved.href });
    };

    document.addEventListener('click', onDocumentClick);
    return () => document.removeEventListener('click', onDocumentClick);
  }, [navigateTo]);

  return (
    <SiteChrome
      activePage={route.page}
      theme={theme}
      onToggleTheme={toggleTheme}
      onNavigate={(nextPage) => navigateTo(nextPage)}
    >
      <div key={`${route.page}-${route.filter}`} className="apple-page-enter">
        {route.page === 'home' && <HomePage theme={theme} />}
        {route.page === 'projects' && <ProjectsPage />}
        {route.page === 'writings' && <WritingsPage initialFilter={route.filter} />}
        {route.page === 'research' && <ResearchPage />}
        {route.page === 'connect' && <ConnectPage />}
      </div>
    </SiteChrome>
  );
}

