export type EntrainmentMode = 'off' | 'binaural' | 'isochronic' | 'hybrid';
export type NatureLayer = 'rain' | 'hearth' | 'wind' | 'coast';

export interface EngineSnapshot {
  masterVolume: number;
  muted?: boolean;
  nightSafe: boolean;
  ecoSpatial: boolean;
  livingDrift?: boolean;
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
  musicScale: 'hirajoshi' | 'pentatonic' | 'lydian' | 'drone';
  musicPace?: 'sparse' | 'balanced' | 'flowing';
  musicPad: boolean;
  musicPlucks: boolean;
  musicBowls: boolean;
  spatialRotation?: number;
  spatialMotion?: number;
  roomMix?: number;
}
