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
  { value: '/projects/#openassembler', label: 'OpenAssembler', description: 'Compiler architecture and benchmarks', keywords: ['SM80', 'CUDA'] },
  { value: '/projects/openassembler.html', label: 'OpenAssembler Details', description: 'A100 metrics, compiler pipeline, and scope', keywords: ['stars', 'clones', 'benchmark', 'performance'] },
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
