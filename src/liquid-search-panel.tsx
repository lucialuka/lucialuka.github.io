import { useMemo, useState } from 'react';
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog';

const searchItems = [
  { value: '/', label: 'About', description: 'Lucas Fang · overview', keywords: ['home', 'about', 'profile'] },
  { value: '/projects/', label: 'Projects', description: 'OpenAssembler and Grand Tool', keywords: ['compiler', 'GPU', 'A100'] },
  { value: '/projects/#openassembler', label: 'OpenAssembler', description: 'Website, paper, and GitHub', keywords: ['SM80', 'CUDA', 'paper'] },
  { value: '/projects/openassembler.html', label: 'OpenAssembler Summary', description: 'Project summary and documentation links', keywords: ['docs', 'arxiv', 'benchmarks'] },
  { value: '/projects/#grandtool', label: 'Grand Tool', description: 'AI interface prototyping workflow', keywords: ['UI', 'automation'] },
  { value: '/blog/', label: 'Writing', description: 'All writing' },
  { value: '/blog/technical/', label: 'Technical', description: 'Compiler, GPU, and distributed learning' },
  { value: '/blog/insights/', label: 'Insights', description: 'AI, engineering, and work' },
  { value: '/blog/technical/openassembler-top-to-bottom.html', label: 'OpenAssembler Top to Bottom', description: 'Architecture walkthrough from discovery to SM80 runtime', keywords: ['compiler', 'architecture'] },
  { value: '/blog/technical/openassembler-architecture.html', label: 'Inside OpenAssembler Runtime', description: 'Host enqueue optimization and CUDA graphs', keywords: ['compiler', 'runtime'] },
  { value: '/blog/technical/sm80-reverse-engineering.html', label: 'Black-Box SM80 SASS', description: 'Reverse engineering NVIDIA Ampere instructions', keywords: ['GPU', 'ISA'] },
  { value: '/blog/technical/gossip-kd-convergence.html', label: 'P2P Gossip KD Convergence', description: 'Decentralized learning across heterogeneous peers', keywords: ['research', 'UCSC'] },
  { value: '/blog/insights/AGI-chaos.html', label: 'AGI is Coming, and Probably in the Worst Way', description: 'Scenario analysis of economic change', keywords: ['AGI', 'economics'] },
  { value: '/blog/insights/engineering-in-ai-era.html', label: 'Engineering in the AI Era', description: 'Verification, abstraction, and engineering judgment' },
  { value: '/blog/insights/work-engineer-ai.html', label: 'Future Engineering', description: 'Human control in AI-assisted systems' },
  { value: '/blog/insights/eng-in-ai-all.html', label: 'Will Engineering Disappear', description: 'AI as a tool and engineer responsibility', keywords: ['post-ai'] },
  { value: '/connect/', label: 'Contact', description: 'Email, LinkedIn, GitHub, and academic profiles' },
];

export default function SearchPanel({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return searchItems;
    return searchItems.filter((item) => {
      const haystack = [item.label, item.description, ...(item.keywords || [])].join(' ').toLowerCase();
      return haystack.includes(needle);
    });
  }, [query]);

  return (
    <GlassDialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <GlassDialogContent dim={0.62}>
        <GlassDialogTitle>Find a page</GlassDialogTitle>
        <GlassDialogDescription>Search projects, writing, and contact links.</GlassDialogDescription>
        <div className="site-search">
          <input
            className="site-search-input"
            type="search"
            value={query}
            autoFocus
            placeholder="Search the site"
            aria-label="Search Lucas Fang’s site"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && results[0]) {
                onClose();
                window.location.assign(results[0].value);
              }
            }}
          />
          <div className="site-search-results" role="listbox" aria-label="Search results">
            {results.length ? results.map((item) => (
              <a
                key={item.value}
                className="site-search-result"
                href={item.value}
                onClick={onClose}
              >
                <strong>{item.label}</strong>
                <span>{item.description}</span>
              </a>
            )) : <p className="site-search-empty">No matching pages.</p>}
          </div>
        </div>
        <GlassDialogFooter>
          <GlassDialogClose>Close</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  );
}
