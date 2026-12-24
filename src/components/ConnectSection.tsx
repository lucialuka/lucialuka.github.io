import React, { useState } from 'react';
import { GlassButton } from '@/components/liquid-glass';
import { PROFILE } from '../data/content';
import {
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  EmailIcon,
  GitHubIcon,
  LinkedInIcon,
  OpenReviewIcon,
  ScholarIcon,
} from './BrandIcons';

interface ConnectSectionProps {
  compactHeader?: boolean;
}

export function ConnectSection({ compactHeader = true }: ConnectSectionProps) {
  const [copiedNotice, setCopiedNotice] = useState(false);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(PROFILE.email);
      } else {
        const helper = document.createElement('textarea');
        helper.value = PROFILE.email;
        helper.setAttribute('readonly', 'true');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2600);
    } catch {
      setCopiedNotice(false);
    }
  };

  const channels = [
    {
      id: 'github',
      name: 'GitHub',
      handle: `@${PROFILE.githubHandle}`,
      detail: 'OpenAssembler, DroneLab, LosHarness, and open-source systems code.',
      href: PROFILE.githubUrl,
      icon: <GitHubIcon className="size-5" />,
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      handle: PROFILE.linkedinHandle,
      detail: 'Experience, academic background, and engineering collaborations.',
      href: PROFILE.linkedinUrl,
      icon: <LinkedInIcon className="size-5" />,
    },
    {
      id: 'scholar',
      name: 'Google Scholar',
      handle: 'Publications & Citations',
      detail: 'Preprints and papers on decentralized learning, compilers, and agents.',
      href: PROFILE.scholarUrl,
      icon: <ScholarIcon className="size-5" />,
    },
    {
      id: 'openreview',
      name: 'OpenReview',
      handle: 'Lucas Qingyang Fang',
      detail: 'Peer-reviewed workshop submissions and research discussions.',
      href: PROFILE.openReviewUrl,
      icon: <OpenReviewIcon className="size-5" />,
    },
  ];

  return (
    <section
      id="connect"
      aria-labelledby="connect-heading"
      className={compactHeader ? 'section-rule py-20 sm:py-24' : 'py-14 sm:py-20'}
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left column: Direct Email & Working Actions */}
          <div className="lg:col-span-5">
            {compactHeader ? (
              <h2
                id="connect-heading"
                className="text-[clamp(1.75rem,3vw,2.35rem)] font-semibold tracking-tight text-[var(--ink)]"
              >
                Connect
              </h2>
            ) : (
              <>
                <p className="text-sm font-medium text-[var(--accent)]">Direct Correspondence</p>
                <h1
                  id="connect-heading"
                  className="mt-2 text-[clamp(2.2rem,4vw,3.25rem)] font-semibold tracking-tight text-[var(--ink)]"
                >
                  Connect
                </h1>
              </>
            )}

            <p className="mt-3 font-editorial text-lg leading-relaxed text-[var(--ink-secondary)]">
              Open to collaborating on hardware–software co-design, GPU compilers, mechatronics, and verifiable ML systems.
            </p>

            <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2.5 text-xs text-[var(--ink-muted)]">
                <EmailIcon className="size-4 text-[var(--accent)]" />
                <span>Direct email</span>
              </div>
              <p className="mt-2 font-mono-data text-base font-medium text-[var(--ink)] break-all">
                {PROFILE.email}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <GlassButton
                  asChild
                  size="md"
                  material="tinted"
                  className="bg-[#d97757] text-white"
                  pull={false}
                >
                  <a href={`mailto:${PROFILE.email}`} className="inline-flex items-center gap-2">
                    <EmailIcon className="size-4" />
                    <span>Send email</span>
                  </a>
                </GlassButton>

                <GlassButton
                  type="button"
                  size="md"
                  material="tinted"
                  className="bg-neutral-900 text-white dark:bg-neutral-800"
                  pull={false}
                  onClick={handleCopyEmail}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {copiedNotice ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
                    <span>{copiedNotice ? 'Copied' : 'Copy address'}</span>
                  </span>
                </GlassButton>
              </div>
              <p role="status" aria-live="polite" className="mt-3 min-h-[1.25rem] text-xs text-[var(--ink-muted)]">
                {copiedNotice ? `Copied ${PROFILE.email} to clipboard.` : 'English · Mandarin Chinese · Working French'}
              </p>
            </div>
          </div>

          {/* Right column: Icon-forward profile channels */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {channels.map((channel) => (
              <a
                key={channel.id}
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${channel.name} — ${channel.handle}`}
                className="editorial-frame editorial-frame-interactive group flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--ink)]">
                      {channel.icon}
                    </span>
                    <ArrowUpRightIcon className="size-4 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[var(--ink)]">
                    {channel.name}
                  </h3>
                  <p className="mt-0.5 font-mono-data text-xs text-[var(--ink-muted)]">
                    {channel.handle}
                  </p>
                </div>
                <p className="mt-4 font-editorial text-sm leading-relaxed text-[var(--ink-muted)]">
                  {channel.detail}
                </p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
