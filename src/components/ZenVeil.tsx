import { useEffect, useState } from 'react';
import { useTonrelloStore } from '../core/store';
import { EnsoRing } from './EnsoRing';
import { PauseIcon, PlayIcon } from './Icons';

export function ZenVeil() {
  const veilOpen = useTonrelloStore((s) => s.veilOpen);
  const toggleVeil = useTonrelloStore((s) => s.toggleVeil);
  const intention = useTonrelloStore((s) => s.intention);
  const isPlaying = useTonrelloStore((s) => s.isPlaying);
  const togglePlay = useTonrelloStore((s) => s.togglePlay);
  const timerRunning = useTonrelloStore((s) => s.timerRunning);
  const breathRunning = useTonrelloStore((s) => s.breathRunning);

  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        toggleVeil();
      } else if (e.key === 'Escape' && veilOpen) {
        toggleVeil(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [veilOpen, toggleVeil]);

  if (!veilOpen) return null;

  const ensoMode = breathRunning ? 'breath' : 'timer';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Zen Veil focus and sleep blackout mode"
      className="fixed inset-0 z-50 bg-[var(--bg-canvas)] text-[var(--ink-primary)] flex flex-col items-center justify-between px-6 py-10 safe-bottom-bar"
    >
      <div className="text-xs uppercase tracking-[0.2em] text-[var(--ink-muted)]">
        Zen Veil · {clock}
      </div>

      <div className="flex flex-col items-center gap-6 text-center max-w-md">
        {intention.trim() && (
          <p className="font-serif-zen text-xl sm:text-2xl text-[var(--ink-primary)] opacity-90">
            {intention}
          </p>
        )}

        {(timerRunning || breathRunning || ensoMode === 'timer') && (
          <EnsoRing mode={ensoMode} size={248} />
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => void togglePlay()}
          className="zen-pill px-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--ink-primary)]"
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
          <span>{isPlaying ? 'Pause' : 'Play'}</span>
        </button>

        <button
          type="button"
          onClick={() => toggleVeil(false)}
          className="zen-pill px-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          Exit Veil (Esc)
        </button>
      </div>
    </div>
  );
}
