import type { EntrainmentMode, NatureLayer } from '../audio/TonrelloEngine';
import type { MusicPace, MusicScale } from '../audio/GenerativeMusic';

export interface ScenePreset {
  id: string;
  name: string;
  aim: string;
  tag: 'Studio' | 'Focus' | 'Calm';
  mode: EntrainmentMode;
  carrierHz: number;
  beatHz: number;
  entrainmentLevel: number;
  pinkLevel: number;
  brownLevel: number;
  speechShield: number;
  gamma40: number;
  tide08: number;
  nature: Record<NatureLayer, number>;
  musicEnabled: boolean;
  musicLevel: number;
  musicScale: MusicScale;
  musicPace: MusicPace;
  livingDrift: boolean;
  nightSafe?: boolean;
}

export const SCENES: ScenePreset[] = [
  {
    id: 'sanctuary',
    name: 'Spatial Sanctuary',
    aim: 'Calm 3D nature & Alpha ease',
    tag: 'Studio',
    mode: 'hybrid',
    carrierHz: 210,
    beatHz: 10,
    entrainmentLevel: 0.25,
    pinkLevel: 0.22,
    brownLevel: 0.14,
    speechShield: 0,
    gamma40: 0,
    tide08: 0,
    nature: { rain: 0.45, hearth: 0.25, wind: 0.2, coast: 0 },
    musicEnabled: true,
    musicLevel: 0.38,
    musicScale: 'hirajoshi',
    musicPace: 'balanced',
    livingDrift: true,
  },
  {
    id: 'speech-shield',
    name: 'Speech & Chatter Shield',
    aim: 'Mask office & café voices (300–3,400 Hz)',
    tag: 'Focus',
    mode: 'isochronic',
    carrierHz: 240,
    beatHz: 16,
    entrainmentLevel: 0.18,
    pinkLevel: 0.72,
    brownLevel: 0.25,
    speechShield: 0.82,
    gamma40: 0,
    tide08: 0,
    nature: { rain: 0.35, hearth: 0, wind: 0.15, coast: 0 },
    musicEnabled: false,
    musicLevel: 0.2,
    musicScale: 'pentatonic',
    musicPace: 'sparse',
    livingDrift: true,
  },
  {
    id: 'brown-noise',
    name: 'Deep Brown Blanket',
    aim: 'Warm -6 dB/oct comfort & 0.8 Hz ocean tide',
    tag: 'Calm',
    mode: 'off',
    carrierHz: 180,
    beatHz: 6,
    entrainmentLevel: 0,
    pinkLevel: 0.08,
    brownLevel: 0.8,
    speechShield: 0,
    gamma40: 0,
    tide08: 0.55,
    nature: { rain: 0, hearth: 0.15, wind: 0, coast: 0.22 },
    musicEnabled: false,
    musicLevel: 0.15,
    musicScale: 'drone',
    musicPace: 'sparse',
    livingDrift: false,
    nightSafe: true,
  },
  {
    id: 'gamma-40',
    name: '40 Hz Gamma Focus',
    aim: 'Analytical coding & reading clarity',
    tag: 'Focus',
    mode: 'hybrid',
    carrierHz: 380,
    beatHz: 40,
    entrainmentLevel: 0.28,
    pinkLevel: 0.55,
    brownLevel: 0.12,
    speechShield: 0.18,
    gamma40: 0.75,
    tide08: 0,
    nature: { rain: 0.25, hearth: 0, wind: 0.15, coast: 0 },
    musicEnabled: true,
    musicLevel: 0.34,
    musicScale: 'lydian',
    musicPace: 'flowing',
    livingDrift: true,
  },
  {
    id: 'deep-focus',
    name: 'Deep Focus (SMR / Beta)',
    aim: 'Steady ADHD-friendly momentum',
    tag: 'Focus',
    mode: 'hybrid',
    carrierHz: 310,
    beatHz: 13.5,
    entrainmentLevel: 0.3,
    pinkLevel: 0.35,
    brownLevel: 0.2,
    speechShield: 0.25,
    gamma40: 0.25,
    tide08: 0,
    nature: { rain: 0.42, hearth: 0.2, wind: 0, coast: 0 },
    musicEnabled: true,
    musicLevel: 0.4,
    musicScale: 'pentatonic',
    musicPace: 'balanced',
    livingDrift: true,
  },
  {
    id: 'sleep-descent',
    name: 'Night Descent',
    aim: 'Alpha → 2 Hz Delta ramp + hearth warmth',
    tag: 'Calm',
    mode: 'binaural',
    carrierHz: 165,
    beatHz: 2.2,
    entrainmentLevel: 0.34,
    pinkLevel: 0.1,
    brownLevel: 0.65,
    speechShield: 0,
    gamma40: 0,
    tide08: 0.72,
    nature: { rain: 0.35, hearth: 0.35, wind: 0, coast: 0.3 },
    musicEnabled: true,
    musicLevel: 0.24,
    musicScale: 'drone',
    musicPace: 'sparse',
    livingDrift: false,
    nightSafe: true,
  },
  {
    id: 'nsdr-rest',
    name: 'NSDR / Coffee Nap',
    aim: '20-min Theta restoration + soft coast',
    tag: 'Calm',
    mode: 'binaural',
    carrierHz: 196,
    beatHz: 5.5,
    entrainmentLevel: 0.32,
    pinkLevel: 0.15,
    brownLevel: 0.3,
    speechShield: 0,
    gamma40: 0,
    tide08: 0.4,
    nature: { rain: 0.25, hearth: 0, wind: 0.18, coast: 0.45 },
    musicEnabled: true,
    musicLevel: 0.32,
    musicScale: 'hirajoshi',
    musicPace: 'sparse',
    livingDrift: true,
    nightSafe: true,
  },
];

