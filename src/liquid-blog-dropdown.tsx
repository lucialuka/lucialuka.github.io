import { GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuTrigger } from '@/components/liquid-glass/glass-dropdown-menu';

export type BlogMenuEntry = { href: string; title: string };

export function BlogDropdown({
  entries,
  open,
  onOpenChange,
}: {
  entries: BlogMenuEntry[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <GlassDropdownMenu open={open} onOpenChange={onOpenChange} tempo="quick">
      <GlassDropdownMenuTrigger aria-label="Open blog sections" className="w-10 !px-0">
        <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent align="start">
        {entries.map((entry) => (
          <GlassDropdownMenuItem key={entry.href} onSelect={() => window.location.assign(entry.href)}>
            {entry.title}
          </GlassDropdownMenuItem>
        ))}
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  );
}
