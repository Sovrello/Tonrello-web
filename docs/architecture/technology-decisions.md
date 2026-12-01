# Technology decisions

| Concern | Decision | Reason |
|---|---|---|
| Site framework | Astro 6 | Static-first route rendering and crawlable HTML |
| Rendering | Static output | No server runtime is required |
| Interactive UI | React 19 islands | Existing UI reuse with selective hydration |
| Language | TypeScript | Typed feature logic and browser integrations |
| Styling | Tailwind CSS 4 | Existing design system and Vite integration |
| Audio | Web Audio API + AudioWorklet | Low-level DSP and real-time scheduling |
| Spatial audio | Existing Omnitone integration | Preserve the current HOA/binaural implementation pending validation |
| State | Local React state; browser storage only where useful | Avoid unnecessary global state and remote persistence |
| Tests | Astro check, TypeScript, Vitest, Playwright when configured | Static validation, unit and browser regression coverage |
| Hosting | Cloudflare Pages | Static asset hosting |

## Explicitly excluded

- Backend framework, API server, database and server adapter.
- Authentication, user accounts, payments and subscription infrastructure.
- Remote user-data synchronization.
- Tone.js or Howler.js as a replacement for Tonrello's custom DSP.
- Three.js unless a concrete 3D visualization requirement justifies its cost.

## Performance constraints

- Keep static routes free of client framework bundles.
- Hydrate only interactive islands.
- Load audio worklets after explicit playback intent.
- Lazy-load spatial rendering when needed.
- Measure initial JavaScript, island JavaScript, audio startup latency, memory and long-session CPU before claiming performance improvements.
