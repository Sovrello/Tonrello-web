import { useMemo, useState } from 'react';

const durations = [9, 8.5, 8, 7.5, 7];

export default function SleepPlanner() {
  const [wake, setWake] = useState('07:00');
  const [latency, setLatency] = useState(15);

  const suggestions = useMemo(() => {
    const match = /^(\d{2}):(\d{2})$/.exec(wake);
    if (!match) return [];
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (hours > 23 || minutes > 59) return [];
    const wakeMinutes = hours * 60 + minutes;
    return durations.map((duration) => {
      const bedtime = (wakeMinutes - Math.round(duration * 60) - latency + 1440) % 1440;
      return {
        duration,
        time: `${String(Math.floor(bedtime / 60)).padStart(2, '0')}:${String(bedtime % 60).padStart(2, '0')}`,
      };
    });
  }, [wake, latency]);

  return (
    <section className="panel">
      <label>
        Target wake-up
        <input className="tool-input" type="time" value={wake} onChange={(event) => setWake(event.target.value)} />
      </label>
      <label>
        Estimated time to fall asleep (minutes)
        <input className="tool-input" type="number" min="0" max="120" value={latency}
          onChange={(event) => setLatency(Math.max(0, Math.min(120, Number(event.target.value) || 0)))} />
      </label>
      <h2>Suggested bedtimes by sleep duration</h2>
      {suggestions.length > 0 ? (
        <div className="card-grid">
          {suggestions.map(({ duration, time }) => (
            <div className="product-card" key={duration}>
              <strong style={{ fontSize: 28 }}>{time}</strong>
              <p>{duration} hours of sleep</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="copy" role="status">Enter a valid wake-up time (HH:MM) to view bedtime estimates.</p>
      )}
      <p className="copy">Estimates include your sleep-onset allowance. Sleep needs vary; this planner does not assume fixed 90-minute cycles.</p>
    </section>
  );
}
