import React from 'react';
import { type PageId, type WritingBranch } from './data/content';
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

export function App({ page, initialFilter = 'all' }: AppProps) {
  const [theme, toggleTheme] = useSiteTheme();

  return (
    <SiteChrome activePage={page} theme={theme} onToggleTheme={toggleTheme}>
      {page === 'home' && <HomePage theme={theme} />}
      {page === 'projects' && <ProjectsPage />}
      {page === 'writings' && <WritingsPage initialFilter={initialFilter} />}
      {page === 'research' && <ResearchPage />}
      {page === 'connect' && <ConnectPage />}
    </SiteChrome>
  );
}