export const WELCOME_CARDS = [
  {
    id: 'deep-work',
    title: 'Deep Work & Study',
    desc: '50/10 Pomodoro · SMR/40 Hz · 3D Rain',
    sceneId: 'deep-focus',
    targetPath: '/focus',
    action: 'focus50' as const,
  },
  {
    id: 'office-shield',
    title: 'Office Speech Shield',
    desc: '300–3,400 Hz Vocal Masking + Rain',
    sceneId: 'speech-shield',
    targetPath: '/speech-masking',
    action: 'audio' as const,
  },
  {
    id: 'nervous-reset',
    title: 'Nervous System Reset',
    desc: '2-Min Cyclic Sighing · 0.1 Hz HRV',
    sceneId: 'sanctuary',
    targetPath: '/calm/hrv-breathing',
    action: 'breath2' as const,
  },
  {
    id: 'sleep-nsdr',
    title: 'Sleep & NSDR Descent',
    desc: 'Alpha→Delta Ramp · 20m Nap Gentle Wake',
    sceneId: 'nsdr-rest',
    targetPath: '/calm/nsdr-coffee-nap',
    action: 'nsdr20' as const,
  },
];

export const ROUTE_TO_SCENE: Record<string, string> = {
  sanctuary: 'sanctuary',
  'speech-masking': 'speech-shield',
  'speech-shield': 'speech-shield',
  'brown-noise': 'brown-noise',
  pomodoro: 'deep-focus',
  'adhd-timer': 'deep-focus',
  'study-desk': 'sanctuary',
  'gamma-40': 'gamma-40',
  'calm-hub': 'sanctuary',
  'sleep-calc': 'sleep-descent',
  'nsdr-nap': 'nsdr-rest',
  'hrv-breath': 'sanctuary',
};

export interface BrainBand {
  id: string;
  label: string;
  hz: number;
  carrierHz: number;
  note: string;
}

export const BRAIN_BANDS: BrainBand[] = [
  { id: 'delta', label: 'Delta · 2.2 Hz', hz: 2.2, carrierHz: 165, note: 'Deep rest & slow-wave descent' },
  { id: 'theta', label: 'Theta · 5.5 Hz', hz: 5.5, carrierHz: 196, note: 'NSDR, meditation & quiet drift' },
  { id: 'alpha', label: 'Alpha · 10 Hz', hz: 10, carrierHz: 220, note: 'Relaxed reading & calm clarity' },
  { id: 'smr', label: 'SMR · 13.5 Hz', hz: 13.5, carrierHz: 280, note: 'Calm alert stillness & ADHD focus' },
  { id: 'beta', label: 'Beta · 16 Hz', hz: 16, carrierHz: 320, note: 'Active work & task initiation' },
  { id: 'gamma', label: 'Gamma · 40 Hz', hz: 40, carrierHz: 400, note: 'High-focus analytical precision' },
];

