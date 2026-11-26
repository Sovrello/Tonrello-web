import type { EntrainmentMode, NatureLayer } from '../audio/TonrelloEngine';
import type { MusicScale } from '../audio/GenerativeMusic';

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
  nightSafe?: boolean;
}

export const SCENES: ScenePreset[] = [
  {
    id: 'sanctuary',
    name: 'Spatial Sanctuary',
    aim: 'Calm balanced 3D nature & Alpha ease',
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
  },
  {
    id: 'speech-shield',
    name: 'Speech & Chatter Shield',
    aim: 'Mask open-office & café voices (300–3,400 Hz)',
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
  },
  {
    id: 'brown-noise',
    name: 'Deep Brown Noise',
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
  },
  {
    id: 'deep-focus',
    name: 'Beta Work Flow',
    aim: 'Steady ADHD-friendly momentum',
    tag: 'Focus',
    mode: 'hybrid',
    carrierHz: 320,
    beatHz: 16,
    entrainmentLevel: 0.32,
    pinkLevel: 0.35,
    brownLevel: 0.2,
    speechShield: 0.25,
    gamma40: 0.2,
    tide08: 0,
    nature: { rain: 0.4, hearth: 0.2, wind: 0, coast: 0 },
    musicEnabled: true,
    musicLevel: 0.42,
    musicScale: 'pentatonic',
  },
  {
    id: 'sleep-descent',
    name: 'Slow-Wave Sleep',
    aim: 'Alpha → Delta ramp + night-warm hearth',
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
    nightSafe: true,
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
    id: 'hrv',
    name: '0.1 Hz HRV Coherence',
    summary: '5.5s inhale · 5.5s exhale (~5.5 breaths/min resonance)',
    steps: [
      { label: 'Inhale', cue: 'inhale', sec: 5.5, fromScale: 0.62, toScale: 1.0 },
      { label: 'Exhale', cue: 'exhale', sec: 5.5, fromScale: 1.0, toScale: 0.62 },
    ],
  },
  {
    id: 'sigh',
    name: 'Stanford Cyclic Sighing',
    summary: 'Double nasal inhale (2.6s + 1.2s) · long 6.5s exhale',
    steps: [
      { label: 'Inhale', cue: 'inhale', sec: 2.6, fromScale: 0.62, toScale: 0.86 },
      { label: 'Top-Off', cue: 'topoff', sec: 1.2, fromScale: 0.86, toScale: 1.0 },
      { label: 'Exhale', cue: 'exhale', sec: 6.5, fromScale: 1.0, toScale: 0.62 },
    ],
  },
  {
    id: '478',
    name: '4-7-8 Wind Down',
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
  { label: '15m Sprint', min: 15 },
  { label: '25m Pomodoro', min: 25 },
  { label: '50m Deep Block', min: 50 },
  { label: '90m Ultradian', min: 90 },
  { label: '5m Break', min: 5 },
];

export const REPLACEMENTS = [
  { category: 'Neural Focus & Generative Audio', paid: 'Brain.fm ($70/yr) · Endel ($90/yr)', tonrello: 'Phase-locked Hybrid + 40 Hz Pink + Harmonic Music ($0)' },
  { category: '3D Nature & Speech Masking', paid: 'Portal ($40/yr) · Noisli ($120/yr)', tonrello: '16-ch 3OA Nature + 300–3,400 Hz Speech Shield ($0)' },
  { category: 'ADHD Time-Timer & Study Desk', paid: 'Time Timer ($40) · Tiimo ($100/yr) · LifeAt ($96/yr)', tonrello: 'Shrinking Enso Arc + Task Anchor + Zen Veil ($0)' },
  { category: 'HRV Breathwork & Meditation', paid: 'Breathwrk ($60/yr) · Othership ($125+/yr) · Calm ($70/yr)', tonrello: '0.1 Hz HRV + Cyclic Sighing + 3D Interval Bowls ($0)' },
  { category: 'Sleep Cycles & NSDR Wake', paid: 'Sleep Cycle ($40/yr) · Rise ($70/yr) · Hatch ($170)', tonrello: '90-Min Cycle Calc + 20m NSDR + Gentle Harmonic Wake ($0)' },
];
