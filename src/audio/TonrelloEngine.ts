import type { OmnitoneRenderer } from 'omnitone';
import { GenerativeMusic } from './GenerativeMusic';

import type { EngineSnapshot, NatureLayer } from './types';
export type { EngineSnapshot, EntrainmentMode, NatureLayer } from './types';

const NATURE_META: Record<NatureLayer, { mergerCh: number }> = {
  rain: { mergerCh: 0 },
  hearth: { mergerCh: 1 },
  wind: { mergerCh: 2 },
  coast: { mergerCh: 3 },
};

class TonrelloEngine {
  private ctx: AudioContext | null = null;
  private initPromise: Promise<void> | null = null;

  private synthNode: AudioWorkletNode | null = null;
  private hoaNode: AudioWorkletNode | null = null;
  private omnitone: OmnitoneRenderer | null = null;
  private hoaOrder: 1 | 3 = 3;
  private spatialBuildSeq = 0;

  private merger: ChannelMergerNode | null = null;
  private natureGains: Partial<Record<NatureLayer, GainNode>> = {};
  private cc0Loaded = new Set<NatureLayer>();
  private cc0Attempted = new Set<NatureLayer>();

  private nightShelf: BiquadFilterNode | null = null;
  private spatialDryGain: GainNode | null = null;
  private spatialWetGain: GainNode | null = null;
  private spatialWetConvolver: ConvolverNode | null = null;
  private masterGain: GainNode | null = null;
  private cueGain: GainNode | null = null;
  private music: GenerativeMusic | null = null;

  private wakeLock: WakeLockSentinel | null = null;
  private pauseSuspendTimer: number | null = null;
  private running = false;
  private lastSnapshot: EngineSnapshot | null = null;
  private listenersSetup = false;
  private interruptListener: ((interrupted: boolean) => void) | null = null;

  public setInterruptListener(cb: (interrupted: boolean) => void): void {
    this.interruptListener = cb;
  }

