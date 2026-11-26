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

    // 8 spatial inputs: 0 Rain, 1 Hearth, 2 Wind, 3 Coast, 4 PadL, 5 PadR, 6 Pluck/Bowl, 7 Cue
    this.numSources = 8;
    this.gains = Array.from({ length: 8 }, () => new Float32Array(16));

    // Initial spherical positions (azimuth deg: +left/-right, elevation deg: +up/-down)
    this.az = new Float32Array([0, -18, 52, -58, 42, -42, -26, 0]);
    this.el = new Float32Array([55, -22, 10, -4, 18, 18, 22, 30]);
    this.orbitPhase = 0;

    for (let s = 0; s < this.numSources; s++) {
      this.updateCoefficients(s, this.az[s], this.el[s]);
    }
  }

  updateCoefficients(idx, azDeg, elDeg) {
    const phi = (azDeg * Math.PI) / 180;
    const theta = (elDeg * Math.PI) / 180;
    const cosT = Math.cos(theta);
    const x = cosT * Math.cos(phi);
    const y = cosT * Math.sin(phi);
    const z = Math.sin(theta);

    const g = this.gains[idx];
    // ACN / SN3D Order 0 & 1
    g[0] = 1;
    g[1] = y;
    g[2] = z;
    g[3] = x;

    if (this.order === 3) {
      const xx = x * x;
      const yy = y * y;
      const zz = z * z;
      // Order 2
      g[4] = SQRT3 * x * y;
      g[5] = SQRT3 * y * z;
      g[6] = 0.5 * (3 * zz - 1);
      g[7] = SQRT3 * x * z;
      g[8] = SQRT3_2 * (xx - yy);
      // Order 3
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

    // Subtle slow spherical orbit on Wind (ch 2) and Plucks/Bowls (ch 6)
    this.orbitPhase += (nFrames / sampleRate) * 0.035;
    if (this.orbitPhase >= 1) this.orbitPhase -= 1;
    const angle = this.orbitPhase * TWO_PI;
    this.updateCoefficients(2, Math.sin(angle) * 75, 10 + Math.cos(angle) * 8);
    this.updateCoefficients(6, Math.cos(angle * 0.7) * 48, 22 + Math.sin(angle * 0.7) * 10);

    const activeInputs = Math.min(this.numSources, input.length);
    for (let s = 0; s < activeInputs; s++) {
      const src = input[s];
      if (!src || src.length === 0) continue;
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
