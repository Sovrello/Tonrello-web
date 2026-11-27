import { useState } from 'react';
import { BRAIN_BANDS, REPLACEMENTS, SCENES, WELCOME_CARDS } from '../core/presets';
import { useTonrelloStore, type EntStrength } from '../core/store';
import type { EntrainmentMode, NatureLayer } from '../audio/TonrelloEngine';
import type { MusicPace, MusicScale } from '../audio/GenerativeMusic';
import { M3Slider } from '../components/Ui';
import { PauseIcon, PlayIcon, TuneIcon } from '../components/Icons';
import { RouteKnowledge, type RouteEntry } from '../components/RouteKnowledge';

const ENV_SPACES: Array<{ key: NatureLayer; label: string }> = [
  { key: 'rain', label: 'Rain' },
  { key: 'wind', label: 'Wind' },
  { key: 'coast', label: 'Coast' },
  { key: 'hearth', label: 'Hearth' },
];

const SCALES: Array<{ id: MusicScale; label: string }> = [
  { id: 'hirajoshi', label: 'Hirajoshi' },
  { id: 'pentatonic', label: 'Pentatonic' },
  { id: 'lydian', label: 'Lydian' },
  { id: 'drone', label: 'Drone' },
];

const PACES: Array<{ id: MusicPace; label: string }> = [
  { id: 'sparse', label: 'Sparse' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'flowing', label: 'Flowing' },
];

