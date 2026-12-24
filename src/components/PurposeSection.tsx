import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GlassTabs } from '@/components/liquid-glass';
import {
  PROFILE,
  PURPOSE_PILLARS,
  computeWordProgress,
  type PurposePillarId,
  type ThemeMode,
} from '../data/content';
import { PurposeSculpture3D } from './PurposeSculpture3D';

interface PurposeSectionProps {
  theme: ThemeMode;
}

export function PurposeSection({ theme }: PurposeSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [pillar, setPillar] = useState<PurposePillarId>('overview');
  const [scrollProgress, setScrollProgress] = useState(0.55);

  const words = useMemo(() => PROFILE.purposeQuote.split(' '), []);
  const activePillar = PURPOSE_PILLARS.find((item) => item.id === pillar) ?? PURPOSE_PILLARS[0];

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const progress = (vh * 0.85 - rect.top) / (vh * 0.85 + rect.height * 0.35);
      setScrollProgress(Math.max(0, Math.min(1, progress)));
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="purpose"
      aria-labelledby="purpose-heading"
      className="section-rule py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[var(--accent)]">
              {PROFILE.purposeLabel}
            </p>
            <h2 id="purpose-heading" className="sr-only">
              {PROFILE.purposeLabel}
            </h2>
          </div>
          <p className="text-xs text-[var(--ink-muted)]">
            Drag the 3D assembly to inspect each layer
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Monumental scroll-illuminated statement (yingwei.io cadence + Anthropic serif/sans mix) */}
          <div className="min-w-0 lg:col-span-6">
            <blockquote className="m-0">
              <p className="font-editorial text-[clamp(1.9rem,3.45vw,2.95rem)] leading-[1.18] tracking-[-0.015em] text-[var(--ink)]">
                {words.map((word, index) => {
                  const isHighlighted = activePillar.highlightWords.some((hw) =>
                    word.toLowerCase().includes(hw.toLowerCase().replace(',', '')),
                  );
                  const opacity = isHighlighted
                    ? 1
                    : computeWordProgress(scrollProgress, index, words.length);
                  return (
                    <span
                      key={`${word}-${index}`}
                      style={{ opacity }}
                      className={`inline-block mr-[0.26em] transition-opacity duration-200 ${
                        isHighlighted ? 'text-[var(--accent)] italic' : 'text-[var(--ink)]'
                      }`}
                    >
                      {word}
                    </span>
                  );
                })}
              </p>
            </blockquote>

            <div className="mt-8 border-t border-[var(--border)] pt-6">
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                {activePillar.caption}
              </p>

              {/* Liquid Glass Layer Switcher (placed outside WebGL canvas, never obstructing 3D) */}
              <div className="mt-5 max-w-full overflow-x-auto pb-1">
                <div className="inline-flex">
                  <GlassTabs
                    aria-label="Inspect co-design layer"
                    size="sm"
                    value={pillar}
                    onValueChange={(value) => setPillar(value as PurposePillarId)}
                    options={PURPOSE_PILLARS.map((item) => ({
                      value: item.id,
                      label: item.label,
                    }))}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Heavy 3D Visual Artifact */}
          <div className="min-w-0 lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
              <PurposeSculpture3D
                pillar={pillar}
                theme={theme}
                scrollProgress={scrollProgress}
              />
              <div className="flex items-center justify-between gap-4 border-t border-[var(--border)] px-4 py-3 text-xs text-[var(--ink-muted)]">
                <span className="truncate">
                  Strata: Silicon Die · Gimbal Mechatronics · Inference Lattice
                </span>
                <span className="font-mono-data shrink-0 text-[var(--ink-secondary)]">
                  {activePillar.label}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
