import React from 'react';
import {
  HONORS,
  PROFILE,
  PUBLICATIONS,
  RESEARCH_EXPERIENCE,
  SKILLS,
  type PublicationLink,
} from '../data/content';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ArticleIcon,
  ArxivIcon,
  GitHubIcon,
  GlobeIcon,
  OpenReviewIcon,
  ScholarIcon,
} from './BrandIcons';

function PubLinkIcon({ kind, label }: { kind: PublicationLink['kind']; label: string }) {
  if (label.toLowerCase().includes('scholar')) return <ScholarIcon className="size-3.5" />;
  switch (kind) {
    case 'arxiv':
      return <ArxivIcon className="size-3.5" />;
    case 'github':
      return <GitHubIcon className="size-3.5" />;
    case 'article':
      return <ArticleIcon className="size-3.5" />;
    case 'website':
    default:
      return <GlobeIcon className="size-3.5" />;
  }
}

interface ResearchSectionProps {
  compactHeader?: boolean;
  showAllLink?: boolean;
}

export function ResearchSection({ compactHeader = true, showAllLink = false }: ResearchSectionProps) {
  return (
    <section
      id="research"
      aria-labelledby="research-heading"
      className={compactHeader ? 'section-rule py-20 sm:py-24' : 'py-14 sm:py-20'}
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            {compactHeader ? (
              <h2
                id="research-heading"
                className="text-[clamp(1.75rem,3vw,2.35rem)] font-semibold tracking-tight text-[var(--ink)]"
              >
                Research
              </h2>
            ) : (
              <>
                <p className="text-sm font-medium text-[var(--accent)]">
                  Publications &amp; Experience
                </p>
                <h1
                  id="research-heading"
                  className="mt-2 text-[clamp(2.2rem,4vw,3.25rem)] font-semibold tracking-tight text-[var(--ink)]"
                >
                  Research
                </h1>
              </>
            )}
            <p className="mt-2 max-w-2xl font-editorial text-lg text-[var(--ink-secondary)]">
              Decentralized machine learning theory, native GPU compilation, agentic test-time adaptation, and cryptographic systems.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href={PROFILE.scholarUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Google Scholar profile"
              title="Google Scholar"
              className="icon-circle"
            >
              <ScholarIcon className="size-4" />
            </a>
            <a
              href={PROFILE.openReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="OpenReview profile"
              title="OpenReview"
              className="icon-circle"
            >
              <OpenReviewIcon className="size-4" />
            </a>
            {showAllLink && (
              <a
                href="/research/"
                className="ml-1 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Full research</span>
                <ArrowRightIcon className="size-4" />
              </a>
            )}
          </div>
        </div>

        {/* Research Experience (UCSC) */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <h3 className="text-xl font-semibold tracking-tight text-[var(--ink)]">
                {RESEARCH_EXPERIENCE.organization}
              </h3>
              <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">
                {RESEARCH_EXPERIENCE.role} · {RESEARCH_EXPERIENCE.group}
              </p>
            </div>
            <p className="text-xs font-mono-data text-[var(--ink-muted)] whitespace-nowrap">
              {RESEARCH_EXPERIENCE.period} · {RESEARCH_EXPERIENCE.location}
            </p>
          </div>

          <ul className="mt-5 space-y-2.5 font-editorial text-[1.02rem] leading-relaxed text-[var(--ink-muted)] list-disc pl-5">
            {RESEARCH_EXPERIENCE.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-5 sm:grid-cols-3">
            {RESEARCH_EXPERIENCE.metrics.map((metric) => (
              <div key={metric.label}>
                <div className="font-mono-data text-lg font-medium text-[var(--ink)]">
                  {metric.value}
                </div>
                <div className="text-xs text-[var(--ink-muted)]">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Publications List */}
        <div className="mt-14">
          <div className="mb-3 flex items-baseline justify-between border-b border-[var(--border)] pb-3">
            <h3 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
              Publications &amp; Preprints
            </h3>
            <span className="text-xs font-mono-data text-[var(--ink-muted)]">
              {PUBLICATIONS.length} works
            </span>
          </div>

          <ol className="divide-y divide-[var(--border)] border-b border-[var(--border)]">
            {PUBLICATIONS.map((pub) => (
              <li key={pub.id} className="py-6">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between md:gap-8">
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--ink-muted)]">
                      <span className="font-mono-data text-[var(--accent)]">{pub.venue}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pub.status}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-data">{pub.year}</span>
                    </div>
                    <h4 className="mt-1.5 text-lg sm:text-xl font-semibold leading-snug text-[var(--ink)]">
                      {pub.title}
                    </h4>
                    <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                      {pub.authors}
                    </p>
                    <p className="mt-2 font-editorial text-[0.98rem] leading-relaxed text-[var(--ink-muted)]">
                      {pub.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 md:pt-5">
                    {pub.links.map((link) => {
                      const iconOnly = link.kind === 'github';
                      return (
                        <a
                          key={link.href}
                          href={link.href}
                          target={link.external ? '_blank' : undefined}
                          rel={link.external ? 'noopener noreferrer' : undefined}
                          aria-label={`${pub.title} — ${link.label}`}
                          title={link.label}
                          className={iconOnly ? 'icon-circle' : 'icon-text-link'}
                        >
                          <PubLinkIcon kind={link.kind} label={link.label} />
                          {!iconOnly && <span>{link.label}</span>}
                          {!iconOnly && link.external && (
                            <ArrowUpRightIcon className="size-3 text-[var(--ink-muted)]" />
                          )}
                        </a>
                      );
                    })}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Education, Mathematical Honors & Domains */}
        <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-2">
          <div>
            <h3 className="border-b border-[var(--border)] pb-3 text-lg font-semibold tracking-tight text-[var(--ink)]">
              Honors &amp; Mathematics
            </h3>
            <ul className="divide-y divide-[var(--border)]">
              {HONORS.map((honor) => (
                <li key={honor.title} className="flex flex-wrap items-baseline justify-between gap-2 py-3.5 text-sm">
                  <span className="font-medium text-[var(--ink)]">{honor.title}</span>
                  <span className="text-[var(--ink-muted)]">{honor.detail}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="border-b border-[var(--border)] pb-3 text-lg font-semibold tracking-tight text-[var(--ink)]">
              Education &amp; Technical Scope
            </h3>
            <div className="py-3.5 border-b border-[var(--border)]">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span className="font-medium text-[var(--ink)]">Hangzhou Foreign Languages School</span>
                <span className="font-mono-data text-xs text-[var(--ink-muted)]">Sep 2024 – Jun 2027</span>
              </div>
              <p className="mt-0.5 text-sm text-[var(--ink-muted)]">
                High School Diploma · Computational and Applied Mathematics
              </p>
            </div>
            <div className="divide-y divide-[var(--border)]">
              {SKILLS.map((skill) => (
                <div key={skill.group} className="py-3.5">
                  <div className="text-xs font-medium text-[var(--ink-secondary)]">{skill.group}</div>
                  <p className="mt-1 text-sm text-[var(--ink-muted)]">{skill.items}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
