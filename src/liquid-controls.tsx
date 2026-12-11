import React, { Suspense, lazy, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { GlassButton } from '@/components/liquid-glass/glass-button';
import { GlassStyles } from '@/components/liquid-glass/glass-layer';
import type { StatItem } from './liquid-project-controls';

type Portal = { key: string; node: ReactNode };
type BlogEntry = { href: string; title: string };
type BlogMenuComponent = ComponentType<{ entries: BlogEntry[]; open: boolean; onOpenChange: (open: boolean) => void }>;
const portals: Portal[] = [];
let sequence = 0;
let blogMenuPromise: Promise<typeof import('./liquid-blog-dropdown')> | undefined;
let searchPanelPromise: Promise<typeof import('./liquid-search-panel')> | undefined;
const loadBlogMenu = () => blogMenuPromise ??= import('./liquid-blog-dropdown');
const loadSearchPanel = () => searchPanelPromise ??= import('./liquid-search-panel');
const LazySearchPanel = lazy(loadSearchPanel);
const LazyCopyEmailButton = lazy(() => import('./liquid-copy-email').then((module) => ({ default: module.CopyEmailButton })));
const LazyProjectTabs = lazy(() => import('./liquid-project-controls').then((module) => ({ default: module.TabsBridge })));
const LazyProjectRange = lazy(() => import('./liquid-project-controls').then((module) => ({ default: module.RangeBridge })));
const LazyProjectStats = lazy(() => import('./liquid-project-controls').then((module) => ({ default: module.OpenAssemblerStats })));

function nextKey(prefix: string) {
  sequence += 1;
  return `${prefix}-${sequence}`;
}

function labelOf(element: HTMLElement) {
  const strong = element.querySelector('strong');
  if (strong?.textContent?.trim()) return strong.textContent.trim();
  const clone = element.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('small, svg, [aria-hidden="true"]').forEach((node) => node.remove());
  return (clone.textContent || '').replace(/\s+/g, ' ').trim();
}

function dataKeyOf(buttons: HTMLButtonElement[]) {
  const keys = Object.keys(buttons[0]?.dataset || {});
  return keys.find((key) => key !== 'liquidMounted' && buttons.every((button) => key in button.dataset));
}

function hideSource(element: HTMLElement) {
  element.classList.add('liquid-legacy-source');
  element.dataset.liquidMounted = 'true';
  element.setAttribute('aria-hidden', 'true');
  element.setAttribute('tabindex', '-1');
  element.querySelectorAll<HTMLElement>('button, a, input').forEach((child) => {
    child.dataset.liquidMounted = 'true';
    child.setAttribute('aria-hidden', 'true');
    child.setAttribute('tabindex', '-1');
  });
}

function ThemeBridge({ source }: { source: HTMLButtonElement }) {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  return (
    <GlassButton
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      size="md"
      pull={false}
      className="w-10 !px-0"
      onClick={() => source.click()}
    >
      <svg className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <use href={theme === 'dark' ? '#i-sun' : '#i-moon'} />
      </svg>
    </GlassButton>
  );
}

function SearchDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <GlassButton
        aria-label="Quick navigation"
        size="md"
        pull={false}
        className="quick-search-trigger"
        onPointerEnter={() => { void loadSearchPanel(); }}
        onFocus={() => { void loadSearchPanel(); }}
        onClick={() => setOpen(true)}
      >
        <span>⌘K</span>
      </GlassButton>
      {open && <Suspense fallback={null}><LazySearchPanel onClose={() => setOpen(false)} /></Suspense>}
    </>
  );
}

function BlogDropdown({ entries }: { entries: BlogEntry[] }) {
  const [Menu, setMenu] = useState<BlogMenuComponent | null>(null);
  const [open, setOpen] = useState(false);
  const preload = () => { void loadBlogMenu().catch(() => {}); };
  const openMenu = () => {
    setOpen(true);
    loadBlogMenu().then((module) => setMenu(() => module.BlogDropdown));
  };

  return (
    <span onPointerEnter={preload} onFocus={preload}>
      {Menu ? <Menu entries={entries} open={open} onOpenChange={setOpen} /> : <GlassButton
        aria-label="Open blog sections"
        aria-haspopup="menu"
        aria-expanded={open}
        size="md"
        pull={false}
        className="w-10 !px-0"
        onClick={openMenu}
      >
        <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </GlassButton>}
    </span>
  );
}

