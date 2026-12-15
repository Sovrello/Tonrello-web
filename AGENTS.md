# Repository instructions

## Product and runtime

- Sovrello is a static, browser-only product suite. There is no backend, API server, database, account system or payment flow.
- Tonrello is the dedicated audio product. Do not move audio generation, noise generation, speech masking or spatial-audio features into unrelated utility products.
- Keep all products in this repository and preserve the public URL structure under https://tonrello.pages.dev.

## Architecture

- Prefer Astro-rendered HTML for page content, navigation and SEO.
- Use React islands only for interactions that need client-side state.
- Keep each feature's components, hooks, domain logic and tests inside its own `src/features/<feature>/` directory.
- Keep reusable presentation in `src/components/`; do not put product-specific behavior there.
- Keep pure TypeScript logic independent of React and browser APIs.
- Keep Tonrello's Web Audio, AudioWorklet, DSP and spatial-rendering implementation inside `src/audio/`.
- AudioWorklet entry points must remain static assets under `public/worklets/`.
- Do not add server adapters, API layers, authentication, databases or remote persistence.

## Quality and safety

- Preserve existing DSP behavior unless a concrete, tested requirement justifies changing it.
- Create or resume AudioContext only after explicit user interaction.
- Do not make unsupported medical, therapeutic or cognitive efficacy claims.
- Add regression tests for timer transitions, calculations, route generation and audio lifecycle behavior.
- Run `npm run check`, `npm run typecheck`, `npm test` and `npm run build` for relevant changes.
- Never claim validation or deployment succeeded unless the corresponding run completed successfully.
