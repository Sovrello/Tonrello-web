export type MusicScale = 'hirajoshi' | 'pentatonic' | 'lydian' | 'drone';
export type MusicPace = 'sparse' | 'balanced' | 'flowing';

export interface MusicConfig {
  enabled: boolean;
  level: number;
  scale: MusicScale;
  pace: MusicPace;
  pad: boolean;
  plucks: boolean;
  bowls: boolean;
  carrierHz: number;
}

const SCALES: Record<MusicScale, number[]> = {
  hirajoshi: [0, 2, 3, 7, 8, 12, 14, 15],
  pentatonic: [0, 2, 4, 7, 9, 12, 14, 16],
  lydian: [0, 2, 4, 6, 7, 9, 11, 12],
  drone: [0, 7, 12, 19],
};

function midiToHz(baseHz: number, semitones: number): number {
  return baseHz * Math.pow(2, semitones / 12);
}

export class GenerativeMusic {
  private ctx: AudioContext;
  private padL: GainNode;
  private padR: GainNode;
  private pluckOut: GainNode;
  private cueOut: GainNode;

  private timerId: number | null = null;
  private nextEventTime = 0;
  private nextBowlTime = 0;
  private padActiveUntil = 0;
  private step = 0;
  private phraseAnchor = 0;
  private readonly motif = [0, 2, 1, 3, 2, 4, 1, 0];

  private config: MusicConfig = {
    enabled: false,
    level: 0.4,
    scale: 'hirajoshi',
    pace: 'balanced',
    pad: true,
    plucks: true,
    bowls: true,
    carrierHz: 200,
  };

  constructor(ctx: AudioContext, merger: ChannelMergerNode, cueDestination?: AudioNode) {
    this.ctx = ctx;
    this.padL = ctx.createGain();
    this.padR = ctx.createGain();
    this.pluckOut = ctx.createGain();
    this.cueOut = ctx.createGain();

    this.padL.gain.value = 0.4;
    this.padR.gain.value = 0.4;
    this.pluckOut.gain.value = 0.4;

    this.padL.connect(merger, 0, 4);
    this.padR.connect(merger, 0, 5);
    this.pluckOut.connect(merger, 0, 6);
    if (cueDestination) {
      this.cueOut.connect(cueDestination);
    } else {
      this.cueOut.connect(merger, 0, 7);
    }
  }

  private getRootHz(): number {
    let root = this.config.carrierHz;
    while (root > 240) root *= 0.5;
    while (root < 110) root *= 2;
    return root;
  }

  public update(partial: Partial<MusicConfig>): void {
    const wasEnabled = this.config.enabled;
    Object.assign(this.config, partial);
    const now = this.ctx.currentTime;
    const gain = this.config.enabled ? Math.max(0, Math.min(1, this.config.level)) : 0;

    this.padL.gain.setTargetAtTime(gain, now, 0.22);
    this.padR.gain.setTargetAtTime(gain, now, 0.22);
    this.pluckOut.gain.setTargetAtTime(gain, now, 0.22);

    if (this.config.enabled) {
      if (this.timerId === null) {
        this.start();
      } else if (!wasEnabled) {
        this.nextEventTime = now + 0.15;
        this.nextBowlTime = now + 4.0;
        this.padActiveUntil = 0;
      }
    } else if (this.timerId !== null) {
      this.stop();
    }
  }

  public start(): void {
    if (!this.config.enabled || this.timerId !== null) return;
    const now = this.ctx.currentTime;
    this.nextEventTime = now + 0.15;
    this.nextBowlTime = now + 4.0;
    this.padActiveUntil = 0;

    this.timerId = window.setInterval(() => {
      if (!this.config.enabled || this.ctx.state !== 'running') return;
      const horizon = this.ctx.currentTime + 0.12;

      if (this.config.pad && this.ctx.currentTime + 0.5 >= this.padActiveUntil) {
        this.schedulePadChord(Math.max(this.ctx.currentTime + 0.05, this.padActiveUntil - 2.0));
      }

      const paceMult =
        this.config.pace === 'sparse' ? 1.85 : this.config.pace === 'flowing' ? 0.65 : 1.0;

      while (this.nextEventTime < horizon) {
        if (this.config.plucks) {
          this.schedulePluck(this.nextEventTime);
        }
        const baseSec = this.config.scale === 'drone' ? 3.2 : 1.35 + (this.step % 3) * 0.45;
        this.nextEventTime += baseSec * paceMult;
        this.step += 1;
      }

      if (this.config.bowls && this.nextBowlTime < horizon) {
        this.scheduleBowl(this.nextBowlTime, 0.28);
        this.nextBowlTime += (11.5 + (this.step % 4) * 2.5) * paceMult;
      }
    }, 25);
  }

