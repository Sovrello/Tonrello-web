import { useEffect, useMemo, useState } from 'react';
import { BREATH_PROTOCOLS } from '../core/presets';
import { useTonrelloStore } from '../core/store';
import { tonrelloEngine } from '../audio/TonrelloEngine';
import { EnsoRing } from '../components/EnsoRing';
import { RouteKnowledge, type RouteEntry } from '../components/RouteKnowledge';

type CalmTab = 'breathe' | 'meditate' | 'nsdr' | 'sleep';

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
  const [tab, setTab] = useState<CalmTab>('breathe');
  const [calcMode, setCalcMode] = useState<'wake' | 'sleep-now'>('wake');
  const [targetTime, setTargetTime] = useState('07:00');
  const [onsetMin, setOnsetMin] = useState(14);

  useEffect(() => {
    if (route.presetHint === 'sleep-calc') setTab('sleep');
    else if (route.presetHint === 'nsdr-nap') setTab('nsdr');
    else setTab('breathe');
  }, [route.presetHint]);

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

  const beginSleepDescent = (min: number, openBlackout: boolean) => {
    s.applyScene('sleep-descent');
    if (!s.isPlaying) void s.togglePlay();
    s.startTimer('sleep-fade', min, true);
    if (openBlackout) s.toggleVeil(true, 'sleep');
  };

  const startNsdr = () => {
    s.applyScene('nsdr-rest');
    if (!s.isPlaying) void s.togglePlay();
    s.startTimer('nsdr', 20, false);
  };

  const startMeditation = (min: number) => {
    if (!s.isPlaying) void s.togglePlay();
    if (min === 0) {
      s.resetTimer();
    } else {
      s.startTimer('meditation', min, false);
    }
  };

  const TABS: Array<{ id: CalmTab; label: string }> = [
    { id: 'breathe', label: 'Breathe (HRV)' },
    { id: 'meditate', label: 'Meditate Sit' },
    { id: 'nsdr', label: 'NSDR / 20m Nap' },
    { id: 'sleep', label: '90-Min Sleep' },
  ];

  return (
    <div className="space-y-8">
      <section className="space-y-2.5 max-w-2xl">
        <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent)] font-medium">
          0.1 Hz HRV · Cyclic Sighing · Stillness · NSDR · Circadian Sleep
        </p>
        <h1 className="text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">{route.h1}</h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
          {route.subtitle}
        </p>
      </section>

      {/* Segmented Mode Selector */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`zen-pill px-5 text-xs sm:text-sm border ${
              tab === t.id
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-transparent font-medium'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Mode 1: Breathe (HRV & Cyclic Sighing) */}
      {tab === 'breathe' && (
        <section className="zen-card rounded-3xl p-5 sm:p-7 grid gap-6 md:grid-cols-[0.9fr_1.1fr] items-center">
          <div className="flex flex-col items-center gap-4">
            <EnsoRing mode="breath" size={236} />
            <button
              type="button"
              onClick={() => {
                if (!s.breathRunning && s.breathAudioCues && !s.isPlaying) void s.togglePlay();
                s.toggleBreath();
              }}
              className="zen-pill px-7 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium"
            >
              {s.breathRunning ? 'Pause Breath Session' : 'Start Breath Session'}
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-normal">Protocols</h2>
              <button
                type="button"
                onClick={() => s.setBreathAudioCues(!s.breathAudioCues)}
                className={`px-3 py-1.5 rounded-full text-xs border ${
                  s.breathAudioCues
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                }`}
              >
                {s.breathAudioCues ? 'Eyes-Closed Spatial Cues On' : 'Visual Only'}
              </button>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {BREATH_PROTOCOLS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => s.setBreathProtocol(p.id)}
                  className={`text-left p-3.5 rounded-2xl border ${
                    s.breathProtocol === p.id
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                  }`}
                >
                  <span className="text-xs font-medium text-[var(--ink-primary)] block">{p.name}</span>
                  <span className="text-[11px] text-[var(--ink-muted)]">{p.summary}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <span className="text-xs text-[var(--ink-muted)] mr-1">Duration:</span>
              {[
                { label: '2m Reset', min: 2 },
                { label: '5m Deep', min: 5 },
                { label: 'Continuous', min: 0 },
              ].map((d) => (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => s.setBreathDurationMin(d.min)}
                  className={`px-3.5 py-1.5 rounded-full text-xs border ${
                    s.breathDurationMin === d.min
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Mode 2: Meditate (Stillness Sit with 15s Warm-up Grace & Clock-Free Arc) */}
      {tab === 'meditate' && (
        <section className="zen-card rounded-3xl p-5 sm:p-7 grid gap-6 md:grid-cols-[0.9fr_1.1fr] items-center">
          <div className="flex flex-col items-center gap-4">
            <EnsoRing mode="timer" size={236} hideDigits />
            {s.timerAlertText && (
              <p className="text-xs px-4 py-1.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                {s.timerAlertText}
              </p>
            )}
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-normal">Unhurried Stillness Sit</h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Includes a 15-second warm-up grace period before the opening singing bowl so you can settle comfortably without clock-watching.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[10, 15, 20, 30].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => startMeditation(m)}
                  className="zen-pill px-5 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--accent)]"
                >
                  {m}m Sit
                </button>
              ))}
              <button
                type="button"
                onClick={() => startMeditation(0)}
                className="zen-pill px-5 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-muted)]"
              >
                Open (No Timer)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--ink-muted)]">
              <span>3D Interval Singing Bowl:</span>
              {[0, 5, 10].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => s.setBowlIntervalMin(m)}
                  className={`px-3 py-1 rounded-full border ${
                    s.bowlIntervalMin === m
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                      : 'border-[var(--border-subtle)]'
                  }`}
                >
                  {m === 0 ? 'End Only' : `Every ${m}m`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => tonrelloEngine.strikeBowl()}
                className="ml-auto text-xs text-[var(--accent)] hover:underline"
              >
                Strike Bowl Now
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Mode 3: NSDR / 20-Min Coffee Nap */}
      {tab === 'nsdr' && (
        <section className="zen-card rounded-3xl p-5 sm:p-7 grid gap-6 md:grid-cols-[0.9fr_1.1fr] items-center">
          <div className="flex flex-col items-center gap-4">
            <EnsoRing mode="timer" size={236} />
            {s.timerAlertText && (
              <p className="text-xs px-4 py-1.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                {s.timerAlertText}
              </p>
            )}
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-normal">20-Minute NSDR &amp; Coffee Nap</h2>
              <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                Locks strictly to 20:00 descending smoothly from Alpha into restorative Theta (5.5 Hz) without dropping into deep-sleep inertia, finishing with a gradual multi-harmonic Gentle Wake chime.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={startNsdr}
                className="zen-pill px-6 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium"
              >
                Start 20m NSDR / Coffee Nap
              </button>
              <button
                type="button"
                onClick={() => tonrelloEngine.triggerGentleWake()}
                className="zen-pill px-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--ink-primary)]"
              >
                Preview Gentle Wake Chime
              </button>
              <button
                type="button"
                onClick={() => s.toggleVeil(true, 'sleep')}
                className="zen-pill px-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--ink-muted)]"
              >
                Blackout Veil
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Mode 4: 90-Min Sleep Cycle Calculator + Fade-Out + Blackout Veil */}
      {tab === 'sleep' && (
        <section className="zen-card rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-normal">90-Minute Circadian Sleep Cycle Calculator</h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Aligns 90-minute cycles with a 14-minute sleep-onset latency buffer and optional 3-minute gradual audio suspend.
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-[var(--bg-surface)] p-1 rounded-full border border-[var(--border-subtle)] self-start">
              <button
                type="button"
                onClick={() => setCalcMode('wake')}
                className={`px-3.5 py-1.5 rounded-full text-xs ${
                  calcMode === 'wake' ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-medium' : 'text-[var(--ink-muted)]'
                }`}
              >
                I need to wake at...
              </button>
              <button
                type="button"
                onClick={() => setCalcMode('sleep-now')}
                className={`px-3.5 py-1.5 rounded-full text-xs ${
                  calcMode === 'sleep-now' ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-medium' : 'text-[var(--ink-muted)]'
                }`}
              >
                If I sleep now...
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
              <span>Sleep-Onset Buffer</span>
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

          <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => beginSleepDescent(45, true)}
              className="zen-pill px-5 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-medium"
            >
              Begin 45m Alpha → 2 Hz Delta Fade-Out (+ Blackout Veil)
            </button>
            {[30, 60, 90].map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => beginSleepDescent(min, false)}
                className="zen-pill px-4 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-primary)]"
              >
                {min}m Fade-Out
              </button>
            ))}
          </div>
        </section>
      )}

      <RouteKnowledge route={route} />
    </div>
  );
}
