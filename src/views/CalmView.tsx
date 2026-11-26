import { useMemo, useState } from 'react';
import { BREATH_PROTOCOLS } from '../core/presets';
import { useTonrelloStore } from '../core/store';
import { tonrelloEngine } from '../audio/TonrelloEngine';
import { EnsoRing } from '../components/EnsoRing';
import { RouteKnowledge, type RouteEntry } from '../components/RouteKnowledge';

function formatTime24toDisplay(totalMinutes: number): string {
  const m = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const min = m % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(min).padStart(2, '0')} ${suffix}`;
}

export function CalmView({ route }: { route: RouteEntry }) {
  const s = useTonrelloStore();
  const [calcMode, setCalcMode] = useState<'wake' | 'sleep-now'>('wake');
  const [targetTime, setTargetTime] = useState('07:00');
  const [onsetMin, setOnsetMin] = useState(14);

  const cycleWindows = useMemo(() => {
    const [hh, mm] = targetTime.split(':').map((n) => parseInt(n, 10) || 0);
    const now = new Date();
    const baseMin = calcMode === 'wake' ? hh * 60 + mm : now.getHours() * 60 + now.getMinutes();

    return [6, 5, 4, 3].map((cycles) => {
      const sleepMin = cycles * 90;
      const computedMin =
        calcMode === 'wake' ? baseMin - sleepMin - onsetMin : baseMin + onsetMin + sleepMin;
      return {
        cycles,
        hoursLabel: `${(sleepMin / 60).toFixed(1).replace('.0', '')}h`,
        timeStr: formatTime24toDisplay(computedMin),
        recommended: cycles === 5 || cycles === 6,
      };
    });
  }, [calcMode, targetTime, onsetMin]);

  const startSleepFade = (min: number) => {
    s.applyScene('sleep-descent');
    if (!s.isPlaying) void s.togglePlay();
    s.startTimer('sleep-fade', min, true);
  };

  const startNsdr = (min: number) => {
    s.applyScene('nsdr-rest');
    if (!s.isPlaying) void s.togglePlay();
    s.startTimer('nsdr', min, false);
  };

  const startMeditation = (min: number) => {
    if (!s.isPlaying) void s.togglePlay();
    s.startTimer('meditation', min, false);
  };

  return (
    <div className="space-y-8">
      <section className="space-y-2.5 max-w-2xl">
        <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent)] font-medium">
          0.1 Hz HRV · Stanford Cyclic Sighing · NSDR · 90-Min Sleep Cycles
        </p>
        <h1 className="text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">{route.h1}</h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
          {route.subtitle}
        </p>
      </section>

      {/* Row 1: Breathwork Enso Pacer + Meditation / NSDR / Sleep Timer */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* HRV & Cyclic Sighing Card */}
        <div className="zen-card rounded-3xl p-5 sm:p-6 flex flex-col items-center gap-5">
          <div className="w-full flex items-center justify-between">
            <h2 className="text-lg font-normal">HRV &amp; Breath Pacer</h2>
            <button
              type="button"
              onClick={() => s.setBreathAudioCues(!s.breathAudioCues)}
              className={`px-3 py-1 rounded-full text-xs border ${
                s.breathAudioCues
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
              }`}
            >
              {s.breathAudioCues ? 'Spatial Cues On' : 'Visual Only'}
            </button>
          </div>

          <EnsoRing mode="breath" size={220} />

          <div className="w-full grid gap-2 sm:grid-cols-2">
            {BREATH_PROTOCOLS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => s.setBreathProtocol(p.id)}
                className={`text-left p-3 rounded-2xl border ${
                  s.breathProtocol === p.id
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                }`}
              >
                <span className="text-xs font-medium text-[var(--ink-primary)] block">
                  {p.name}
                </span>
                <span className="text-[11px] text-[var(--ink-muted)]">{p.summary}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              if (!s.breathRunning && s.breathAudioCues && !s.isPlaying) {
                void s.togglePlay();
              }
              s.toggleBreath();
            }}
            className="zen-pill px-6 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium"
          >
            {s.breathRunning ? 'Pause Breath Pacer' : 'Start Breath Session'}
          </button>
        </div>

        {/* Meditation Sit & NSDR Coffee Nap Card */}
        <div className="zen-card rounded-3xl p-5 sm:p-6 flex flex-col items-center gap-5">
          <div className="w-full flex items-center justify-between">
            <h2 className="text-lg font-normal">NSDR, Coffee Nap &amp; Meditation</h2>
            <button
              type="button"
              onClick={() => tonrelloEngine.triggerGentleWake()}
              className="px-3 py-1 rounded-full text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              Preview Wake Chime
            </button>
          </div>

          <EnsoRing mode="timer" size={220} compact />

          {s.timerAlertText && (
            <p className="text-xs px-4 py-1.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
              {s.timerAlertText}
            </p>
          )}

          <div className="w-full space-y-3">
            <div className="flex flex-wrap gap-2 justify-center">
              <button
                type="button"
                onClick={() => startNsdr(20)}
                className="zen-pill px-4 text-xs bg-[var(--accent)] text-[var(--accent-ink)] font-medium"
              >
                20m NSDR / Coffee Nap
              </button>
              <button
                type="button"
                onClick={() => startMeditation(10)}
                className="zen-pill px-4 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-primary)]"
              >
                10m Sit
              </button>
              <button
                type="button"
                onClick={() => startMeditation(15)}
                className="zen-pill px-4 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-primary)]"
              >
                15m Sit
              </button>
              <button
                type="button"
                onClick={s.toggleTimerPause}
                className="zen-pill px-4 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-muted)]"
              >
                {s.timerRunning ? 'Pause' : 'Resume'}
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-[var(--ink-muted)] pt-1">
              <span>Interval Singing Bowl:</span>
              {[0, 5, 10].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => s.setBowlIntervalMin(m)}
                  className={`px-2.5 py-1 rounded-full border ${
                    s.bowlIntervalMin === m
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)]'
                  }`}
                >
                  {m === 0 ? 'Off' : `${m}m`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Row 2: 90-Minute Circadian Sleep Cycle Calculator + Fade-Out */}
      <section className="zen-card rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-normal">90-Minute Circadian Sleep Cycle Calculator</h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Includes customizable sleep-onset latency buffer (default 14 min) and optional automatic audio fade-out.
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-[var(--bg-surface)] p-1 rounded-full border border-[var(--border-subtle)] self-start">
            <button
              type="button"
              onClick={() => setCalcMode('wake')}
              className={`px-3.5 py-1.5 rounded-full text-xs ${
                calcMode === 'wake'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-medium'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              Wake At...
            </button>
            <button
              type="button"
              onClick={() => setCalcMode('sleep-now')}
              className={`px-3.5 py-1.5 rounded-full text-xs ${
                calcMode === 'sleep-now'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-medium'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              Sleep Now
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {calcMode === 'wake' && (
            <label className="flex items-center gap-2 text-xs text-[var(--ink-primary)]">
              <span>Desired Wake Time</span>
              <input
                type="time"
                value={targetTime}
                onChange={(e) => setTargetTime(e.target.value)}
                className="min-h-[44px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--ink-primary)]"
              />
            </label>
          )}

          <label className="flex items-center gap-2 text-xs text-[var(--ink-primary)]">
            <span>Onset Buffer</span>
            <select
              value={onsetMin}
              onChange={(e) => setOnsetMin(parseInt(e.target.value, 10))}
              className="min-h-[44px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--ink-primary)]"
            >
              {[10, 14, 20, 25].map((m) => (
                <option key={m} value={m}>
                  {m} min
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
          {cycleWindows.map((win) => (
            <div
              key={win.cycles}
              className={`p-3.5 rounded-2xl border ${
                win.recommended
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
              }`}
            >
              <span className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)] block">
                {win.cycles} cycles · {win.hoursLabel}
              </span>
              <span className="font-serif-zen text-xl text-[var(--ink-primary)] mt-0.5 block">
                {win.timeStr}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <span className="text-xs text-[var(--ink-muted)] mr-1">
            Auto-Ramp to 2 Hz Delta &amp; Fade Out:
          </span>
          {[30, 45, 60, 90].map((min) => (
            <button
              key={min}
              type="button"
              onClick={() => startSleepFade(min)}
              className="zen-pill px-4 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--accent)]"
            >
              {min}m Fade-Out
            </button>
          ))}
        </div>
      </section>

      <RouteKnowledge route={route} />
    </div>
  );
}
