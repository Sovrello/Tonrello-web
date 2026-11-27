import routesConfig from '../core/routes.json';
import { POMODORO_PRESETS } from '../core/presets';
import { useTonrelloStore } from '../core/store';
import { EnsoRing } from '../components/EnsoRing';
import { ExternalIcon, PauseIcon, PlayIcon, VeilIcon } from '../components/Icons';
import { RouteKnowledge, type RouteEntry } from '../components/RouteKnowledge';

export function FocusView({ route }: { route: RouteEntry }) {
  const s = useTonrelloStore();

  const adjustMinutes = (delta: number) => {
    const curMin = Math.max(1, Math.round(s.timerRemainingSec / 60));
    const nextMin = Math.max(5, Math.min(120, curMin + delta));
    s.startTimer('focus', nextMin);
  };

  const launchFocusAudio = (sceneId: string) => {
    s.applyScene(sceneId);
    if (!s.isPlaying) void s.togglePlay();
  };

  const startSprint = () => {
    if (!s.isPlaying) void s.togglePlay();
    s.toggleTimerPause();
  };

  return (
    <div className="space-y-8">
      <section className="space-y-2 max-w-2xl">
        <p className="m3-eyebrow">ADHD Visual Time-Timer · Deep Work Desk</p>
        <h1 className="m3-h1">{route.h1}</h1>
        <p className="text-sm sm:text-base text-[var(--md-muted)] leading-relaxed">
          {route.subtitle}
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] items-start">
        {/* Visual Time-Timer Card */}
        <div className="relative m3-card p-6 sm:p-7 flex flex-col items-center gap-5 overflow-hidden">
          <div className="m3-ambient-aura" aria-hidden="true" />

          <div className="relative z-10 w-full flex justify-end">
            <button
              type="button"
              onClick={() => s.setHideTimerDigits(!s.hideTimerDigits)}
              className="m3-chip min-h-[36px] px-3.5 text-xs"
            >
              {s.hideTimerDigits ? 'Show MM:SS' : 'Pure Visual Arc'}
            </button>
          </div>

          <div className="relative z-10">
            <EnsoRing mode="timer" size={244} hideDigits={s.hideTimerDigits} />
          </div>

          {s.timerAlertText && (
            <div role="status" className="relative z-10 m3-btn m3-btn-tonal text-xs px-4">
              {s.timerAlertText}
            </div>
          )}

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              data-playing={s.timerRunning}
              onClick={startSprint}
              aria-label={s.timerRunning ? 'Pause focus sprint' : 'Start focus sprint'}
              className="m3-fab"
            >
              {s.timerRunning ? <PauseIcon className="w-7 h-7" /> : <PlayIcon className="w-7 h-7 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={() => s.toggleVeil(true, 'focus')}
              className="m3-btn m3-btn-tonal"
            >
              <VeilIcon /> Study Veil (H)
            </button>
            <button type="button" onClick={s.resetTimer} className="m3-chip">
              Reset
            </button>
            <button type="button" onClick={() => adjustMinutes(-5)} className="m3-chip px-3.5">
              -5m
            </button>
            <button type="button" onClick={() => adjustMinutes(5)} className="m3-chip px-3.5">
              +5m
            </button>
          </div>

          <a
            href={routesConfig.channels.soverello.url}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 w-full m3-chip justify-center text-xs font-medium text-[var(--md-ink)]"
          >
            Launch Soverello 50m Focus Playlist on YouTube <ExternalIcon className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Intention, Scratchpad & Quick Sound */}
        <div className="space-y-5">
          <div className="m3-card p-5 sm:p-6 space-y-4">
            <label htmlFor="intention-input" className="text-sm font-medium text-[var(--md-ink)] block">
              One intention for this block
            </label>

            <input
              id="intention-input"
              type="text"
              value={s.intention}
              onChange={(e) => s.setIntention(e.target.value)}
              placeholder="e.g. Finish architecture draft without opening tabs"
              className="m3-field"
            />

            <div>
              <button
                type="button"
                onClick={() => s.setScratchpadOpen(!s.scratchpadOpen)}
                className="text-xs text-[var(--md-primary)] hover:underline"
              >
                {s.scratchpadOpen ? 'Hide Brain-Dump Scratchpad (Esc)' : '+ Park stray thoughts in local scratchpad'}
              </button>

              {s.scratchpadOpen && (
                <textarea
                  rows={3}
                  value={s.scratchpad}
                  onChange={(e) => s.setScratchpad(e.target.value)}
                  placeholder="Jot down distracting ideas here so you stay on task (stored strictly locally)..."
                  className="m3-field mt-2.5 text-xs sm:text-sm"
                />
              )}
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[var(--md-outline)]">
              <div className="flex flex-wrap gap-2">
                {POMODORO_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => s.startTimer('focus', p.min)}
                    className={`m3-chip ${
                      s.timerKind === 'focus' && s.timerTotalSec === p.min * 60 ? 'm3-chip-active' : ''
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-[var(--md-muted)] cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={s.breathBreakAfterFocus}
                  onChange={(e) => s.setBreathBreakAfterFocus(e.target.checked)}
                  className="w-4 h-4 accent-[var(--md-primary)]"
                />
                Start 2-min Cyclic Sighing reset when block finishes
              </label>
            </div>
          </div>

          <div className="m3-card-tonal p-5 sm:p-6 space-y-3">
            <h2 className="m3-h2">Focus Soundscapes</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {[
                { id: 'gamma-40', name: '40 Hz Pink Shimmer', desc: 'Analytical clarity' },
                { id: 'deep-focus', name: 'SMR / Beta + Rain', desc: 'ADHD-friendly flow' },
                { id: 'speech-shield', name: 'Speech Shield', desc: '300–3,400 Hz vocal mask' },
                { id: 'brown-noise', name: 'Brown Blanket', desc: 'Warm -6 dB/oct comfort' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => launchFocusAudio(item.id)}
                  className={`text-left p-3.5 rounded-2xl border transition-colors ${
                    s.activeSceneId === item.id
                      ? 'bg-[var(--md-container)] border-transparent text-[var(--md-on-container)]'
                      : 'bg-[var(--md-surface-card)] border-[var(--md-outline)] hover:border-[var(--md-outline-strong)]'
                  }`}
                >
                  <span className="text-xs font-medium block">{item.name}</span>
                  <span className="text-[11px] opacity-80">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <RouteKnowledge route={route} />
    </div>
  );
}