  public stop(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private schedulePadChord(startTime: number): void {
    const dur = 9.0;
    this.padActiveUntil = startTime + dur;
    const root = this.getRootHz() * 0.5;
    const intervals = SCALES[this.config.scale];
    const third = intervals.find((n) => n >= 3 && n <= 5) ?? intervals[Math.min(2, intervals.length - 1)];
    const fifth = intervals.includes(7) ? 7 : intervals[intervals.length - 1];
    const voices = [
      { hz: root, out: this.padL, detune: -2, level: 0.12 },
      { hz: midiToHz(root, third), out: this.padR, detune: 2, level: 0.075 },
      { hz: midiToHz(root, fifth), out: this.padR, detune: -1, level: 0.065 },
      { hz: root * 2, out: this.padL, detune: 1, level: 0.035 },
    ];

    for (const v of voices) {
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(v.hz, startTime);
      osc.detune.setValueAtTime(v.detune, startTime);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(520, startTime);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(v.level, startTime + 2.8);
      env.gain.linearRampToValueAtTime(v.level * 0.78, startTime + dur - 2.4);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

      osc.connect(lp).connect(env).connect(v.out);
      osc.onended = () => {
        osc.disconnect();
        lp.disconnect();
        env.disconnect();
      };
      osc.start(startTime);
      osc.stop(startTime + dur + 0.05);
    }
  }

  private schedulePluck(time: number): void {
    const restChance = this.config.pace === 'sparse' ? 0.42 : this.config.pace === 'flowing' ? 0.1 : 0.24;
    if (Math.random() < restChance) return;
    const intervals = SCALES[this.config.scale];
    if (this.step % this.motif.length === 0) {
      const weights = [0.3, 0.22, 0.18, 0.14, 0.1, 0.06];
      const roll = Math.random();
      let cumulative = 0;
      this.phraseAnchor = 0;
      for (let i = 0; i < Math.min(weights.length, intervals.length); i++) {
        cumulative += weights[i];
        if (roll <= cumulative) { this.phraseAnchor = i; break; }
      }
    }
    const contour = this.motif[this.step % this.motif.length];
    const variation = Math.random() < 0.24 ? (Math.random() < 0.5 ? -1 : 1) : 0;
    const degreeIndex = (this.phraseAnchor + contour + variation + intervals.length) % intervals.length;
    const degree = intervals[degreeIndex];
    const hz = midiToHz(this.getRootHz(), degree + (Math.random() < 0.22 ? 12 : 0));

    const osc = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(hz, time);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(hz * 4.5, time);
    lp.frequency.exponentialRampToValueAtTime(Math.max(180, hz * 1.15), time + 1.8);

    env.gain.setValueAtTime(0.0001, time);
    const peak = 0.12 + Math.random() * 0.08;
    const duration = 1.8 + Math.random() * 1.2;
    env.gain.linearRampToValueAtTime(peak, time + 0.012 + Math.random() * 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(lp).connect(env).connect(this.pluckOut);
    osc.onended = () => {
      osc.disconnect();
      lp.disconnect();
      env.disconnect();
    };
    osc.start(time);
    osc.stop(time + 3.1);
  }

  public scheduleBowl(time = this.ctx.currentTime + 0.03, strength = 0.35, useCueBus = false): void {
    const base = this.getRootHz();
    const dest = useCueBus ? this.cueOut : this.pluckOut;
    const partials = [
      { ratio: 1.0, amp: 1.0, dur: 6.2 },
      { ratio: 2.756, amp: 0.32, dur: 3.4 },
      { ratio: 5.404, amp: 0.1, dur: 1.8 },
    ];
    for (const p of partials) {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * p.ratio, time);
      const peak = Math.max(0.001, strength * 0.24 * p.amp);
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(peak, time + 0.045);
      env.gain.exponentialRampToValueAtTime(0.0001, time + p.dur);
      osc.connect(env).connect(dest);
      osc.onended = () => {
        osc.disconnect();
        env.disconnect();
      };
      osc.start(time);
      osc.stop(time + p.dur + 0.05);
    }
  }

  public triggerBreathCue(cue: 'inhale' | 'topoff' | 'hold' | 'exhale'): void {
    if (this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + 0.015;
    const base = this.getRootHz();
    const ratio = cue === 'inhale' ? 1.5 : cue === 'topoff' ? 1.875 : cue === 'hold' ? 1.25 : 1.0;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base * ratio, now);
    if (cue === 'exhale') {
      osc.frequency.exponentialRampToValueAtTime(base * 0.75, now + 0.55);
    }
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.085, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    osc.connect(env).connect(this.cueOut);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.9);
  }

  public triggerGentleWake(): void {
    if (this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + 0.05;
    const root = this.getRootHz();
    [0, 4, 7, 12].forEach((semi, idx) => {
      const t = now + idx * 1.4;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToHz(root, semi), t);
      const peak = 0.07 + idx * 0.045;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(peak, t + 0.12);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
      osc.connect(env).connect(this.cueOut);
      osc.onended = () => {
        osc.disconnect();
        env.disconnect();
      };
      osc.start(t);
      osc.stop(t + 3.25);
    });
  }
}
