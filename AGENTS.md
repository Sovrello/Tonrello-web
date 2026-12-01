# Repository instructions

- Tonrello is an immersive audio sanctuary, not a utility aggregator.
- Preserve the audio engine and verify DSP before changing algorithms.
- Prefer Astro-rendered HTML. Use React islands only for complex client interaction.
- Keep the app static, ad-free, account-free and privacy-conscious unless a documented product decision changes this.
- Never add unrelated focus, sleep calculator, productivity or wellness utility features to Tonrello.
- Do not make medical or cognitive efficacy claims without evidence and review.
- Keep Web Audio and AudioWorklet code behind explicit user interaction.
- Run npm run check, npm run typecheck and npm run build after relevant changes.
- Add unit/browser regression coverage for engine lifecycle, timers, routing and playback.
- Never claim a build passed unless it was actually run.
