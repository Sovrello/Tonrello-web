import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import routesConfig from './routes.json';
import {
  tonrelloEngine,
  type EngineSnapshot,
  type EntrainmentMode,
  type NatureLayer,
} from '../audio/TonrelloEngine';
import type { MusicPace, MusicScale } from '../audio/GenerativeMusic';
import { ROUTE_TO_SCENE, SCENES, type BreathProtocolId } from './presets';

export type ThemeMode = 'dark' | 'light';
export type TimerKind = 'focus' | 'meditation' | 'nsdr' | 'sleep-fade';
export type EntStrength = 'subtle' | 'balanced' | 'deep';

const STRENGTH_GAIN: Record<EntStrength, number> = {
  subtle: 0.16,
  balanced: 0.28,
  deep: 0.42,
};

export interface TonrelloState extends EngineSnapshot {
  theme: ThemeMode;
  currentPath: string;
  veilOpen: boolean;
  veilKind: 'focus' | 'sleep';
  isPlaying: boolean;
  muted: boolean;
  audioInterrupted: boolean;
  activeSceneId: string;

  skipWelcome: boolean;
  welcomeDismissed: boolean;
  intention: string;
  scratchpad: string;
  scratchpadOpen: boolean;
  hideTimerDigits: boolean;
  breathBreakAfterFocus: boolean;
  entStrength: EntStrength;
  multiMinRamp: boolean;

  timerKind: TimerKind;
  timerTotalSec: number;
  timerRemainingSec: number;
  timerWarmupSec: number;
  timerRunning: boolean;
  bowlIntervalMin: number;
  timerAlertText: string | null;

  breathProtocol: BreathProtocolId;
  breathRunning: boolean;
  breathAudioCues: boolean;
  breathDurationMin: number;
  breathRemainingSec: number;

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  navigate: (path: string, syncPreset?: boolean) => void;
  syncRouteFromLocation: () => void;
  toggleVeil: (force?: boolean, kind?: 'focus' | 'sleep') => void;

  setSkipWelcome: (skip: boolean) => void;
  dismissWelcome: () => void;

  togglePlay: () => Promise<void>;
  toggleMute: () => void;
  setAudioInterrupted: (val: boolean) => void;
  resumeInterruptedAudio: () => Promise<void>;
  applyScene: (sceneId: string) => void;
  patchAudio: (partial: Partial<EngineSnapshot>) => void;
  setNatureLevel: (layer: NatureLayer, val: number) => void;
  setEntStrength: (strength: EntStrength) => void;
  setMultiMinRamp: (enabled: boolean) => void;

  setIntention: (text: string) => void;
  setScratchpad: (text: string) => void;
  setScratchpadOpen: (open: boolean) => void;
  setHideTimerDigits: (hide: boolean) => void;
  setBreathBreakAfterFocus: (enabled: boolean) => void;

  startTimer: (kind: TimerKind, minutes: number, fadeSleepEntrainment?: boolean) => void;
  toggleTimerPause: () => void;
  resetTimer: () => void;
  setBowlIntervalMin: (min: number) => void;
  clearTimerAlert: () => void;

  setBreathProtocol: (id: BreathProtocolId) => void;
  setBreathDurationMin: (min: number) => void;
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
    muted: s.muted,
    nightSafe: s.nightSafe,
    ecoSpatial: s.ecoSpatial,
    livingDrift: s.livingDrift,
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
    musicPace: s.musicPace,
    musicPad: s.musicPad,
    musicPlucks: s.musicPlucks,
    musicBowls: s.musicBowls,
  };
}

let tickerId: number | null = null;

function syncTicker(active: boolean, tickFn: () => void): void {
  if (active && tickerId === null && typeof window !== 'undefined') {
    tickerId = window.setInterval(tickFn, 1000);
  } else if (!active && tickerId !== null && typeof window !== 'undefined') {
    window.clearInterval(tickerId);
    tickerId = null;
  }
}

const DEFAULT_SCENE = SCENES[0];

