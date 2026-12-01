# Tonrello

Tonrello is Sovrello's dedicated immersive audio sanctuary: original compositions, authored soundscapes and immersive listening.

The web application is migrating from a React/Vite single-page app to an Astro 6 static-first architecture. The existing audio engine is being preserved and moved incrementally; this is not a wholesale DSP rewrite.

## Requirements
- Node.js >= 22.12
- npm

## Commands
```sh
npm install
npm run dev
npm run check
npm run build
npm test
npm run test:e2e
```

## Architecture
See [architecture overview](docs/architecture/README.md) and [technology decisions](docs/architecture/technology-decisions.md).

## Product boundary
Tonrello is an audio product, not a general utility hub. Focus timers, sleep calculators and other standalone utilities belong in separately named Sovrello products. They may optionally integrate Tonrello audio without depending on it.

## Migration status
The Astro foundation is being introduced alongside the legacy application. Existing React/Vite source is retained until listening functionality is migrated and verified. Do not remove legacy source based only on the presence of the new Astro shell.
