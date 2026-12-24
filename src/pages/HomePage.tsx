import React from 'react';
import { GlassButton } from '@/components/liquid-glass';
import { AFFILIATIONS, PROFILE, type ThemeMode } from '../data/content';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  EmailIcon,
  GitHubIcon,
  LinkedInIcon,
  OpenReviewIcon,
  ScholarIcon,
} from '../components/BrandIcons';
import { PurposeSection } from '../components/PurposeSection';
import { ProjectList } from '../components/ProjectList';
import { WritingList } from '../components/WritingList';
import { ResearchSection } from '../components/ResearchSection';
import { ConnectSection } from '../components/ConnectSection';

interface HomePageProps {
  theme: ThemeMode;
}

export function HomePage({ theme }: HomePageProps) {
  const currentAffiliations = AFFILIATIONS.filter((a) => a.group === 'current');
  const prevAffiliations = AFFILIATIONS.filter((a) => a.group === 'prev');

  const handleGetInTouch = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('connect');
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', '#connect');
    }
  };

  const handleJumpProjects = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('projects');
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const affiliationsBlock = (
    <div className="border-t border-[var(--border)] pt-6">
      <h2 className="text-xs font-medium tracking-wider uppercase text-[var(--ink-muted)]">
        Affiliations
      </h2>

      <div className="mt-4 space-y-5">
        <div>
          <p className="text-[11px] font-mono-data uppercase tracking-wider text-[var(--ink-faint)]">
            Current
          </p>
          <ul className="mt-2.5 space-y-3">
            {currentAffiliations.map((item) => {
              const isExternal = Boolean(item.href?.startsWith('http'));
              const content = (
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] font-mono-data text-[11px] font-medium text-[var(--ink-secondary)]">
                    {item.badge}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-sm font-medium text-[var(--ink)]">
                      <span className="truncate">{item.org}</span>
                      {isExternal && (
                        <ArrowUpRightIcon className="size-3 text-[var(--ink-muted)] shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[var(--ink-muted)]">{item.role}</p>
                  </div>
                </div>
              );
              return (
                <li key={item.id}>
                  {item.href ? (
                    <a
                      href={item.href}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="block rounded-lg transition-opacity hover:opacity-80"
                    >
                      {content}
                    </a>
                  ) : (
                    content
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="border-t border-[var(--border)] pt-4">
          <p className="text-[11px] font-mono-data uppercase tracking-wider text-[var(--ink-faint)]">
            Previous &amp; Education
          </p>
          <ul className="mt-2.5 space-y-3">
            {prevAffiliations.map((item) => {
              const content = (
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] font-mono-data text-[11px] font-medium text-[var(--ink-muted)]">
                    {item.badge}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--ink)]">
                      {item.org}
                    </div>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {item.role} · <span className="font-mono-data">{item.period}</span>
                    </p>
                  </div>
                </div>
              );
              return (
                <li key={item.id}>
                  {item.href ? (
                    <a href={item.href} className="block transition-opacity hover:opacity-80">
                      {content}
                    </a>
                  ) : (
                    content
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Hero: Yingwei.io asymmetric 2-column studio layout */}
      <section aria-labelledby="hero-name" className="pt-10 pb-20 sm:pt-16 sm:pb-24 lg:pt-20">
        <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14 lg:items-start">
            {/* Left Column: Portrait + Icon Row + Vertical Affiliation Timeline (desktop) */}
            <aside className="min-w-0 lg:col-span-4 flex flex-col gap-7">
              <div className="flex flex-row items-center lg:flex-col lg:items-start gap-5">
                <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] w-24 h-24 sm:w-32 sm:h-32 lg:w-48 lg:h-48 shrink-0">
                  <img
                    src={PROFILE.portraitSrc}
                    alt={PROFILE.portraitAlt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center"
                  />
                </div>

                {/* Icon-only social bar (never bare text labels) */}
                <div className="flex flex-col gap-2.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2" aria-label="Profile links">
                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                      title="GitHub"
                      className="icon-circle"
                    >
                      <GitHubIcon className="size-4" />
                    </a>
                    <a
                      href={PROFILE.scholarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Google Scholar"
                      title="Google Scholar"
                      className="icon-circle"
                    >
                      <ScholarIcon className="size-4" />
                    </a>
                    <a
                      href={PROFILE.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      title="LinkedIn"
                      className="icon-circle"
                    >
                      <LinkedInIcon className="size-4" />
                    </a>
                    <a
                      href={PROFILE.openReviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="OpenReview"
                      title="OpenReview"
                      className="icon-circle"
                    >
                      <OpenReviewIcon className="size-4" />
                    </a>
                    <a
                      href={`mailto:${PROFILE.email}`}
                      aria-label={`Email ${PROFILE.email}`}
                      title={PROFILE.email}
                      className="icon-circle"
                    >
                      <EmailIcon className="size-4" />
                    </a>
                  </div>
                  <p className="text-xs font-mono-data text-[var(--ink-muted)]">
                    {PROFILE.location}
                  </p>
                </div>
              </div>

              {/* Vertical Affiliations Timeline on desktop */}
              <div className="hidden lg:block">{affiliationsBlock}</div>
            </aside>

            {/* Right Column: Role, Name, Anthropic-serif narrative bio, and working Get in touch CTA */}
            <div className="min-w-0 lg:col-span-8 lg:pt-2">
              <p className="text-sm font-medium text-[var(--accent)]">
                {PROFILE.roleLine}
              </p>

              <h1
                id="hero-name"
                className="mt-3 text-[clamp(2.2rem,4.8vw,3.85rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--ink)]"
              >
                {PROFILE.fullName}
              </h1>

              <div className="mt-6 sm:mt-7 max-w-[64ch] space-y-5 font-editorial text-[clamp(1.06rem,1.45vw,1.24rem)] leading-[1.72] text-[var(--ink-secondary)]">
                <p>
                  I engineer hardware–software systems across machine learning, silicon toolchains, and mechatronics—focusing on systems that stay transparent, reproducible, and directly steerable by the people who build and operate them.
                </p>

                <p>
                  I created{' '}
                  <a
                    href="https://openassembler.lucaf.me"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--ink)] underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-[var(--accent)] transition-colors"
                  >
                    OpenAssembler
                  </a>
                  , an independent compiler from PyTorch repositories, CUDA, and PTX straight down to native 128-bit NVIDIA SM80 SASS, alongside{' '}
                  <a
                    href="https://github.com/lucialuka/LosHarness"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--ink)] underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-[var(--accent)] transition-colors"
                  >
                    LosHarness
                  </a>{' '}
                  for RL post-training compiler heuristics under deterministic verification contracts.
                </p>

                <p>
                  In physical robotics, I build{' '}
                  <a
                    href="https://dronelab-web.lucaf.me"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--ink)] underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-[var(--accent)] transition-colors"
                  >
                    DroneLab
                  </a>
                  , an open-source 3D physics studio and online reinforcement learning platform for edge-AI aerial robots. Previously, as a Machine Learning Intern with the{' '}
                  <a
                    href="/research/"
                    className="text-[var(--ink)] underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-[var(--accent)] transition-colors"
                  >
                    UCSC Inter-Networking Research Group
                  </a>
                  , I studied convergence theory and IID data filtering for asynchronous peer-to-peer gossip knowledge distillation.
                </p>
              </div>

              {/* Action Bar: Working Get in touch button + jump to projects */}
              <div className="mt-8 sm:mt-9 flex flex-wrap items-center gap-4">
                <GlassButton
                  asChild
                  size="lg"
                  material="tinted"
                  className="bg-[#d97757] text-white"
                  pull={false}
                >
                  <a
                    href="#connect"
                    onClick={handleGetInTouch}
                    className="inline-flex items-center gap-2"
                  >
                    <EmailIcon className="size-4" />
                    <span>Get in touch</span>
                  </a>
                </GlassButton>

                <a
                  href="#projects"
                  onClick={handleJumpProjects}
                  className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors"
                >
                  <span>Explore projects</span>
                  <ArrowRightIcon className="size-4" />
                </a>
              </div>

              {/* Affiliations below hero copy on mobile */}
              <div className="mt-10 lg:hidden">{affiliationsBlock}</div>
            </div>
          </div>
        </div>
      </section>

      {/* 1. A Note on Purpose (Heavy 3D Visual + Scroll-illuminated statement) */}
      <PurposeSection theme={theme} />

      {/* 2. Projects (Vertical list: DroneLab, OpenAssembler, LosHarness) */}
      <ProjectList compactHeader showAllLink />

      {/* 3. Writings (Split into Technical Blog + Essays & Insights, visual on left, description on right) */}
      <WritingList splitByBranch showAllLink compactHeader />

      {/* 4. Research (UCSC Experience, Publications, Honors, Education) */}
      <ResearchSection compactHeader showAllLink />

      {/* 5. Connect (Direct email + icon channels on the long page) */}
      <ConnectSection compactHeader />
    </>
  );
}
