# Sovrello architecture

## Product boundary

Sovrello is the parent brand and product directory. Its independent browser tools are Pomodoro, Sleep Planner, Breathing Pacer and Meditation Timer. Tonrello is the dedicated immersive-audio product, including original compositions, soundscapes, noise generation, speech masking and spatial audio.

## Runtime model

- Astro 7 generates static HTML and route output at build time.
- React 19 is used selectively for interactive client-side islands.
- TypeScript contains feature logic and browser integrations.
- Web Audio API and AudioWorklet provide Tonrello's real-time audio runtime.
- Cloudflare Pages serves static assets.
- No backend, server adapter, API server, database, accounts, payments or remote persistence.

## Source boundaries

```text
src/
  pages/                 Astro routes and SEO
  features/
    pomodoro/            Pomodoro UI and logic
    sleep-planner/       Bedtime calculations and UI
    breathing/           Breathing patterns and pacer
    meditation/          Session timer
    tonrello/
      listening/         Listening experience
      sound-masking/     Future Tonrello masking interface
      spatial-audio/     Future spatial-audio UI
  audio/                 Audio engine, DSP, synthesis and renderer adapters
  components/            Shared presentation only
  layouts/               Astro layouts
  lib/                   Framework-independent helpers
  styles/                Global styles and tokens
  types/                 Shared type declarations
public/
  worklets/              AudioWorklet entry-point assets
```

## Dependency direction

Pages may import features and layouts. Features may import shared presentation components and pure helpers. Shared components must not import product features. Tonrello UI may depend on the audio adapter; the audio engine must not depend on React or page components. Pure domain logic must not depend on the DOM.

## Client JavaScript policy

Default to Astro-rendered HTML. Hydrate React islands only for genuinely interactive tools. A lightweight, reduced-motion-safe GSAP animation script (`src/lib/motion.ts`) provides page-shell and island choreography without turning static pages into React islands. Load spatial-rendering dependencies and AudioWorklet modules only after listening intent, and preserve explicit user activation for audio startup.

## Audio constraints

Preserve the custom Web Audio implementation and Omnitone integration until objective playback, channel-order and device-compatibility tests justify changes. Do not replace bespoke DSP with a generic player library. Distinguish stereo fallback, binaural headphone rendering and IAMF/Eclipsa compatibility; do not label IAMF as Dolby Atmos.

## Quality gates

Use unit tests for pure calculations and state transitions, component/browser tests for interactive behavior, and production-build checks for generated routes and static worklet assets.
