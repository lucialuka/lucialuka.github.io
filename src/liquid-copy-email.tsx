import { GlassActionButton } from '@/components/liquid-glass/glass-action-button';

export function CopyEmailButton() {
  return (
    <GlassActionButton
      material="tinted"
      className="w-72 bg-sky-600 text-white"
      pendingLabel="Copying"
      successLabel="Copied"
      errorLabel="Copy failed"
      resetAfter={1800}
      onAction={() => navigator.clipboard.writeText('LucasFang2@outlook.com')}
    >
      Copy email
    </GlassActionButton>
  );
}
