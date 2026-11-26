import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import routesConfig from './routes.json';
import {
  tonrelloEngine,
  type EngineSnapshot,
  type EntrainmentMode,
  type NatureLayer,
} from '../audio/TonrelloEngine';
import type { MusicScale } from '../audio/GenerativeMusic';
import { ROUTE_TO_SCENE, SCENES, type BreathProtocolId } from './presets';

export type ThemeMode = 'dark' | 'light';
export type TimerKind = 'focus' | 'meditation' | 'nsdr' | 'sleep-fade';

export interface TonrelloState extends EngineSnapshot {
  theme: ThemeMode;
  currentPath: string;
  veilOpen: boolean;
  isPlaying: boolean;
  activeSceneId: string;
  intention: string;

  // Unified Session Timer (Focus / ADHD Arc / Meditation / NSDR / Sleep Fade)
  timerKind: TimerKind;
  timerTotalSec: number;
  timerRemainingSec: number;
  timerRunning: boolean;
  bowlIntervalMin: number;
  timerAlertText: string | null;

  // Breathwork Pacer
  breathProtocol: BreathProtocolId;
  breathRunning: boolean;
  breathAudioCues: boolean;

  // Actions
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  navigate: (path: string, syncPreset?: boolean) => void;
  syncRouteFromLocation: () => void;
  toggleVeil: (force?: boolean) => void;

  togglePlay: () => Promise<void>;
  applyScene: (sceneId: string) => void;
  patchAudio: (partial: Partial<EngineSnapshot>) => void;
  setNatureLevel: (layer: NatureLayer, val: number) => void;

  setIntention: (text: string) => void;
  startTimer: (kind: TimerKind, minutes: number, fadeSleepEntrainment?: boolean) => void;
  toggleTimerPause: () => void;
  resetTimer: () => void;
  setBowlIntervalMin: (min: number) => void;
  clearTimerAlert: () => void;

  setBreathProtocol: (id: BreathProtocolId) => void;
  toggleBreath: (force?: boolean) => void;
  setBreathAudioCues: (enabled: boolean) => void;
}

const VALID_PATHS = new Set(routesConfig.routes.map((r) => r.path));

function normalizePath(raw: string): string {
  const clean = (raw || '/').replace(/\/+$/, '') || '/';
  return VALID_PATHS.has(clean) ? clean : '/';
}

function getInitialTheme(): ThemeMode {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark') return attr;
  }
  return 'dark';
}

function applyThemeDom(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem('tonrello_theme', theme);
  } catch {
    // Ignore storage quota errors
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#F5F4EF' : '#0E1113');
}

function toSnapshot(s: TonrelloState): EngineSnapshot {
  return {
    masterVolume: s.masterVolume,
    nightSafe: s.nightSafe,
    ecoSpatial: s.ecoSpatial,
    mode: s.mode,
    carrierHz: s.carrierHz,
    beatHz: s.beatHz,
    entrainmentLevel: s.entrainmentLevel,
    pinkLevel: s.pinkLevel,
    brownLevel: s.brownLevel,
    speechShield: s.speechShield,
    gamma40: s.gamma40,
    tide08: s.tide08,
    nature: s.nature,
    musicEnabled: s.musicEnabled,
    musicLevel: s.musicLevel,
    musicScale: s.musicScale,
    musicPad: s.musicPad,
    musicPlucks: s.musicPlucks,
    musicBowls: s.musicBowls,
  };
}

let tickerId: number | null = null;

function syncTicker(running: boolean, tickFn: () => void): void {
  if (running && tickerId === null && typeof window !== 'undefined') {
    tickerId = window.setInterval(tickFn, 1000);
  } else if (!running && tickerId !== null && typeof window !== 'undefined') {
    window.clearInterval(tickerId);
    tickerId = null;
  }
}

const DEFAULT_SCENE = SCENES[0];

