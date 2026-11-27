import { useState } from 'react';
import { BRAIN_BANDS, REPLACEMENTS, SCENES, WELCOME_CARDS } from '../core/presets';
import { useTonrelloStore, type EntStrength } from '../core/store';
import type { EntrainmentMode, NatureLayer } from '../audio/TonrelloEngine';
import type { MusicPace, MusicScale } from '../audio/GenerativeMusic';
import { EnsoRing, formatClock } from '../components/EnsoRing';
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
    <div className="space-y-12">
      {/* Open Breathing Hero Sanctuary (Zero Heavy Borders) */}
      <section className="pt-2 sm:pt-4 flex flex-col items-center text-center space-y-8">
        {/* Clean Mood Selector */}
        <div className="ui-seg max-w-full overflow-x-auto">
          {SCENES.slice(0, 6).map((scene) => (
            <button
              key={scene.id}
              type="button"
              data-active={s.activeSceneId === scene.id}
              onClick={() => {
                s.applyScene(scene.id);
                if (!s.isPlaying) void s.togglePlay();
              }}
              className="ui-seg-item whitespace-nowrap"
            >
              {scene.name}
            </button>
          ))}
        </div>

        {/* Minimal Light-Weight Title */}
        <div className="space-y-2 max-w-lg">
          <p className="ui-eyebrow text-[var(--md-primary)]">
            {route.path === '/' ? activeScene.tag : route.replaces.split('·')[0]}
          </p>
          <h1 className="ui-display">{route.path === '/' ? activeScene.name : route.h1}</h1>
          <p className="text-sm text-[var(--md-muted)]">
            {route.path === '/' ? activeScene.aim : route.subtitle}
          </p>
        </div>

        {/* Binauro-Style Bioluminescent Orb Centerpiece */}
        <EnsoRing
          mode="ambient"
          size={248}
          playing={s.isPlaying}
          centerLabel={
            s.timerRunning && s.timerKind === 'sleep-fade'
              ? formatClock(s.timerRemainingSec)
              : undefined
          }
          onCenterClick={() => void s.togglePlay()}
        />

        {/* Slim Everyday Controls */}
        <div className="w-full max-w-sm space-y-5">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => void s.togglePlay()}
              className="ui-btn ui-btn-primary px-6"
            >
              {s.isPlaying ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4" />}
              <span>{s.isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              data-active={s.nightSafe}
              onClick={() => s.patchAudio({ nightSafe: !s.nightSafe })}
              className="ui-chip"
            >
              {s.nightSafe ? 'Warm On' : 'Night Warm'}
            </button>

            <button
              type="button"
              data-active={s.timerRunning && s.timerKind === 'sleep-fade'}
              onClick={() => s.startTimer('sleep-fade', 30, true)}
              className="ui-chip"
            >
              30m Fade
            </button>

            <button
              type="button"
              data-active={tuneOpen}
              onClick={() => setTuneOpen(!tuneOpen)}
              aria-expanded={tuneOpen}
              className="ui-chip"
            >
              <TuneIcon />
              <span>Tune</span>
            </button>
          </div>

          <M3Slider
            label="Volume"
            value={s.muted ? 0 : s.masterVolume}
            onChange={(v) => s.patchAudio({ masterVolume: v, muted: false })}
          />
        </div>
      </section>

      {/* Quiet Optional Quick-Start Strip for New Visitors on '/' */}
      {showWelcome && (
        <section className="ui-surface p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="ui-eyebrow">Quick Start Intentions</p>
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
              <button type="button" onClick={s.dismissWelcome} className="ui-chip min-h-[34px] px-3 text-xs">
                Dismiss
              </button>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {WELCOME_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => void launchWelcomeCard(card)}
                className="text-left p-4 rounded-2xl bg-[var(--md-surface)] hover:bg-[var(--md-surface-high)] border-0 cursor-pointer transition-colors space-y-1"
              >
                <span className="text-sm font-medium text-[var(--md-ink)] block">{card.title}</span>
                <span className="text-xs text-[var(--md-muted)] block">{card.desc}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Progressive Borderless Tonal Tuning Sheet */}
      {tuneOpen && (
        <section className="grid gap-4 md:grid-cols-2">
          <div className="ui-surface p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="ui-title">3D Nature Space</h2>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  data-active={Boolean(s.livingDrift)}
                  onClick={() => s.patchAudio({ livingDrift: !s.livingDrift })}
                  className="ui-chip min-h-[34px] px-3 text-xs"
                >
                  {s.livingDrift ? 'Drift On' : 'Static'}
                </button>
                <button
                  type="button"
                  data-active={s.ecoSpatial}
                  onClick={() => s.patchAudio({ ecoSpatial: !s.ecoSpatial })}
                  className="ui-chip min-h-[34px] px-3 text-xs"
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
                  data-active={primaryNature === item.key && natureVolume > 0.05}
                  onClick={() => selectNature(item.key)}
                  className="ui-chip min-h-[36px] px-3.5 text-xs"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <M3Slider label="Nature Blend" value={natureVolume} onChange={setNatureVolume} />
          </div>

          <div className="ui-surface p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="ui-title">Generative Music</h2>
              <button
                type="button"
                data-active={s.musicEnabled}
                onClick={() => s.patchAudio({ musicEnabled: !s.musicEnabled })}
                className="ui-chip min-h-[34px] px-3.5 text-xs"
              >
                {s.musicEnabled ? 'On' : 'Off'}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SCALES.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  data-active={s.musicScale === sc.id && s.musicEnabled}
                  onClick={() => s.patchAudio({ musicScale: sc.id, musicEnabled: true })}
                  className="ui-chip min-h-[36px] px-3.5 text-xs"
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
                  data-active={s.musicPace === pItem.id && s.musicEnabled}
                  onClick={() => s.patchAudio({ musicPace: pItem.id, musicEnabled: true })}
                  className="ui-chip min-h-[34px] px-3 text-[11px]"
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

          <div className="ui-surface p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="ui-title">Neural Entrainment</h2>
              <div className="flex gap-1">
                <button
                  type="button"
                  data-active={s.multiMinRamp}
                  onClick={() => s.setMultiMinRamp(!s.multiMinRamp)}
                  className="ui-chip min-h-[34px] px-2.5 text-[11px]"
                >
                  Ramp
                </button>
                {(['subtle', 'balanced', 'deep'] as EntStrength[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    data-active={s.entStrength === st}
                    onClick={() => s.setEntStrength(st)}
                    className="ui-chip min-h-[34px] px-2.5 text-[11px] capitalize"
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
                  data-active={s.mode === m}
                  onClick={() => s.patchAudio({ mode: m })}
                  className="ui-chip min-h-[36px] px-3 text-xs capitalize"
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
                  data-active={Math.abs(s.beatHz - band.hz) < 0.6 && s.mode !== 'off'}
                  onClick={() =>
                    s.patchAudio({
                      beatHz: band.hz,
                      carrierHz: band.carrierHz,
                      mode: s.mode === 'off' ? 'hybrid' : s.mode,
                    })
                  }
                  className="ui-chip min-h-[34px] px-3 text-[11px]"
                >
                  {band.label}
                </button>
              ))}
            </div>
          </div>

          <div className="ui-surface p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="ui-title">Spectral Noise Bed</h2>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  data-active={s.gamma40 > 0.15}
                  onClick={() =>
                    s.patchAudio({
                      gamma40: s.gamma40 > 0.15 ? 0 : 0.75,
                      tide08: 0,
                      pinkLevel: s.gamma40 > 0.15 ? s.pinkLevel : Math.max(0.45, s.pinkLevel),
                    })
                  }
                  className="ui-chip min-h-[34px] px-3 text-xs"
                >
                  40 Hz
                </button>
                <button
                  type="button"
                  data-active={s.tide08 > 0.15}
                  onClick={() =>
                    s.patchAudio({
                      tide08: s.tide08 > 0.15 ? 0 : 0.65,
                      gamma40: 0,
                      brownLevel: s.tide08 > 0.15 ? s.brownLevel : Math.max(0.5, s.brownLevel),
                    })
                  }
                  className="ui-chip min-h-[34px] px-3 text-xs"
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
                  data-active={noiseType === opt.id}
                  onClick={() => setNoiseType(opt.id as 'off' | 'pink' | 'brown' | 'shield')}
                  className="ui-chip min-h-[36px] px-3.5 text-xs"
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
      <details className="ui-surface p-5 sm:p-6 group">
        <summary className="cursor-pointer list-none flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="ui-eyebrow text-[var(--md-primary)] block">Zero Subscriptions</span>
            <span className="ui-title">
              What Tonrello replaces free ($0 vs ~$300–$450+/year)
            </span>
          </div>
          <span className="ui-chip min-h-[36px] px-4 text-xs">
            <span className="group-open:hidden">Compare</span>
            <span className="hidden group-open:inline">Hide</span>
          </span>
        </summary>

        <div className="overflow-x-auto mt-5 pt-4 border-t border-[var(--md-hairline)]">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--md-hairline)] text-[var(--md-muted)]">
                <th className="py-2 pr-4 font-medium">Capability</th>
                <th className="py-2 pr-4 font-medium">Typical Paid Stack</th>
                <th className="py-2 font-medium text-[var(--md-primary)]">Tonrello ($0)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--md-hairline)]">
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