export type BreathProtocolId = 'hrv' | 'sigh' | '478' | 'box';

export interface BreathStep {
  label: 'Inhale' | 'Top-Off' | 'Hold' | 'Exhale';
  cue: 'inhale' | 'topoff' | 'hold' | 'exhale';
  sec: number;
  fromScale: number;
  toScale: number;
}

export interface BreathProtocol {
  id: BreathProtocolId;
  name: string;
  summary: string;
  steps: BreathStep[];
}

export const BREATH_PROTOCOLS: BreathProtocol[] = [
  {
    id: 'sigh',
    name: 'Cyclic Sighing',
    summary: 'Double nasal inhale (2.6s + 1.2s) · long 6.5s exhale',
    steps: [
      { label: 'Inhale', cue: 'inhale', sec: 2.6, fromScale: 0.62, toScale: 0.86 },
      { label: 'Top-Off', cue: 'topoff', sec: 1.2, fromScale: 0.86, toScale: 1.0 },
      { label: 'Exhale', cue: 'exhale', sec: 6.5, fromScale: 1.0, toScale: 0.62 },
    ],
  },
  {
    id: 'hrv',
    name: '0.1 Hz HRV Coherent',
    summary: '5.5s inhale · 5.5s exhale (~5.5 breaths/min)',
    steps: [
      { label: 'Inhale', cue: 'inhale', sec: 5.5, fromScale: 0.62, toScale: 1.0 },
      { label: 'Exhale', cue: 'exhale', sec: 5.5, fromScale: 1.0, toScale: 0.62 },
    ],
  },
  {
    id: '478',
    name: '4-7-8 Bedtime',
    summary: '4s inhale · 7s hold · 8s slow exhale',
    steps: [
      { label: 'Inhale', cue: 'inhale', sec: 4, fromScale: 0.62, toScale: 1.0 },
      { label: 'Hold', cue: 'hold', sec: 7, fromScale: 1.0, toScale: 1.0 },
      { label: 'Exhale', cue: 'exhale', sec: 8, fromScale: 1.0, toScale: 0.62 },
    ],
  },
  {
    id: 'box',
    name: 'Box Calm (4-4-4-4)',
    summary: '4s balanced inhale, hold, exhale & rest',
    steps: [
      { label: 'Inhale', cue: 'inhale', sec: 4, fromScale: 0.62, toScale: 1.0 },
      { label: 'Hold', cue: 'hold', sec: 4, fromScale: 1.0, toScale: 1.0 },
      { label: 'Exhale', cue: 'exhale', sec: 4, fromScale: 1.0, toScale: 0.62 },
      { label: 'Hold', cue: 'hold', sec: 4, fromScale: 0.62, toScale: 0.62 },
    ],
  },
];

export const POMODORO_PRESETS = [
  { label: '25 / 5 Pomodoro', min: 25, breakMin: 5 },
  { label: '50 / 10 Deep Work', min: 50, breakMin: 10 },
  { label: '90m Ultradian', min: 90, breakMin: 20 },
  { label: '5m Break', min: 5, breakMin: 0 },
];

export const REPLACEMENTS = [
  { category: 'Neural Focus & Generative Audio', paid: 'Brain.fm ($70/yr) · Endel ($90/yr)', tonrello: 'Phase-locked Hybrid + 40 Hz Pink + Harmonic Music ($0)' },
  { category: '3D Nature & Speech Masking', paid: 'Portal ($40/yr) · Noisli ($120/yr)', tonrello: '16-ch 3OA Nature + 300–3,400 Hz Speech Shield ($0)' },
  { category: 'ADHD Time-Timer & Study Desk', paid: 'Time Timer ($40) · Tiimo ($100/yr) · LifeAt ($96/yr)', tonrello: 'Shrinking Enso Arc + Task Anchor + Zen Veil ($0)' },
  { category: 'HRV Breathwork & Meditation', paid: 'Breathwrk ($60/yr) · Othership ($125+/yr) · Calm ($70/yr)', tonrello: '0.1 Hz HRV + Cyclic Sighing + 3D Interval Bowls ($0)' },
  { category: 'Sleep Cycles & NSDR Wake', paid: 'Sleep Cycle ($40/yr) · Rise ($70/yr) · Hatch ($170)', tonrello: '90-Min Cycle Calc + 20m NSDR + Gentle Harmonic Wake ($0)' },
];
