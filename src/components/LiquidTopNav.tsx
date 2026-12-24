import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GlassLens } from '@/components/liquid-glass/glass-lens';
import { NAV_ITEMS, type PageId, type ThemeMode } from '../data/content';

interface LiquidTopNavProps {
  activePage: PageId;
  theme: ThemeMode;
  onNavigate: (page: PageId) => void;
}

interface HoverPillRect {
  x: number;
  width: number;
  visible: boolean;
}

/**
 * Apple Liquid Glass top navigation capsule combining:
 * 1. The smooth hover-tracking indicator from liquidglass.onemorethink.dev
 *    (cubic-bezier(0.22, 1, 0.36, 1) width/translate glide under hovered items)
 * 2. The WebGL2 refractive GlassLens spring transition (swelling +12% W / +35% H,
 *    bending & magnifying labels on click, press-and-hold, and drag-to-select).
 */
export function LiquidTopNav({ activePage, theme, onNavigate }: LiquidTopNavProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [hoverPill, setHoverPill] = useState<HoverPillRect>({
    x: 0,
    width: 0,
    visible: false,
  });

  const measureHover = useCallback((id: PageId) => {
    const host = hostRef.current;
    const el = itemRefs.current[id];
    if (!host || !el) return;
    const hostRect = host.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    setHoverPill({
      x: elRect.left - hostRect.left,
      width: elRect.width,
      visible: true,
    });
  }, []);

  const clearHover = useCallback(() => {
    setHoverPill((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  }, []);

  // Clear hover indicator cleanly whenever route changes so the refractive lens owns the motion
  useEffect(() => {
    clearHover();
  }, [activePage, clearHover]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = NAV_ITEMS.findIndex((item) => item.id === activePage);
    if (idx === -1) return;

    let nextIdx = -1;
    if (event.key === 'ArrowRight') {
      nextIdx = (idx + 1) % NAV_ITEMS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + NAV_ITEMS.length) % NAV_ITEMS.length;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = NAV_ITEMS.length - 1;
    }

    if (nextIdx !== -1) {
      event.preventDefault();
      const target = NAV_ITEMS[nextIdx];
      onNavigate(target.id);
      itemRefs.current[target.id]?.focus();
    }
  };

  return (
    <nav aria-label="Primary navigation" className="hidden md:flex items-center">
      <div
        ref={hostRef}
        role="tablist"
        aria-label="Site sections"
        aria-orientation="horizontal"
        data-glass-host=""
        onPointerLeave={clearHover}
        onKeyDown={handleKeyDown}
        className="liquid-nav-capsule relative isolate inline-flex items-center gap-0.5 rounded-full p-1"
      >
        {/* Keyed on theme only (never on activePage) so WebGL2 lens stays live across route changes
            while refreshing resolved surface/pill colors immediately on dark/light toggle. */}
        <GlassLens key={theme} value={activePage} orientation="horizontal" />

        {/* Smooth Apple hover-tracking pill (hidden via display:none while GlassLens is traveling
            so WebGL refraction snapshots stay crystal clear) */}
        <span
          aria-hidden="true"
          className="liquid-nav-hover-pill pointer-events-none absolute inset-y-1 left-0 z-0 rounded-full [[data-glass-moving]_&]:hidden"
          style={{
            width: `${hoverPill.width}px`,
            transform: `translate3d(${hoverPill.x}px, 0, 0)`,
            opacity: hoverPill.visible ? 1 : 0,
          }}
        />

        {NAV_ITEMS.map((item) => {
          const selected = item.id === activePage;
          return (
            <a
              key={item.id}
              ref={(el) => {
                itemRefs.current[item.id] = el;
              }}
              href={item.href}
              role="tab"
              aria-selected={selected}
              aria-current={selected ? 'page' : undefined}
              tabIndex={selected ? 0 : -1}
              onPointerEnter={() => {
                if (!selected) {
                  measureHover(item.id);
                } else {
                  clearHover();
                }
              }}
              onFocus={() => {
                if (!selected) measureHover(item.id);
              }}
              onBlur={clearHover}
              onClick={(event) => {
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
                clearHover();
                onNavigate(item.id);
              }}
              className={`relative z-10 inline-flex h-8 cursor-pointer items-center justify-center rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap select-none outline-none transition-colors duration-200 [[data-glass-moving]_&]:transition-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                selected
                  ? 'text-neutral-950 dark:text-white [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400'
                  : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
              }`}
            >
              {selected && (
                <span
                  aria-hidden="true"
                  data-glass-highlight=""
                  className="liquid-nav-active-pill absolute inset-0 rounded-full [[data-glass-moving]_&]:opacity-0"
                />
              )}
              <span className="relative z-20">{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
