import { useEffect, useRef, useState } from 'react';

const presets = [
  { label: '25 / 5', work: 25, rest: 5 },
  { label: '50 / 10', work: 50, rest: 10 },
] as const;

export default function PomodoroTimer() {
  const [work, setWork] = useState(25);
  const [rest, setRest] = useState(5);
  const [draftWork, setDraftWork] = useState('25');
  const [draftRest, setDraftRest] = useState('5');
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
    setDraftWork(String(nextWork));
    setDraftRest(String(nextRest));
    setIsBreak(false);
    setSeconds(nextWork * 60);
  };

  const applyCustom = () => {
    const nextWork = Number(draftWork);
    const nextRest = Number(draftRest);
    if (!Number.isInteger(nextWork) || nextWork < 1 || nextWork > 180) return;
    if (!Number.isInteger(nextRest) || nextRest < 1 || nextRest > 60) return;
    selectDurations(nextWork, nextRest);
  };

  const customValid = Number.isInteger(Number(draftWork)) && Number(draftWork) >= 1 && Number(draftWork) <= 180
    && Number.isInteger(Number(draftRest)) && Number(draftRest) >= 1 && Number(draftRest) <= 60;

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
      <div className="timer-presets" aria-label="Timer presets">
        {presets.map((preset) => (
          <button type="button" className="tool-button secondary" key={preset.label}
            aria-pressed={work === preset.work && rest === preset.rest}
            onClick={() => selectDurations(preset.work, preset.rest)}>
            {preset.label}
          </button>
        ))}
      </div>
      <div className="timer-display" role="timer" aria-live="off">{format(seconds)}</div>
      <p className="timer-phase" aria-live="polite">
        {isBreak ? 'Break' : 'Focus session'} · {work} min focus / {rest} min break
      </p>
      <div className="timer-actions">
        <button type="button" className="tool-button" onClick={toggleRunning}>{running ? 'Pause' : 'Start'}</button>
        <button type="button" className="tool-button secondary" onClick={reset}>Reset</button>
        <button type="button" className="tool-button secondary" onClick={switchPhase}>Switch phase</button>
      </div>
      <div className="timer-custom">
        <label>
          Focus minutes
          <input className="tool-input" type="number" min="1" max="180" step="1" inputMode="numeric"
            value={draftWork} onChange={(event) => setDraftWork(event.currentTarget.value)} />
        </label>
        <label>
          Break minutes
          <input className="tool-input" type="number" min="1" max="60" step="1" inputMode="numeric"
            value={draftRest} onChange={(event) => setDraftRest(event.currentTarget.value)} />
        </label>
        <button type="button" className="tool-button secondary" onClick={applyCustom} disabled={!customValid}>
          Apply custom times
        </button>
      </div>
      <p className="copy" role="status">{seconds === 0 ? `${isBreak ? 'Break' : 'Focus'} finished. The next phase is ready.` : running ? 'Timer running.' : 'Timer paused.'}</p>
    </section>
  );
}
