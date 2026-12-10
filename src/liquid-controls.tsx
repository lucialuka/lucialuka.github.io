import React, { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { GlassActionButton } from '@/components/liquid-glass/glass-action-button';
import { GlassButton } from '@/components/liquid-glass/glass-button';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import { GlassStyles } from '@/components/liquid-glass/glass-layer';
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider';
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog';
import { GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuTrigger } from '@/components/liquid-glass/glass-dropdown-menu';
import { GlassSearch, type GlassSearchItem } from '@/components/liquid-glass/glass-search';

type Portal = { key: string; node: ReactNode };
const portals: Portal[] = [];
let sequence = 0;

const searchItems: GlassSearchItem[] = [
  { value: '/', label: 'Intro', description: 'Lucas Fang · overview', keywords: ['home', 'about', 'profile'] },
  { value: '/projects/', label: 'Projects', description: 'OpenAssembler and Grand Tool', keywords: ['compiler', 'GPU', 'A100'] },
  { value: '/projects/#openassembler', label: 'OpenAssembler', description: 'Compiler architecture and benchmarks', keywords: ['SM80', 'CUDA'] },
  { value: '/projects/#grandtool', label: 'Grand Tool', description: 'AI interface prototyping workflow', keywords: ['UI', 'automation'] },
  { value: '/blog/', label: 'Blog', description: 'All writing' },
  { value: '/blog/technical/', label: 'Technical Blog', description: 'Compiler, GPU, and distributed learning' },
  { value: '/blog/insights/', label: 'Insights & Opinions', description: 'AI, engineering, and work' },
  { value: '/blog/technical/openassembler-architecture.html', label: 'Inside OpenAssembler', description: 'Dual frontends and CUDA graphs', keywords: ['compiler', 'architecture'] },
  { value: '/blog/technical/sm80-reverse-engineering.html', label: 'Black-Box SM80 SASS', description: 'Reverse engineering NVIDIA Ampere instructions', keywords: ['GPU', 'ISA'] },
  { value: '/blog/technical/gossip-kd-convergence.html', label: 'P2P Gossip KD Convergence', description: 'Decentralized learning across heterogeneous peers', keywords: ['research', 'UCSC'] },
  { value: '/blog/insights/AGI-chaos.html', label: 'AI and labor displacement', description: 'Scenario analysis of economic change', keywords: ['AGI', 'economics'] },
  { value: '/blog/insights/engineering-in-ai-era.html', label: 'Engineering in the AI Era', description: 'Verification, abstraction, and engineering judgment' },
  { value: '/blog/insights/work-engineer-ai.html', label: 'Work, Engineers, and AI', description: 'Human control in AI-assisted systems' },
  { value: '/connect/', label: 'Connect', description: 'Email, LinkedIn, GitHub, and academic profiles' },
];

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

function valueOf(button: HTMLButtonElement, index: number, key?: string) {
  return (key ? button.dataset[key] : undefined) || button.id || String(index);
}

function activeValue(buttons: HTMLButtonElement[], key?: string) {
  const index = buttons.findIndex((button) => button.getAttribute('aria-pressed') === 'true'
    || button.classList.contains('bg-[var(--primary)]'));
  const active = index < 0 ? 0 : index;
  return valueOf(buttons[active], active, key);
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

function TabsBridge({ group, buttons, keyName, label }: {
  group: HTMLElement;
  buttons: HTMLButtonElement[];
  keyName?: string;
  label: string;
}) {
  const [value, setValue] = useState(() => activeValue(buttons, keyName));

  useEffect(() => {
    const sync = () => setValue(activeValue(buttons, keyName));
    const observer = new MutationObserver(sync);
    observer.observe(group, { attributes: true, subtree: true, attributeFilter: ['aria-pressed', 'class'] });
    return () => observer.disconnect();
  }, [buttons, group, keyName]);

  const options = buttons.map((button, index) => ({
    value: valueOf(button, index, keyName),
    label: labelOf(button),
  }));

  return (
    <GlassTabs
      aria-label={label}
      options={options}
      value={value}
      size="lg"
      className="max-w-full flex-wrap"
      onValueChange={(next) => {
        setValue(next);
        const index = options.findIndex((option) => option.value === next);
        if (index >= 0) buttons[index].click();
      }}
    />
  );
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
      <GlassButton aria-label="Quick navigation" size="md" pull={false} className="quick-search-trigger" onClick={() => setOpen(true)}>
        <span>⌘K</span>
      </GlassButton>
      <GlassDialog open={open} onOpenChange={setOpen}>
        <GlassDialogContent dim={0.38}>
          <GlassDialogTitle>Find a page</GlassDialogTitle>
          <GlassDialogDescription>Search projects, writing, and contact links.</GlassDialogDescription>
          <GlassSearch
            label="Search Lucas Fang’s site"
            placeholder="Search the site"
            arrive
            layersAfter={0}
            layers={[{ value: 'site', label: 'Site', icon: <span aria-hidden="true">⌕</span>, items: searchItems }]}
            onAction={(item) => {
              setOpen(false);
              window.location.assign(item.value);
            }}
          />
          <GlassDialogFooter>
            <GlassDialogClose>Close</GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </>
  );
}

function BlogDropdown({ entries }: { entries: { href: string; title: string }[] }) {
  return (
    <GlassDropdownMenu>
      <GlassDropdownMenuTrigger aria-label="Open blog sections" className="w-10 !px-0">
        <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent align="start">
        {entries.map((entry) => (
          <GlassDropdownMenuItem key={entry.href} onSelect={() => window.location.assign(entry.href)}>
            {entry.title}
          </GlassDropdownMenuItem>
        ))}
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  );
}

function ButtonBridge({ source }: { source: HTMLButtonElement }) {
  const [pressed, setPressed] = useState(source.getAttribute('aria-pressed') === 'true');
  const [accessibleName, setAccessibleName] = useState(source.getAttribute('aria-label') || undefined);
  const [expanded, setExpanded] = useState(source.getAttribute('aria-expanded') || undefined);
  const primary = source.classList.contains('btn-primary');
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

function CopyEmailButton({ source }: { source: HTMLButtonElement }) {
  const targetId = source.dataset.copyTarget;
  const email = 'LucasFang2@outlook.com';

  return (
    <GlassActionButton
      material="tinted"
      className="bg-sky-600 text-white"
      pendingLabel="Copying"
      successLabel="Copied"
      errorLabel="Select the address"
      resetAfter={1800}
      onAction={async () => {
        const status = targetId ? document.getElementById(targetId) : document.querySelector('.copy-status');
        try {
          await navigator.clipboard.writeText(email);
          if (status) {
            status.textContent = `Copied ${email}`;
            window.setTimeout(() => { status.textContent = ''; }, 2800);
          }
        } catch (error) {
          if (status) status.textContent = email;
          throw error;
        }
      }}
    >
      Copy email
    </GlassActionButton>
  );
}

function RangeBridge({ source }: { source: HTMLInputElement }) {
  const [value, setValue] = useState(Number(source.value));
  const labelText = source.closest('.slider-control')?.querySelector('label span')?.textContent?.trim() || 'Value';
  const minimum = Number(source.min || 0);
  const maximum = Number(source.max || 100);
  const step = Number(source.step || 1);

  useEffect(() => {
    const sync = () => setValue(Number(source.value));
    source.addEventListener('input', sync);
    return () => source.removeEventListener('input', sync);
  }, [source]);

  return (
    <RangeSlider
      label={labelText}
      value={value}
      min={minimum}
      max={maximum}
      step={step}
      size="md"
      onChange={(next) => {
        source.value = String(next);
        source.dispatchEvent(new Event('input', { bubbles: true }));
      }}
    />
  );
}

function scanPage(): number {
  let added = 0;

  document.querySelectorAll<HTMLDialogElement>('#command-dialog').forEach((dialog) => dialog.remove());

  document.querySelectorAll<HTMLElement>('.nav-branch .nav-dropdown').forEach((dropdown) => {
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

  document.querySelectorAll<HTMLButtonElement>('.cmd-btn').forEach((source) => {
    const host = document.createElement('span');
    host.className = 'liquid-search-host';
    source.replaceWith(host);
    portals.push({ key: nextKey('search'), node: createPortal(<SearchDialog />, host) });
    added += 1;
  });

  document.querySelectorAll<HTMLAnchorElement>('a.btn, a.btn-ghost, a.nav-link, .mobile-nav a, a.profile-github-link').forEach((source) => {
    if (source.dataset.liquidMounted) return;
    const isNav = source.matches('.nav-link');
    const isMobile = Boolean(source.closest('.mobile-nav'));
    const isDropdown = Boolean(source.closest('.nav-dropdown'));
    const isPrimary = source.classList.contains('btn-primary');
    const isActive = source.classList.contains('is-active');
    const isGhost = source.classList.contains('btn-ghost');
    const isBlogLink = Boolean(source.closest('.nav-branch'));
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
    const childClass = isNav ? 'site-glass-link site-nav-link' : isMobile ? 'site-glass-link site-mobile-link' : isDropdown ? 'site-glass-link site-menu-link' : 'site-glass-link';
    if (isMobile) props.className = `${childClass} w-full justify-start`;
    else props.className = childClass;
    const material = isPrimary || isActive ? 'tinted' : 'clear';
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

  document.querySelectorAll<HTMLSpanElement>('span.btn, span.btn-primary, span.btn-secondary, span.btn-ghost').forEach((source) => {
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
  document.querySelectorAll<HTMLElement>('.segmented, .pipeline-grid, .ladder-grid, .workflow-pills, .bit-bar, .stack-controls, #tabs, #doc-filters').forEach((group) => groups.add(group));
  document.querySelectorAll<HTMLButtonElement>('button[aria-pressed]').forEach((button) => {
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
    portals.push({ key: nextKey('tabs'), node: createPortal(<TabsBridge group={group} buttons={buttons} keyName={keyName} label={label} />, host) });
    added += 1;
  });

  document.querySelectorAll<HTMLInputElement>('.slider-control input[type="range"]').forEach((source) => {
    if (source.dataset.liquidMounted) return;
    const host = document.createElement('div');
    host.className = 'liquid-range-host';
    source.before(host);
    source.closest('.slider-control')?.querySelector('label')?.classList.add('liquid-legacy-range-label');
    hideSource(source);
    portals.push({ key: nextKey('range'), node: createPortal(<RangeBridge source={source} />, host) });
    added += 1;
  });

  document.querySelectorAll<HTMLButtonElement>('button:not([data-liquid-mounted]):not([data-glass-host])').forEach((source) => {
    if (source.closest('.liquid-legacy-source, [data-glass-popup], [data-glass-skip], [data-glass-item]')) return;
    const host = document.createElement('span');
    host.className = 'liquid-button-host';
    source.before(host);
    hideSource(source);
    if (source.matches('[data-copy-email]')) {
      portals.push({ key: nextKey('copy'), node: createPortal(<CopyEmailButton source={source} />, host) });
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
    const refresh = () => {
      if (scanPage() > 0) setRevision((revision) => revision + 1);
    };
    refresh();
    const observer = new MutationObserver(refresh);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return <><GlassStyles />{portals.map((portal) => <React.Fragment key={portal.key}>{portal.node}</React.Fragment>)}</>;
}
