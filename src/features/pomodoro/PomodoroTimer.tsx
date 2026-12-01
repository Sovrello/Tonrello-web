import { useEffect, useRef, useState } from 'react';

const presets = [
  { label: '25 / 5', work: 25, rest: 5 },
  { label: '50 / 10', work: 50, rest: 10 },
] as const;

export default function PomodoroTimer() {
  const [work, setWork] = useState(25);
  const [rest, setRest] = useState(5);
  const [isBreak, setIsBreak] = useState(false);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const deadline = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;

    const tick = () => {
      if (deadline.current === null) return;
      const remaining = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setSeconds(remaining);

      if (remaining === 0) {
        setRunning(false);
        deadline.current = null;
        const nextIsBreak = !isBreak;
        setIsBreak(nextIsBreak);
        setSeconds((nextIsBreak ? rest : work) * 60);
      }
    };

    const id = window.setInterval(tick, 200);
    tick();
    return () => window.clearInterval(id);
  }, [running, work, rest, isBreak]);

  const selectDurations = (nextWork: number, nextRest: number) => {
    setRunning(false);
    deadline.current = null;
    setWork(nextWork);
    setRest(nextRest);
    setIsBreak(false);
    setSeconds(nextWork * 60);
  };

  const toggleRunning = () => {
    if (running) {
      if (deadline.current !== null) {
        setSeconds(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)));
      }
      deadline.current = null;
      setRunning(false);
      return;
    }

    const duration = seconds === 0 ? (isBreak ? rest : work) * 60 : seconds;
    setSeconds(duration);
    deadline.current = Date.now() + duration * 1000;
    setRunning(true);
  };

  const reset = () => {
    deadline.current = null;
    setRunning(false);
    setSeconds((isBreak ? rest : work) * 60);
  };

  const switchPhase = () => {
    deadline.current = null;
    setRunning(false);
    const nextIsBreak = !isBreak;
    setIsBreak(nextIsBreak);
    setSeconds((nextIsBreak ? rest : work) * 60);
  };

  const format = (value: number) =>
    `${Math.floor(value / 60).toString().padStart(2, '0')}:${(value % 60).toString().padStart(2, '0')}`;

  return (
    <section className="panel" aria-label="Pomodoro timer">
      <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
        {presets.map((preset) => (
          <button className="tool-button secondary" key={preset.label} onClick={() => selectDurations(preset.work, preset.rest)}>
            {preset.label}
          </button>
        ))}
      </div>
      <div className="timer-display" role="timer" aria-live="off">{format(seconds)}</div>
      <p style={{ textAlign: 'center', color: 'var(--muted)' }}>
        {isBreak ? 'Break' : 'Focus session'} · {work} min focus / {rest} min break
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
        <button className="tool-button" onClick={toggleRunning}>{running ? 'Pause' : 'Start'}</button>
        <button className="tool-button secondary" onClick={reset}>Reset</button>
        <button className="tool-button secondary" onClick={switchPhase}>Switch phase</button>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 24, flexWrap: 'wrap' }}>
        <label>
          Focus minutes
          <input className="tool-input" type="number" min="1" max="180" value={work}
            onChange={(event) => selectDurations(Math.max(1, Math.min(180, Number(event.target.value) || 1)), rest)} />
        </label>
        <label>
          Break minutes
          <input className="tool-input" type="number" min="1" max="60" value={rest}
            onChange={(event) => selectDurations(work, Math.max(1, Math.min(60, Number(event.target.value) || 1)))} />
        </label>
      </div>
      <p className="copy" role="status">{seconds === 0 ? `${isBreak ? 'Break' : 'Focus'} finished. The next phase is ready.` : running ? 'Timer running.' : 'Timer paused.'}</p>
    </section>
  );
}
