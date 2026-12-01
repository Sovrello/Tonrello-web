import { useEffect, useRef, useState } from 'react';

const patterns = [
  { name: 'Box breathing', phases: [{ label: 'Inhale', seconds: 4 }, { label: 'Hold', seconds: 4 }, { label: 'Exhale', seconds: 4 }, { label: 'Hold', seconds: 4 }] },
  { name: 'Slow breathing', phases: [{ label: 'Inhale', seconds: 5.5 }, { label: 'Exhale', seconds: 5.5 }] },
  { name: '4–7–8 breathing', phases: [{ label: 'Inhale', seconds: 4 }, { label: 'Hold', seconds: 7 }, { label: 'Exhale', seconds: 8 }] },
] as const;

export default function BreathingPacer() {
  const [mode, setMode] = useState(0);
  const [phase, setPhase] = useState(0);
  const [remaining, setRemaining] = useState<number>(patterns[0].phases[0].seconds);
  const [active, setActive] = useState(false);
  const deadline = useRef<number | null>(null);
  const pattern = patterns[mode];
  const currentPhase = pattern.phases[phase];

  useEffect(() => {
    setActive(false);
    deadline.current = null;
    setPhase(0);
    setRemaining(patterns[mode].phases[0].seconds);
  }, [mode]);

  useEffect(() => {
    if (!active) {
      deadline.current = null;
      return;
    }

    if (deadline.current === null) deadline.current = Date.now() + remaining * 1000;
    const tick = () => {
      const now = Date.now();
      let nextPhase = phase;
      let nextDeadline = deadline.current ?? now;
      // Advance from absolute deadlines so background-tab throttling does not
      // accumulate interval drift or leave the pacer stuck in an expired phase.
      while (now >= nextDeadline) {
        nextPhase = (nextPhase + 1) % pattern.phases.length;
        nextDeadline += pattern.phases[nextPhase].seconds * 1000;
      }
      if (nextPhase !== phase) setPhase(nextPhase);
      deadline.current = nextDeadline;
      setRemaining(Math.max(0, (nextDeadline - now) / 1000));
    };

    const id = window.setInterval(tick, 100);
    tick();
    return () => window.clearInterval(id);
  }, [active, phase, pattern, remaining]);

  const reset = () => {
    setActive(false);
    deadline.current = null;
    setPhase(0);
    setRemaining(pattern.phases[0].seconds);
  };

  const toggleActive = () => {
    if (active) {
      if (deadline.current !== null) {
        setRemaining(Math.max(0, (deadline.current - Date.now()) / 1000));
      }
      deadline.current = null;
      setActive(false);
      return;
    }
    deadline.current = Date.now() + remaining * 1000;
    setActive(true);
  };

  return (
    <section className="panel" style={{ textAlign: 'center' }}>
      <label>
        Pattern
        <select className="tool-input" value={mode} onChange={(event) => setMode(Number(event.target.value))}>
          {patterns.map((item, index) => <option value={index} key={item.name}>{item.name}</option>)}
        </select>
      </label>
      <div className="timer-display" style={{ fontSize: 48 }} aria-live="off">{currentPhase.label} · {Math.ceil(remaining)}s</div>
      <button className="tool-button" onClick={toggleActive}>{active ? 'Pause' : 'Start breathing'}</button>
      <button className="tool-button secondary" onClick={reset}>Reset</button>
      <p className="copy" role="status">{active ? 'Follow the current phase at a comfortable pace.' : 'Paused. Resume when ready.'}</p>
      <p className="copy">Keep the pace comfortable. Stop if you feel dizzy or uncomfortable.</p>
    </section>
  );
}
