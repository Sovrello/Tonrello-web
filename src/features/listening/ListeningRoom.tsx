import { useEffect, useMemo, useState } from 'react';
import type { EngineSnapshot } from '../../audio/TonrelloEngine';
import { audioEngine } from '../../audio/engine/TonrelloAudioAdapter';

const createSnapshot = (masterVolume: number): EngineSnapshot => ({
  masterVolume,
  muted: false,
  nightSafe: false,
  ecoSpatial: false,
  livingDrift: true,
  mode: 'off',
  carrierHz: 220,
  beatHz: 10,
  entrainmentLevel: 0,
  pinkLevel: 0.16,
  brownLevel: 0.1,
  speechShield: 0,
  gamma40: 0,
  tide08: 0,
  nature: { rain: 0.42, hearth: 0, wind: 0.12, coast: 0 },
  musicEnabled: false,
  musicLevel: 0,
  musicScale: 'pentatonic',
  musicPace: 'sparse',
  musicPad: false,
  musicPlucks: false,
  musicBowls: false,
});

export default function ListeningRoom() {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [busy, setBusy] = useState(false);
  const [interrupted, setInterrupted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const snapshot = useMemo(() => createSnapshot(volume), [volume]);

  useEffect(() => {
    audioEngine.setInterruptListener(setInterrupted);
    return () => {
      audioEngine.setInterruptListener(() => undefined);
      audioEngine.pause();
    };
  }, []);

  useEffect(() => {
    if (playing) audioEngine.applySnapshot(snapshot);
  }, [playing, snapshot]);

  async function togglePlayback() {
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      if (playing) {
        audioEngine.pause();
        setPlaying(false);
      } else {
        // AudioContext creation/resume occurs only in response to this user gesture.
        await audioEngine.start(snapshot);
        setPlaying(true);
      }
    } catch (cause) {
      setPlaying(false);
      setError(cause instanceof Error ? cause.message : 'Audio could not be started.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="listening-room-title" className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-7 md:p-10">
      <p className="text-xs tracking-[0.28em] text-[var(--tonrello-accent)]">LISTENING ROOM · AMBIENT STUDY</p>
      <h1 id="listening-room-title" className="mt-4 text-3xl font-light md:text-4xl">Settle into the sound.</h1>
      <p className="mt-3 max-w-xl leading-7 text-[var(--tonrello-muted)]">A restrained procedural rain environment. Playback starts only when you choose to listen.</p>
      <div className="mt-9 flex flex-wrap items-center gap-5">
        <button type="button" onClick={togglePlayback} disabled={busy} aria-pressed={playing} className="min-w-36 rounded-full bg-[var(--tonrello-accent)] px-7 py-3 text-sm font-medium text-[#151817] disabled:opacity-50">
          {busy ? 'Starting…' : playing ? 'Pause sound' : 'Start listening'}
        </button>
        <label className="flex min-w-52 flex-col gap-2 text-sm">
          <span className="text-[var(--tonrello-muted)]">Output level · {Math.round(volume * 100)}%</span>
          <input aria-label="Output level" type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => setVolume(Number(event.currentTarget.value))} />
        </label>
      </div>
      <p className="mt-5 min-h-6 text-sm text-[var(--tonrello-muted)]" role="status" aria-live="polite">
        {error ? error : interrupted ? 'Audio was interrupted by the device. Press start to resume.' : playing ? 'Playing on this device.' : 'Playback is stopped.'}
      </p>
      <p className="mt-2 text-xs text-[var(--tonrello-muted)]">Use headphones for the intended listening experience. Keep the volume at a comfortable level.</p>
    </section>
  );
}
