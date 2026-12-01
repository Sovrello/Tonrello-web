import { useEffect, useState } from 'react';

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
  const pattern = patterns[mode];
  const currentPhase = pattern.phases[phase];

  useEffect(() => {
    setActive(false);
    setPhase(0);
    setRemaining(patterns[mode].phases[0].seconds);
  }, [mode]);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setRemaining((current) => {
        if (current <= 0.1) {
          const next = (phase + 1) % pattern.phases.length;
          setPhase(next);
          return pattern.phases[next].seconds;
        }
        return Math.max(0, current - 0.1);
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [active, phase, pattern]);

  const reset = () => {
    setActive(false);
    setPhase(0);
    setRemaining(pattern.phases[0].seconds);
  };

  return (
    <section className="panel" style={{ textAlign: 'center' }}>
      <label>
        Pattern
        <select className="tool-input" value={mode} onChange={(event) => setMode(Number(event.target.value))}>
          {patterns.map((item, index) => <option value={index} key={item.name}>{item.name}</option>)}
        </select>
      </label>
      <div className="timer-display" style={{ fontSize: 48 }}>{currentPhase.label} · {Math.ceil(remaining)}s</div>
      <button className="tool-button" onClick={() => setActive((value) => !value)}>{active ? 'Pause' : 'Start breathing'}</button>
      <button className="tool-button secondary" onClick={reset}>Reset</button>
      <p className="copy">Keep the pace comfortable. Stop if you feel dizzy or uncomfortable.</p>
    </section>
  );
}
