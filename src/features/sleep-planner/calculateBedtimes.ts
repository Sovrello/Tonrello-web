export const SLEEP_DURATIONS = [9, 8.5, 8, 7.5, 7] as const;

export interface BedtimeSuggestion {
  duration: number;
  time: string;
}

/**
 * Computes suggested bedtimes for a target wake-up time and sleep-onset latency.
 * Wake time must be HH:MM (two digits each). Returns an empty array on invalid input.
 * Bedtimes wrap around midnight; latency is added on top of the sleep duration.
 */
export function calculateBedtimes(wake: string, latencyMinutes: number): BedtimeSuggestion[] {
  const match = /^(\d{2}):(\d{2})$/.exec(wake);
  if (!match) return [];
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return [];
  const wakeMinutes = hours * 60 + minutes;
  return SLEEP_DURATIONS.map((duration) => {
    const bedtime = (wakeMinutes - Math.round(duration * 60) - latencyMinutes + 1440) % 1440;
    return {
      duration,
      time: `${String(Math.floor(bedtime / 60)).padStart(2, '0')}:${String(bedtime % 60).padStart(2, '0')}`,
    };
  });
}