export function StudioView({ route }: { route: RouteEntry }) {
  const s = useTonrelloStore();
  const [tuneOpen, setTuneOpen] = useState(false);

  const showWelcome = route.path === '/' && !s.skipWelcome && !s.welcomeDismissed;
  const activeScene = SCENES.find((sc) => sc.id === s.activeSceneId) ?? SCENES[0];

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

  // Single Nature Layer Focus + Unified Level
  const primaryNature: NatureLayer =
    (['rain', 'wind', 'coast', 'hearth'] as NatureLayer[]).reduce((best, cur) =>
      s.nature[cur] > s.nature[best] ? cur : best
    );
  const natureVolume = Math.max(s.nature.rain, s.nature.wind, s.nature.coast, s.nature.hearth);

  const selectNature = (layer: NatureLayer) => {
    const level = Math.max(0.45, natureVolume);
    s.patchAudio({
      nature: {
        rain: layer === 'rain' ? level : 0,
        wind: layer === 'wind' ? level : 0,
        coast: layer === 'coast' ? level : 0,
        hearth: layer === 'hearth' ? level : 0,
      },
    });
  };

  const setNatureVolume = (val: number) => {
    s.patchAudio({
      nature: {
        rain: primaryNature === 'rain' ? val : s.nature.rain > 0.05 ? val * 0.45 : 0,
        wind: primaryNature === 'wind' ? val : s.nature.wind > 0.05 ? val * 0.45 : 0,
        coast: primaryNature === 'coast' ? val : s.nature.coast > 0.05 ? val * 0.45 : 0,
        hearth: primaryNature === 'hearth' ? val : s.nature.hearth > 0.05 ? val * 0.45 : 0,
      },
    });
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
    if (type === 'off') s.patchAudio({ pinkLevel: 0, brownLevel: 0, speechShield: 0 });
    else if (type === 'pink') s.patchAudio({ pinkLevel: 0.58, brownLevel: 0.12, speechShield: 0 });
    else if (type === 'brown') s.patchAudio({ pinkLevel: 0.08, brownLevel: 0.72, speechShield: 0 });
    else s.patchAudio({ pinkLevel: 0.68, brownLevel: 0.22, speechShield: 0.82 });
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

  return (
    <div className="space-y-8">
      {/* Compact Optional Welcome Strip (does NOT block Hero Player) */}
      {showWelcome && (
        <section className="m3-card-tonal p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="m3-eyebrow">Quick Start</p>
              <h2 className="m3-h2">What brings you here today?</h2>
            </div>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-[var(--md-muted)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={s.skipWelcome}
                  onChange={(e) => s.setSkipWelcome(e.target.checked)}
                  className="w-4 h-4 accent-[var(--md-primary)]"
                />
                Skip next time
              </label>
              <button type="button" onClick={s.dismissWelcome} className="m3-chip text-xs px-3.5">
                Hide
              </button>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {WELCOME_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => void launchWelcomeCard(card)}
                className="text-left p-4 rounded-2xl bg-[var(--md-surface-card)] border border-[var(--md-outline)] hover:border-[var(--md-primary)] transition-colors space-y-1"
              >
                <span className="text-sm font-medium text-[var(--md-ink)] block">{card.title}</span>
                <span className="text-xs text-[var(--md-muted)] block">{card.desc}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Binauro-Inspired Calm Hero Player */}
      <section className="relative m3-card p-6 sm:p-10 overflow-hidden">
        <div className="m3-ambient-aura" aria-hidden="true" />

        <div className="relative z-10 flex flex-col items-center text-center max-w-xl mx-auto space-y-7">
          {/* Mood Presets Row */}
          <div className="flex flex-wrap justify-center gap-2">
            {SCENES.slice(0, 6).map((scene) => (
              <button
                key={scene.id}
                type="button"
                onClick={() => {
                  s.applyScene(scene.id);
                  if (!s.isPlaying) void s.togglePlay();
                }}
                className={`m3-chip ${s.activeSceneId === scene.id ? 'm3-chip-active' : ''}`}
              >
                {scene.name}
              </button>
            ))}
          </div>

          {/* Title & Aim */}
          <div className="space-y-2">
            <p className="m3-eyebrow">
              {route.path === '/' ? activeScene.tag : route.replaces.split('·')[0]}
            </p>
            <h1 className="m3-h1">
              {route.path === '/' ? activeScene.name : route.h1}
            </h1>
            <p className="text-sm sm:text-base text-[var(--md-muted)]">
              {route.path === '/' ? activeScene.aim : route.subtitle}
            </p>
          </div>

          {/* Giant Material You Morphing Play / Pause FAB */}
          <button
            type="button"
            data-playing={s.isPlaying}
            onClick={() => void s.togglePlay()}
            aria-label={s.isPlaying ? 'Pause soundscape' : 'Play soundscape'}
            className="m3-fab"
          >
            {s.isPlaying ? <PauseIcon className="w-7 h-7" /> : <PlayIcon className="w-7 h-7 ml-0.5" />}
          </button>

          {/* Everyday Essential Controls (Volume + Timer + Night Warm + Tune Drawer) */}
          <div className="w-full max-w-md space-y-4">
            <M3Slider
              label="Master Volume"
              value={s.muted ? 0 : s.masterVolume}
              onChange={(v) => s.patchAudio({ masterVolume: v, muted: false })}
            />

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => s.patchAudio({ nightSafe: !s.nightSafe })}
                className={`m3-chip ${s.nightSafe ? 'm3-chip-active' : ''}`}
              >
                {s.nightSafe ? 'Night Warm On' : 'Night Warm'}
              </button>

              <button
                type="button"
                onClick={() => s.startTimer('sleep-fade', 30, true)}
                className={`m3-chip ${s.timerRunning && s.timerKind === 'sleep-fade' ? 'm3-chip-active' : ''}`}
              >
                30m Fade Timer
              </button>

              <button
                type="button"
                onClick={() => setTuneOpen(!tuneOpen)}
                aria-expanded={tuneOpen}
                className={`m3-chip ${tuneOpen ? 'm3-chip-active' : ''}`}
              >
                <TuneIcon />
                <span>{tuneOpen ? 'Hide Sound Tuning' : 'Tune Sound'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Progressive "Tune Sound" Drawer (4 Simple Macro Controls, Zero Cockpit Clutter) */}
      {tuneOpen && (
        <section className="grid gap-4 md:grid-cols-2">
          {/* 1. Nature Space */}
          <div className="m3-card-tonal p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="m3-h2">3D Nature Space</h2>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => s.patchAudio({ livingDrift: !s.livingDrift })}
                  className={`m3-chip min-h-[34px] px-3 text-xs ${s.livingDrift ? 'm3-chip-active' : ''}`}
                >
                  {s.livingDrift ? 'Drift On' : 'Static'}
                </button>
                <button
                  type="button"
                  onClick={() => s.patchAudio({ ecoSpatial: !s.ecoSpatial })}
                  className={`m3-chip min-h-[34px] px-3 text-xs ${s.ecoSpatial ? 'm3-chip-active' : ''}`}
                >
                  {s.ecoSpatial ? 'Order 1 Eco' : 'Order 3'}
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ENV_SPACES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => selectNature(item.key)}
                  className={`m3-chip min-h-[36px] px-3.5 text-xs ${
                    primaryNature === item.key && natureVolume > 0.05 ? 'm3-chip-active' : ''
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <M3Slider label="Nature Blend" value={natureVolume} onChange={setNatureVolume} />
          </div>

          {/* 2. Generative Zen Music */}
          <div className="m3-card-tonal p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="m3-h2">Generative Zen Music</h2>
              <button
                type="button"
                onClick={() => s.patchAudio({ musicEnabled: !s.musicEnabled })}
                className={`m3-chip min-h-[34px] px-3 text-xs ${s.musicEnabled ? 'm3-chip-active' : ''}`}
              >
                {s.musicEnabled ? 'On' : 'Off'}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SCALES.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => s.patchAudio({ musicScale: sc.id, musicEnabled: true })}
                  className={`m3-chip min-h-[36px] px-3.5 text-xs ${
                    s.musicScale === sc.id && s.musicEnabled ? 'm3-chip-active' : ''
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PACES.map((pItem) => (
                <button
                  key={pItem.id}
                  type="button"
                  onClick={() => s.patchAudio({ musicPace: pItem.id, musicEnabled: true })}
                  className={`m3-chip min-h-[34px] px-3 text-[11px] ${
                    s.musicPace === pItem.id && s.musicEnabled ? 'm3-chip-active' : ''
                  }`}
                >
                  {pItem.label}
                </button>
              ))}
            </div>
            <M3Slider
              label="Music Blend"
              value={s.musicLevel}
              onChange={(v) => s.patchAudio({ musicLevel: v, musicEnabled: true })}
            />
          </div>

          {/* 3. Neural Entrainment */}
          <div className="m3-card-tonal p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="m3-h2">Neural Entrainment</h2>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => s.setMultiMinRamp(!s.multiMinRamp)}
                  className={`m3-chip min-h-[34px] px-2.5 text-[11px] ${s.multiMinRamp ? 'm3-chip-active' : ''}`}
                >
                  Ramp
                </button>
                {(['subtle', 'balanced', 'deep'] as EntStrength[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => s.setEntStrength(st)}
                    className={`m3-chip min-h-[34px] px-2.5 text-[11px] capitalize ${
                      s.entStrength === st ? 'm3-chip-active' : ''
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['hybrid', 'binaural', 'isochronic', 'off'] as EntrainmentMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => s.patchAudio({ mode: m })}
                  className={`m3-chip min-h-[36px] px-3 text-xs capitalize ${
                    s.mode === m ? 'm3-chip-active' : ''
                  }`}
                >
                  {m === 'hybrid' ? 'Hybrid' : m}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BRAIN_BANDS.map((band) => (
                <button
                  key={band.id}
                  type="button"
                  onClick={() =>
                    s.patchAudio({
                      beatHz: band.hz,
                      carrierHz: band.carrierHz,
                      mode: s.mode === 'off' ? 'hybrid' : s.mode,
                    })
                  }
                  className={`m3-chip min-h-[34px] px-3 text-[11px] ${
                    Math.abs(s.beatHz - band.hz) < 0.6 && s.mode !== 'off' ? 'm3-chip-active' : ''
                  }`}
                >
                  {band.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Spectral Noise Blanket */}
          <div className="m3-card-tonal p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="m3-h2">Spectral Noise Blanket</h2>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    s.patchAudio({
                      gamma40: s.gamma40 > 0.15 ? 0 : 0.75,
                      tide08: 0,
                      pinkLevel: s.gamma40 > 0.15 ? s.pinkLevel : Math.max(0.45, s.pinkLevel),
                    })
                  }
                  className={`m3-chip min-h-[34px] px-3 text-xs ${s.gamma40 > 0.15 ? 'm3-chip-active' : ''}`}
                >
                  40 Hz
                </button>
                <button
                  type="button"
                  onClick={() =>
                    s.patchAudio({
                      tide08: s.tide08 > 0.15 ? 0 : 0.65,
                      gamma40: 0,
                      brownLevel: s.tide08 > 0.15 ? s.brownLevel : Math.max(0.5, s.brownLevel),
                    })
                  }
                  className={`m3-chip min-h-[34px] px-3 text-xs ${s.tide08 > 0.15 ? 'm3-chip-active' : ''}`}
                >
                  Slow Tide
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'off', label: 'Off' },
                { id: 'pink', label: 'Pink' },
                { id: 'brown', label: 'Brown' },
                { id: 'shield', label: 'Speech Shield' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setNoiseType(opt.id as 'off' | 'pink' | 'brown' | 'shield')}
                  className={`m3-chip min-h-[36px] px-3.5 text-xs ${
                    noiseType === opt.id ? 'm3-chip-active' : ''
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <M3Slider label="Noise Volume" value={noiseVolume} onChange={setNoiseVolume} />
          </div>
        </section>
      )}

      {/* Quiet Collapsible Subscription Replacement Comparison */}
      <details className="m3-card p-5 sm:p-6 group">
        <summary className="cursor-pointer list-none flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="m3-eyebrow block">Zero Subscriptions</span>
            <span className="font-serif-zen text-lg text-[var(--md-ink)]">
              See what Tonrello replaces free ($0 vs ~$300–$450+/year)
            </span>
          </div>
          <span className="m3-chip min-h-[36px] px-4 text-xs">
            <span className="group-open:hidden">Compare</span>
            <span className="hidden group-open:inline">Hide</span>
          </span>
        </summary>

        <div className="overflow-x-auto mt-5 pt-4 border-t border-[var(--md-outline)]">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--md-outline)] text-[var(--md-muted)]">
                <th className="py-2 pr-4 font-medium">Capability</th>
                <th className="py-2 pr-4 font-medium">Typical Paid Stack</th>
                <th className="py-2 font-medium text-[var(--md-primary)]">Tonrello ($0)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--md-outline)]">
              {REPLACEMENTS.map((row) => (
                <tr key={row.category}>
                  <td className="py-2.5 pr-4 font-medium text-[var(--md-ink)]">{row.category}</td>
                  <td className="py-2.5 pr-4 text-[var(--md-muted)]">{row.paid}</td>
                  <td className="py-2.5 text-[var(--md-ink)]">{row.tonrello}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <RouteKnowledge route={route} />
    </div>
  );
}
