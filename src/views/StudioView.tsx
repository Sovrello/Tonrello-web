import { BRAIN_BANDS, REPLACEMENTS, SCENES, WELCOME_CARDS } from '../core/presets';
import { useTonrelloStore, type EntStrength } from '../core/store';
import type { EntrainmentMode, NatureLayer } from '../audio/TonrelloEngine';
import type { MusicPace, MusicScale } from '../audio/GenerativeMusic';
import { RouteKnowledge, type RouteEntry } from '../components/RouteKnowledge';

function SliderRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block space-y-0.5">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium text-[var(--ink-primary)]">
          {label}
          {hint && <span className="ml-1.5 font-normal text-[var(--ink-muted)]">{hint}</span>}
        </span>
        <span className="tabular-nums text-[var(--ink-muted)]">{Math.round(value * 100)}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="zen-slider"
      />
    </label>
  );
}

const ENV_SPACES: Array<{ key: NatureLayer; label: string }> = [
  { key: 'rain', label: 'Rain Sanctuary' },
  { key: 'wind', label: 'Forest Wind' },
  { key: 'coast', label: 'Coastal Horizon' },
  { key: 'hearth', label: 'Warm Hearth' },
];

const SCALES: Array<{ id: MusicScale; label: string }> = [
  { id: 'hirajoshi', label: 'Hirajoshi' },
  { id: 'pentatonic', label: 'Pentatonic' },
  { id: 'lydian', label: 'Lydian' },
  { id: 'drone', label: 'Sub-Drone' },
];

const PACES: Array<{ id: MusicPace; label: string }> = [
  { id: 'sparse', label: 'Sparse' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'flowing', label: 'Flowing' },
];

