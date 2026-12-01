import { describe, expect, it } from 'vitest';
import { createAmbientSnapshot } from './createAmbientSnapshot';

describe('createAmbientSnapshot', () => {
  it('creates a conservative ambient scene without entrainment or generative music', () => {
    const snapshot = createAmbientSnapshot(0.55);

    expect(snapshot.masterVolume).toBe(0.55);
    expect(snapshot.mode).toBe('off');
    expect(snapshot.entrainmentLevel).toBe(0);
    expect(snapshot.musicEnabled).toBe(false);
    expect(snapshot.nature.rain).toBeGreaterThan(0);
  });

  it('clamps invalid output levels to a safe range', () => {
    expect(createAmbientSnapshot(-2).masterVolume).toBe(0);
    expect(createAmbientSnapshot(2).masterVolume).toBe(1);
    expect(createAmbientSnapshot(Number.NaN).masterVolume).toBe(0.55);
  });
});
