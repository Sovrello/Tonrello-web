import { useEffect, useState } from 'react';
import { useTonrelloStore } from '../core/store';
import { EnsoRing } from './EnsoRing';
import { PauseIcon, PlayIcon } from './Icons';

export function ZenVeil() {
  const veilOpen = useTonrelloStore((s) => s.veilOpen);
  const veilKind = useTonrelloStore((s) => s.veilKind);
  const toggleVeil = useTonrelloStore((s) => s.toggleVeil);
  const intention = useTonrelloStore((s) => s.intention);
  const isPlaying = useTonrelloStore((s) => s.isPlaying);
  const togglePlay = useTonrelloStore((s) => s.togglePlay);
  const breathRunning = useTonrelloStore((s) => s.breathRunning);
  const hideTimerDigits = useTonrelloStore((s) => s.hideTimerDigits);

  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  if (!veilOpen) return null;

  const isSleepBlackout = veilKind === 'sleep';
  const ensoMode = breathRunning ? 'breath' : 'timer';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Zen Veil focus and sleep blackout mode"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between px-6 py-10 safe-bottom-bar ${
        isSleepBlackout
          ? 'bg-black text-[#8B918E]'
          : 'bg-[var(--md-bg)] text-[var(--md-ink)]'
      }`}
    >
      <div className={`text-xs uppercase tracking-[0.2em] ${isSleepBlackout ? 'opacity-45' : 'text-[var(--md-muted)]'}`}>
        {isSleepBlackout ? clock : `Study Veil · ${clock}`}
      </div>

      <div className="flex flex-col items-center gap-6 text-center max-w-md">
        {!isSleepBlackout && intention.trim() && (
          <p className="font-serif-zen text-xl sm:text-2xl opacity-90">{intention}</p>
        )}

        <EnsoRing
          mode={ensoMode}
          size={248}
          hideDigits={hideTimerDigits}
          minimalDot={isSleepBlackout && !breathRunning}
        />
      </div>

      <div className={`flex items-center gap-3 ${isSleepBlackout ? 'opacity-45 hover:opacity-100 transition-opacity' : ''}`}>
        <button type="button" onClick={() => void togglePlay()} className="m3-btn m3-btn-tonal">
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
          <span>{isPlaying ? 'Pause' : 'Play'}</span>
        </button>

        <button type="button" onClick={() => toggleVeil(false)} className="m3-chip">
          Exit Veil (Esc)
        </button>
      </div>
    </div>
  );
}
