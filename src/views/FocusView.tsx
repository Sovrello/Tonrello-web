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
    <div className="space-y-10">
      <section className="space-y-2 max-w-2xl">
        <p className="ui-eyebrow text-[var(--md-primary)]">ADHD Visual Time-Timer · Deep Work Desk</p>
        <h1 className="ui-display">{route.h1}</h1>
        <p className="text-sm text-[var(--md-muted)] leading-relaxed">{route.subtitle}</p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] items-start">
        <div className="ui-surface p-6 sm:p-8 flex flex-col items-center gap-6">
          <div className="w-full flex justify-end">
            <button
              type="button"
              onClick={() => s.setHideTimerDigits(!s.hideTimerDigits)}
              className="ui-chip min-h-[36px] px-3.5 text-xs"
            >
              {s.hideTimerDigits ? 'Show MM:SS' : 'Pure Visual Arc'}
            </button>
          </div>

          <EnsoRing mode="timer" size={244} hideDigits={s.hideTimerDigits} />

          {s.timerAlertText && (
            <div role="status" className="ui-btn ui-btn-tonal text-xs px-4">
              {s.timerAlertText}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={startSprint} className="ui-btn ui-btn-primary px-6">
              {s.timerRunning ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4" />}
              <span>{s.timerRunning ? 'Pause' : 'Start Sprint'}</span>
            </button>
            <button
              type="button"
              onClick={() => s.toggleVeil(true, 'focus')}
              className="ui-btn ui-btn-tonal"
            >
              <VeilIcon /> Veil (H)
            </button>
            <button type="button" onClick={s.resetTimer} className="ui-chip">
              Reset
            </button>
            <button type="button" onClick={() => adjustMinutes(-5)} className="ui-chip px-3.5">
              -5m
            </button>
            <button type="button" onClick={() => adjustMinutes(5)} className="ui-chip px-3.5">
              +5m
            </button>
          </div>

          <a
            href={routesConfig.channels.soverello.url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full ui-chip justify-center text-xs font-medium text-[var(--md-ink)]"
          >
            Launch Soverello 50m Focus Playlist on YouTube <ExternalIcon className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="space-y-4">
          <div className="ui-surface p-5 sm:p-6 space-y-4">
            <label htmlFor="intention-input" className="text-sm font-medium text-[var(--md-ink)] block">
              One intention for this block
            </label>

            <input
              id="intention-input"
              type="text"
              value={s.intention}
              onChange={(e) => s.setIntention(e.target.value)}
              placeholder="e.g. Finish architecture draft without opening tabs"
              className="ui-field"
            />

            <div>
              <button
                type="button"
                onClick={() => s.setScratchpadOpen(!s.scratchpadOpen)}
                className="text-xs text-[var(--md-primary)] hover:underline cursor-pointer bg-transparent border-0 p-0"
              >
                {s.scratchpadOpen ? 'Hide Scratchpad (Esc)' : '+ Park stray thoughts locally'}
              </button>

              {s.scratchpadOpen && (
                <textarea
                  rows={3}
                  value={s.scratchpad}
                  onChange={(e) => s.setScratchpad(e.target.value)}
                  placeholder="Jot down distracting ideas here (saved strictly on device)..."
                  className="ui-field mt-2.5 text-xs sm:text-sm"
                />
              )}
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[var(--md-hairline)]">
              <div className="flex flex-wrap gap-2">
                {POMODORO_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    data-active={s.timerKind === 'focus' && s.timerTotalSec === p.min * 60}
                    onClick={() => s.startTimer('focus', p.min)}
                    className="ui-chip"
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

          <div className="ui-surface p-5 sm:p-6 space-y-3">
            <h2 className="ui-title">Focus Soundscapes</h2>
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
                  className={`text-left p-4 rounded-2xl border-0 cursor-pointer transition-colors ${
                    s.activeSceneId === item.id
                      ? 'bg-[var(--md-container)] text-[var(--md-on-container)]'
                      : 'bg-[var(--md-surface)] hover:bg-[var(--md-surface-high)] text-[var(--md-ink)]'
                  }`}
                >
                  <span className="text-xs font-medium block">{item.name}</span>
                  <span className="text-[11px] opacity-75">{item.desc}</span>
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
