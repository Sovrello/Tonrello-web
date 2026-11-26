const TWO_PI = Math.PI * 2;
const LUT_SIZE = 4096;
const LUT_MASK = LUT_SIZE - 1;

class TonrelloSynthProcessor extends AudioWorkletProcessor {
  constructor() {
    super();

    // Pre-allocated 4096-sample Sine LUT (zero Math.sin calls in audio thread)
    this.sinLut = new Float32Array(LUT_SIZE);
    for (let i = 0; i < LUT_SIZE; i++) {
      this.sinLut[i] = Math.sin((i / LUT_SIZE) * TWO_PI);
    }

    // f64 Phase accumulators
    this.phaseL = 0;
    this.phaseR = 0;
    this.phaseIso = 0;
    this.phaseGamma = 0;
    this.phaseTide = 0;
    this.phaseWindLfo = 0;
    this.phaseSurfLfo = 0;

    // PRNG xorshift32 state
    this.rng = 0x9e3779b9 | 0;

    // Pink & Brown noise filter states
    this.p0 = 0; this.p1 = 0; this.p2 = 0; this.p3 = 0; this.p4 = 0; this.p5 = 0; this.p6 = 0;
    this.brown = 0;

    // Speech Shield (300-3400 Hz) SVF bandpass states (L/R)
    this.svfLowL = 0; this.svfBandL = 0;
    this.svfLowR = 0; this.svfBandR = 0;

    // Procedural nature filter states (rain, hearth, wind, coast)
    this.rainLp = 0; this.rainHp = 0; this.rainPrev = 0;
    this.hearthLp = 0; this.hearthPop = 0;
    this.windLp = 0; this.windBp = 0;
    this.coastLp = 0;

    // Smoothed live parameters (prevents zipper clicks)
    this.mode = 0; // 0=off, 1=binaural, 2=isochronic, 3=hybrid
    this.carrierHz = 200;
    this.targetCarrierHz = 200;
    this.beatHz = 10;
    this.targetBeatHz = 10;
    this.rampActive = false;
    this.rampStartBeat = 10;
    this.rampEndBeat = 10;
    this.rampElapsed = 0;
    this.rampDurationSec = 0;

    this.cur = {
      entrainment: 0,
      pink: 0,
      brown: 0,
      speechShield: 0,
      gamma40: 0,
      tide08: 0,
      rain: 0,
      hearth: 0,
      wind: 0,
      coast: 0,
    };
    this.tgt = { ...this.cur };

    this.port.onmessage = (e) => {
      const msg = e.data;
      if (!msg) return;
      if (msg.type === 'params') {
        const p = msg.payload;
        if (p.mode !== undefined) {
          this.mode = p.mode === 'binaural' ? 1 : p.mode === 'isochronic' ? 2 : p.mode === 'hybrid' ? 3 : 0;
        }
        if (p.carrierHz !== undefined) this.targetCarrierHz = Math.max(60, Math.min(900, p.carrierHz));
        if (p.beatHz !== undefined) {
          this.targetBeatHz = Math.max(0.5, Math.min(60, p.beatHz));
          this.rampActive = false;
        }
        for (const k in this.tgt) {
          if (p[k] !== undefined) this.tgt[k] = Math.max(0, Math.min(1, p[k]));
        }
      } else if (msg.type === 'ramp') {
        const r = msg.payload;
        this.rampStartBeat = Math.max(0.5, Math.min(60, r.fromHz));
        this.rampEndBeat = Math.max(0.5, Math.min(60, r.toHz));
        this.rampDurationSec = Math.max(10, r.durationSec || 300);
        this.rampElapsed = 0;
        this.beatHz = this.rampStartBeat;
        this.targetBeatHz = this.rampStartBeat;
        this.rampActive = true;
      }
    };
  }

  lutSin(phaseNorm) {
    const idxF = (phaseNorm - Math.floor(phaseNorm)) * LUT_SIZE;
    const i0 = idxF | 0;
    const frac = idxF - i0;
    const s0 = this.sinLut[i0 & LUT_MASK];
    const s1 = this.sinLut[(i0 + 1) & LUT_MASK];
    return s0 + (s1 - s0) * frac;
  }

  white() {
    let x = this.rng;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.rng = x;
    return (x >>> 0) * 4.656612873077393e-10 - 1.0;
  }

