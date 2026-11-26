import type { ReactNode } from 'react';
import routesConfig from '../core/routes.json';
import { SCENES } from '../core/presets';
import { useTonrelloStore } from '../core/store';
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
  const activeSceneId = useTonrelloStore((s) => s.activeSceneId);
  const masterVolume = useTonrelloStore((s) => s.masterVolume);
  const nightSafe = useTonrelloStore((s) => s.nightSafe);
  const patchAudio = useTonrelloStore((s) => s.patchAudio);
  const toggleVeil = useTonrelloStore((s) => s.toggleVeil);

  const activeScene = SCENES.find((sc) => sc.id === activeSceneId) ?? SCENES[0];
  const navItems = [
    { label: 'Studio', path: '/', active: currentPath === '/' || currentPath === '/speech-masking' || currentPath === '/brown-noise' },
    { label: 'Focus', path: '/focus', active: currentPath.startsWith('/focus') },
    { label: 'Calm', path: '/calm', active: currentPath.startsWith('/calm') },
  ];

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Top Sticky Studio Bar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[color-mix(in_srgb,var(--bg-canvas)_86%,transparent)] border-b border-[var(--border-subtle)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/', true);
            }}
            className="inline-flex items-center gap-2.5 text-[var(--ink-primary)] no-underline shrink-0"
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
            <button
              type="button"
              onClick={() => toggleVeil(true)}
              title="Enter Zen Veil (H)"
              className="zen-pill px-3 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
            >
              <VeilIcon />
              <span className="hidden sm:inline">Veil</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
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

        {/* Ecosystem & Direct Route Footer */}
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
              <p className="font-medium text-[var(--ink-primary)] mb-1">Science &amp; Open DSP Docs</p>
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

      {/* Persistent Single-Thumb Mobile & Desktop Transport Bar */}
      <aside
        aria-label="Audio transport"
        className="fixed bottom-0 inset-x-0 z-40 safe-bottom-bar pt-2.5 px-3 sm:px-6 backdrop-blur-xl bg-[color-mix(in_srgb,var(--bg-elevated)_92%,transparent)] border-t border-[var(--border-subtle)]"
      >
        <div className="max-w-5xl mx-auto flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => void togglePlay()}
            aria-label={isPlaying ? 'Pause audio studio' : 'Play audio studio'}
            className="zen-pill px-5 bg-[var(--accent)] text-[var(--accent-ink)] font-medium text-sm shrink-0 shadow-sm"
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
              <span className="text-sm font-medium text-[var(--ink-primary)] truncate">
                {activeScene.name}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <VolumeIcon className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={masterVolume}
                onChange={(e) => patchAudio({ masterVolume: parseFloat(e.target.value) })}
                aria-label="Master volume"
                className="zen-slider max-w-[11rem] sm:max-w-[14rem]"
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
        </div>
      </aside>
    </div>
  );
}