function ButtonBridge({ source }: { source: HTMLButtonElement }) {
  const [pressed, setPressed] = useState(source.getAttribute('aria-pressed') === 'true');
  const [accessibleName, setAccessibleName] = useState(source.getAttribute('aria-label') || undefined);
  const [expanded, setExpanded] = useState(source.getAttribute('aria-expanded') || undefined);
  const siblingActions = source.parentElement?.querySelectorAll(':scope > .btn').length || 0;
  const primary = source.classList.contains('btn-primary') || siblingActions > 1;
  const html = source.innerHTML;
  const label = source.getAttribute('aria-label') || labelOf(source) || 'Activate';

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setPressed(source.getAttribute('aria-pressed') === 'true');
      setAccessibleName(source.getAttribute('aria-label') || undefined);
      setExpanded(source.getAttribute('aria-expanded') || undefined);
    });
    observer.observe(source, { attributes: true, attributeFilter: ['aria-pressed', 'aria-label', 'aria-expanded'] });
    return () => observer.disconnect();
  }, [source]);

  return (
    <GlassButton
      type={source.type === 'submit' ? 'submit' : source.type === 'reset' ? 'reset' : 'button'}
      aria-label={accessibleName}
      aria-controls={source.getAttribute('aria-controls') || undefined}
      aria-expanded={expanded}
      aria-pressed={source.hasAttribute('aria-pressed') ? pressed : undefined}
      disabled={source.disabled}
      size="md"
      pull={false}
      material={primary || pressed ? 'tinted' : 'clear'}
      className={primary || pressed ? 'bg-sky-600 text-white' : ''}
      onClick={() => source.click()}
    >
      <span aria-label={source.getAttribute('aria-label') ? label : undefined} dangerouslySetInnerHTML={{ __html: html }} />
    </GlassButton>
  );
}

function findAll<T extends Element>(root: ParentNode, selector: string): T[] {
  const matches: T[] = [];
  if (root instanceof Element && root.matches(selector)) matches.push(root as T);
  matches.push(...root.querySelectorAll<T>(selector));
  return matches;
}

