import React, { useEffect, useState } from 'react';
import { PROJECTS, type ProjectItem, type ProjectLink } from '../data/content';
import {
  AppleIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  ArticleIcon,
  ArxivIcon,
  CloseIcon,
  ExpandIcon,
  GitHubIcon,
  GlobeIcon,
} from './BrandIcons';

function ProjectLinkIcon({ kind }: { kind: ProjectLink['kind'] }) {
  switch (kind) {
    case 'github':
      return <GitHubIcon className="size-4" />;
    case 'arxiv':
      return <ArxivIcon className="size-4" />;
    case 'macos':
      return <AppleIcon className="size-4" />;
    case 'article':
      return <ArticleIcon className="size-4" />;
    case 'website':
    default:
      return <GlobeIcon className="size-4" />;
  }
}

function ProjectVisual({
  project,
  onOpenLightbox,
}: {
  project: ProjectItem;
  onOpenLightbox: (src: string, alt: string, title: string) => void;
}) {
  const [droneView, setDroneView] = useState<'demo' | 'icon'>('demo');

  if (project.id === 'dronelab') {
    return (
      <div className="media-frame aspect-[16/10] w-full bg-[#09090b]">
        {droneView === 'demo' && project.showcaseSrc ? (
          <>
            <img
              src={project.showcaseSrc}
              alt={project.showcaseAlt || project.name}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
            {/* Attached DroneLab icon badge cleanly inset */}
            <div className="absolute top-3 left-3 flex items-center gap-2 rounded-xl border border-white/15 bg-black/80 p-1.5 shadow-sm">
              <img
                src={project.iconSrc}
                alt={project.iconAlt}
                referrerPolicy="no-referrer"
                className="size-9 rounded-lg object-cover"
              />
            </div>
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#09090b] p-8">
            <img
              src={project.iconSrc}
              alt={project.iconAlt}
              referrerPolicy="no-referrer"
              className="h-36 w-36 rounded-3xl object-contain sm:h-44 sm:w-44"
            />
          </div>
        )}

        {/* Interactive Demo / Icon switch + Expand */}
        <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
          <div className="inline-flex rounded-full border border-white/15 bg-black/80 p-0.5 text-xs text-white">
            <button
              type="button"
              onClick={() => setDroneView('demo')}
              aria-pressed={droneView === 'demo'}
              className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
                droneView === 'demo' ? 'bg-white text-black' : 'text-white/75 hover:text-white'
              }`}
            >
              Demo
            </button>
            <button
              type="button"
              onClick={() => setDroneView('icon')}
              aria-pressed={droneView === 'icon'}
              className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
                droneView === 'icon' ? 'bg-white text-black' : 'text-white/75 hover:text-white'
              }`}
            >
              Mark
            </button>
          </div>
          {project.showcaseSrc && (
            <button
              type="button"
              onClick={() =>
                onOpenLightbox(
                  project.showcaseSrc!,
                  project.showcaseAlt || project.name,
                  `${project.name} — 3D Studio Demo`,
                )
              }
              aria-label="Expand DroneLab showcase demo"
              title="Expand demo"
              className="inline-flex size-8 items-center justify-center rounded-full border border-white/15 bg-black/80 text-white transition-colors hover:bg-white hover:text-black"
            >
              <ExpandIcon className="size-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  if (project.id === 'openassembler') {
    return (
      <div className="media-frame aspect-[16/10] w-full bg-[#07080a] p-6 sm:p-8 flex flex-col items-center justify-center gap-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <img
          src={project.iconSrc}
          alt={project.iconAlt}
          referrerPolicy="no-referrer"
          className="relative z-10 size-16 sm:size-20 rounded-2xl shadow-lg"
        />
        {project.showcaseSrc && (
          <img
            src={project.showcaseSrc}
            alt={project.showcaseAlt || project.name}
            referrerPolicy="no-referrer"
            className="relative z-10 max-h-14 w-auto max-w-[88%] object-contain opacity-95"
          />
        )}
      </div>
    );
  }

  // LosHarness — architectural illustration print on alabaster studio backing
  return (
    <div className="media-frame aspect-[16/10] w-full bg-[#faf8f4] p-4 sm:p-5 flex items-center justify-center">
      <img
        src={project.iconSrc}
        alt={project.iconAlt}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="h-full w-full object-contain"
      />
    </div>
  );
}

interface ProjectListProps {
  compactHeader?: boolean;
  showAllLink?: boolean;
}

export function ProjectList({ compactHeader = true, showAllLink = false }: ProjectListProps) {
  const [lightbox, setLightbox] = useState<{ src: string; alt: string; title: string } | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  return (
    <section id="projects" aria-labelledby="projects-heading" className={compactHeader ? 'section-rule py-20 sm:py-24' : 'py-14 sm:py-20'}>
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            {compactHeader ? (
              <h2
                id="projects-heading"
                className="text-[clamp(1.75rem,3vw,2.35rem)] font-semibold tracking-tight text-[var(--ink)]"
              >
                Projects
              </h2>
            ) : (
              <>
                <p className="text-sm font-medium text-[var(--accent)]">Selected Systems</p>
                <h1
                  id="projects-heading"
                  className="mt-2 text-[clamp(2.2rem,4vw,3.25rem)] font-semibold tracking-tight text-[var(--ink)]"
                >
                  Projects
                </h1>
              </>
            )}
            <p className="mt-2 max-w-2xl font-editorial text-lg text-[var(--ink-secondary)]">
              Open-source compilers, 3D mechatronics simulators, and reinforcement learning harnesses built from first principles.
            </p>
          </div>
          {showAllLink && (
            <a
              href="/projects/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>All projects</span>
              <ArrowRightIcon className="size-4" />
            </a>
          )}
        </div>

        {/* Vertical list: Visual on LEFT, Description & Icon Links on RIGHT */}
        <div className="flex flex-col divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              id={project.id}
              className="group grid grid-cols-1 gap-7 py-10 md:grid-cols-12 md:items-center md:gap-10"
            >
              {/* Left: Project Visual / Icon / Live Demo */}
              <div className="md:col-span-5">
                <ProjectVisual
                  project={project}
                  onOpenLightbox={(src, alt, title) => setLightbox({ src, alt, title })}
                />
              </div>

              {/* Right: Description, quiet unboxed metadata & Icon-driven Links */}
              <div className="md:col-span-7 flex flex-col">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--ink-muted)]">
                  <span>{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-data">{project.year}</span>
                </div>

                <h3 className="mt-2 text-2xl sm:text-[1.7rem] font-semibold tracking-tight text-[var(--ink)]">
                  {project.name}
                </h3>
                <p className="mt-1.5 text-base font-medium text-[var(--ink-secondary)]">
                  {project.tagline}
                </p>
                <p className="mt-3 font-editorial text-[1.03rem] leading-[1.7] text-[var(--ink-muted)]">
                  {project.description}
                </p>

                {/* Quiet unboxed proof strip */}
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono-data text-[var(--ink-secondary)]">
                  {project.highlights.map((item, idx) => (
                    <React.Fragment key={item}>
                      {idx > 0 && <span aria-hidden="true" className="text-[var(--ink-faint)]">/</span>}
                      <span>{item}</span>
                    </React.Fragment>
                  ))}
                </div>

                {/* Links: Always brand icons (icon-only or icon + label) */}
                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  {project.links.map((link) => {
                    const iconOnly = link.kind === 'github' && link.iconOnlyOnCompact;
                    return (
                      <a
                        key={link.href}
                        href={link.href}
                        target={link.external ? '_blank' : undefined}
                        rel={link.external ? 'noopener noreferrer' : undefined}
                        aria-label={`${project.name} — ${link.label}`}
                        title={link.label}
                        className={iconOnly ? 'icon-circle' : 'icon-text-link'}
                      >
                        <ProjectLinkIcon kind={link.kind} />
                        {!iconOnly && <span>{link.label}</span>}
                        {!iconOnly && link.external && (
                          <ArrowUpRightIcon className="size-3.5 text-[var(--ink-muted)]" />
                        )}
                      </a>
                    );
                  })}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox for DroneLab GIF */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-8"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#09090b]"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-sm text-white">
              <span className="font-medium">{lightbox.title}</span>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close demo preview"
                className="inline-flex size-8 items-center justify-center rounded-full border border-white/15 text-white/80 hover:bg-white hover:text-black transition-colors"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>
            <div className="max-h-[80vh] overflow-hidden bg-black">
              <img
                src={lightbox.src}
                alt={lightbox.alt}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[78vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
