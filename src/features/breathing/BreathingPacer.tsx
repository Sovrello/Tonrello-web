import { useEffect, useRef, useState } from 'react';
import { pulseElement, runReducedMotionScope } from '../../lib/motion';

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

  const rootRef = useRef<HTMLElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const deadline = useRef<number | null>(null);
  const phaseRef = useRef(0);

  const pattern = patterns[mode];
  const currentPhase = pattern.phases[phase];

  useEffect(() => {
    setActive(false);
    deadline.current = null;
    phaseRef.current = 0;
    setPhase(0);
    setRemaining(patterns[mode].phases[0].seconds);
    pulseElement(orbRef.current, 0.94);
  }, [mode]);

  useEffect(() => {
    if (!active) {
      deadline.current = null;
      return;
    }

    if (deadline.current === null) deadline.current = Date.now() + remaining * 1000;
    const tick = () => {
      const now = Date.now();
      let nextPhase = phaseRef.current;
      let nextDeadline = deadline.current ?? now;
      // Advance from absolute deadlines so background-tab throttling does not
      // accumulate interval drift or leave the pacer stuck in an expired phase.
      while (now >= nextDeadline) {
        nextPhase = (nextPhase + 1) % pattern.phases.length;
        nextDeadline += pattern.phases[nextPhase].seconds * 1000;
      }
      if (nextPhase !== phaseRef.current) {
        phaseRef.current = nextPhase;
        setPhase(nextPhase);
      }
      deadline.current = nextDeadline;
      setRemaining(Math.max(0, (nextDeadline - now) / 1000));
    };

    const id = window.setInterval(tick, 100);
    tick();
    return () => window.clearInterval(id);
  }, [active, pattern]);

  useEffect(() => {
    const prevIndex = (phase - 1 + pattern.phases.length) % pattern.phases.length;
    const prevLabel = pattern.phases[prevIndex].label;
    const total = currentPhase.seconds;
    const progress = total > 0 ? Math.max(0, Math.min(1, 1 - remaining / total)) : 0;
    const dur = Math.max(0.2, remaining);

    return runReducedMotionScope(
      rootRef.current,
      ({ gsap }) => {
        if (!orbRef.current || !ringRef.current) return;
        if (!active) {
          gsap.to(orbRef.current, { scale: 0.68, opacity: 0.72, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
          gsap.to(ringRef.current, { scale: 0.86, opacity: 0.35, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
          return;
        }

        if (currentPhase.label === 'Inhale') {
          const startOrb = 0.62 + 0.38 * progress;
          const startRing = 0.84 + 0.24 * progress;
          gsap.fromTo(orbRef.current, { scale: startOrb, opacity: 0.72 + 0.28 * progress }, { scale: 1, opacity: 1, duration: dur, ease: 'sine.inOut', overwrite: 'auto' });
          gsap.fromTo(ringRef.current, { scale: startRing, opacity: 0.45 + 0.4 * progress }, { scale: 1.08, opacity: 0.85, duration: dur, ease: 'sine.inOut', overwrite: 'auto' });
        } else if (currentPhase.label === 'Exhale') {
          const startOrb = 1 - 0.38 * progress;
          const startRing = 1.08 - 0.24 * progress;
          gsap.fromTo(orbRef.current, { scale: startOrb, opacity: 1 - 0.28 * progress }, { scale: 0.62, opacity: 0.72, duration: dur, ease: 'sine.inOut', overwrite: 'auto' });
          gsap.fromTo(ringRef.current, { scale: startRing, opacity: 0.85 - 0.4 * progress }, { scale: 0.84, opacity: 0.45, duration: dur, ease: 'sine.inOut', overwrite: 'auto' });
        } else {
          const heldFull = prevLabel === 'Inhale';
          const baseOrb = heldFull ? 1 : 0.62;
          const baseRing = heldFull ? 1.08 : 0.84;
          gsap.to(orbRef.current, { scale: baseOrb, opacity: heldFull ? 1 : 0.72, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
          gsap.fromTo(
            ringRef.current,
            { scale: baseRing, opacity: heldFull ? 0.82 : 0.45 },
            { scale: baseRing + 0.04, opacity: heldFull ? 0.95 : 0.58, duration: Math.max(0.8, dur * 0.5), repeat: -1, yoyo: true, ease: 'sine.inOut', overwrite: 'auto' },
          );
        }
      },
      ({ gsap }) => {
        if (!orbRef.current || !ringRef.current) return;
        const heldFull = currentPhase.label === 'Hold' && prevLabel === 'Inhale';
        const target = currentPhase.label === 'Inhale' || heldFull ? 0.92 : 0.72;
        gsap.set(orbRef.current, { scale: active ? target : 0.72, opacity: 0.9 });
        gsap.set(ringRef.current, { scale: 0.96, opacity: 0.55 });
      },
    );
  }, [active, phase, mode]);

  const reset = () => {
    setActive(false);
    deadline.current = null;
    phaseRef.current = 0;
    setPhase(0);
    setRemaining(pattern.phases[0].seconds);
    pulseElement(orbRef.current, 0.94);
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
    <section ref={rootRef} className="panel" style={{ textAlign: 'center' }}>
      <label>
        Pattern
        <select className="tool-input" value={mode} onChange={(event) => setMode(Number(event.target.value))}>
          {patterns.map((item, index) => <option value={index} key={item.name}>{item.name}</option>)}
        </select>
      </label>
      <div className="breath-stage" aria-hidden="true">
        <div ref={ringRef} className="breath-ring" />
        <div ref={orbRef} className="breath-orb" />
      </div>
      <div className="timer-display" style={{ fontSize: 48 }} aria-live="off">{currentPhase.label} · {Math.ceil(remaining)}s</div>
      <div className="timer-actions">
        <button type="button" className="tool-button" onClick={toggleActive}>{active ? 'Pause' : 'Start breathing'}</button>
        <button type="button" className="tool-button secondary" onClick={reset}>Reset</button>
      </div>
      <p className="copy" role="status">{active ? `${currentPhase.label} — follow at a comfortable pace.` : 'Paused. Resume when ready.'}</p>
      <p className="copy">Keep the pace comfortable. Stop if you feel dizzy or uncomfortable.</p>
    </section>
  );
}
