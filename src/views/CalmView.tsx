import { useEffect, useMemo, useState } from 'react';
import { BREATH_PROTOCOLS } from '../core/presets';
import { useTonrelloStore } from '../core/store';
import { tonrelloEngine } from '../audio/TonrelloEngine';
import { EnsoRing } from '../components/EnsoRing';
import { PauseIcon, PlayIcon } from '../components/Icons';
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
    if (min === 0) s.resetTimer();
    else s.startTimer('meditation', min, false);
  };

  const TABS: Array<{ id: CalmTab; label: string }> = [
    { id: 'breathe', label: 'Breathe' },
    { id: 'meditate', label: 'Meditate' },
    { id: 'nsdr', label: 'NSDR 20m' },
    { id: 'sleep', label: 'Sleep Calc' },
  ];

  return (
    <div className="space-y-8">
      <section className="space-y-2 max-w-2xl">
        <p className="m3-eyebrow">HRV Breath · Stillness · NSDR · Circadian Sleep</p>
        <h1 className="m3-h1">{route.h1}</h1>
        <p className="text-sm sm:text-base text-[var(--md-muted)] leading-relaxed">
          {route.subtitle}
        </p>
      </section>

      <div className="m3-seg">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            data-active={tab === t.id}
            onClick={() => setTab(t.id)}
            className="m3-seg-item"
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Mode 1: Breathe */}
      {tab === 'breathe' && (
        <section className="relative m3-card p-6 sm:p-8 grid gap-6 md:grid-cols-[0.9fr_1.1fr] items-center overflow-hidden">
          <div className="m3-ambient-aura" aria-hidden="true" />
          <div className="relative z-10 flex flex-col items-center gap-4">
            <EnsoRing mode="breath" size={236} />
            <button
              type="button"
              data-playing={s.breathRunning}
              onClick={() => {
                if (!s.breathRunning && s.breathAudioCues && !s.isPlaying) void s.togglePlay();
                s.toggleBreath();
              }}
              aria-label={s.breathRunning ? 'Pause breathing session' : 'Start breathing session'}
              className="m3-fab"
            >
              {s.breathRunning ? <PauseIcon className="w-7 h-7" /> : <PlayIcon className="w-7 h-7 ml-0.5" />}
            </button>
          </div>

          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="m3-h2">Protocols</h2>
              <button
                type="button"
                onClick={() => s.setBreathAudioCues(!s.breathAudioCues)}
                className={`m3-chip min-h-[36px] px-3.5 text-xs ${s.breathAudioCues ? 'm3-chip-active' : ''}`}
              >
                {s.breathAudioCues ? 'Spatial Cues On' : 'Visual Only'}
              </button>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {BREATH_PROTOCOLS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => s.setBreathProtocol(p.id)}
                  className={`text-left p-3.5 rounded-2xl border transition-colors ${
                    s.breathProtocol === p.id
                      ? 'bg-[var(--md-container)] border-transparent text-[var(--md-on-container)]'
                      : 'bg-[var(--md-surface)] border-[var(--md-outline)]'
                  }`}
                >
                  <span className="text-xs font-medium block">{p.name}</span>
                  <span className="text-[11px] opacity-80">{p.summary}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--md-outline)]">
              <span className="text-xs text-[var(--md-muted)] mr-1">Duration:</span>
              {[
                { label: '2m Reset', min: 2 },
                { label: '5m Deep', min: 5 },
                { label: 'Continuous', min: 0 },
              ].map((d) => (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => s.setBreathDurationMin(d.min)}
                  className={`m3-chip min-h-[36px] px-3.5 text-xs ${
                    s.breathDurationMin === d.min ? 'm3-chip-active' : ''
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Mode 2: Meditate */}
      {tab === 'meditate' && (
        <section className="relative m3-card p-6 sm:p-8 grid gap-6 md:grid-cols-[0.9fr_1.1fr] items-center overflow-hidden">
          <div className="m3-ambient-aura" aria-hidden="true" />
          <div className="relative z-10 flex flex-col items-center gap-4">
            <EnsoRing mode="timer" size={236} hideDigits />
            {s.timerAlertText && (
              <p className="m3-btn m3-btn-tonal text-xs px-4">{s.timerAlertText}</p>
            )}
          </div>

          <div className="relative z-10 space-y-4">
            <div className="space-y-1">
              <h2 className="m3-h2">Unhurried Stillness Sit</h2>
              <p className="text-xs text-[var(--md-muted)]">
                Includes a 15-second warm-up grace period before the opening singing bowl so you settle without watching digits.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[10, 15, 20, 30].map((m) => (
                <button key={m} type="button" onClick={() => startMeditation(m)} className="m3-chip">
                  {m}m Sit
                </button>
              ))}
              <button type="button" onClick={() => startMeditation(0)} className="m3-chip">
                Open (No Timer)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--md-outline)] text-xs text-[var(--md-muted)]">
              <span>Interval Bowl:</span>
              {[0, 5, 10].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => s.setBowlIntervalMin(m)}
                  className={`m3-chip min-h-[34px] px-3 text-xs ${
                    s.bowlIntervalMin === m ? 'm3-chip-active' : ''
                  }`}
                >
                  {m === 0 ? 'End Only' : `${m}m`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => tonrelloEngine.strikeBowl()}
                className="ml-auto text-xs text-[var(--md-primary)] hover:underline"
              >
                Strike Bowl
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Mode 3: NSDR / 20m Coffee Nap */}
      {tab === 'nsdr' && (
        <section className="relative m3-card p-6 sm:p-8 grid gap-6 md:grid-cols-[0.9fr_1.1fr] items-center overflow-hidden">
          <div className="m3-ambient-aura" aria-hidden="true" />
          <div className="relative z-10 flex flex-col items-center gap-4">
            <EnsoRing mode="timer" size={236} />
            {s.timerAlertText && (
              <p className="m3-btn m3-btn-tonal text-xs px-4">{s.timerAlertText}</p>
            )}
          </div>

          <div className="relative z-10 space-y-4">
            <div className="space-y-1">
              <h2 className="m3-h2">20-Minute NSDR &amp; Coffee Nap</h2>
              <p className="text-xs sm:text-sm text-[var(--md-muted)] leading-relaxed">
                Locks strictly to 20:00 descending smoothly into restorative Theta (5.5 Hz) without deep-sleep inertia, ending with a gentle progressive wake chime.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button type="button" onClick={startNsdr} className="m3-btn m3-btn-filled">
                Start 20m NSDR / Nap
              </button>
              <button
                type="button"
                onClick={() => tonrelloEngine.triggerGentleWake()}
                className="m3-btn m3-btn-tonal"
              >
                Preview Wake Chime
              </button>
              <button
                type="button"
                onClick={() => s.toggleVeil(true, 'sleep')}
                className="m3-chip"
              >
                Blackout Veil
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Mode 4: 90-Min Sleep Cycle Calculator */}
      {tab === 'sleep' && (
        <section className="m3-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="m3-h2">90-Minute Sleep Cycle Calculator</h2>
              <p className="text-xs text-[var(--md-muted)]">
                Aligns 90-minute cycles with a 14-minute sleep-onset buffer and optional 3-minute audio suspend.
              </p>
            </div>

            <div className="m3-seg self-start">
              <button
                type="button"
                data-active={calcMode === 'wake'}
                onClick={() => setCalcMode('wake')}
                className="m3-seg-item"
              >
                Wake at...
              </button>
              <button
                type="button"
                data-active={calcMode === 'sleep-now'}
                onClick={() => setCalcMode('sleep-now')}
                className="m3-seg-item"
              >
                Sleep now
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {calcMode === 'wake' && (
              <label className="flex items-center gap-2 text-xs text-[var(--md-ink)]">
                <span>Desired Wake</span>
                <input
                  type="time"
                  value={targetTime}
                  onChange={(e) => setTargetTime(e.target.value)}
                  className="m3-field w-auto"
                />
              </label>
            )}

            <label className="flex items-center gap-2 text-xs text-[var(--md-ink)]">
              <span>Onset Buffer</span>
              <select
                value={onsetMin}
                onChange={(e) => setOnsetMin(parseInt(e.target.value, 10))}
                className="m3-field w-auto"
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
                className={`p-4 rounded-2xl border ${
                  win.recommended
                    ? 'bg-[var(--md-container)] border-transparent text-[var(--md-on-container)]'
                    : 'bg-[var(--md-surface)] border-[var(--md-outline)] text-[var(--md-ink)]'
                }`}
              >
                <span className="text-[11px] uppercase tracking-wider opacity-75 block">
                  {win.cycles} cycles · {win.hoursLabel}
                </span>
                <span className="font-serif-zen text-xl mt-0.5 block">{win.timeStr}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[var(--md-outline)]">
            <button
              type="button"
              onClick={() => beginSleepDescent(45, true)}
              className="m3-btn m3-btn-filled"
            >
              Begin 45m Fade-Out (+ Blackout Veil)
            </button>
            {[30, 60, 90].map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => beginSleepDescent(min, false)}
                className="m3-chip"
              >
                {min}m Fade
              </button>
            ))}
          </div>
        </section>
      )}

      <RouteKnowledge route={route} />
    </div>
  );
}
