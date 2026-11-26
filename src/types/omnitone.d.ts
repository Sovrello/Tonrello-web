declare module 'omnitone' {
  export interface OmnitoneRenderer {
    readonly input: AudioNode;
    readonly output: AudioNode;
    initialize(): Promise<void>;
    setRenderingMode(mode: 'ambisonic' | 'bypass' | 'off'): void;
    setRotationMatrix3(matrix: Float32Array | number[]): void;
    setRotationMatrix4(matrix: Float32Array | number[]): void;
  }

  export interface HOARendererConfig {
    ambisonicOrder?: 2 | 3;
    renderingMode?: 'ambisonic' | 'bypass' | 'off';
    hrirPathList?: string[];
  }

  export interface FOARendererConfig {
    renderingMode?: 'ambisonic' | 'bypass' | 'off';
    hrirPathList?: string[];
  }

  export interface OmnitoneNamespace {
    createFOARenderer(context: BaseAudioContext, config?: FOARendererConfig): OmnitoneRenderer;
    createHOARenderer(context: BaseAudioContext, config?: HOARendererConfig): OmnitoneRenderer;
  }

  const Omnitone: OmnitoneNamespace;
  export default Omnitone;
}