function scanPage(root: ParentNode = document): number {
  let added = 0;

  findAll<HTMLDialogElement>(root, '#command-dialog').forEach((dialog) => dialog.remove());

  findAll<HTMLElement>(root, '.nav-branch .nav-dropdown').forEach((dropdown) => {
    const entries = [...dropdown.querySelectorAll<HTMLAnchorElement>('a')].map((anchor) => ({
      href: anchor.getAttribute('href') || '/',
      title: anchor.querySelector('strong')?.textContent?.trim() || anchor.textContent?.trim() || 'Open',
    }));
    const host = document.createElement('span');
    host.className = 'liquid-dropdown-host';
    dropdown.replaceWith(host);
    portals.push({ key: nextKey('blog-menu'), node: createPortal(<BlogDropdown entries={entries} />, host) });
    added += 1;
  });

  findAll<HTMLButtonElement>(root, '.cmd-btn').forEach((source) => {
    const host = document.createElement('span');
    host.className = 'liquid-search-host';
    source.replaceWith(host);
    portals.push({ key: nextKey('search'), node: createPortal(<SearchDialog />, host) });
    added += 1;
  });

  findAll<HTMLElement>(root, '[data-oa-stats-grid]').forEach((source) => {
    if (source.dataset.liquidMounted) return;
    const items = [...source.querySelectorAll<HTMLElement>(':scope > [data-stat]')].map((item) => ({
      key: item.dataset.stat || '',
      value: item.dataset.value || '—',
      label: item.dataset.label || 'Metric',
      note: item.dataset.note || undefined,
    }));
    if (!items.length) return;
    const host = document.createElement('div');
    host.className = 'liquid-oa-stats-host';
    source.replaceWith(host);
    portals.push({
      key: nextKey('oa-stats'),
      node: createPortal(
        <Suspense fallback={<div className="oa-stats-grid" aria-hidden="true">{items.map((item) => <div className="oa-stat-card" key={item.key}><strong className="oa-stat-value">{item.value}</strong><span className="oa-stat-label">{item.label}</span></div>)}</div>}>
          <LazyProjectStats items={items} />
        </Suspense>,
        host,
      ),
    });
    added += 1;
  });

  findAll<HTMLAnchorElement>(root, 'a.btn, a.btn-ghost, a.nav-link, .mobile-nav a, a.profile-github-link').forEach((source) => {
    if (source.dataset.liquidMounted || source.closest('[data-glass-host], [data-glass-popup], [data-glass-skip], [data-glass-item]')) return;
    const isNav = source.matches('.nav-link');
    const isMobile = Boolean(source.closest('.mobile-nav'));
    const isDropdown = Boolean(source.closest('.nav-dropdown'));
    const isPrimary = source.classList.contains('btn-primary');
    const isActive = source.classList.contains('is-active');
    const isGhost = source.classList.contains('btn-ghost');
    const isBlogLink = Boolean(source.closest('.nav-branch'));
    const siblingActions = source.parentElement?.querySelectorAll(':scope > .btn').length || 0;
    const sharesActionRow = Boolean(source.closest('.connect-actions, .oa-overview-actions, .hero-actions')) || siblingActions > 1;
    const content = source.cloneNode(true) as HTMLAnchorElement;
    content.removeAttribute('class');
    content.removeAttribute('style');
    content.removeAttribute('data-liquid-mounted');
    if (isBlogLink) content.querySelector('svg')?.remove();
    const props: Record<string, string> = {};
    ['href', 'target', 'rel', 'title', 'download', 'aria-label', 'aria-current'].forEach((name) => {
      const value = source.getAttribute(name);
      if (value !== null) props[name] = value;
    });
    props['data-liquid-mounted'] = 'true';
    const childClass = isNav ? 'site-glass-link site-nav-link' : isMobile ? 'site-glass-link site-mobile-link' : isDropdown ? 'site-glass-link site-menu-link' : 'site-glass-link';
    if (isMobile) props.className = `${childClass} w-full justify-start`;
    else props.className = childClass;
    const material = isPrimary || isActive || sharesActionRow ? 'tinted' : 'clear';
    const glassClass = material === 'tinted' ? 'bg-sky-600 text-white' : '';
    const host = document.createElement('span');
    host.className = `liquid-link-host${isMobile ? ' is-mobile' : ''}`;
    source.replaceWith(host);
    portals.push({
      key: nextKey('link'),
      node: createPortal(
        <GlassButton asChild size={isGhost ? 'sm' : 'md'} material={material} className={glassClass} pull={false}>
          <a {...props}><span dangerouslySetInnerHTML={{ __html: content.innerHTML }} /></a>
        </GlassButton>,
        host,
      ),
    });
    added += 1;
  });

  findAll<HTMLSpanElement>(root, 'span.btn, span.btn-primary, span.btn-secondary, span.btn-ghost').forEach((source) => {
    if (source.dataset.liquidMounted || source.closest('[data-glass-host], [data-glass-popup], [data-glass-skip]')) return;
    const isPrimary = source.classList.contains('btn-primary');
    const content = source.innerHTML;
    const host = document.createElement('span');
    host.className = 'liquid-cta-host';
    source.replaceWith(host);
    portals.push({
      key: nextKey('cta'),
      node: createPortal(
        <GlassButton asChild size="sm" material={isPrimary ? 'tinted' : 'clear'} className={isPrimary ? 'bg-sky-600 text-white' : ''} pull={false}>
          <span><span dangerouslySetInnerHTML={{ __html: content }} /></span>
        </GlassButton>,
        host,
      ),
    });
    added += 1;
  });

  const groups = new Set<HTMLElement>();
  findAll<HTMLElement>(root, '.segmented, .pipeline-grid, .ladder-grid, .workflow-pills, .bit-bar, .stack-controls, #tabs, #doc-filters').forEach((group) => groups.add(group));
  findAll<HTMLButtonElement>(root, 'button[aria-pressed]').forEach((button) => {
    if (button.parentElement) groups.add(button.parentElement);
  });

  groups.forEach((group) => {
    if (group.dataset.liquidMounted || group.closest('[data-glass-host], [data-glass-popup], [data-glass-skip]')) return;
    const buttons = [...group.querySelectorAll<HTMLButtonElement>(':scope > button')];
    if (buttons.length < 2) return;
    const keyName = dataKeyOf(buttons);
    const isExplorerTabs = group.id === 'tabs';
    const isDocFilters = group.id === 'doc-filters';
    const label = group.getAttribute('aria-label')
      || (group.id === 'oa-pipeline-steps' ? 'Compiler stage' : '')
      || (group.id === 'gt-pills' ? 'Grand Tool pipeline phase' : '')
      || (group.id === 'ladder-steps' ? 'Engineering era' : '')
      || (isExplorerTabs ? 'OpenAssembler explorer section' : '')
      || (isDocFilters ? 'Documentation audience filter' : '')
      || 'Choose an option';
    const host = document.createElement('div');
    host.className = `liquid-tabs-host${group.matches('.segmented') ? ' is-segmented' : ' is-wide'}`;
    group.before(host);
    hideSource(group);
    portals.push({
      key: nextKey('tabs'),
      node: createPortal(
        <Suspense fallback={<div className="liquid-tabs-loading" aria-hidden="true" />}>
          <LazyProjectTabs group={group} buttons={buttons} keyName={keyName} label={label} />
        </Suspense>,
        host,
      ),
    });
    added += 1;
  });

  findAll<HTMLInputElement>(root, '.slider-control input[type="range"]').forEach((source) => {
    if (source.dataset.liquidMounted) return;
    const host = document.createElement('div');
    host.className = 'liquid-range-host';
    source.before(host);
    source.closest('.slider-control')?.querySelector('label')?.classList.add('liquid-legacy-range-label');
    hideSource(source);
    portals.push({
      key: nextKey('range'),
      node: createPortal(
        <Suspense fallback={<span className="liquid-range-loading" aria-hidden="true" />}>
          <LazyProjectRange source={source} />
        </Suspense>,
        host,
      ),
    });
    added += 1;
  });

  findAll<HTMLButtonElement>(root, 'button:not([data-liquid-mounted]):not([data-glass-host])').forEach((source) => {
    if (source.closest('.liquid-legacy-source, [data-glass-host], [data-glass-popup], [data-glass-skip], [data-glass-item]')) return;
    const host = document.createElement('span');
    host.className = 'liquid-button-host';
    source.before(host);
    hideSource(source);
    if (source.matches('[data-copy-email]')) {
      portals.push({
        key: nextKey('copy'),
        node: createPortal(
          <Suspense fallback={<GlassButton material="tinted" className="w-72 bg-sky-600 text-white" pull={false} onClick={() => navigator.clipboard.writeText('LucasFang2@outlook.com')}>Copy email</GlassButton>}>
            <LazyCopyEmailButton />
          </Suspense>,
          host,
        ),
      });
    } else if (source.matches('.theme-toggle')) {
      portals.push({ key: nextKey('theme'), node: createPortal(<ThemeBridge source={source} />, host) });
    } else {
      portals.push({ key: nextKey('button'), node: createPortal(<ButtonBridge source={source} />, host) });
    }
    added += 1;
  });

  return added;
}

export function LiquidControls() {
  const [, setRevision] = useState(0);

  useEffect(() => {
    if (scanPage() > 0) setRevision((revision) => revision + 1);
    const observer = new MutationObserver((records) => {
      const addedNodes = new Set<HTMLElement>();
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement) || node.closest('#liquid-root')) return;
          addedNodes.add(node);
        });
      });
      let added = 0;
      addedNodes.forEach((node) => {
        if (node.isConnected) added += scanPage(node);
      });
      if (added > 0) setRevision((revision) => revision + 1);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return <><GlassStyles />{portals.map((portal) => <React.Fragment key={portal.key}>{portal.node}</React.Fragment>)}</>;
}