export const useTonrelloStore = create<TonrelloState>()(
  persist(
    (set, get) => {
      const tick = () => {
        const s = get();
        if (!s.timerRunning) {
          syncTicker(false, tick);
          return;
        }
        const next = Math.max(0, s.timerRemainingSec - 1);

        // Sleep fade-out attenuation during final 45 seconds
        if (s.timerKind === 'sleep-fade' && next === 45 && s.isPlaying) {
          tonrelloEngine.fadeOutMaster(45);
        }

        // Meditation interval singing bowls
        if (
          s.timerKind === 'meditation' &&
          s.bowlIntervalMin > 0 &&
          next > 0 &&
          next < s.timerTotalSec
        ) {
          const elapsed = s.timerTotalSec - next;
          if (elapsed % (s.bowlIntervalMin * 60) === 0) {
            tonrelloEngine.strikeBowl();
          }
        }

        if (next === 0) {
          syncTicker(false, tick);
          let alert = 'Focus block complete — take a breath.';
          if (s.timerKind === 'nsdr') {
            tonrelloEngine.triggerGentleWake();
            alert = 'NSDR complete — rising gently.';
          } else if (s.timerKind === 'meditation') {
            tonrelloEngine.strikeBowl();
            alert = 'Meditation sit complete.';
          } else if (s.timerKind === 'sleep-fade') {
            tonrelloEngine.pause();
            set({ isPlaying: false });
            alert = 'Sleep fade-out finished.';
          } else {
            tonrelloEngine.strikeBowl();
          }
          set({ timerRemainingSec: 0, timerRunning: false, timerAlertText: alert });
          return;
        }

        set({ timerRemainingSec: next });
      };

      return {
        theme: getInitialTheme(),
        currentPath: typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
        veilOpen: false,
        isPlaying: false,
        activeSceneId: DEFAULT_SCENE.id,
        intention: '',

        masterVolume: 0.72,
        nightSafe: false,
        ecoSpatial: false,
        mode: DEFAULT_SCENE.mode as EntrainmentMode,
        carrierHz: DEFAULT_SCENE.carrierHz,
        beatHz: DEFAULT_SCENE.beatHz,
        entrainmentLevel: DEFAULT_SCENE.entrainmentLevel,
        pinkLevel: DEFAULT_SCENE.pinkLevel,
        brownLevel: DEFAULT_SCENE.brownLevel,
        speechShield: DEFAULT_SCENE.speechShield,
        gamma40: DEFAULT_SCENE.gamma40,
        tide08: DEFAULT_SCENE.tide08,
        nature: { ...DEFAULT_SCENE.nature },
        musicEnabled: DEFAULT_SCENE.musicEnabled,
        musicLevel: DEFAULT_SCENE.musicLevel,
        musicScale: DEFAULT_SCENE.musicScale as MusicScale,
        musicPad: true,
        musicPlucks: true,
        musicBowls: true,

        timerKind: 'focus',
        timerTotalSec: 25 * 60,
        timerRemainingSec: 25 * 60,
        timerRunning: false,
        bowlIntervalMin: 5,
        timerAlertText: null,

        breathProtocol: 'hrv',
        breathRunning: false,
        breathAudioCues: true,

        setTheme: (theme) => {
          applyThemeDom(theme);
          set({ theme });
        },

        toggleTheme: () => {
          const next = get().theme === 'dark' ? 'light' : 'dark';
          applyThemeDom(next);
          set({ theme: next });
        },

        navigate: (path, syncPreset = true) => {
          const clean = normalizePath(path);
          if (typeof window !== 'undefined' && window.location.pathname !== clean) {
            window.history.pushState({}, '', clean);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          const route = routesConfig.routes.find((r) => r.path === clean);
          if (route && typeof document !== 'undefined') {
            document.title = route.title;
          }
          set({ currentPath: clean });
          if (syncPreset && route?.presetHint) {
            const mapped = ROUTE_TO_SCENE[route.presetHint];
            if (mapped) get().applyScene(mapped);
            if (route.presetHint === 'nsdr-nap') {
              set({ timerKind: 'nsdr', timerTotalSec: 20 * 60, timerRemainingSec: 20 * 60, timerRunning: false });
            } else if (route.presetHint === 'adhd-timer' || route.presetHint === 'pomodoro') {
              set({ timerKind: 'focus', timerTotalSec: 25 * 60, timerRemainingSec: 25 * 60, timerRunning: false });
            } else if (route.presetHint === 'hrv-breath') {
              set({ breathProtocol: 'hrv' });
            }
          }
        },

        syncRouteFromLocation: () => {
          if (typeof window === 'undefined') return;
          const clean = normalizePath(window.location.pathname);
          const route = routesConfig.routes.find((r) => r.path === clean);
          if (route && typeof document !== 'undefined') {
            document.title = route.title;
          }
          set({ currentPath: clean });
        },

        toggleVeil: (force) => {
          set((s) => ({ veilOpen: typeof force === 'boolean' ? force : !s.veilOpen }));
        },

        togglePlay: async () => {
          const s = get();
          if (s.isPlaying) {
            tonrelloEngine.pause();
            set({ isPlaying: false });
          } else {
            await tonrelloEngine.start(toSnapshot(s));
            set({ isPlaying: true });
          }
        },

        applyScene: (sceneId) => {
          const scene = SCENES.find((sc) => sc.id === sceneId);
          if (!scene) return;
          set((s) => ({
            activeSceneId: scene.id,
            mode: scene.mode,
            carrierHz: scene.carrierHz,
            beatHz: scene.beatHz,
            entrainmentLevel: scene.entrainmentLevel,
            pinkLevel: scene.pinkLevel,
            brownLevel: scene.brownLevel,
            speechShield: scene.speechShield,
            gamma40: scene.gamma40,
            tide08: scene.tide08,
            nature: { ...scene.nature },
            musicEnabled: scene.musicEnabled,
            musicLevel: scene.musicLevel,
            musicScale: scene.musicScale,
            nightSafe: scene.nightSafe ?? s.nightSafe,
          }));
          if (get().isPlaying) {
            tonrelloEngine.applySnapshot(toSnapshot(get()));
          }
        },

        patchAudio: (partial) => {
          set(partial);
          if (get().isPlaying) {
            tonrelloEngine.applySnapshot(toSnapshot(get()));
          }
        },

        setNatureLevel: (layer, val) => {
          set((s) => ({
            nature: { ...s.nature, [layer]: Math.max(0, Math.min(1, val)) },
          }));
          if (get().isPlaying) {
            tonrelloEngine.applySnapshot(toSnapshot(get()));
          }
        },

        setIntention: (text) => set({ intention: text.slice(0, 90) }),

        startTimer: (kind, minutes, fadeSleepEntrainment = false) => {
          const totalSec = Math.max(60, Math.round(minutes * 60));
          set({
            timerKind: kind,
            timerTotalSec: totalSec,
            timerRemainingSec: totalSec,
            timerRunning: true,
            timerAlertText: null,
          });
          if (fadeSleepEntrainment && get().isPlaying) {
            tonrelloEngine.startBeatRamp(Math.max(4, get().beatHz), 2.0, Math.min(totalSec, 600));
          }
          syncTicker(true, tick);
        },

        toggleTimerPause: () => {
          const next = !get().timerRunning;
          if (next && get().timerRemainingSec === 0) {
            set((s) => ({ timerRemainingSec: s.timerTotalSec, timerRunning: true, timerAlertText: null }));
          } else {
            set({ timerRunning: next, timerAlertText: null });
          }
          syncTicker(next, tick);
        },

        resetTimer: () => {
          syncTicker(false, tick);
          set((s) => ({
            timerRunning: false,
            timerRemainingSec: s.timerTotalSec,
            timerAlertText: null,
          }));
        },

        setBowlIntervalMin: (min) => set({ bowlIntervalMin: min }),
        clearTimerAlert: () => set({ timerAlertText: null }),

        setBreathProtocol: (id) => set({ breathProtocol: id }),
        toggleBreath: (force) =>
          set((s) => ({ breathRunning: typeof force === 'boolean' ? force : !s.breathRunning })),
        setBreathAudioCues: (enabled) => set({ breathAudioCues: enabled }),
      };
    },
    {
      name: 'tonrello_studio_v1',
      partialize: (s) => ({
        theme: s.theme,
        masterVolume: s.masterVolume,
        nightSafe: s.nightSafe,
        ecoSpatial: s.ecoSpatial,
        activeSceneId: s.activeSceneId,
        mode: s.mode,
        carrierHz: s.carrierHz,
        beatHz: s.beatHz,
        entrainmentLevel: s.entrainmentLevel,
        pinkLevel: s.pinkLevel,
        brownLevel: s.brownLevel,
        speechShield: s.speechShield,
        gamma40: s.gamma40,
        tide08: s.tide08,
        nature: s.nature,
        musicEnabled: s.musicEnabled,
        musicLevel: s.musicLevel,
        musicScale: s.musicScale,
        musicPad: s.musicPad,
        musicPlucks: s.musicPlucks,
        musicBowls: s.musicBowls,
        intention: s.intention,
        bowlIntervalMin: s.bowlIntervalMin,
        breathProtocol: s.breathProtocol,
        breathAudioCues: s.breathAudioCues,
      }),
    }
  )
);