  private createEarlyReflectionsImpulse(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.45);
    const buf = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-(i / ctx.sampleRate) * 8.5) * 0.16;
      }
    }
    buf.getChannelData(0)[0] = 0.85;
    buf.getChannelData(1)[0] = 0.85;
    return buf;
  }

  private async ensureInitialized(ecoSpatial: boolean): Promise<void> {
    if (this.ctx && this.synthNode) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx({ latencyHint: 'playback' });
      this.ctx = ctx;

      await Promise.all([
        ctx.audioWorklet.addModule('/worklets/tonrello-synth.worklet.js'),
        ctx.audioWorklet.addModule('/worklets/hoa3-encoder.worklet.js'),
      ]);

      const shelf = ctx.createBiquadFilter();
      shelf.type = 'lowpass';
      shelf.frequency.value = 18000;
      shelf.Q.value = 0.55;
      this.nightShelf = shelf;

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -3;
      limiter.knee.value = 10;
      limiter.ratio.value = 8;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.15;

      const master = ctx.createGain();
      master.gain.value = 0;
      this.masterGain = master;

      shelf.connect(limiter).connect(master).connect(ctx.destination);

      const cue = ctx.createGain();
      cue.gain.value = 0.8;
      cue.connect(ctx.destination);
      this.cueGain = cue;

      const synth = new AudioWorkletNode(ctx, 'tonrello-synth', {
        numberOfInputs: 0,
        numberOfOutputs: 2,
        outputChannelCount: [2, 4],
      });
      this.synthNode = synth;
      synth.connect(shelf, 0);

      const merger = ctx.createChannelMerger(8);
      this.merger = merger;

      const splitter = ctx.createChannelSplitter(4);
      synth.connect(splitter, 1);

      (['rain', 'hearth', 'wind', 'coast'] as NatureLayer[]).forEach((layer, idx) => {
        const procGain = ctx.createGain();
        procGain.gain.value = 1;
        this.natureGains[layer] = procGain;
        splitter.connect(procGain, idx);
        procGain.connect(merger, 0, NATURE_META[layer].mergerCh);
      });

      this.music = new GenerativeMusic(ctx, merger, cue);
      this.hoaOrder = ecoSpatial ? 1 : 3;
      await this.buildSpatialRenderer(this.hoaOrder);
      this.setupLifecycleListeners();
    })().catch(async (error: unknown) => {
      // A rejected initialization must not poison every later playback attempt.
      const failedContext = this.ctx;
      this.ctx = null;
      this.synthNode = null;
      this.hoaNode = null;
      this.omnitone = null;
      this.merger = null;
      this.natureGains = {};
      this.nightShelf = null;
      this.spatialDryGain = null;
      this.spatialWetGain = null;
      this.spatialWetConvolver = null;
      this.masterGain = null;
      this.cueGain = null;
      this.music = null;
      this.listenersSetup = false;
      this.spatialBuildSeq = 0;
      this.initPromise = null;

      if (failedContext && failedContext.state !== 'closed') {
        try {
          await failedContext.close();
        } catch {
          // Preserve the original initialization error.
        }
      }
      throw error;
    });

    return this.initPromise;
  }

  private async buildSpatialRenderer(order: 1 | 3): Promise<void> {
    if (!this.ctx || !this.merger || !this.nightShelf) return;
    const seq = ++this.spatialBuildSeq;

    try {
      this.merger.disconnect();
    } catch {
      // No outgoing merger connections yet.
    }

    this.hoaNode?.disconnect();
    this.omnitone?.output.disconnect();
    this.spatialDryGain?.disconnect();
    this.spatialWetGain?.disconnect();
    this.spatialWetConvolver?.disconnect();

    const hoa = new AudioWorkletNode(this.ctx, 'hoa3-encoder', {
      numberOfInputs: 1,
      numberOfOutputs: 1,
      channelCount: 8,
      channelCountMode: 'explicit',
      channelInterpretation: 'discrete',
      outputChannelCount: [order === 1 ? 4 : 16],
      processorOptions: { order },
    });
    this.hoaNode = hoa;
    this.merger.connect(hoa);

    if (this.lastSnapshot) {
      hoa.port.postMessage({ livingDrift: this.lastSnapshot.livingDrift ?? true, rotation: this.lastSnapshot.spatialRotation ?? 0, motionDepth: this.lastSnapshot.spatialMotion ?? 0.55 });
    }

    const drySum = this.ctx.createGain();
    const wetConv = this.ctx.createConvolver();
    wetConv.buffer = this.createEarlyReflectionsImpulse(this.ctx);
    const wetGain = this.ctx.createGain();
    const roomMix = this.lastSnapshot?.roomMix ?? 0.28;
    drySum.gain.value = 0.82 - roomMix * 0.18;
    wetGain.gain.value = roomMix * 0.42;
    this.spatialDryGain = drySum;
    this.spatialWetGain = wetGain;
    this.spatialWetConvolver = wetConv;

    drySum.connect(this.nightShelf);
    wetConv.connect(wetGain).connect(this.nightShelf);

    try {
      const mod = await import('omnitone');
      if (seq !== this.spatialBuildSeq || !this.ctx) {
        hoa.disconnect();
        drySum.disconnect();
        wetGain.disconnect();
        return;
      }
      const Omnitone = 'default' in mod ? mod.default : mod;
      const renderer =
        order === 1
          ? Omnitone.createFOARenderer(this.ctx)
          : Omnitone.createHOARenderer(this.ctx, { ambisonicOrder: 3 });

      await renderer.initialize();
      if (seq !== this.spatialBuildSeq) {
        renderer.output.disconnect();
        hoa.disconnect();
        drySum.disconnect();
        wetGain.disconnect();
        return;
      }
      hoa.connect(renderer.input);
      renderer.output.connect(drySum);
      renderer.output.connect(wetConv);
      this.omnitone = renderer;
    } catch {
      if (seq === this.spatialBuildSeq) {
        hoa.connect(drySum);
      } else {
        hoa.disconnect();
        drySum.disconnect();
        wetGain.disconnect();
      }
    }
  }

  private async tryLazyLoadCC0(layer: NatureLayer, gainLevel: number): Promise<void> {
    if (!this.ctx || !this.merger || gainLevel <= 0.01) return;
    if (this.cc0Loaded.has(layer) || this.cc0Attempted.has(layer)) return;
    this.cc0Attempted.add(layer);

    for (const ext of ['webm', 'mp3']) {
      try {
        const res = await fetch(`/audio/${layer}.${ext}`);
        const ctype = res.headers.get('content-type') || '';
        if (!res.ok || !ctype.startsWith('audio/')) continue;

        const buf = await this.ctx.decodeAudioData(await res.arrayBuffer());
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        const cc0Gain = this.ctx.createGain();
        cc0Gain.gain.value = 0;
        src.connect(cc0Gain).connect(this.merger, 0, NATURE_META[layer].mergerCh);
        src.start();

        const now = this.ctx.currentTime;
        cc0Gain.gain.setTargetAtTime(gainLevel * 0.72, now, 1.2);
        const procGain = this.natureGains[layer];
        if (procGain) procGain.gain.setTargetAtTime(0.08, now, 1.2);

        this.cc0Loaded.add(layer);
        return;
      } catch {
        // Keep instant procedural synthesis active if optional CC0 asset is absent
      }
    }
  }

  private cancelPendingSuspend(): void {
    if (this.pauseSuspendTimer !== null) {
      window.clearTimeout(this.pauseSuspendTimer);
      this.pauseSuspendTimer = null;
    }
  }

  public async start(snapshot: EngineSnapshot): Promise<void> {
    this.cancelPendingSuspend();
    this.lastSnapshot = snapshot;
    await this.ensureInitialized(snapshot.ecoSpatial);
    if (!this.ctx || !this.masterGain) return;

    if (this.ctx.state !== 'running') {
      await this.ctx.resume();
    }

    this.running = true;
    this.interruptListener?.(false);
    this.applySnapshot(snapshot);
    const targetGain = snapshot.muted ? 0 : snapshot.masterVolume;
    this.masterGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.2);

    this.updateMediaSession(true);
    void this.acquireWakeLock();
  }

  public pause(): void {
    this.running = false;
    this.interruptListener?.(false);
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    }
    this.music?.stop();
    this.updateMediaSession(false);
    this.releaseWakeLock();

    this.cancelPendingSuspend();
    this.pauseSuspendTimer = window.setTimeout(() => {
      if (!this.running && this.ctx?.state === 'running') {
        void this.ctx.suspend();
      }
    }, 380);
  }

  public async sleepSuspend(): Promise<void> {
    this.pause();
    this.cancelPendingSuspend();
    if (this.ctx && this.ctx.state === 'running') {
      await this.ctx.suspend();
    }
  }

  public applySnapshot(s: EngineSnapshot): void {
    this.lastSnapshot = s;
    if (!this.ctx || !this.synthNode) return;

    const now = this.ctx.currentTime;

    if (this.masterGain && this.running) {
      const target = s.muted ? 0 : s.masterVolume;
      this.masterGain.gain.setTargetAtTime(target, now, 0.12);
    }
    if (this.cueGain) {
      this.cueGain.gain.setTargetAtTime(
        s.muted ? 0 : Math.max(0.25, s.masterVolume),
        now,
        0.05,
      );
    }

    if (this.nightShelf) {
      this.nightShelf.frequency.setTargetAtTime(s.nightSafe ? 2600 : 18000, now, 0.15);
    }
    const roomMix = Math.max(0, Math.min(1, s.roomMix ?? 0.28));
    this.spatialDryGain?.gain.setTargetAtTime(0.82 - roomMix * 0.18, now, 0.2);
    this.spatialWetGain?.gain.setTargetAtTime(roomMix * 0.42, now, 0.2);
    this.hoaNode?.port.postMessage({ livingDrift: s.livingDrift ?? true, rotation: s.spatialRotation ?? 0, motionDepth: s.spatialMotion ?? 0.55 });

    const desiredOrder: 1 | 3 = s.ecoSpatial ? 1 : 3;
    if (desiredOrder !== this.hoaOrder) {
      this.hoaOrder = desiredOrder;
      void this.buildSpatialRenderer(desiredOrder);
    }

    this.synthNode.port.postMessage({
      type: 'params',
      payload: {
        mode: s.mode,
        carrierHz: s.carrierHz,
        beatHz: s.beatHz,
        entrainment: s.entrainmentLevel,
        pink: s.pinkLevel,
        brown: s.brownLevel,
        speechShield: s.speechShield,
        gamma40: s.gamma40,
        tide08: s.tide08,
        rain: s.nature.rain,
        hearth: s.nature.hearth,
        wind: s.nature.wind,
        coast: s.nature.coast,
      },
    });

    (['rain', 'hearth', 'wind', 'coast'] as NatureLayer[]).forEach((layer) => {
      if (s.nature[layer] > 0.01) {
        void this.tryLazyLoadCC0(layer, s.nature[layer]);
      }
    });

    this.music?.update({
      enabled: s.musicEnabled && this.running,
      level: s.musicLevel,
      scale: s.musicScale,
      pace: s.musicPace ?? 'balanced',
      pad: s.musicPad,
      plucks: s.musicPlucks,
      bowls: s.musicBowls,
      carrierHz: s.carrierHz,
    });
  }

  public startBeatRamp(fromHz: number, toHz: number, durationSec: number): void {
    this.synthNode?.port.postMessage({
      type: 'ramp',
      payload: { fromHz, toHz, durationSec },
    });
  }

  private async runCue(cb: () => void): Promise<void> {
    this.cancelPendingSuspend();
    await this.ensureInitialized(this.lastSnapshot?.ecoSpatial ?? false);
    if (!this.ctx) return;
    if (this.ctx.state !== 'running') {
      await this.ctx.resume();
    }
    cb();
  }

  public strikeBowl(): void {
    void this.runCue(() => this.music?.scheduleBowl(undefined, 0.35, true));
  }

  public triggerBreathCue(cue: 'inhale' | 'topoff' | 'hold' | 'exhale'): void {
    if (this.ctx?.state === 'running') this.music?.triggerBreathCue(cue);
  }

  public triggerGentleWake(): void {
    void this.runCue(() => this.music?.triggerGentleWake());
  }

  public fadeOutMaster(durationSec: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + Math.max(1, durationSec));
  }

  public async recoverInterrupted(): Promise<void> {
    if (this.ctx && this.ctx.state !== 'running') {
      await this.ctx.resume();
    }
    if (this.ctx?.state === 'running') {
      this.interruptListener?.(false);
    }
  }

  private setupLifecycleListeners(): void {
    if (this.listenersSetup) return;
    this.listenersSetup = true;

    const tryResume = async () => {
      if (!this.running || !this.ctx || this.ctx.state === 'running') return;
      try {
        await this.ctx.resume();
        this.interruptListener?.((this.ctx.state as string) !== 'running');
      } catch {
        this.interruptListener?.(true);
      }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        void tryResume();
        if (this.running) void this.acquireWakeLock();
      }
    });

    if (this.ctx) {
      this.ctx.onstatechange = () => {
        if (!this.running || !this.ctx) return;
        const st = this.ctx.state as string;
        if (st === 'interrupted' || st === 'suspended') {
          this.interruptListener?.(true);
          void tryResume();
        } else if (st === 'running') {
          this.interruptListener?.(false);
        }
      };
    }
  }

  private updateMediaSession(playing: boolean): void {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: 'Tonrello Listening Sanctuary',
      artist: 'Generative audio and spatial sound',
      album: 'Tonrello',
    });
    navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';

    navigator.mediaSession.setActionHandler('play', () => {
      if (this.lastSnapshot) void this.start(this.lastSnapshot);
    });
    navigator.mediaSession.setActionHandler('pause', () => this.pause());
    navigator.mediaSession.setActionHandler('stop', () => this.pause());
  }

  private async acquireWakeLock(): Promise<void> {
    try {
      if ('wakeLock' in navigator && !this.wakeLock && document.visibilityState === 'visible') {
        this.wakeLock = await navigator.wakeLock.request('screen');
        this.wakeLock.addEventListener('release', () => {
          this.wakeLock = null;
        });
      }
    } catch {
      // Ignore when OS battery saver denies Wake Lock
    }
  }

  private releaseWakeLock(): void {
    if (this.wakeLock) {
      void this.wakeLock.release();
      this.wakeLock = null;
    }
  }
}

export const tonrelloEngine = new TonrelloEngine();
