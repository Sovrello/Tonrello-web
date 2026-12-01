# Tonrello architecture

## Product boundary
Tonrello is the immersive audio product within Sovrello. It is not the home for Pomodoro timers, sleep calculators, productivity dashboards or unrelated utilities. Those products will have separate identities and application experiences.

## Runtime strategy
- Astro 6 static output for content, navigation, metadata and public pages.
- React islands only where complex client-side interaction is justified.
- Web Audio API and AudioWorklet remain the real-time audio runtime.
- No server adapter, database, authentication or edge compute until a demonstrated requirement exists.
- Cloudflare Pages serves the static build.

## Target structure
```
src/
  audio/                 # domain audio engine, DSP, spatial renderers
  components/            # framework-light shared presentation
  content/               # typed soundscape and release metadata
  features/
    listening/            # playback session and controls
    catalogue/            # browsing and discovery
    spatial-audio/        # capability detection and rendering selection
  layouts/
  pages/
  styles/
legacy/                   # old React/Vite app retained during migration
public/worklets/          # AudioWorklet entry points
```

## Client JavaScript policy
Default to Astro-rendered HTML. Hydrate only the listening controls and other genuinely interactive audio components. Do not hydrate static editorial content, catalogue descriptions or navigation without a measured need.

## Audio architecture
Preserve the existing custom Web Audio implementation and Omnitone integration until objective listening, channel-order and device-compatibility tests justify changes. Do not replace bespoke DSP with a generic player library. Keep engine lifecycle independent from UI state. All playback starts from explicit user interaction.

## Migration policy
The existing Vite/React implementation remains intact during the initial Astro foundation phase. Move audio modules and listening functionality incrementally. Do not remove legacy views until feature parity and regression coverage are demonstrated.
