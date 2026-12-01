const SQRT3 = 1.7320508075688772;
const SQRT3_2 = 0.8660254037844386;
const SQRT6_4 = 0.6123724356957945;
const SQRT10_4 = 0.7905694150420949;
const SQRT15 = 3.872983346207417;
const SQRT15_2 = 1.9364916731037085;
const TWO_PI = Math.PI * 2;

class Hoa3EncoderProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const order = options?.processorOptions?.order === 1 ? 1 : 3;
    this.order = order;
    this.outChannels = order === 1 ? 4 : 16;

    this.numSources = 8;
    this.gains = Array.from({ length: 8 }, () => new Float32Array(16));
    this.baseAz = new Float32Array([0, -18, 52, -58, 42, -42, -26, 0]);
    this.baseEl = new Float32Array([55, -22, 10, -4, 18, 18, 22, 30]);
    this.az = new Float32Array(this.baseAz);
    this.el = new Float32Array(this.baseEl);
    this.rotation = 0;
    this.motionDepth = 0.55;
    this.orbitWind = 0;
    this.orbitBowl = 0;
    this.livingDrift = true;

    for (let s = 0; s < this.numSources; s++) {
      this.updateCoefficients(s, this.az[s], this.el[s]);
    }

    this.port.onmessage = (e) => {
      if (!e.data) return;
      if (typeof e.data.livingDrift === 'boolean') this.livingDrift = e.data.livingDrift;
      if (Number.isFinite(e.data.rotation)) this.rotation = ((e.data.rotation % 360) + 360) % 360;
      if (Number.isFinite(e.data.motionDepth)) this.motionDepth = Math.max(0, Math.min(1, e.data.motionDepth));
    };
  }

  updateCoefficients(idx, azDeg, elDeg) {
    const phi = (azDeg * Math.PI) / 180;
    const theta = (elDeg * Math.PI) / 180;
    const cosT = Math.cos(theta);
    const x = cosT * Math.cos(phi);
    const y = cosT * Math.sin(phi);
    const z = Math.sin(theta);

    const g = this.gains[idx];
    g[0] = 1;
    g[1] = y;
    g[2] = z;
    g[3] = x;

    if (this.order === 3) {
      const xx = x * x;
      const yy = y * y;
      const zz = z * z;
      g[4] = SQRT3 * x * y;
      g[5] = SQRT3 * y * z;
      g[6] = 0.5 * (3 * zz - 1);
      g[7] = SQRT3 * x * z;
      g[8] = SQRT3_2 * (xx - yy);
      g[9] = SQRT10_4 * y * (3 * xx - yy);
      g[10] = SQRT15 * x * y * z;
      g[11] = SQRT6_4 * y * (5 * zz - 1);
      g[12] = 0.5 * z * (5 * zz - 3);
      g[13] = SQRT6_4 * x * (5 * zz - 1);
      g[14] = SQRT15_2 * z * (xx - yy);
      g[15] = SQRT10_4 * x * (xx - 3 * yy);
    }
  }

  process(inputs, outputs) {
    const input = inputs[0];
    const output = outputs[0];
    if (!output || output.length < this.outChannels) return true;

    const nFrames = output[0].length;
    for (let ch = 0; ch < this.outChannels; ch++) {
      output[ch].fill(0);
    }
    if (!input || input.length === 0) return true;

    // Rotate the complete sound field; selected sources can orbit independently.
    let windAz = 0, windEl = 0, bowlAz = 0, bowlEl = 0;
    if (this.livingDrift && this.motionDepth > 0) {
      const dt = nFrames / sampleRate;
      this.orbitWind += dt * 0.035;
      this.orbitBowl += dt * 0.0245;
      if (this.orbitWind >= 1) this.orbitWind -= 1;
      if (this.orbitBowl >= 1) this.orbitBowl -= 1;
      const aW = this.orbitWind * TWO_PI, aB = this.orbitBowl * TWO_PI;
      windAz = Math.sin(aW) * 75 * this.motionDepth;
      windEl = Math.cos(aW) * 8 * this.motionDepth;
      bowlAz = Math.cos(aB) * 48 * this.motionDepth;
      bowlEl = Math.sin(aB) * 10 * this.motionDepth;
    }
    for (let s = 0; s < this.numSources; s++) {
      const azOffset = s === 2 ? windAz : s === 6 ? bowlAz : 0;
      const elOffset = s === 2 ? windEl : s === 6 ? bowlEl : 0;
      this.updateCoefficients(s, this.baseAz[s] + this.rotation + azOffset, this.baseEl[s] + elOffset);
    }

    const activeInputs = Math.min(this.numSources, input.length);
    for (let s = 0; s < activeInputs; s++) {
      const src = input[s];
      if (!src || src.length === 0) continue;

      let active = false;
      for (let i = 0; i < nFrames; i++) {
        if (src[i] > 1e-6 || src[i] < -1e-6) {
          active = true;
          break;
        }
      }
      if (!active) continue;

      const g = this.gains[s];
      for (let ch = 0; ch < this.outChannels; ch++) {
        const coeff = g[ch];
        if (coeff === 0) continue;
        const dst = output[ch];
        for (let i = 0; i < nFrames; i++) {
          dst[i] += src[i] * coeff;
        }
      }
    }

    return true;
  }
}

registerProcessor('hoa3-encoder', Hoa3EncoderProcessor);
