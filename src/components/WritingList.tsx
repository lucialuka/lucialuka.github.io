import React, { useState } from 'react';
import { GlassTabs } from '@/components/liquid-glass';
import {
  WRITINGS,
  filterWritings,
  type WritingBranch,
  type WritingItem,
} from '../data/content';
import { WRITING_IMAGE_MAP } from '../data/writingImages';
import { ArrowRightIcon } from './BrandIcons';

function HumanControlArtwork() {
  return (
    <svg
      viewBox="0 0 640 400"
      className="h-full w-full"
      role="img"
      aria-label="Architectural diagram showing human verification and control boundaries around automated systems"
    >
      <rect width="640" height="400" fill="var(--surface-elevated)" />
      <g stroke="var(--border-strong)" strokeWidth="1" fill="none">
        {Array.from({ length: 15 }, (_, i) => (
          <line key={`v-${i}`} x1={40 + i * 40} y1="24" x2={40 + i * 40} y2="376" opacity="0.35" />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`h-${i}`} x1="24" y1={40 + i * 40} x2="616" y2={40 + i * 40} opacity="0.35" />
        ))}
      </g>
      {/* Outer human verification envelope */}
      <circle cx="320" cy="200" r="144" fill="none" stroke="var(--ink-secondary)" strokeWidth="1.25" strokeDasharray="5 5" opacity="0.7" />
      <circle cx="320" cy="200" r="102" fill="none" stroke="var(--accent)" strokeWidth="1.75" />
      <circle cx="320" cy="200" r="56" fill="none" stroke="var(--ink)" strokeWidth="1.25" opacity="0.85" />
      {/* Precision crosshairs */}
      <line x1="140" y1="200" x2="500" y2="200" stroke="var(--ink-muted)" strokeWidth="1" opacity="0.55" />
      <line x1="320" y1="44" x2="320" y2="356" stroke="var(--ink-muted)" strokeWidth="1" opacity="0.55" />
      {/* Control boundary nodes */}
      {[
        [320, 56],
        [464, 200],
        [320, 344],
        [176, 200],
        [392, 128],
        [248, 272],
        [248, 128],
        [392, 272],
      ].map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={idx < 4 ? 5.5 : 4}
          fill={idx < 4 ? 'var(--accent)' : 'var(--ink)'}
        />
      ))}
      <circle cx="320" cy="200" r="9" fill="var(--accent)" />
    </svg>
  );
}

function WritingRow({ item }: { item: WritingItem }) {
  const [imgError, setImgError] = useState(false);
  const src = WRITING_IMAGE_MAP[item.imageKey];

  return (
    <article className="group py-8">
      <a
        href={item.href}
        className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center md:gap-9"
      >
        {/* Left: Bespoke editorial visual */}
        <div className="md:col-span-5">
          <div className="media-frame aspect-[16/10] w-full bg-[var(--surface-elevated)]">
            {src && !imgError ? (
              <img
                src={src}
                alt={item.imageAlt}
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <HumanControlArtwork />
            )}
          </div>
        </div>

        {/* Right: Clean unboxed metadata, title, Anthropic serif summary & Read cue */}
        <div className="md:col-span-7 flex flex-col">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--ink-muted)]">
            <span>{item.kicker}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-data">{item.date}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-data">{item.readTime}</span>
          </div>

          <h4 className="mt-2 text-xl sm:text-2xl font-semibold tracking-tight text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
            {item.title}
          </h4>

          <p className="mt-2.5 font-editorial text-[1.02rem] leading-[1.68] text-[var(--ink-muted)]">
            {item.summary}
          </p>

          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] group-hover:text-[var(--ink)] transition-colors">
            <span>Read article</span>
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </a>
    </article>
  );
}

interface WritingListProps {
  splitByBranch?: boolean;
  initialFilter?: 'all' | WritingBranch;
  showAllLink?: boolean;
  compactHeader?: boolean;
}

export function WritingList({
  splitByBranch = true,
  initialFilter = 'all',
  showAllLink = false,
  compactHeader = true,
}: WritingListProps) {
  const [filter, setFilter] = useState<'all' | WritingBranch>(initialFilter);

  const technicalPosts = filterWritings(WRITINGS, 'technical');
  const essayPosts = filterWritings(WRITINGS, 'essays');
  const filteredPosts = filterWritings(WRITINGS, filter);

  return (
    <section
      id="writings"
      aria-labelledby="writings-heading"
      className={compactHeader ? 'section-rule py-20 sm:py-24' : 'py-14 sm:py-20'}
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            {compactHeader ? (
              <h2
                id="writings-heading"
                className="text-[clamp(1.75rem,3vw,2.35rem)] font-semibold tracking-tight text-[var(--ink)]"
              >
                Writings
              </h2>
            ) : (
              <>
                <p className="text-sm font-medium text-[var(--accent)]">Notes &amp; Essays</p>
                <h1
                  id="writings-heading"
                  className="mt-2 text-[clamp(2.2rem,4vw,3.25rem)] font-semibold tracking-tight text-[var(--ink)]"
                >
                  Writings
                </h1>
              </>
            )}
            <p className="mt-2 max-w-2xl font-editorial text-lg text-[var(--ink-secondary)]">
              Technical walkthroughs on GPU compilers and distributed convergence, alongside essays on human-centered engineering.
            </p>
          </div>

          {showAllLink ? (
            <a
              href="/writings/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>All writings</span>
              <ArrowRightIcon className="size-4" />
            </a>
          ) : (
            <div className="max-w-full overflow-x-auto pb-1">
              <div className="inline-flex">
                <GlassTabs
                  aria-label="Filter writings by category"
                  size="sm"
                  value={filter}
                  onValueChange={(value) => setFilter(value as 'all' | WritingBranch)}
                  options={[
                    { value: 'all', label: `All (${WRITINGS.length})` },
                    { value: 'technical', label: `Technical Blog (${technicalPosts.length})` },
                    { value: 'essays', label: `Essays (${essayPosts.length})` },
                  ]}
                />
              </div>
            </div>
          )}
        </div>

        {splitByBranch ? (
          <div className="flex flex-col gap-16">
            {/* Part 1: Technical Blog */}
            <div id="technical-blog">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-3">
                <h3 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
                  Technical Blog
                </h3>
                <span className="text-xs font-mono-data text-[var(--ink-muted)]">
                  {technicalPosts.length} deep dives · Compilers, SM80 SASS &amp; Distributed ML
                </span>
              </div>
              <div className="divide-y divide-[var(--border)] border-b border-[var(--border)]">
                {technicalPosts.map((item) => (
                  <WritingRow key={item.id} item={item} />
                ))}
              </div>
            </div>

            {/* Part 2: Essays & Insights */}
            <div id="essays-insights">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-3">
                <h3 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
                  Essays &amp; Insights
                </h3>
                <span className="text-xs font-mono-data text-[var(--ink-muted)]">
                  {essayPosts.length} essays · Human-Centered AI &amp; Engineering Craft
                </span>
              </div>
              <div className="divide-y divide-[var(--border)] border-b border-[var(--border)]">
                {essayPosts.map((item) => (
                  <WritingRow key={item.id} item={item} />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
            {filteredPosts.map((item) => (
              <WritingRow key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
