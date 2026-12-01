# Technology decisions

## Accepted for the Astro migration

| Concern | Choice | Rationale |
|---|---|---|
| Site framework | Astro 6 | Static-first content and route rendering |
| Rendering | Static output | No current requirement for server rendering |
| Interactive islands | React 19 via @astrojs/react | Reuse the existing React audio UI selectively |
| Styling | Tailwind CSS 4 via official Vite plugin | Utility styling without an additional runtime |
| Audio | Web Audio API + AudioWorklet | Precise low-level DSP and real-time scheduling |
| Spatial rendering | Existing Omnitone integration | Preserve current HOA/binaural work pending validation |
| State | Zustand only inside interactive audio island initially | Avoid global client state for static pages |
| Validation | astro check, TypeScript, Vitest, Playwright | Type, unit and browser-level regression coverage |
| Hosting | Cloudflare Pages static assets | Existing deployment target; no Worker required |

## Explicitly not selected
- Tone.js: not a replacement for the existing custom DSP graph; reconsider only for a concrete synthesis feature.
- Howler.js: unsuitable as the core spatial/DSP engine.
- Three.js: no 3D visualizer requirement currently justifies its bundle and GPU cost.
- Cloudflare Workers adapter: unnecessary for a static site.
- A database or authentication layer: conflicts with the current no-account product model.

## Performance constraints
- Keep static routes free of client framework bundles.
- Lazy-load the listening island and spatial renderer.
- Load AudioWorklet modules only after user playback intent.
- Avoid shipping duplicate React runtimes.
- Track initial JS, island JS, audio startup latency, memory and long-session CPU.
- Do not claim performance gains until measured on representative mobile and desktop devices.
