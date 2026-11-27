import routesConfig from '../core/routes.json';
import { POMODORO_PRESETS } from '../core/presets';
import { useTonrelloStore } from '../core/store';
import { EnsoRing } from '../components/EnsoRing';
import { ExternalIcon, VeilIcon } from '../components/Icons';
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
      <section className="space-y-2.5 max-w-2xl">
        <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent)] font-medium">
          ADHD Visual Time-Timer · Pomodoro &amp; Ultradian Desk
        </p>
        <h1 className="text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">{route.h1}</h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
          {route.subtitle}
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] items-start">
        {/* Visual Shrinking Enso Time-Timer */}
        <div className="zen-card rounded-3xl p-6 flex flex-col items-center gap-5">
          <div className="w-full flex items-center justify-end">
            <button
              type="button"
              onClick={() => s.setHideTimerDigits(!s.hideTimerDigits)}
              className="px-3 py-1 rounded-full text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              {s.hideTimerDigits ? 'Show MM:SS' : 'Pure Arc (Hide Digits)'}
            </button>
          </div>

          <EnsoRing mode="timer" size={244} hideDigits={s.hideTimerDigits} />

          {s.timerAlertText && (
            <div
              role="status"
              className="px-4 py-2 rounded-full text-xs bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] text-center"
            >
              {s.timerAlertText}
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={startSprint}
              className="zen-pill px-6 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium"
            >
              {s.timerRunning ? 'Pause Sprint' : 'Start Sprint'}
            </button>
            <button
              type="button"
              onClick={() => s.toggleVeil(true, 'focus')}
              className="zen-pill px-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--ink-primary)]"
            >
              <VeilIcon className="w-3.5 h-3.5" /> Study Desk (H)
            </button>
            <button
              type="button"
              onClick={s.resetTimer}
              className="zen-pill px-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--ink-muted)]"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => adjustMinutes(-5)}
              className="zen-pill px-3.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--ink-primary)]"
            >
              -5m
            </button>
            <button
              type="button"
              onClick={() => adjustMinutes(5)}
              className="zen-pill px-3.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--ink-primary)]"
            >
              +5m
            </button>
          </div>

          <a
            href={routesConfig.channels.soverello.url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full zen-pill px-4 bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent)] no-underline text-center"
          >
            Launch Soverello 50m Focus Playlist on YouTube <ExternalIcon className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Intention Anchor, Brain-Dump Scratchpad, Presets & Quick Acoustic Strip */}
        <div className="space-y-5">
          <div className="zen-card rounded-3xl p-5 sm:p-6 space-y-4">
            <label htmlFor="intention-input" className="text-sm font-medium text-[var(--ink-primary)] block">
              What is your one intention for this block?
            </label>

            <input
              id="intention-input"
              type="text"
              value={s.intention}
              onChange={(e) => s.setIntention(e.target.value)}
              placeholder="e.g. Complete the architecture review without opening tabs"
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70"
            />

            {/* Collapsible Local-Only Brain-Dump Scratchpad */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => s.setScratchpadOpen(!s.scratchpadOpen)}
                className="text-xs text-[var(--accent)] hover:underline"
              >
                {s.scratchpadOpen ? 'Hide Brain-Dump Scratchpad (Esc)' : 'Open Brain-Dump Scratchpad (catch stray thoughts locally)'}
              </button>

              {s.scratchpadOpen && (
                <textarea
                  rows={3}
                  value={s.scratchpad}
                  onChange={(e) => s.setScratchpad(e.target.value)}
                  placeholder="Park stray tasks or ideas here so you stay in flow (saved locally on device)..."
                  className="mt-2.5 w-full p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs sm:text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70"
                />
              )}
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex flex-wrap gap-2">
                {POMODORO_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => s.startTimer('focus', p.min)}
                    className={`zen-pill px-4 text-xs border ${
                      s.timerKind === 'focus' && s.timerTotalSec === p.min * 60
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-primary)]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-[var(--ink-muted)] cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={s.breathBreakAfterFocus}
                  onChange={(e) => s.setBreathBreakAfterFocus(e.target.checked)}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
                2-Min Cyclic Sighing Breath Reset when focus block finishes
              </label>
            </div>
          </div>

          <div className="zen-card rounded-3xl p-5 sm:p-6 space-y-3">
            <h2 className="text-lg font-normal">Quick Focus Acoustic Controls</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {[
                { id: 'gamma-40', name: '40 Hz Pink Shimmer', desc: 'Analytical clarity' },
                { id: 'deep-focus', name: 'SMR / Beta + 3OA Rain', desc: 'ADHD-friendly flow' },
                { id: 'speech-shield', name: 'Speech Shield', desc: '300–3,400 Hz vocal mask' },
                { id: 'brown-noise', name: 'Brown Blanket', desc: 'Warm -6 dB/oct comfort' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => launchFocusAudio(item.id)}
                  className={`text-left p-3.5 rounded-2xl border ${
                    s.activeSceneId === item.id
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                  }`}
                >
                  <span className="text-xs font-medium text-[var(--ink-primary)] block">
                    {item.name}
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)]">{item.desc}</span>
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
