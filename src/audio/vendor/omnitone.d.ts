declare module 'omnitone' {
  export interface OmnitoneRenderer {
    readonly input: AudioNode;
    readonly output: AudioNode;
    initialize(): Promise<void>;
  }

  export interface OmnitoneApi {
    createFOARenderer(context: AudioContext): OmnitoneRenderer;
    createHOARenderer(
      context: AudioContext,
      options: { ambisonicOrder: 3 },
    ): OmnitoneRenderer;
  }

  export function createFOARenderer(context: AudioContext): OmnitoneRenderer;
  export function createHOARenderer(
    context: AudioContext,
    options: { ambisonicOrder: 3 },
  ): OmnitoneRenderer;

  const Omnitone: OmnitoneApi;
  export default Omnitone;
}
