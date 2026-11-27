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

interface ShellProps {
  children: ReactNode;
}

export function Shell({ children }: ShellProps) {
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
  const masterVolume = useTonrelloStore((s) => s.masterVolume);
  const nightSafe = useTonrelloStore((s) => s.nightSafe);
  const patchAudio = useTonrelloStore((s) => s.patchAudio);
  const veilOpen = useTonrelloStore((s) => s.veilOpen);
  const toggleVeil = useTonrelloStore((s) => s.toggleVeil);
  const timerRunning = useTonrelloStore((s) => s.timerRunning);
  const timerRemainingSec = useTonrelloStore((s) => s.timerRemainingSec);
  const breathRunning = useTonrelloStore((s) => s.breathRunning);
  const toggleBreath = useTonrelloStore((s) => s.toggleBreath);
  const setScratchpadOpen = useTonrelloStore((s) => s.setScratchpadOpen);

  // Unified Desktop Keyboard Shortcut Suite (disabled inside text inputs)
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
          if (document.fullscreenElement) {
            void document.exitFullscreen();
          } else {
            void document.documentElement.requestFullscreen();
          }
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
      ? 'HRV Breath Session'
      : activeScene.name;

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Slim Top Navigation Bar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[color-mix(in_srgb,var(--bg-canvas)_86%,transparent)] border-b border-[var(--border-subtle)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/', true);
            }}
            className="inline-flex items-center gap-2 text-[var(--ink-primary)] no-underline shrink-0"
          >
            <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
              <circle
                cx="18"
                cy="18"
                r="13"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeDasharray="71 12"
                transform="rotate(38 18 18)"
              />
              <circle cx="18" cy="18" r="2.1" fill="var(--ink-primary)" opacity="0.85" />
            </svg>
            <span className="font-serif-zen text-lg tracking-tight">Tonrello</span>
          </a>

          <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-1.5 bg-[var(--bg-surface)] p-1 rounded-full border border-[var(--border-subtle)]">
            {navItems.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path, true);
                }}
                className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm rounded-full no-underline transition-colors ${
                  item.active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-medium'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <a
              href={routesConfig.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Open Tonrello Science & DSP Docs"
              className="hidden md:inline-flex zen-pill px-3 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] no-underline"
            >
              Docs <ExternalIcon className="w-3 h-3" />
            </a>
            <button
              type="button"
              onClick={() => toggleVeil(true)}
              title="Zen Veil (H)"
              className="zen-pill px-3 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
            >
              <VeilIcon />
              <span className="hidden sm:inline">Veil</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              title="Switch Theme (L)"
              aria-label={theme === 'dark' ? 'Switch to Washi Light theme' : 'Switch to Sumi Dark theme'}
              className="zen-pill w-11 px-0 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-safe-transport">
        {children}

        <footer className="mt-14 pt-8 border-t border-[var(--border-subtle)] text-xs text-[var(--ink-muted)] space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="font-medium text-[var(--ink-primary)] mb-1">Tonrello Ecosystem</p>
              <p>100% on-device Web Audio sanctuary. Zero logins, zero ads, zero trackers, free forever.</p>
            </div>
            <div>
              <p className="font-medium text-[var(--ink-primary)] mb-1">Long-Form Spatial Channels</p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={routesConfig.channels.soverello.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                >
                  Soverello Focus <ExternalIcon className="w-3 h-3" />
                </a>
                <a
                  href={routesConfig.channels.nelvello.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                >
                  Nelvello Sleep <ExternalIcon className="w-3 h-3" />
                </a>
              </div>
            </div>
            <div>
              <p className="font-medium text-[var(--ink-primary)] mb-1">Shortcuts &amp; Science Docs</p>
              <p className="mb-1">Space Play · H Veil · F Fullscreen · L Theme · M Mute · B Breath</p>
              <a
                href={routesConfig.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
              >
                tonrello.github.io <ExternalIcon className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-3 gap-y-1.5 pt-2">
            {routesConfig.routes.map((r) => (
              <a
                key={r.path}
                href={r.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(r.path, true);
                }}
                className={`no-underline hover:text-[var(--ink-primary)] ${
                  currentPath === r.path ? 'text-[var(--accent)] font-medium' : 'text-[var(--ink-muted)]'
                }`}
              >
                {r.h1}
              </a>
            ))}
          </div>
        </footer>
      </main>

      {/* Calm One-Tap Audio Interruption Recovery Bar (iOS/Android after phone calls) */}
      {audioInterrupted && (
        <div className="fixed bottom-20 inset-x-0 z-40 flex justify-center px-4">
          <button
            type="button"
            onClick={() => void resumeInterruptedAudio()}
            className="zen-pill px-5 bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-medium shadow-lg"
          >
            Audio paused by device — Tap to resume smoothly
          </button>
        </div>
      )}

      {/* Persistent Single-Thumb Mobile & Desktop Transport Bar */}
      <aside
        aria-label="Audio transport"
        className="fixed bottom-0 inset-x-0 z-40 safe-bottom-bar pt-2.5 px-3 sm:px-6 backdrop-blur-xl bg-[color-mix(in_srgb,var(--bg-elevated)_92%,transparent)] border-t border-[var(--border-subtle)]"
      >
        <div className="max-w-5xl mx-auto flex items-center gap-2.5 sm:gap-4">
          <button
            type="button"
            onClick={() => void togglePlay()}
            aria-label={isPlaying ? 'Pause audio studio' : 'Play audio studio'}
            className="zen-pill px-4 sm:px-5 bg-[var(--accent)] text-[var(--accent-ink)] font-medium text-sm shrink-0 shadow-sm"
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isPlaying ? 'bg-[var(--accent)] animate-pulse' : 'bg-[var(--ink-muted)]/40'
                }`}
              />
              <span className="text-xs sm:text-sm font-medium text-[var(--ink-primary)] truncate tabular-nums">
                {statusText}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute master volume' : 'Mute master volume'}
                title="Mute / Unmute (M)"
                className={`p-1 rounded ${muted ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'}`}
              >
                <VolumeIcon className="w-3.5 h-3.5" />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={muted ? 0 : masterVolume}
                onChange={(e) => patchAudio({ masterVolume: parseFloat(e.target.value), muted: false })}
                aria-label="Master volume"
                className="zen-slider max-w-[9.5rem] sm:max-w-[13rem]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => patchAudio({ nightSafe: !nightSafe })}
            className={`zen-pill px-3 text-xs border shrink-0 ${
              nightSafe
                ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
            }`}
          >
            Night Warm
          </button>

          <button
            type="button"
            onClick={() => toggleVeil(true)}
            aria-label="Enter Zen Veil"
            title="Zen Veil (H)"
            className="sm:hidden zen-pill w-11 px-0 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-primary)] shrink-0"
          >
            <VeilIcon />
          </button>
        </div>
      </aside>
    </div>
  );
}
