import { useEffect, type ReactNode } from 'react';
import routesConfig from '../core/routes.json';
import { SCENES } from '../core/presets';
import { useTonrelloStore } from '../core/store';
import { formatClock } from './EnsoRing';
import {
  ExternalIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  SunIcon,
  VeilIcon,
  VolumeIcon,
} from './Icons';

export function Shell({ children }: { children: ReactNode }) {
  const theme = useTonrelloStore((s) => s.theme);
  const toggleTheme = useTonrelloStore((s) => s.toggleTheme);
  const currentPath = useTonrelloStore((s) => s.currentPath);
  const navigate = useTonrelloStore((s) => s.navigate);
  const isPlaying = useTonrelloStore((s) => s.isPlaying);
  const togglePlay = useTonrelloStore((s) => s.togglePlay);
  const muted = useTonrelloStore((s) => s.muted);
  const toggleMute = useTonrelloStore((s) => s.toggleMute);
  const audioInterrupted = useTonrelloStore((s) => s.audioInterrupted);
  const resumeInterruptedAudio = useTonrelloStore((s) => s.resumeInterruptedAudio);
  const activeSceneId = useTonrelloStore((s) => s.activeSceneId);
  const nightSafe = useTonrelloStore((s) => s.nightSafe);
  const patchAudio = useTonrelloStore((s) => s.patchAudio);
  const veilOpen = useTonrelloStore((s) => s.veilOpen);
  const toggleVeil = useTonrelloStore((s) => s.toggleVeil);
  const timerRunning = useTonrelloStore((s) => s.timerRunning);
  const timerRemainingSec = useTonrelloStore((s) => s.timerRemainingSec);
  const breathRunning = useTonrelloStore((s) => s.breathRunning);
  const toggleBreath = useTonrelloStore((s) => s.toggleBreath);
  const setScratchpadOpen = useTonrelloStore((s) => s.setScratchpadOpen);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === ' ') {
        if (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY') return;
        e.preventDefault();
        void togglePlay();
      } else if (key === 'h') {
        e.preventDefault();
        toggleVeil();
      } else if (key === 'f') {
        e.preventDefault();
        try {
          if (document.fullscreenElement) void document.exitFullscreen();
          else void document.documentElement.requestFullscreen();
        } catch {
          // Ignore unsupported fullscreen environments
        }
      } else if (key === 'l') {
        e.preventDefault();
        toggleTheme();
      } else if (key === 'm') {
        e.preventDefault();
        toggleMute();
      } else if (key === 'b') {
        e.preventDefault();
        navigate('/calm/hrv-breathing', true);
        toggleBreath(true);
      } else if (e.key === 'Escape') {
        if (veilOpen) toggleVeil(false);
        setScratchpadOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [veilOpen, togglePlay, toggleVeil, toggleTheme, toggleMute, navigate, toggleBreath, setScratchpadOpen]);

  const activeScene = SCENES.find((sc) => sc.id === activeSceneId) ?? SCENES[0];
  const navItems = [
    { label: 'Sanctuary', path: '/', active: currentPath === '/' || currentPath === '/speech-masking' || currentPath === '/brown-noise' },
    { label: 'Focus', path: '/focus', active: currentPath.startsWith('/focus') },
    { label: 'Calm', path: '/calm', active: currentPath.startsWith('/calm') },
  ];

  const statusText = timerRunning
    ? `${activeScene.name} · ${formatClock(timerRemainingSec)}`
    : breathRunning
      ? 'HRV Breath'
      : activeScene.name;

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Whisper-Quiet Top Header */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[color-mix(in_srgb,var(--md-bg)_82%,transparent)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/', true);
            }}
            className="inline-flex items-center gap-2.5 text-[var(--md-ink)] no-underline shrink-0"
          >
            <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
              <circle
                cx="18"
                cy="18"
                r="13"
                fill="none"
                stroke="var(--md-primary)"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeDasharray="71 12"
                transform="rotate(38 18 18)"
              />
              <circle cx="18" cy="18" r="1.8" fill="var(--md-ink)" opacity="0.8" />
            </svg>
            <span className="text-base font-medium tracking-tight">Tonrello</span>
          </a>

          <nav aria-label="Primary" className="ui-seg">
            {navItems.map((item) => (
              <a
                key={item.path}
                href={item.path}
                data-active={item.active}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path, true);
                }}
                className="ui-seg-item"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <a
              href={routesConfig.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Tonrello Science & DSP Docs"
              className="hidden md:inline-flex ui-chip bg-transparent px-3 text-xs"
            >
              Docs <ExternalIcon className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              title="Switch Theme (L)"
              aria-label={theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
              className="ui-chip bg-transparent w-11 px-0"
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-safe-dock">
        {children}

        {/* Quiet Editorial Footer */}
        <footer className="mt-20 pt-8 border-t border-[var(--md-hairline)] text-xs text-[var(--md-muted)] space-y-6">
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <p className="font-medium text-[var(--md-ink)] mb-1.5">Tonrello</p>
              <p>On-device Web Audio sanctuary. Zero accounts, zero ads, zero trackers.</p>
            </div>
            <div>
              <p className="font-medium text-[var(--md-ink)] mb-1.5">Spatial Channels</p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={routesConfig.channels.soverello.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--md-primary)] hover:underline"
                >
                  Soverello Focus <ExternalIcon className="w-3 h-3" />
                </a>
                <a
                  href={routesConfig.channels.nelvello.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--md-primary)] hover:underline"
                >
                  Nelvello Sleep <ExternalIcon className="w-3 h-3" />
                </a>
              </div>
            </div>
            <div>
              <p className="font-medium text-[var(--md-ink)] mb-1.5">Shortcuts &amp; Docs</p>
              <p className="mb-1.5">Space Play · H Veil · F Fullscreen · L Theme · M Mute</p>
              <a
                href={routesConfig.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--md-primary)] hover:underline"
              >
                tonrello.github.io <ExternalIcon className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {routesConfig.routes.map((r) => (
              <a
                key={r.path}
                href={r.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(r.path, true);
                }}
                className={`no-underline hover:text-[var(--md-ink)] ${
                  currentPath === r.path ? 'text-[var(--md-primary)] font-medium' : 'text-[var(--md-muted)]'
                }`}
              >
                {r.h1}
              </a>
            ))}
          </div>
        </footer>
      </main>

      {/* Calm Audio Interruption Recovery Bar */}
      {audioInterrupted && (
        <div className="fixed bottom-24 inset-x-0 z-40 flex justify-center px-4">
          <button
            type="button"
            onClick={() => void resumeInterruptedAudio()}
            className="ui-btn ui-btn-primary text-xs shadow-lg"
          >
            Audio paused by device — Tap to resume
          </button>
        </div>
      )}

      {/* Minimal Floating Glass Capsule Transport */}
      <aside
        aria-label="Audio transport"
        className="fixed bottom-0 sm:bottom-4 inset-x-0 z-40 px-3 sm:px-6 safe-bottom-bar pointer-events-none"
      >
        <div className="pointer-events-auto max-w-lg mx-auto rounded-full px-2 py-1.5 backdrop-blur-2xl bg-[color-mix(in_srgb,var(--md-surface)_88%,transparent)] border border-[var(--md-hairline)] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => void togglePlay()}
            aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
            className="ui-btn ui-btn-primary min-h-[40px] px-4 shrink-0"
          >
            {isPlaying ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <div className="min-w-0 flex-1 flex items-center gap-2 px-1">
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                isPlaying ? 'bg-[var(--md-primary)] animate-pulse' : 'bg-[var(--md-muted)]/40'
              }`}
            />
            <span className="text-xs sm:text-sm font-normal text-[var(--md-ink)] truncate tabular-nums">
              {statusText}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              title="Mute / Unmute (M)"
              data-active={muted}
              className="ui-chip min-h-[40px] w-10 px-0 bg-transparent"
            >
              <VolumeIcon />
            </button>

            <button
              type="button"
              onClick={() => patchAudio({ nightSafe: !nightSafe })}
              title="Night-Safe Warm Shelf"
              data-active={nightSafe}
              className="hidden sm:inline-flex ui-chip min-h-[40px] px-3 text-xs bg-transparent"
            >
              Warm
            </button>

            <button
              type="button"
              onClick={() => toggleVeil(true)}
              aria-label="Enter Zen Veil"
              title="Zen Veil (H)"
              className="ui-chip min-h-[40px] w-10 px-0 bg-transparent"
            >
              <VeilIcon />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
