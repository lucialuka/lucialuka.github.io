import React, { Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { GlassButton } from '@/components/liquid-glass/glass-button';
import { GlassStyles } from '@/components/liquid-glass/glass-layer';

type Portal = { key: string; node: ReactNode };
const portals: Portal[] = [];
let sequence = 0;
let searchPanelPromise: Promise<typeof import('./liquid-search-panel')> | undefined;
const loadSearchPanel = () => searchPanelPromise ??= import('./liquid-search-panel');
const LazySearchPanel = lazy(loadSearchPanel);
const LazyProjectTabs = lazy(() => import('./liquid-project-controls').then((module) => ({ default: module.TabsBridge })));
const LazyProjectRange = lazy(() => import('./liquid-project-controls').then((module) => ({ default: module.RangeBridge })));

function nextKey(prefix: string) {
  sequence += 1;
  return `${prefix}-${sequence}`;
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
  const [theme, setTheme] = useState(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  return (
    <GlassButton
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      size="md"
      pull={false}
      material="tinted"
      className="site-glass-control w-10 !px-0"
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
        material="tinted"
        className="site-glass-control quick-search-trigger"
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

function findAll<T extends Element>(root: ParentNode, selector: string): T[] {
  const matches: T[] = [];
  if (root instanceof Element && root.matches(selector)) matches.push(root as T);
  matches.push(...root.querySelectorAll<T>(selector));
  return matches;
}

function scanPage(root: ParentNode = document): number {
  let added = 0;

  findAll<HTMLButtonElement>(root, '.cmd-btn').forEach((source) => {
    const host = document.createElement('span');
    host.className = 'liquid-search-host';
    source.replaceWith(host);
    portals.push({ key: nextKey('search'), node: createPortal(<SearchDialog />, host) });
    added += 1;
  });

  const groups = new Set<HTMLElement>();
  findAll<HTMLElement>(root, '.segmented').forEach((group) => groups.add(group));

  groups.forEach((group) => {
    if (group.dataset.liquidMounted || group.closest('[data-glass-host], [data-glass-popup], [data-glass-skip]')) return;
    const buttons = [...group.querySelectorAll<HTMLButtonElement>(':scope > button')];
    if (buttons.length < 2) return;
    const keyName = dataKeyOf(buttons);
    const label = group.getAttribute('aria-label') || 'Choose an option';
    const host = document.createElement('div');
    host.className = 'liquid-tabs-host is-wide';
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

  findAll<HTMLButtonElement>(root, 'button.theme-toggle').forEach((source) => {
    if (source.dataset.liquidMounted) return;
    const host = document.createElement('span');
    host.className = 'liquid-button-host';
    source.before(host);
    hideSource(source);
    portals.push({ key: nextKey('theme'), node: createPortal(<ThemeBridge source={source} />, host) });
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