export function StudioView({ route }: { route: RouteEntry }) {
  const s = useTonrelloStore();
  const showWelcome = route.path === '/' && !s.skipWelcome && !s.welcomeDismissed;

  const launchWelcomeCard = async (card: (typeof WELCOME_CARDS)[number]) => {
    s.applyScene(card.sceneId);
    s.dismissWelcome();
    if (!s.isPlaying) await s.togglePlay();

    if (card.action === 'focus50') {
      s.startTimer('focus', 50);
      s.navigate(card.targetPath, false);
    } else if (card.action === 'breath2') {
      s.setBreathProtocol('sigh');
      s.setBreathDurationMin(2);
      s.toggleBreath(true);
      s.navigate(card.targetPath, false);
    } else if (card.action === 'nsdr20') {
      s.startTimer('nsdr', 20);
      s.navigate(card.targetPath, false);
    } else {
      s.navigate(card.targetPath, false);
    }
  };

  const focusEnvironment = (target: NatureLayer) => {
    const next: Record<NatureLayer, number> = {
      rain: target === 'rain' ? 0.65 : Math.min(s.nature.rain, 0.2),
      wind: target === 'wind' ? 0.65 : Math.min(s.nature.wind, 0.15),
      coast: target === 'coast' ? 0.65 : Math.min(s.nature.coast, 0.15),
      hearth: target === 'hearth' ? 0.65 : Math.min(s.nature.hearth, 0.15),
    };
    s.patchAudio({ nature: next });
  };

  const noiseType =
    s.speechShield > 0.35
      ? 'shield'
      : s.brownLevel >= s.pinkLevel && s.brownLevel > 0.08
        ? 'brown'
        : s.pinkLevel > 0.08
          ? 'pink'
          : 'off';

  const setNoiseType = (type: 'off' | 'pink' | 'brown' | 'shield') => {
    if (type === 'off') {
      s.patchAudio({ pinkLevel: 0, brownLevel: 0, speechShield: 0 });
    } else if (type === 'pink') {
      s.patchAudio({ pinkLevel: 0.58, brownLevel: 0.12, speechShield: 0 });
    } else if (type === 'brown') {
      s.patchAudio({ pinkLevel: 0.08, brownLevel: 0.72, speechShield: 0 });
    } else {
      s.patchAudio({ pinkLevel: 0.68, brownLevel: 0.22, speechShield: 0.82 });
    }
  };

  const noiseVolume = Math.max(s.pinkLevel, s.brownLevel);
  const setNoiseVolume = (val: number) => {
    if (noiseType === 'off') {
      s.patchAudio({ pinkLevel: val, speechShield: 0 });
      return;
    }
    const curMax = Math.max(0.05, noiseVolume);
    const ratio = val / curMax;
    s.patchAudio({
      pinkLevel: Math.min(1, s.pinkLevel * ratio),
      brownLevel: Math.min(1, s.brownLevel * ratio),
    });
  };

  const noiseMod = s.gamma40 > 0.15 ? 'gamma' : s.tide08 > 0.15 ? 'tide' : 'steady';
  const setNoiseMod = (mod: 'steady' | 'gamma' | 'tide') => {
    if (mod === 'steady') s.patchAudio({ gamma40: 0, tide08: 0 });
    else if (mod === 'gamma') s.patchAudio({ gamma40: 0.75, tide08: 0, pinkLevel: Math.max(0.45, s.pinkLevel) });
    else s.patchAudio({ gamma40: 0, tide08: 0.65, brownLevel: Math.max(0.5, s.brownLevel) });
  };

  return (
    <div className="space-y-8">
      {/* Screen 1: Skippable Welcome Threshold (Only on '/' initial visit) */}
      {showWelcome ? (
        <section className="zen-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent)] font-medium">
              100% On-Device Web Audio · Zero Ads · Zero Accounts
            </p>
            <h1 className="text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">
              What do you need right now?
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
              Choose an intention to begin sound in under 50 ms, or open the full 3rd-Order Ambisonics &amp; entrainment sanctuary.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {WELCOME_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => void launchWelcomeCard(card)}
                className="text-left p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent)] transition-colors space-y-1"
              >
                <span className="text-base font-medium text-[var(--ink-primary)] block">
                  {card.title}
                </span>
                <span className="text-xs text-[var(--ink-muted)] block">{card.desc}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={s.dismissWelcome}
              className="zen-pill px-5 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-primary)]"
            >
              Open Custom Sanctuary
            </button>

            <label className="inline-flex items-center gap-2 text-xs text-[var(--ink-muted)] cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={s.skipWelcome}
                onChange={(e) => s.setSkipWelcome(e.target.checked)}
                className="w-4 h-4 accent-[var(--accent)]"
              />
              Skip welcome next time
            </label>
          </div>
        </section>
      ) : (
        <>
          {/* Screen 2 Header */}
          <section className="space-y-2.5 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent)] font-medium">
              Bus A Phase-Locked Stereo + Bus B 16-Ch 3rd-Order Ambisonics
            </p>
            <h1 className="text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">{route.h1}</h1>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
              {route.subtitle}
            </p>
          </section>

          {/* Top Quick Mode Pills */}
          <section className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {SCENES.slice(0, 5).map((scene) => (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => {
                    s.applyScene(scene.id);
                    if (!s.isPlaying) void s.togglePlay();
                  }}
                  className={`zen-pill px-4 text-xs border ${
                    s.activeSceneId === scene.id
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-transparent font-medium'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--ink-primary)]'
                  }`}
                >
                  {scene.name}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => s.patchAudio({ ecoSpatial: !s.ecoSpatial })}
              className={`zen-pill px-3.5 text-xs border ${
                s.ecoSpatial
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
              }`}
            >
              {s.ecoSpatial ? 'Spatial: Order 1 Eco' : 'Spatial: Order 3 (16-Ch)'}
            </button>
          </section>

          {/* 4 Clean Acoustic Pillars */}
          <section className="grid gap-5 lg:grid-cols-2">
            {/* Pillar 1: 3OA Environment */}
            <div className="zen-card rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-normal">1. 3D Nature Environment</h2>
                <button
                  type="button"
                  onClick={() => s.patchAudio({ livingDrift: !s.livingDrift })}
                  className={`px-3 py-1.5 rounded-full text-xs border ${
                    s.livingDrift
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                  }`}
                >
                  {s.livingDrift ? 'Living Drift On' : 'Static Space'}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {ENV_SPACES.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => focusEnvironment(item.key)}
                    className={`px-3 py-1.5 rounded-full text-xs border ${
                      s.nature[item.key] >= 0.45
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="grid gap-1 sm:grid-cols-2 sm:gap-x-5">
                <SliderRow label="Rain" hint="Overhead" value={s.nature.rain} onChange={(v) => s.setNatureLevel('rain', v)} />
                <SliderRow label="Wind" hint="Horizon" value={s.nature.wind} onChange={(v) => s.setNatureLevel('wind', v)} />
                <SliderRow label="Coast" hint="Wide Surf" value={s.nature.coast} onChange={(v) => s.setNatureLevel('coast', v)} />
                <SliderRow label="Hearth" hint="Low Front" value={s.nature.hearth} onChange={(v) => s.setNatureLevel('hearth', v)} />
              </div>
            </div>

            {/* Pillar 2: Generative Zen Music */}
            <div className="zen-card rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-normal">2. Generative Zen Music</h2>
                <button
                  type="button"
                  onClick={() => s.patchAudio({ musicEnabled: !s.musicEnabled })}
                  className={`px-3.5 py-1.5 rounded-full text-xs border ${
                    s.musicEnabled
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-transparent font-medium'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                  }`}
                >
                  {s.musicEnabled ? 'Music On' : 'Music Off'}
                </button>
              </div>

              <div className="space-y-2">
                <span className="text-xs text-[var(--ink-muted)] block">Scale &amp; Pace</span>
                <div className="flex flex-wrap gap-1.5">
                  {SCALES.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => s.patchAudio({ musicScale: sc.id, musicEnabled: true })}
                      className={`px-3 py-1.5 rounded-full text-xs border ${
                        s.musicScale === sc.id
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PACES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => s.patchAudio({ musicPace: p.id, musicEnabled: true })}
                      className={`px-3 py-1 rounded-full text-[11px] border ${
                        s.musicPace === p.id
                          ? 'border-[var(--accent)] text-[var(--accent)] font-medium'
                          : 'border-[var(--border-subtle)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => s.patchAudio({ musicPad: !s.musicPad })}
                    className={`px-3 py-1 rounded-full text-[11px] border ${
                      s.musicPad ? 'border-[var(--border-strong)] text-[var(--ink-primary)]' : 'border-[var(--border-subtle)] text-[var(--ink-muted)] opacity-60'
                    }`}
                  >
                    Pad
                  </button>
                  <button
                    type="button"
                    onClick={() => s.patchAudio({ musicPlucks: !s.musicPlucks })}
                    className={`px-3 py-1 rounded-full text-[11px] border ${
                      s.musicPlucks ? 'border-[var(--border-strong)] text-[var(--ink-primary)]' : 'border-[var(--border-subtle)] text-[var(--ink-muted)] opacity-60'
                    }`}
                  >
                    Koto
                  </button>
                  <button
                    type="button"
                    onClick={() => s.patchAudio({ musicBowls: !s.musicBowls })}
                    className={`px-3 py-1 rounded-full text-[11px] border ${
                      s.musicBowls ? 'border-[var(--border-strong)] text-[var(--ink-primary)]' : 'border-[var(--border-subtle)] text-[var(--ink-muted)] opacity-60'
                    }`}
                  >
                    Bowls
                  </button>
                </div>
              </div>

              <SliderRow
                label="Music Volume"
                hint="Harmonically locked to carrier"
                value={s.musicLevel}
                onChange={(v) => s.patchAudio({ musicLevel: v, musicEnabled: true })}
              />
            </div>

            {/* Pillar 3: Neural Entrainment */}
            <div className="zen-card rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-normal">3. Neural Entrainment</h2>
                <button
                  type="button"
                  onClick={() => s.setMultiMinRamp(!s.multiMinRamp)}
                  className={`px-3 py-1.5 rounded-full text-xs border ${
                    s.multiMinRamp
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                  }`}
                >
                  {s.multiMinRamp ? 'Multi-Min Ramp On' : 'Direct Lock'}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['hybrid', 'binaural', 'isochronic', 'off'] as EntrainmentMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => s.patchAudio({ mode: m })}
                    className={`px-3.5 py-1.5 rounded-full text-xs capitalize border ${
                      s.mode === m
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-transparent font-medium'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {m === 'hybrid' ? 'Combined Hybrid' : m}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                <span className="text-xs text-[var(--ink-muted)] block">Target State</span>
                <div className="flex flex-wrap gap-1.5">
                  {BRAIN_BANDS.map((band) => (
                    <button
                      key={band.id}
                      type="button"
                      title={band.note}
                      onClick={() =>
                        s.patchAudio({
                          beatHz: band.hz,
                          carrierHz: band.carrierHz,
                          mode: s.mode === 'off' ? 'hybrid' : s.mode,
                        })
                      }
                      className={`px-3 py-1.5 rounded-full text-[11px] border ${
                        Math.abs(s.beatHz - band.hz) < 0.6 && s.mode !== 'off'
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {band.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs text-[var(--ink-muted)]">Strength</span>
                <div className="flex gap-1.5">
                  {(['subtle', 'balanced', 'deep'] as EntStrength[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => s.setEntStrength(st)}
                      className={`px-3 py-1.5 rounded-full text-xs capitalize border ${
                        s.entStrength === st
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Pillar 4: Spectral Noise Bed */}
            <div className="zen-card rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-normal">4. Spectral Noise Bed</h2>
                <span className="text-xs text-[var(--ink-muted)]">Seamless AudioWorklet</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'off', label: 'Off' },
                  { id: 'pink', label: 'Pink (-3 dB/oct)' },
                  { id: 'brown', label: 'Brown (-6 dB/oct)' },
                  { id: 'shield', label: 'Speech Shield' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setNoiseType(opt.id as 'off' | 'pink' | 'brown' | 'shield')}
                    className={`px-3.5 py-1.5 rounded-full text-xs border ${
                      noiseType === opt.id
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-transparent font-medium'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                <span className="text-xs text-[var(--ink-muted)] block">Modulation</span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'steady', label: 'Steady' },
                    { id: 'gamma', label: '40 Hz Focus Shimmer' },
                    { id: 'tide', label: '0.8 Hz Sleep Tide' },
                  ].map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setNoiseMod(mod.id as 'steady' | 'gamma' | 'tide')}
                      className={`px-3.5 py-1.5 rounded-full text-xs border ${
                        noiseMod === mod.id
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {mod.label}
                    </button>
                  ))}
                </div>
              </div>

              <SliderRow
                label="Noise Bed Volume"
                hint={noiseType === 'shield' ? '300–3,400 Hz vocal masking' : undefined}
                value={noiseVolume}
                onChange={setNoiseVolume}
              />
            </div>
          </section>
        </>
      )}

      {/* Paid Subscriptions Replaced Free Matrix */}
      <section className="zen-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
          <h2 className="text-lg font-normal">Paid Subscriptions Replaced Free</h2>
          <span className="text-xs text-[var(--accent)] font-medium">
            $0 Forever vs ~$300–$450+/year fragmented apps
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--ink-muted)]">
                <th className="py-2 pr-4 font-medium">Capability</th>
                <th className="py-2 pr-4 font-medium">Typical Paid Stack</th>
                <th className="py-2 font-medium text-[var(--accent)]">Tonrello ($0)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {REPLACEMENTS.map((row) => (
                <tr key={row.category}>
                  <td className="py-2.5 pr-4 font-medium text-[var(--ink-primary)]">{row.category}</td>
                  <td className="py-2.5 pr-4 text-[var(--ink-muted)]">{row.paid}</td>
                  <td className="py-2.5 text-[var(--ink-primary)]">{row.tonrello}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <RouteKnowledge route={route} />
    </div>
  );
}
