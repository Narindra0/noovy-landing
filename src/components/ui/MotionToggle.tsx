import { Pause, Play } from 'lucide-react';

export function MotionToggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Mettre les animations en pause' : 'Activer les animations'}
      title={enabled ? 'Mettre les animations en pause' : 'Activer les animations'}
      className="motion-toggle"
    >
      {enabled ? <Pause size={12} strokeWidth={1.8} /> : <Play size={12} strokeWidth={1.8} />}
      <span>Animations {enabled ? 'on' : 'off'}</span>
    </button>
  );
}
