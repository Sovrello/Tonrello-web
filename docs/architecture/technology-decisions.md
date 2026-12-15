# Technology decisions

| Concern | Decision | Reason |
|---|---|---|
| Site framework | Astro 7 | Static-first route rendering and crawlable HTML |
| Rendering | Static output | No server runtime is required |
| Interactive UI | React 19 islands | Existing UI reuse with selective hydration |
| Language | TypeScript 5.9 | Typed feature logic and browser integrations; pinned to the supported Astro checker peer range |
| Styling | Tailwind CSS 4 | Existing design system and Vite integration |
| Audio | Web Audio API + AudioWorklet | Low-level DSP and real-time scheduling |
| Spatial audio | Omnitone 2 | Existing HOA/binaural integration; preserve pending device validation |
| State | Local React state | Avoid unnecessary global state and remote persistence |
| Motion | GSAP 3.15 | Site-wide page choreography and island visualizers with reduced-motion guards |
| Tests | Astro check, TypeScript, Vitest | Static validation and unit regression coverage |
| Hosting | Cloudflare Pages | Static asset hosting |

## Explicitly excluded

- Backend framework, API server, database and server adapter.
- Authentication, user accounts, payments and subscription infrastructure.
- Remote user-data synchronization.
- Tone.js or Howler.js as a replacement for Tonrello's custom DSP.
- Three.js unless a concrete 3D visualization requirement justifies its cost.

## Performance constraints

- Keep static routes free of React hydration bundles (only the shared GSAP motion module runs site-wide).
- Hydrate only interactive islands.
- Load audio worklets after explicit playback intent.
- Lazy-load spatial rendering when needed.
- Measure initial JavaScript, island JavaScript, audio startup latency, memory and long-session CPU before claiming performance improvements.
