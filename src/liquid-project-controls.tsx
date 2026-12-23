import { useEffect, useState } from 'react';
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
