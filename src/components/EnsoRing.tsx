import { useEffect, useRef, useState } from 'react';
import { BREATH_PROTOCOLS } from '../core/presets';
import { useTonrelloStore } from '../core/store';
import { tonrelloEngine } from '../audio/TonrelloEngine';

interface EnsoRingProps {
  mode: 'timer' | 'breath';
  size?: number;
  compact?: boolean;
}

export function formatClock(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function EnsoRing({ mode, size = 236, compact = false }: EnsoRingProps) {
  const timerTotalSec = useTonrelloStore((s) => s.timerTotalSec);
  const timerRemainingSec = useTonrelloStore((s) => s.timerRemainingSec);
  const timerKind = useTonrelloStore((s) => s.timerKind);
  const timerRunning = useTonrelloStore((s) => s.timerRunning);

  const breathProtocolId = useTonrelloStore((s) => s.breathProtocol);
  const breathRunning = useTonrelloStore((s) => s.breathRunning);
  const breathAudioCues = useTonrelloStore((s) => s.breathAudioCues);

  const protocol = BREATH_PROTOCOLS.find((p) => p.id === breathProtocolId) ?? BREATH_PROTOCOLS[0];

  const [breathText, setBreathText] = useState<string>(protocol.steps[0].label);
  const [breathSub, setBreathSub] = useState<string>(`${protocol.steps[0].sec}s`);
  const circleRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    if (mode !== 'breath') return;
    if (!breathRunning) {
      setBreathText('Ready');
      setBreathSub(protocol.name);
      if (circleRef.current) {
        circleRef.current.style.transform = 'scale(0.74)';
      }
      return;
    }

    let raf = 0;
    let stepIdx = 0;
    let stepStart = performance.now();
    const triggerCue = (idx: number) => {
      const step = protocol.steps[idx];
      setBreathText(step.label);
      if (breathAudioCues) tonrelloEngine.triggerBreathCue(step.cue);
    };

    triggerCue(0);

    const frame = (now: number) => {
      const step = protocol.steps[stepIdx];
      const elapsedSec = (now - stepStart) / 1000;

      if (elapsedSec >= step.sec) {
        stepIdx = (stepIdx + 1) % protocol.steps.length;
        stepStart = now;
        triggerCue(stepIdx);
      } else {
        const t = Math.min(1, elapsedSec / step.sec);
        // Smooth cosine easing for natural vagal respiratory rhythm
        const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
        const scale = step.fromScale + (step.toScale - step.fromScale) * eased;
        if (circleRef.current) {
          circleRef.current.style.transform = `scale(${scale.toFixed(4)})`;
        }
        const rem = Math.max(0.1, step.sec - elapsedSec);
        setBreathSub(`${rem.toFixed(1)}s`);
      }

      raf = window.requestAnimationFrame(frame);
    };

    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, [mode, breathRunning, breathAudioCues, protocol]);

  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const ratio = timerTotalSec > 0 ? Math.max(0, Math.min(1, timerRemainingSec / timerTotalSec)) : 0;
  const dashOffset = circumference * (1 - ratio);

  const kindLabel =
    timerKind === 'nsdr'
      ? 'NSDR · Gentle Wake'
      : timerKind === 'meditation'
        ? 'Meditation Sit'
        : timerKind === 'sleep-fade'
          ? 'Sleep Fade-Out'
          : 'Focus Block';

  return (
    <div
      className="relative inline-flex items-center justify-center select-none"
      style={{ width: size, height: size }}
      aria-live={mode === 'breath' ? 'polite' : 'off'}
    >
      <svg viewBox="0 0 220 220" className="w-full h-full overflow-visible">
        <circle
          cx="110"
          cy="110"
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={compact ? 10 : 12}
        />

        {mode === 'timer' ? (
          <circle
            cx="110"
            cy="110"
            r={radius}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={compact ? 10 : 12}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 110 110)"
            style={{ transition: timerRunning ? 'stroke-dashoffset 950ms linear' : 'stroke-dashoffset 250ms ease' }}
          />
        ) : (
          <circle
            ref={circleRef}
            cx="110"
            cy="110"
            r={radius}
            fill="var(--accent-soft)"
            stroke="var(--accent)"
            strokeWidth={compact ? 9 : 11}
            strokeLinecap="round"
            strokeDasharray={`${circumference * 0.88} ${circumference * 0.12}`}
            style={{
              transformOrigin: '110px 110px',
              transform: 'scale(0.74)',
              transition: breathRunning ? 'none' : 'transform 350ms ease',
            }}
          />
        )}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
        {mode === 'timer' ? (
          <>
            <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)] font-medium">
              {kindLabel}
            </span>
            <span className="font-serif-zen text-4xl sm:text-[2.6rem] font-normal tabular-nums mt-1 text-[var(--ink-primary)]">
              {formatClock(timerRemainingSec)}
            </span>
            <span className="text-xs text-[var(--ink-muted)] mt-1">
              {timerRunning ? 'Running cleanly' : 'Paused'}
            </span>
          </>
        ) : (
          <>
            <span className="font-serif-zen text-2xl sm:text-3xl text-[var(--ink-primary)]">
              {breathText}
            </span>
            <span className="text-xs text-[var(--ink-muted)] mt-1 tabular-nums">
              {breathSub}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
