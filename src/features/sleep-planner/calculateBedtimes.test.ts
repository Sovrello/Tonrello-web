import { describe, expect, it } from 'vitest';
import { SLEEP_DURATIONS, calculateBedtimes } from './calculateBedtimes';

describe('calculateBedtimes', () => {
  it('computes bedtimes for a typical wake time', () => {
    const result = calculateBedtimes('07:00', 15);
    expect(result.map((r) => r.time)).toEqual(['21:45', '22:15', '22:45', '23:15', '23:45']);
    expect(result.map((r) => r.duration)).toEqual([9, 8.5, 8, 7.5, 7]);
  });

  it('handles bedtime wrap-around across midnight', () => {
    const result = calculateBedtimes('01:00', 15);
    expect(result.map((r) => r.time)).toEqual(['15:45', '16:15', '16:45', '17:15', '17:45']);
  });

  it('pads single-digit hours and minutes', () => {
    const result = calculateBedtimes('07:05', 0);
    expect(result[result.length - 1].time).toBe('00:05');
  });

  it('returns an empty list for an invalid wake time', () => {
    expect(calculateBedtimes('', 15)).toEqual([]);
    expect(calculateBedtimes('7:00', 15)).toEqual([]);
    expect(calculateBedtimes('07:5', 15)).toEqual([]);
  });

  it('rejects out-of-range hours and minutes', () => {
    expect(calculateBedtimes('25:00', 15)).toEqual([]);
    expect(calculateBedtimes('07:99', 15)).toEqual([]);
  });

  it('applies latency to every suggestion', () => {
    expect(calculateBedtimes('07:00', 0)[0].time).toBe('22:00');
    expect(calculateBedtimes('07:00', 15)[0].time).toBe('21:45');
  });

  it('exposes the duration list it maps from', () => {
    expect([...SLEEP_DURATIONS]).toEqual([9, 8.5, 8, 7.5, 7]);
  });
});
