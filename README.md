# Sovrello

Sovrello is a collection of independent, browser-based tools. Tonrello is its dedicated immersive-audio product.

The site is a static Astro application. Interactive features run in the browser; there is no backend, API server, account system, database or payment flow.

## Requirements

- Node.js 22.12 or newer
- npm

## Development

```sh
npm install
npm run dev
```

## Validation

```sh
npm run check
npm run typecheck
npm test
npm run build
```

## Repository structure

- `src/pages/`: Astro routes, static page content and SEO metadata.
- `src/features/`: independently owned product features; each feature owns its UI and local logic.
- `src/audio/`: Tonrello's browser audio engine, DSP contracts and adapters.
- `src/components/`: presentation components shared across features.
- `src/layouts/`: Astro page layouts.
- `src/lib/`: framework-independent helpers.
- `src/styles/`: global design tokens and styles.
- `public/worklets/`: static AudioWorklet entry points loaded by the browser.
- `docs/architecture/`: architectural constraints and decisions.

## Architecture rules

Astro renders crawlable HTML at build time. React is hydrated only for interactive features. Keep pure calculations independent of React, browser APIs and product UI. Keep audio processing out of presentation components. Do not add server adapters, backend services, authentication or remote persistence.

See [architecture](docs/architecture/README.md) and [technology decisions](docs/architecture/technology-decisions.md).
