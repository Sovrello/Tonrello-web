import { POMODORO_PRESETS } from '../core/presets';
import { useTonrelloStore } from '../core/store';
import { EnsoRing } from '../components/EnsoRing';
import { VeilIcon } from '../components/Icons';
import { RouteKnowledge, type RouteEntry } from '../components/RouteKnowledge';

export function FocusView({ route }: { route: RouteEntry }) {
  const s = useTonrelloStore();

  const adjustMinutes = (delta: number) => {
    const curMin = Math.max(1, Math.round(s.timerRemainingSec / 60));
    const nextMin = Math.max(5, Math.min(120, curMin + delta));
    s.startTimer('focus', nextMin);
  };

  const launchFocusPreset = (sceneId: string) => {
    s.applyScene(sceneId);
    if (!s.isPlaying) void s.togglePlay();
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
          <EnsoRing mode="timer" size={244} />

          {s.timerAlertText && (
            <div
              role="status"
              className="px-4 py-2 rounded-full text-xs bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]"
            >
              {s.timerAlertText}
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={s.toggleTimerPause}
              className="zen-pill px-6 bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium"
            >
              {s.timerRunning ? 'Pause Block' : 'Start Block'}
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
        </div>

        {/* Intention Anchor + Block Presets + Focus Audio Stack */}
        <div className="space-y-5">
          <div className="zen-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="intention-input" className="text-sm font-medium text-[var(--ink-primary)]">
                Single-Task Intention Anchor
              </label>
              <button
                type="button"
                onClick={() => s.toggleVeil(true)}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--accent)] hover:underline"
              >
                <VeilIcon className="w-3.5 h-3.5" /> Study Veil (H)
              </button>
            </div>

            <input
              id="intention-input"
              type="text"
              value={s.intention}
              onChange={(e) => s.setIntention(e.target.value)}
              placeholder="e.g. Finish architecture draft without checking email"
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70"
            />

            <div className="space-y-2 pt-1">
              <p className="text-xs text-[var(--ink-muted)]">Select Block Duration</p>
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
            </div>
          </div>

          <div className="zen-card rounded-3xl p-5 sm:p-6 space-y-3">
            <h2 className="text-lg font-normal">Focus Audio Pairings</h2>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => launchFocusPreset('deep-focus')}
                className={`text-left p-3.5 rounded-2xl border ${
                  s.activeSceneId === 'deep-focus'
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                }`}
              >
                <span className="text-xs font-medium text-[var(--ink-primary)] block">
                  Beta Work Flow
                </span>
                <span className="text-[11px] text-[var(--ink-muted)]">16 Hz Hybrid + Rain</span>
              </button>

              <button
                type="button"
                onClick={() => launchFocusPreset('gamma-40')}
                className={`text-left p-3.5 rounded-2xl border ${
                  s.activeSceneId === 'gamma-40'
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                }`}
              >
                <span className="text-xs font-medium text-[var(--ink-primary)] block">
                  40 Hz Gamma Pink
                </span>
                <span className="text-[11px] text-[var(--ink-muted)]">40 Hz Modulated Pink</span>
              </button>

              <button
                type="button"
                onClick={() => launchFocusPreset('speech-shield')}
                className={`text-left p-3.5 rounded-2xl border ${
                  s.activeSceneId === 'speech-shield'
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                }`}
              >
                <span className="text-xs font-medium text-[var(--ink-primary)] block">
                  Speech Shield
                </span>
                <span className="text-[11px] text-[var(--ink-muted)]">300–3,400 Hz Masking</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <RouteKnowledge route={route} />
    </div>
  );
}
