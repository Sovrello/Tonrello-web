import { useEffect, useRef, useState } from 'react';

const presets = [5, 10, 15, 20, 30, 45];

export default function MeditationTimer() {
  const [minutes, setMinutes] = useState(10);
  const [seconds, setSeconds] = useState(10 * 60);
  const [active, setActive] = useState(false);
  const deadline = useRef<number | null>(null);

  useEffect(() => {
    if (!active) return;
    const tick = () => {
      if (deadline.current === null) return;
      const remaining = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) {
        deadline.current = null;
        setActive(false);
      }
    };
    const id = window.setInterval(tick, 200);
    tick();
    return () => window.clearInterval(id);
  }, [active]);

  const choose = (duration: number) => {
    deadline.current = null;
    setActive(false);
    setMinutes(duration);
    setSeconds(duration * 60);
  };

  const toggle = () => {
    if (active) {
      if (deadline.current !== null) setSeconds(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)));
      deadline.current = null;
      setActive(false);
      return;
    }
    const duration = seconds === 0 ? minutes * 60 : seconds;
    setSeconds(duration);
    deadline.current = Date.now() + duration * 1000;
    setActive(true);
  };

  const reset = () => {
    deadline.current = null;
    setActive(false);
    setSeconds(minutes * 60);
  };

  return (
    <section className="panel">
      <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
        {presets.map((duration) => (
          <button className="tool-button secondary" key={duration} onClick={() => choose(duration)}>{duration} min</button>
        ))}
      </div>
      <div className="timer-display" role="timer" aria-live="off">
        {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
      </div>
      <div style={{ textAlign: 'center' }}>
        <button className="tool-button" onClick={toggle}>{active ? 'Pause' : seconds === 0 ? 'Restart' : 'Start session'}</button>
        <button className="tool-button secondary" onClick={reset}>Reset</button>
      </div>
      <p className="copy" role="status">{seconds === 0 ? 'Session complete.' : active ? 'Session in progress.' : 'Session paused.'}</p>
    </section>
  );
}
