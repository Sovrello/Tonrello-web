import type { EngineSnapshot } from '../../audio/TonrelloEngine';

/** Conservative default scene used by the first Astro listening-room island. */
export function createAmbientSnapshot(masterVolume: number): EngineSnapshot {
  const safeVolume = Number.isFinite(masterVolume)
    ? Math.max(0, Math.min(1, masterVolume))
    : 0.55;

  return {
    masterVolume: safeVolume,
    muted: false,
    nightSafe: false,
    ecoSpatial: false,
    livingDrift: true,
    mode: 'off',
    carrierHz: 220,
    beatHz: 10,
    entrainmentLevel: 0,
    pinkLevel: 0.16,
    brownLevel: 0.1,
    speechShield: 0,
    gamma40: 0,
    tide08: 0,
    nature: { rain: 0.42, hearth: 0, wind: 0.12, coast: 0 },
    musicEnabled: false,
    musicLevel: 0,
    musicScale: 'pentatonic',
    musicPace: 'sparse',
    musicPad: false,
    musicPlucks: false,
    musicBowls: false,
  };
}
