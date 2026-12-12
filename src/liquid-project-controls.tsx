import { useEffect, useState } from 'react';
import { GlassCard } from '@/components/liquid-glass';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider';

function tabLabel(button: HTMLButtonElement) {
  const strong = button.querySelector('strong');
  if (strong?.textContent?.trim()) return strong.textContent.trim();
  const clone = button.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('small, svg, [aria-hidden="true"]').forEach((node) => node.remove());
  return (clone.textContent || '').replace(/\s+/g, ' ').trim();
}

export function TabsBridge({ group, buttons, keyName, label }: {
  group: HTMLElement;
  buttons: HTMLButtonElement[];
  keyName?: string;
  label: string;
}) {
  const valueFor = (button: HTMLButtonElement, index: number) => (keyName ? button.dataset[keyName] : undefined) || button.id || String(index);
  const getActiveValue = () => {
    const index = buttons.findIndex((button) => button.getAttribute('aria-pressed') === 'true'
      || button.classList.contains('bg-[var(--primary)]'));
    const active = index < 0 ? 0 : index;
    return valueFor(buttons[active], active);
  };
  const [value, setValue] = useState(getActiveValue);

  useEffect(() => {
    const sync = () => setValue(getActiveValue());
    const observer = new MutationObserver(sync);
    observer.observe(group, { attributes: true, subtree: true, attributeFilter: ['aria-pressed', 'class'] });
    return () => observer.disconnect();
  }, [buttons, group, keyName]);

  const options = buttons.map((button, index) => ({
    value: valueFor(button, index),
    label: tabLabel(button),
  }));

  return (
    <GlassTabs
      aria-label={label}
      options={options}
      value={value}
      size="lg"
      className="max-w-full"
      onValueChange={(next) => {
        setValue(next);
        const index = options.findIndex((option) => option.value === next);
        if (index >= 0) buttons[index].click();
      }}
    />
  );
}

export function RangeBridge({ source }: { source: HTMLInputElement }) {
  const [value, setValue] = useState(Number(source.value));
  const labelText = source.closest('.slider-control')?.querySelector('label span')?.textContent?.trim() || 'Value';
  const minimum = Number(source.min || 0);
  const maximum = Number(source.max || 100);
  const step = Number(source.step || 1);

  useEffect(() => {
    const sync = () => setValue(Number(source.value));
    source.addEventListener('input', sync);
    return () => source.removeEventListener('input', sync);
  }, [source]);

  return (
    <RangeSlider
      label={labelText}
      value={value}
      min={minimum}
      max={maximum}
      step={step}
      size="md"
      onChange={(next) => {
        source.value = String(next);
        source.dispatchEvent(new Event('input', { bubbles: true }));
      }}
    />
  );
}

export type StatItem = { key: string; value: string; label: string; note?: string };
type RepoCounts = { stars: number; forks: number };

export function OpenAssemblerStats({ items }: { items: StatItem[] }) {
  const [counts, setCounts] = useState<RepoCounts>(() => ({
    stars: Number(items.find((item) => item.key === 'stars')?.value || 0),
    forks: Number(items.find((item) => item.key === 'forks')?.value || 0),
  }));

  useEffect(() => {
    const cacheKey = 'lucialuka:openassembler-public-counts:v1';
    const maxAge = 6 * 60 * 60 * 1000;
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (cached && Number.isFinite(cached.updatedAt) && Date.now() - cached.updatedAt < maxAge
        && Number.isFinite(cached.stars) && Number.isFinite(cached.forks)) {
        setCounts({ stars: cached.stars, forks: cached.forks });
        return;
      }
    } catch { /* unavailable or invalid local storage */ }

    const controller = new AbortController();
    fetch('https://api.github.com/repos/lucialuka/OpenAssembler', {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    }).then(async (response) => {
      if (!response.ok) throw new Error('GitHub stats request failed');
      const repository = await response.json();
      const fresh = {
        updatedAt: Date.now(),
        stars: Number(repository.stargazers_count),
        forks: Number(repository.forks_count),
      };
      if (!Number.isFinite(fresh.stars) || !Number.isFinite(fresh.forks)) throw new Error('GitHub stats response was incomplete');
      setCounts(fresh);
      try { localStorage.setItem(cacheKey, JSON.stringify(fresh)); } catch { /* ignore storage restrictions */ }
    }).catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <div className="oa-stats-grid">
      {items.map((item) => {
        const value = item.key === 'stars' ? counts.stars.toLocaleString()
          : item.key === 'forks' ? counts.forks.toLocaleString()
            : item.value;
        return (
          <GlassCard key={item.key} className="oa-stat-card" role="group" aria-label={`${value} ${item.label}`}>
            <strong className="oa-stat-value">{value}</strong>
            <span className="oa-stat-label">{item.label}</span>
            {item.note && <small className="oa-stat-note">{item.note}</small>}
          </GlassCard>
        );
      })}
    </div>
  );
}