  process(_inputs, outputs) {
    const stereoOut = outputs[0];
    const natureOut = outputs[1];
    if (!stereoOut || stereoOut.length < 2) return true;

    const outL = stereoOut[0];
    const outR = stereoOut[1];
    const nFrames = outL.length;
    const invSr = 1 / sampleRate;
    const slew = 0.0025;

    const rCh = natureOut && natureOut[0];
    const hCh = natureOut && natureOut[1];
    const wCh = natureOut && natureOut[2];
    const cCh = natureOut && natureOut[3];

    if (this.rampActive) {
      this.rampElapsed += nFrames * invSr;
      const t = Math.min(1, this.rampElapsed / this.rampDurationSec);
      this.targetBeatHz = this.rampStartBeat + (this.rampEndBeat - this.rampStartBeat) * t;
      if (t >= 1) this.rampActive = false;
    }

    // SVF constants for ~1.1kHz vocal-band Speech Shield (300-3400 Hz emphasis)
    const svfF = Math.min(0.45, 2 * Math.sin(Math.PI * (1100 * invSr)));
    const svfQ = 1.15;

    const cur = this.cur;
    const tgt = this.tgt;

    for (let i = 0; i < nFrames; i++) {
      this.carrierHz += (this.targetCarrierHz - this.carrierHz) * 0.0015;
      this.beatHz += (this.targetBeatHz - this.beatHz) * 0.0015;

      cur.entrainment += (tgt.entrainment - cur.entrainment) * slew;
      cur.pink += (tgt.pink - cur.pink) * slew;
      cur.brown += (tgt.brown - cur.brown) * slew;
      cur.speechShield += (tgt.speechShield - cur.speechShield) * slew;
      cur.gamma40 += (tgt.gamma40 - cur.gamma40) * slew;
      cur.tide08 += (tgt.tide08 - cur.tide08) * slew;
      cur.rain += (tgt.rain - cur.rain) * slew;
      cur.hearth += (tgt.hearth - cur.hearth) * slew;
      cur.wind += (tgt.wind - cur.wind) * slew;
      cur.coast += (tgt.coast - cur.coast) * slew;

      // --- 1. Precision Phase-Locked Entrainment ---
      let entL = 0;
      let entR = 0;
      if (this.mode !== 0 && cur.entrainment > 0.0002) {
        const halfBeat = this.mode === 2 ? 0 : this.beatHz * 0.5;
        const fL = this.carrierHz - halfBeat;
        const fR = this.carrierHz + halfBeat;

        this.phaseL += fL * invSr;
        this.phaseR += fR * invSr;
        this.phaseIso += this.beatHz * invSr;
        if (this.phaseL >= 1) this.phaseL -= 1;
        if (this.phaseR >= 1) this.phaseR -= 1;
        if (this.phaseIso >= 1) this.phaseIso -= 1;

        const oscL = this.lutSin(this.phaseL);
        const oscR = this.lutSin(this.phaseR);

        // Raised-cosine smooth envelope (0 -> 1 -> 0, zero click splatter)
        const cosEnv = 0.5 - 0.5 * this.lutSin(this.phaseIso + 0.25);

        if (this.mode === 1) {
          entL = oscL;
          entR = oscR;
        } else if (this.mode === 2) {
          const mono = oscL * cosEnv;
          entL = mono;
          entR = mono;
        } else {
          // Hybrid: stereo phase-locked offset + gentle 55% AM pulse
          const mod = 0.45 + 0.55 * cosEnv;
          entL = oscL * mod;
          entR = oscR * mod;
        }
        const entGain = cur.entrainment * 0.19;
        entL *= entGain;
        entR *= entGain;
      }

      // --- 2. Spectral Colored Noise + Modulators ---
      const wA = this.white();
      const wB = this.white();

      // Paul Kellet Pink Noise (-3 dB/oct)
      this.p0 = 0.99886 * this.p0 + wA * 0.0555179;
      this.p1 = 0.99332 * this.p1 + wA * 0.0750759;
      this.p2 = 0.96900 * this.p2 + wA * 0.1538520;
      this.p3 = 0.86650 * this.p3 + wA * 0.3104856;
      this.p4 = 0.55000 * this.p4 + wA * 0.5329522;
      this.p5 = -0.7616 * this.p5 - wA * 0.0168980;
      const pinkBase = (this.p0 + this.p1 + this.p2 + this.p3 + this.p4 + this.p5 + this.p6 + wA * 0.5362) * 0.11;
      this.p6 = wA * 0.115926;

      // Slight stereo decorrelation for spaciousness without phase smearing
      const pinkRBase = pinkBase * 0.88 + wB * 0.03;

      // Speech Shield (300-3400 Hz vocal intelligibility lift)
      this.svfLowL += svfF * this.svfBandL;
      const hpL = pinkBase - this.svfLowL - svfQ * this.svfBandL;
      this.svfBandL += svfF * hpL;

      this.svfLowR += svfF * this.svfBandR;
      const hpR = pinkRBase - this.svfLowR - svfQ * this.svfBandR;
      this.svfBandR += svfF * hpR;

      // 40 Hz Gamma soft shimmer embedded in Pink Noise
      this.phaseGamma += 40 * invSr;
      if (this.phaseGamma >= 1) this.phaseGamma -= 1;
      const gammaMod = 1 - cur.gamma40 * (0.28 * (0.5 - 0.5 * this.lutSin(this.phaseGamma + 0.25)));

      const pinkGain = cur.pink * 0.26 * gammaMod;
      const shieldMix = cur.speechShield * 1.35;
      const nPinkL = (pinkBase + this.svfBandL * shieldMix) * pinkGain;
      const nPinkR = (pinkRBase + this.svfBandR * shieldMix) * pinkGain;

      // Brown Noise (-6 dB/oct leaky integrator) + 0.8 Hz Slow-Wave Tide
      this.brown = (this.brown + wA * 0.022) * 0.996;
      if (this.brown > 1) this.brown = 1;
      else if (this.brown < -1) this.brown = -1;

      this.phaseTide += 0.14 * invSr; // Slow ~7s wave envelope modulated cleanly
      if (this.phaseTide >= 1) this.phaseTide -= 1;
      const tideEnv = 1 - cur.tide08 * (0.38 * (0.5 - 0.5 * this.lutSin(this.phaseTide + 0.25)));
      const brownSig = this.brown * cur.brown * 0.42 * tideEnv;

      outL[i] = entL + nPinkL + brownSig;
      outR[i] = entR + nPinkR + brownSig * 0.985;

      // --- 3. Instant 0ms Procedural Nature Fallbacks (Bus B Mono Feeds) ---
      if (rCh) {
        if (cur.rain > 0.0005) {
          const hp = wB - this.rainPrev;
          this.rainPrev = wB;
          this.rainLp += 0.22 * (hp - this.rainLp);
          this.rainHp += 0.06 * (pinkBase - this.rainHp);
          rCh[i] = (this.rainLp * 0.45 + (pinkBase - this.rainHp) * 0.65) * cur.rain * 0.45;
        } else {
          rCh[i] = 0;
        }
      }

      if (hCh) {
        if (cur.hearth > 0.0005) {
          this.hearthLp += 0.015 * (this.brown - this.hearthLp);
          const crackle = (wA * wA * wA) > 0.72 ? wB * 0.55 : 0;
          this.hearthPop = this.hearthPop * 0.92 + crackle;
          hCh[i] = (this.hearthLp * 0.85 + this.hearthPop * 0.25) * cur.hearth * 0.55;
        } else {
          hCh[i] = 0;
        }
      }

      if (wCh) {
        if (cur.wind > 0.0005) {
          this.phaseWindLfo += 0.085 * invSr;
          if (this.phaseWindLfo >= 1) this.phaseWindLfo -= 1;
          const gust = 0.02 + 0.045 * (0.5 + 0.5 * this.lutSin(this.phaseWindLfo));
          this.windLp += gust * (pinkBase - this.windLp);
          this.windBp += gust * 0.6 * (this.windLp - this.windBp);
          wCh[i] = (this.windLp - this.windBp * 0.45) * cur.wind * 0.75;
        } else {
          wCh[i] = 0;
        }
      }

      if (cCh) {
        if (cur.coast > 0.0005) {
          this.phaseSurfLfo += 0.11 * invSr;
          if (this.phaseSurfLfo >= 1) this.phaseSurfLfo -= 1;
          const swell = 0.22 + 0.78 * Math.pow(0.5 + 0.5 * this.lutSin(this.phaseSurfLfo), 1.6);
          this.coastLp += 0.09 * (pinkBase - this.coastLp);
          cCh[i] = (this.coastLp * 0.85 + this.brown * 0.3) * swell * cur.coast * 0.55;
        } else {
          cCh[i] = 0;
        }
      }
    }

    return true;
  }
}

registerProcessor('tonrello-synth', TonrelloSynthProcessor);
