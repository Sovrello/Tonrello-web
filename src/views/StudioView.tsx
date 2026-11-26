import { BRAIN_BANDS, REPLACEMENTS, SCENES } from '../core/presets';
import { useTonrelloStore } from '../core/store';
import type { EntrainmentMode, NatureLayer } from '../audio/TonrelloEngine';
import type { MusicScale } from '../audio/GenerativeMusic';
import { RouteKnowledge, type RouteEntry } from '../components/RouteKnowledge';

function SliderRow({
  label,
  hint,
  value,
  min = 0,
  max = 1,
  step = 0.01,
  format = (v: number) => `${Math.round(v * 100)}%`,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  format?: (v: number) => string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block space-y-0.5">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium text-[var(--ink-primary)]">
          {label}
          {hint && <span className="ml-1.5 font-normal text-[var(--ink-muted)]">{hint}</span>}
        </span>
        <span className="tabular-nums text-[var(--ink-muted)]">{format(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="zen-slider"
      />
    </label>
  );
}

const NATURE_ITEMS: Array<{ key: NatureLayer; label: string; pos: string }> = [
  { key: 'rain', label: 'Rain', pos: 'Overhead 3D' },
  { key: 'hearth', label: 'Hearth', pos: 'Low Front' },
  { key: 'wind', label: 'Wind', pos: 'Horizon Sweep' },
  { key: 'coast', label: 'Coast', pos: 'Wide Surf' },
];

const SCALES: Array<{ id: MusicScale; label: string }> = [
  { id: 'hirajoshi', label: 'Hirajoshi' },
  { id: 'pentatonic', label: 'Pentatonic' },
  { id: 'lydian', label: 'Lydian' },
  { id: 'drone', label: 'Drone' },
];

export function StudioView({ route }: { route: RouteEntry }) {
  const s = useTonrelloStore();

  const selectScene = (id: string) => {
    s.applyScene(id);
    if (!s.isPlaying) void s.togglePlay();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="space-y-2.5 max-w-2xl">
        <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent)] font-medium">
          Bus A Phase-Locked Stereo + Bus B 16-Ch 3rd-Order Ambisonics
        </p>
        <h1 className="text-3xl sm:text-4xl font-normal text-[var(--ink-primary)]">{route.h1}</h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
          {route.subtitle}
        </p>
      </section>

      {/* Quick Aim-First Scenes */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-normal">Quick Aim-First Scenes</h2>
          <button
            type="button"
            onClick={() => s.patchAudio({ ecoSpatial: !s.ecoSpatial })}
            className={`zen-pill px-3.5 text-xs border ${
              s.ecoSpatial
                ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
            }`}
          >
            {s.ecoSpatial ? 'Spatial: Order 1 Eco' : 'Spatial: Order 3 (16-Ch)'}
          </button>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {SCENES.map((scene) => {
            const active = s.activeSceneId === scene.id;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => selectScene(scene.id)}
                className={`text-left p-3.5 rounded-2xl border transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[var(--ink-primary)]">{scene.name}</span>
                  <span className="text-[11px] text-[var(--ink-muted)]">{scene.tag}</span>
                </div>
                <p className="text-xs text-[var(--ink-muted)] mt-1">{scene.aim}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Dual-Bus Mixer Grid */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Bus B: 3OA Nature & Generative Music */}
        <div className="zen-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-normal">3D Spatial Nature &amp; Zen Music</h2>
            <span className="text-xs text-[var(--ink-muted)]">Bus B · 3OA</span>
          </div>

          <div className="grid gap-1 sm:grid-cols-2 sm:gap-x-5">
            {NATURE_ITEMS.map((item) => (
              <SliderRow
                key={item.key}
                label={item.label}
                hint={item.pos}
                value={s.nature[item.key]}
                onChange={(v) => s.setNatureLevel(item.key, v)}
              />
            ))}
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-[var(--ink-primary)]">
                Harmonic Generative Music
              </span>
              <button
                type="button"
                onClick={() => s.patchAudio({ musicEnabled: !s.musicEnabled })}
                className={`zen-pill px-4 text-xs border ${
                  s.musicEnabled
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-transparent font-medium'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-muted)] border-[var(--border-subtle)]'
                }`}
              >
                {s.musicEnabled ? 'Music On' : 'Music Off'}
              </button>
            </div>

            <SliderRow
              label="Music Blend"
              hint={`Locked to ${Math.round(s.carrierHz)} Hz root`}
              value={s.musicLevel}
              onChange={(v) => s.patchAudio({ musicLevel: v })}
            />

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
              <button
                type="button"
                onClick={() => s.patchAudio({ musicPad: !s.musicPad })}
                className={`px-3 py-1.5 rounded-full text-xs border ${
                  s.musicPad
                    ? 'border-[var(--border-strong)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-subtle)] text-[var(--ink-muted)] opacity-60'
                }`}
              >
                Pad
              </button>
              <button
                type="button"
                onClick={() => s.patchAudio({ musicPlucks: !s.musicPlucks })}
                className={`px-3 py-1.5 rounded-full text-xs border ${
                  s.musicPlucks
                    ? 'border-[var(--border-strong)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-subtle)] text-[var(--ink-muted)] opacity-60'
                }`}
              >
                Koto
              </button>
              <button
                type="button"
                onClick={() => s.patchAudio({ musicBowls: !s.musicBowls })}
                className={`px-3 py-1.5 rounded-full text-xs border ${
                  s.musicBowls
                    ? 'border-[var(--border-strong)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-subtle)] text-[var(--ink-muted)] opacity-60'
                }`}
              >
                Bowls
              </button>
            </div>
          </div>
        </div>

        {/* Bus A: Precision Stereo Entrainment & Spectral Masking */}
        <div className="zen-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-normal">Neural Entrainment &amp; Noise Shield</h2>
            <span className="text-xs text-[var(--ink-muted)]">Bus A · Stereo</span>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {(['off', 'binaural', 'isochronic', 'hybrid'] as EntrainmentMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() =>
                    s.patchAudio({
                      mode: m,
                      entrainmentLevel: m !== 'off' && s.entrainmentLevel < 0.05 ? 0.28 : s.entrainmentLevel,
                    })
                  }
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
                      entrainmentLevel: Math.max(0.24, s.entrainmentLevel),
                    })
                  }
                  className={`px-3 py-1 rounded-full text-[11px] border ${
                    Math.abs(s.beatHz - band.hz) < 0.5 && s.mode !== 'off'
                      ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                  }`}
                >
                  {band.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-1 sm:grid-cols-2 sm:gap-x-5">
            <SliderRow
              label="Beat Target"
              value={s.beatHz}
              min={1}
              max={44}
              step={0.1}
              format={(v) => `${v.toFixed(1)} Hz`}
              onChange={(v) => s.patchAudio({ beatHz: v })}
            />
            <SliderRow
              label="Oster Carrier"
              hint="180–440 Hz"
              value={s.carrierHz}
              min={120}
              max={480}
              step={1}
              format={(v) => `${Math.round(v)} Hz`}
              onChange={(v) => s.patchAudio({ carrierHz: v })}
            />
            <SliderRow
              label="Entrainment Level"
              value={s.entrainmentLevel}
              onChange={(v) => s.patchAudio({ entrainmentLevel: v })}
            />
            <SliderRow
              label="Speech Shield"
              hint="300–3,400 Hz"
              value={s.speechShield}
              onChange={(v) =>
                s.patchAudio({
                  speechShield: v,
                  pinkLevel: v > 0.05 ? Math.max(0.45, s.pinkLevel) : s.pinkLevel,
                })
              }
            />
            <SliderRow
              label="Pink Noise"
              hint="-3 dB/oct"
              value={s.pinkLevel}
              onChange={(v) => s.patchAudio({ pinkLevel: v })}
            />
            <SliderRow
              label="Brown Noise"
              hint="-6 dB/oct"
              value={s.brownLevel}
              onChange={(v) => s.patchAudio({ brownLevel: v })}
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                s.patchAudio({
                  gamma40: s.gamma40 > 0.1 ? 0 : 0.75,
                  pinkLevel: s.gamma40 > 0.1 ? s.pinkLevel : Math.max(0.45, s.pinkLevel),
                })
              }
              className={`zen-pill px-3.5 text-xs border ${
                s.gamma40 > 0.1
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
              }`}
            >
              40 Hz Gamma Shimmer
            </button>

            <button
              type="button"
              onClick={() =>
                s.patchAudio({
                  tide08: s.tide08 > 0.1 ? 0 : 0.65,
                  brownLevel: s.tide08 > 0.1 ? s.brownLevel : Math.max(0.55, s.brownLevel),
                })
              }
              className={`zen-pill px-3.5 text-xs border ${
                s.tide08 > 0.1
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
              }`}
            >
              0.8 Hz Slow-Wave Tide
            </button>
          </div>
        </div>
      </section>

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
