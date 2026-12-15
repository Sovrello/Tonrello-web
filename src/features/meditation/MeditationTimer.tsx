import { useEffect, useRef, useState } from 'react';
import { pulseElement, runReducedMotionScope } from '../../lib/motion';

const presets = [5, 10, 15, 20, 30, 45];
const RING_RADIUS = 78;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function MeditationTimer() {
  const [minutes, setMinutes] = useState(10);
  const [seconds, setSeconds] = useState(10 * 60);
  const [active, setActive] = useState(false);

  const rootRef = useRef<HTMLElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const displayRef = useRef<HTMLDivElement>(null);
  const deadline = useRef<number | null>(null);

  const totalSeconds = minutes * 60;
  const progress = totalSeconds > 0 ? Math.max(0, Math.min(1, 1 - seconds / totalSeconds)) : 0;
  const targetOffset = RING_CIRCUMFERENCE * (1 - progress);

  useEffect(() => {
    if (!active) return;
    const tick = () => {
      if (deadline.current === null) return;
      const remaining = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) {
        deadline.current = null;
        setActive(false);
        pulseElement(displayRef.current, 1.05);
      }
    };
    const id = window.setInterval(tick, 200);
    tick();
    return () => window.clearInterval(id);
  }, [active]);

  useEffect(() => {
    return runReducedMotionScope(
      rootRef.current,
      ({ gsap }) => {
        if (ringRef.current) {
          gsap.to(ringRef.current, { strokeDashoffset: targetOffset, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
        }
      },
      ({ gsap }) => {
        if (ringRef.current) gsap.set(ringRef.current, { strokeDashoffset: targetOffset });
      },
    );
  }, [targetOffset]);

  useEffect(() => {
    return runReducedMotionScope(
      rootRef.current,
      ({ gsap }) => {
        if (!haloRef.current) return;
        if (active) {
          gsap.fromTo(
            haloRef.current,
            { scale: 0.92, opacity: 0.35 },
            { scale: 1.12, opacity: 0.78, duration: 4.5, repeat: -1, yoyo: true, ease: 'sine.inOut', overwrite: 'auto' },
          );
        } else {
          gsap.to(haloRef.current, { scale: 0.92, opacity: 0.25, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
        }
      },
      ({ gsap }) => {
        if (haloRef.current) gsap.set(haloRef.current, { scale: 0.96, opacity: active ? 0.55 : 0.25 });
      },
    );
  }, [active]);

  const choose = (duration: number) => {
    deadline.current = null;
    setActive(false);
    setMinutes(duration);
    setSeconds(duration * 60);
    pulseElement(displayRef.current, 1.04);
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
    pulseElement(displayRef.current, 0.97);
  };

  return (
    <section ref={rootRef} className="panel">
      <div className="timer-presets" aria-label="Session durations">
        {presets.map((duration) => (
          <button type="button" className="tool-button secondary" key={duration}
            aria-pressed={minutes === duration}
            onClick={() => choose(duration)}>
            {duration} min
          </button>
        ))}
      </div>
      <div className="timer-ring-wrap">
        <div ref={haloRef} className="meditation-halo" aria-hidden="true" />
        <svg className="timer-ring" viewBox="0 0 180 180" aria-hidden="true">
          <circle className="timer-ring-track" cx="90" cy="90" r={RING_RADIUS} />
          <circle ref={ringRef} className="timer-ring-progress" cx="90" cy="90" r={RING_RADIUS}
            strokeDasharray={RING_CIRCUMFERENCE} strokeDashoffset={RING_CIRCUMFERENCE} />
        </svg>
        <div ref={displayRef} className="timer-display" role="timer" aria-live="off">
          {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
        </div>
      </div>
      <div className="timer-actions">
        <button type="button" className="tool-button" onClick={toggle}>{active ? 'Pause' : seconds === 0 ? 'Restart' : 'Start session'}</button>
        <button type="button" className="tool-button secondary" onClick={reset}>Reset</button>
      </div>
      <p className="copy" role="status">{seconds === 0 ? 'Session complete.' : active ? 'Session in progress.' : 'Session paused.'}</p>
    </section>
  );
}
