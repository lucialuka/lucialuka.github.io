import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog';
import { GlassSearch, type GlassSearchItem } from '@/components/liquid-glass/glass-search';

const searchItems: GlassSearchItem[] = [
  { value: '/', label: 'Intro', description: 'Lucas Fang · overview', keywords: ['home', 'about', 'profile'] },
  { value: '/projects/', label: 'Projects', description: 'OpenAssembler and Grand Tool', keywords: ['compiler', 'GPU', 'A100'] },
  { value: '/projects/#openassembler', label: 'OpenAssembler', description: 'Overview and links to openassembler.lucaf.me & arXiv:2612.18701', keywords: ['SM80', 'CUDA', 'paper'] },
  { value: '/projects/openassembler.html', label: 'OpenAssembler Summary', description: 'Project summary and documentation links', keywords: ['docs', 'arxiv', 'benchmarks'] },
  { value: '/projects/#grandtool', label: 'Grand Tool', description: 'AI interface prototyping workflow', keywords: ['UI', 'automation'] },
  { value: '/blog/', label: 'Blog', description: 'All writing' },
  { value: '/blog/technical/', label: 'Technical Blog', description: 'Compiler, GPU, and distributed learning' },
  { value: '/blog/insights/', label: 'Insights & Opinions', description: 'AI, engineering, and work' },
  { value: '/blog/technical/openassembler-top-to-bottom.html', label: 'OpenAssembler Top to Bottom', description: '5-layer walkthrough from discovery harness to SM80 runtime', keywords: ['compiler', 'architecture', 'discovery', 'CUDA 13'] },
  { value: '/blog/technical/openassembler-architecture.html', label: 'Inside OpenAssembler Runtime', description: 'Host enqueue optimization and CUDA graphs', keywords: ['compiler', 'runtime'] },
  { value: '/blog/technical/sm80-reverse-engineering.html', label: 'Black-Box SM80 SASS', description: 'Reverse engineering NVIDIA Ampere instructions', keywords: ['GPU', 'ISA'] },
  { value: '/blog/technical/gossip-kd-convergence.html', label: 'P2P Gossip KD Convergence', description: 'Decentralized learning across heterogeneous peers', keywords: ['research', 'UCSC'] },
  { value: '/blog/insights/AGI-chaos.html', label: 'AI and labor displacement', description: 'Scenario analysis of economic change', keywords: ['AGI', 'economics'] },
  { value: '/blog/insights/engineering-in-ai-era.html', label: 'Engineering in the AI Era', description: 'Verification, abstraction, and engineering judgment' },
  { value: '/blog/insights/work-engineer-ai.html', label: 'Work, Engineers, and AI', description: 'Human control in AI-assisted systems' },
  { value: '/blog/insights/eng-in-ai-all.html', label: 'Will Engineering Disappear in Post-AI Era', description: 'AI as a tool, black-box risks, and engineer responsibility', keywords: ['post-ai', 'black box', 'alignment'] },
  { value: '/connect/', label: 'Connect', description: 'Email, LinkedIn, GitHub, and academic profiles' },
];

export default function SearchPanel({ onClose }: { onClose: () => void }) {
  return (
    <GlassDialog open onOpenChange={(open) => { if (!open) onClose(); }}>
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
            onClose();
            window.location.assign(item.value);
          }}
        />
        <GlassDialogFooter>
          <GlassDialogClose>Close</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  );
}