export const useTonrelloStore = create<TonrelloState>()(
  persist(
    (set, get) => {
      tonrelloEngine.setInterruptListener((interrupted) => {
        set({ audioInterrupted: interrupted });
      });

      const tick = () => {
        const s = get();
        let anyActive = false;

        if (s.breathRunning && s.breathDurationMin > 0) {
          anyActive = true;
          const nextBreath = Math.max(0, s.breathRemainingSec - 1);
          if (nextBreath === 0) {
            tonrelloEngine.strikeBowl();
            set({
              breathRunning: false,
              breathRemainingSec: s.breathDurationMin * 60,
            });
          } else {
            set({ breathRemainingSec: nextBreath });
          }
        }

        if (s.timerRunning) {
          anyActive = true;
          if (s.timerWarmupSec > 0) {
            const nextWarm = s.timerWarmupSec - 1;
            if (nextWarm === 0) {
              tonrelloEngine.strikeBowl();
            }
            set({ timerWarmupSec: nextWarm });
          } else {
            const next = Math.max(0, s.timerRemainingSec - 1);

            // Guaranteed 3-minute smooth Sleep Fade-Out before AudioContext suspend
            const fadeWindowSec = Math.min(180, Math.floor(s.timerTotalSec * 0.5));
            if (s.timerKind === 'sleep-fade' && next === fadeWindowSec && s.isPlaying) {
              tonrelloEngine.fadeOutMaster(fadeWindowSec);
            }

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
              let alert = 'Focus block complete — take a breath.';
              if (s.timerKind === 'nsdr') {
                tonrelloEngine.triggerGentleWake();
                alert = 'NSDR complete — rising gently.';
              } else if (s.timerKind === 'meditation') {
                tonrelloEngine.strikeBowl();
                alert = 'Meditation sit complete.';
              } else if (s.timerKind === 'sleep-fade') {
                void tonrelloEngine.sleepSuspend();
                set({ isPlaying: false });
                alert = 'Sleep fade-out complete (AudioContext suspended).';
              } else {
                tonrelloEngine.strikeBowl();
                if (s.breathBreakAfterFocus) {
                  set({
                    breathProtocol: 'sigh',
                    breathDurationMin: 2,
                    breathRemainingSec: 120,
                    breathRunning: true,
                  });
                  alert = 'Focus block complete — 2-min Cyclic Sighing break started.';
                }
              }
              set({ timerRemainingSec: 0, timerRunning: false, timerAlertText: alert });
            } else {
              set({ timerRemainingSec: next });
            }
          }
        }

        const latest = get();
        syncTicker(latest.timerRunning || (latest.breathRunning && latest.breathDurationMin > 0), tick);
        if (!anyActive && !latest.timerRunning && !latest.breathRunning) {
          syncTicker(false, tick);
        }
      };

      return {
        theme: getInitialTheme(),
        currentPath: typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
        veilOpen: false,
        veilKind: 'focus',
        isPlaying: false,
        muted: false,
        audioInterrupted: false,
        activeSceneId: DEFAULT_SCENE.id,

        skipWelcome: false,
        welcomeDismissed: false,
        intention: '',
        scratchpad: '',
        scratchpadOpen: false,
        hideTimerDigits: false,
        breathBreakAfterFocus: false,
        entStrength: 'balanced',
        multiMinRamp: true,

        masterVolume: 0.72,
        nightSafe: false,
        ecoSpatial: false,
        livingDrift: DEFAULT_SCENE.livingDrift,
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
        musicPace: DEFAULT_SCENE.musicPace as MusicPace,
        musicPad: true,
        musicPlucks: true,
        musicBowls: true,

        timerKind: 'focus',
        timerTotalSec: 50 * 60,
        timerRemainingSec: 50 * 60,
        timerWarmupSec: 0,
        timerRunning: false,
        bowlIntervalMin: 5,
        timerAlertText: null,

        breathProtocol: 'sigh',
        breathRunning: false,
        breathAudioCues: true,
        breathDurationMin: 2,
        breathRemainingSec: 120,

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
              set({ timerKind: 'nsdr', timerTotalSec: 20 * 60, timerRemainingSec: 20 * 60, timerWarmupSec: 0, timerRunning: false });
            } else if (route.presetHint === 'adhd-timer' || route.presetHint === 'pomodoro') {
              set({ timerKind: 'focus', timerTotalSec: 25 * 60, timerRemainingSec: 25 * 60, timerWarmupSec: 0, timerRunning: false });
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

        toggleVeil: (force, kind) => {
          set((s) => {
            const open = typeof force === 'boolean' ? force : !s.veilOpen;
            const autoKind =
              kind ??
              (s.currentPath.startsWith('/calm') || s.timerKind === 'sleep-fade' || s.timerKind === 'meditation'
                ? 'sleep'
                : 'focus');
            return { veilOpen: open, veilKind: autoKind };
          });
        },

        setSkipWelcome: (skip) => set({ skipWelcome: skip }),
        dismissWelcome: () => set({ welcomeDismissed: true }),

        togglePlay: async () => {
          const s = get();
          if (s.isPlaying) {
            tonrelloEngine.pause();
            set({ isPlaying: false });
          } else {
            set({ welcomeDismissed: true });
            await tonrelloEngine.start(toSnapshot(s));
            set({ isPlaying: true });
          }
        },

        toggleMute: () => {
          set((s) => ({ muted: !s.muted }));
          if (get().isPlaying) tonrelloEngine.applySnapshot(toSnapshot(get()));
        },

        setAudioInterrupted: (val) => set({ audioInterrupted: val }),

        resumeInterruptedAudio: async () => {
          await tonrelloEngine.recoverInterrupted();
          if (get().isPlaying) tonrelloEngine.applySnapshot(toSnapshot(get()));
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
            musicPace: scene.musicPace,
            livingDrift: scene.livingDrift,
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

        setEntStrength: (strength) => {
          const lvl = STRENGTH_GAIN[strength];
          set({ entStrength: strength, entrainmentLevel: lvl });
          if (get().isPlaying) tonrelloEngine.applySnapshot(toSnapshot(get()));
        },

        setMultiMinRamp: (enabled) => {
          set({ multiMinRamp: enabled });
          if (enabled && get().isPlaying && get().mode !== 'off') {
            tonrelloEngine.startBeatRamp(Math.min(16, get().beatHz + 4), get().beatHz, 320);
          }
        },

        setIntention: (text) => set({ intention: text.slice(0, 90) }),
        setScratchpad: (text) => set({ scratchpad: text.slice(0, 2000) }),
        setScratchpadOpen: (open) => set({ scratchpadOpen: open }),
        setHideTimerDigits: (hide) => set({ hideTimerDigits: hide }),
        setBreathBreakAfterFocus: (enabled) => set({ breathBreakAfterFocus: enabled }),

        startTimer: (kind, minutes, fadeSleepEntrainment = false) => {
          const totalSec = Math.max(60, Math.round(minutes * 60));
          const warmup = kind === 'meditation' ? 15 : 0;
          set({
            timerKind: kind,
            timerTotalSec: totalSec,
            timerRemainingSec: totalSec,
            timerWarmupSec: warmup,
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
          syncTicker(next || get().breathRunning, tick);
        },

        resetTimer: () => {
          set((s) => ({
            timerRunning: false,
            timerWarmupSec: 0,
            timerRemainingSec: s.timerTotalSec,
            timerAlertText: null,
          }));
          if (!get().breathRunning) syncTicker(false, tick);
        },

        setBowlIntervalMin: (min) => set({ bowlIntervalMin: min }),
        clearTimerAlert: () => set({ timerAlertText: null }),

        setBreathProtocol: (id) => set({ breathProtocol: id }),
        setBreathDurationMin: (min) => set({ breathDurationMin: min, breathRemainingSec: min * 60 }),

        toggleBreath: (force) => {
          const next = typeof force === 'boolean' ? force : !get().breathRunning;
          set((s) => ({
            breathRunning: next,
            breathRemainingSec: next && s.breathRemainingSec <= 0 ? s.breathDurationMin * 60 : s.breathRemainingSec,
          }));
          syncTicker(get().timerRunning || (next && get().breathDurationMin > 0), tick);
        },

        setBreathAudioCues: (enabled) => set({ breathAudioCues: enabled }),
      };
    },
    {
      name: 'tonrello_studio_v1',
      partialize: (s) => ({
        theme: s.theme,
        skipWelcome: s.skipWelcome,
        masterVolume: s.masterVolume,
        nightSafe: s.nightSafe,
        ecoSpatial: s.ecoSpatial,
        livingDrift: s.livingDrift,
        activeSceneId: s.activeSceneId,
        mode: s.mode,
        carrierHz: s.carrierHz,
        beatHz: s.beatHz,
        entrainmentLevel: s.entrainmentLevel,
        entStrength: s.entStrength,
        multiMinRamp: s.multiMinRamp,
        pinkLevel: s.pinkLevel,
        brownLevel: s.brownLevel,
        speechShield: s.speechShield,
        gamma40: s.gamma40,
        tide08: s.tide08,
        nature: s.nature,
        musicEnabled: s.musicEnabled,
        musicLevel: s.musicLevel,
        musicScale: s.musicScale,
        musicPace: s.musicPace,
        musicPad: s.musicPad,
        musicPlucks: s.musicPlucks,
        musicBowls: s.musicBowls,
        intention: s.intention,
        scratchpad: s.scratchpad,
        hideTimerDigits: s.hideTimerDigits,
        breathBreakAfterFocus: s.breathBreakAfterFocus,
        bowlIntervalMin: s.bowlIntervalMin,
        breathProtocol: s.breathProtocol,
        breathAudioCues: s.breathAudioCues,
        breathDurationMin: s.breathDurationMin,
      }),
    }
  )
);
