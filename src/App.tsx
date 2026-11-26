import { useEffect } from 'react';
import routesConfig from './core/routes.json';
import { SCENES } from './core/presets';
import { useTonrelloStore } from './core/store';
import { Shell } from './components/Shell';
import { ZenVeil } from './components/ZenVeil';
import { EnsoRing } from './components/EnsoRing';
import { ExternalIcon } from './components/Icons';

export function App() {
  const currentPath = useTonrelloStore((s) => s.currentPath);
  const syncRouteFromLocation = useTonrelloStore((s) => s.syncRouteFromLocation);
  const activeSceneId = useTonrelloStore((s) => s.activeSceneId);
  const applyScene = useTonrelloStore((s) => s.applyScene);
  const isPlaying = useTonrelloStore((s) => s.isPlaying);
  const togglePlay = useTonrelloStore((s) => s.togglePlay);
  const timerRunning = useTonrelloStore((s) => s.timerRunning);
  const toggleTimerPause = useTonrelloStore((s) => s.toggleTimerPause);
  const startTimer = useTonrelloStore((s) => s.startTimer);

  useEffect(() => {
    const onPop = () => syncRouteFromLocation();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [syncRouteFromLocation]);

  const route =
    routesConfig.routes.find((r) => r.path === currentPath) ?? routesConfig.routes[0];

  const channel =
    route.channel === 'nelvello'
      ? routesConfig.channels.nelvello
      : routesConfig.channels.soverello;

  return (
    <Shell>
      <div className="space-y-8">
        <section className="space-y-3 max-w-2xl">
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent)] font-medium">
            On-Device Web Audio · Zero Accounts · Free Forever
          </p>
          <h1 className="text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">
            {route.h1}
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
            {route.subtitle}
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-[1.2fr_0.8fr] items-start">
          <div className="zen-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-normal">Quick Spatial &amp; Neural Scenes</h2>
              <span className="text-xs text-[var(--ink-muted)]">3rd-Order Ambisonics</span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {SCENES.map((scene) => {
                const selected = activeSceneId === scene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => {
                      applyScene(scene.id);
                      if (!isPlaying) void togglePlay();
                    }}
                    className={`text-left p-3.5 rounded-2xl border transition-colors ${
                      selected
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[var(--ink-primary)]">
                        {scene.name}
                      </span>
                      <span className="text-[11px] text-[var(--ink-muted)]">{scene.tag}</span>
                    </div>
                    <p className="text-xs text-[var(--ink-muted)] mt-1">{scene.aim}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="zen-card rounded-3xl p-5 sm:p-6 flex flex-col items-center gap-4">
            <EnsoRing mode={route.view === 'calm' ? 'breath' : 'timer'} size={212} compact />
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={toggleTimerPause}
                className="zen-pill px-4 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-primary)]"
              >
                {timerRunning ? 'Pause Timer' : 'Start Timer'}
              </button>
              <button
                type="button"
                onClick={() => startTimer('focus', 25)}
                className="zen-pill px-4 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-muted)]"
              >
                25m Pomodoro
              </button>
              <button
                type="button"
                onClick={() => startTimer('nsdr', 20)}
                className="zen-pill px-4 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-muted)]"
              >
                20m NSDR
              </button>
            </div>
          </div>
        </section>

        <section className="zen-surface rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-medium text-[var(--ink-primary)]">{channel.name} on YouTube</p>
            <p className="text-xs text-[var(--ink-muted)]">{channel.tagline}</p>
          </div>
          <a
            href={channel.url}
            target="_blank"
            rel="noopener noreferrer"
            className="zen-pill px-5 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-medium no-underline shrink-0"
          >
            Open {channel.name} <ExternalIcon className="w-3.5 h-3.5" />
          </a>
        </section>
      </div>

      <ZenVeil />
    </Shell>
  );
}

export default App;
