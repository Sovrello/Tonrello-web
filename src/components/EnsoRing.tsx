import { useEffect, useRef, useState } from 'react';
import { BREATH_PROTOCOLS } from '../core/presets';
import { useTonrelloStore } from '../core/store';
import { tonrelloEngine } from '../audio/TonrelloEngine';

interface EnsoRingProps {
  mode: 'timer' | 'breath' | 'ambient';
  size?: number;
  hideDigits?: boolean;
  minimalDot?: boolean;
  playing?: boolean;
  centerLabel?: string;
  onCenterClick?: () => void;
}

export function formatClock(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function EnsoRing({
  mode,
  size = 240,
  hideDigits = false,
  minimalDot = false,
  playing = false,
  centerLabel,
  onCenterClick,
}: EnsoRingProps) {
  const timerTotalSec = useTonrelloStore((s) => s.timerTotalSec);
  const timerRemainingSec = useTonrelloStore((s) => s.timerRemainingSec);
  const timerWarmupSec = useTonrelloStore((s) => s.timerWarmupSec);
  const timerKind = useTonrelloStore((s) => s.timerKind);
  const timerRunning = useTonrelloStore((s) => s.timerRunning);

  const breathProtocolId = useTonrelloStore((s) => s.breathProtocol);
  const breathRunning = useTonrelloStore((s) => s.breathRunning);
  const breathAudioCues = useTonrelloStore((s) => s.breathAudioCues);
  const breathDurationMin = useTonrelloStore((s) => s.breathDurationMin);
  const breathRemainingSec = useTonrelloStore((s) => s.breathRemainingSec);

  const protocol = BREATH_PROTOCOLS.find((p) => p.id === breathProtocolId) ?? BREATH_PROTOCOLS[0];
  const [breathText, setBreathText] = useState<string>(protocol.steps[0].label);
  const circleRef = useRef<SVGCircleElement | null>(null);
  const subRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (mode !== 'breath') return;
    if (!breathRunning) {
      setBreathText('Begin');
      if (circleRef.current) circleRef.current.style.transform = 'scale(0.76)';
      if (subRef.current) subRef.current.textContent = protocol.name;
      return;
    }

    let raf = 0;
    let stepIdx = 0;
    let stepStart = performance.now();
    let lastSub = '';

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
        const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
        const scale = step.fromScale + (step.toScale - step.fromScale) * eased;
        if (circleRef.current) {
          circleRef.current.style.transform = `scale(${scale.toFixed(4)})`;
        }
        const nextSub = `${Math.max(0.1, step.sec - elapsedSec).toFixed(1)}s`;
        if (nextSub !== lastSub && subRef.current) {
          lastSub = nextSub;
          subRef.current.textContent = nextSub;
        }
      }
      raf = window.requestAnimationFrame(frame);
    };

    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, [mode, breathRunning, breathAudioCues, protocol]);

  if (minimalDot) {
    return (
      <div className="flex flex-col items-center gap-3 select-none opacity-45">
        <span className="w-3 h-3 rounded-full bg-[var(--md-primary)] animate-pulse" />
        <span className="text-[11px] tracking-[0.2em] uppercase text-[var(--md-muted)]">
          {breathRunning ? breathText : timerRunning ? formatClock(timerRemainingSec) : 'Stillness'}
        </span>
      </div>
    );
  }

  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const ratio = timerTotalSec > 0 ? Math.max(0, Math.min(1, timerRemainingSec / timerTotalSec)) : 0;
  const dashOffset = circumference * (1 - ratio);

  const kindLabel =
    timerKind === 'nsdr'
      ? 'NSDR · Gentle Wake'
      : timerKind === 'meditation'
        ? 'Stillness'
        : timerKind === 'sleep-fade'
          ? 'Sleep Fade'
          : 'Focus';

  const isOrbActive = mode === 'ambient' ? playing : mode === 'breath' ? breathRunning : timerRunning;

  return (
    <div
      className="relative inline-flex items-center justify-center select-none"
      style={{ width: `min(${size}px, 68vw)`, height: `min(${size}px, 68vw)` }}
      aria-live={mode === 'breath' ? 'polite' : 'off'}
    >
      <div className="ui-orb-glow" data-playing={isOrbActive} aria-hidden="true" />

      <svg viewBox="0 0 220 220" className="relative z-10 w-full h-full overflow-visible">
        <circle
          cx="110"
          cy="110"
          r={radius}
          fill="var(--md-container)"
          fillOpacity={isOrbActive ? 0.52 : 0.28}
          stroke="var(--md-outline-soft)"
          strokeWidth="1.5"
          style={{ transition: 'fill-opacity 500ms ease' }}
        />

        {mode === 'timer' && (
          <circle
            cx="110"
            cy="110"
            r={radius}
            fill="none"
            stroke="var(--md-primary)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 110 110)"
            style={{ transition: timerRunning ? 'stroke-dashoffset 950ms linear' : 'stroke-dashoffset 250ms ease' }}
          />
        )}

        {mode === 'breath' && (
          <circle
            ref={circleRef}
            cx="110"
            cy="110"
            r={radius}
            fill="var(--md-container)"
            stroke="var(--md-primary)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={`${circumference * 0.9} ${circumference * 0.1}`}
            style={{
              transformOrigin: '110px 110px',
              transform: 'scale(0.76)',
              transition: breathRunning ? 'none' : 'transform 400ms ease',
            }}
          />
        )}

        {mode === 'ambient' && (
          <circle
            cx="110"
            cy="110"
            r={radius}
            fill="none"
            stroke="var(--md-primary)"
            strokeOpacity={playing ? 0.72 : 0.25}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${circumference * 0.86} ${circumference * 0.14}`}
            transform="rotate(32 110 110)"
            style={{ transition: 'stroke-opacity 500ms ease' }}
          />
        )}
      </svg>

      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6">
        {mode === 'ambient' ? (
          <button
            type="button"
            onClick={onCenterClick}
            aria-label={playing ? 'Pause soundscape' : 'Play soundscape'}
            className="w-36 h-36 rounded-full flex flex-col items-center justify-center gap-1.5 cursor-pointer bg-transparent border-0 text-[var(--md-ink)] transition-transform active:scale-95"
          >
            <span className="text-xl font-light tracking-tight">
              {playing ? 'Listening' : 'Play'}
            </span>
            {centerLabel && (
              <span className="text-xs text-[var(--md-muted)] tabular-nums">{centerLabel}</span>
            )}
          </button>
        ) : mode === 'timer' ? (
          <>
            <span className="ui-eyebrow text-[10px]">
              {timerWarmupSec > 0 ? 'Settle In' : kindLabel}
            </span>
            {timerWarmupSec > 0 ? (
              <span className="text-4xl font-light tracking-tight tabular-nums mt-1 text-[var(--md-primary)]">
                {timerWarmupSec}s
              </span>
            ) : !hideDigits ? (
              <span className="text-4xl sm:text-[2.6rem] font-light tracking-tight tabular-nums mt-1 text-[var(--md-ink)]">
                {formatClock(timerRemainingSec)}
              </span>
            ) : (
              <span className="text-lg font-light text-[var(--md-ink)] mt-1">
                {Math.ceil(timerRemainingSec / 60)}m left
              </span>
            )}
            <span className="text-xs text-[var(--md-muted)] mt-1">
              {timerRunning ? (timerWarmupSec > 0 ? 'Opening bell soon' : 'In flow') : 'Paused'}
            </span>
          </>
        ) : (
          <>
            <span className="text-2xl sm:text-3xl font-light tracking-tight text-[var(--md-ink)]">
              {breathText}
            </span>
            <span className="text-xs text-[var(--md-muted)] mt-1 tabular-nums">
              <span ref={subRef}>{protocol.name}</span>
              {breathRunning && breathDurationMin > 0 ? ` · ${formatClock(breathRemainingSec)}` : ''}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
