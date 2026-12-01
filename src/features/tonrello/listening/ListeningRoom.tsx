import { useEffect, useMemo, useState } from 'react';
import { audioEngine } from '../../../audio/engine/TonrelloAudioAdapter';
import { createAmbientSnapshot } from './createAmbientSnapshot';
import type { EngineSnapshot, EntrainmentMode, NatureLayer } from '../../../audio/types';

const natureLabels: Record<NatureLayer, string> = {
  rain: 'Rain',
  hearth: 'Fireplace',
  wind: 'Wind',
  coast: 'Coast',
};

const scenes = {
  rain: { volume: 0.48, pink: 0.08, brown: 0.08, speech: 0, nature: { rain: 0.68, hearth: 0, wind: 0.08, coast: 0 }, music: false, musicLevel: 0.2, mode: 'off' as EntrainmentMode, nightSafe: false, motion: 0.2, room: 0.32 },
  focus: { volume: 0.42, pink: 0.12, brown: 0.08, speech: 0.16, nature: { rain: 0, hearth: 0, wind: 0, coast: 0 }, music: true, musicLevel: 0.18, mode: 'off' as EntrainmentMode, nightSafe: false, motion: 0.12, room: 0.08 },
  night: { volume: 0.32, pink: 0.1, brown: 0.2, speech: 0, nature: { rain: 0.24, hearth: 0.08, wind: 0, coast: 0 }, music: false, musicLevel: 0.15, mode: 'off' as EntrainmentMode, nightSafe: true, motion: 0.08, room: 0.24 },
  coast: { volume: 0.5, pink: 0, brown: 0, speech: 0, nature: { rain: 0, hearth: 0, wind: 0.24, coast: 0.48 }, music: true, musicLevel: 0.16, mode: 'off' as EntrainmentMode, nightSafe: false, motion: 0.72, room: 0.18 },
};

function LevelControl({ label, value, onChange, help }: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  help?: string;
}) {
  return (
    <label className="studio-control">
      <span>{label}<output>{Math.round(value * 100)}%</output></span>
      <input type="range" min="0" max="1" step="0.01" value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))} />
      {help && <small>{help}</small>}
    </label>
  );
}

export default function ListeningRoom() {
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [interrupted, setInterrupted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.55);
  const [pink, setPink] = useState(0.16);
  const [brown, setBrown] = useState(0.1);
  const [speechShield, setSpeechShield] = useState(0);
  const [nature, setNature] = useState<Record<NatureLayer, number>>({
    rain: 0.42, hearth: 0, wind: 0.12, coast: 0,
  });
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [musicLevel, setMusicLevel] = useState(0.25);
  const [musicScale, setMusicScale] = useState<EngineSnapshot['musicScale']>('pentatonic');
  const [musicPace, setMusicPace] = useState<NonNullable<EngineSnapshot['musicPace']>>('sparse');
  const [musicPad, setMusicPad] = useState(true);
  const [musicPlucks, setMusicPlucks] = useState(true);
  const [musicBowls, setMusicBowls] = useState(false);
  const [mode, setMode] = useState<EntrainmentMode>('off');
  const [beatHz, setBeatHz] = useState(10);
  const [entrainmentLevel, setEntrainmentLevel] = useState(0.12);
  const [nightSafe, setNightSafe] = useState(false);
  const [ecoSpatial, setEcoSpatial] = useState(false);
  const [spatialRotation, setSpatialRotation] = useState(0);
  const [spatialMotion, setSpatialMotion] = useState(0.45);
  const [roomMix, setRoomMix] = useState(0.28);

  const snapshot = useMemo<EngineSnapshot>(() => ({
    ...createAmbientSnapshot(volume),
    pinkLevel: pink,
    brownLevel: brown,
    speechShield,
    nature,
    musicEnabled,
    musicLevel,
    musicScale,
    musicPace,
    musicPad,
    musicPlucks,
    musicBowls,
    mode,
    beatHz,
    entrainmentLevel: mode === 'off' ? 0 : entrainmentLevel,
    nightSafe,
    ecoSpatial,
    spatialRotation,
    spatialMotion,
    roomMix,
  }), [volume, pink, brown, speechShield, nature, musicEnabled, musicLevel, musicScale,
    musicPace, musicPad, musicPlucks, musicBowls, mode, beatHz, entrainmentLevel, nightSafe, ecoSpatial,
    spatialRotation, spatialMotion, roomMix]);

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
        await audioEngine.start(snapshot);
        setPlaying(true);
      }
    } catch (cause) {
      setPlaying(false);
      setError(cause instanceof Error ? cause.message : 'Audio could not be started. Check browser audio support and try again.');
    } finally {
      setBusy(false);
    }
  }

  function updateNature(layer: NatureLayer, value: number) {
    setNature((current) => ({ ...current, [layer]: value }));
  }

  function applyScene(name: keyof typeof scenes) {
    const scene = scenes[name];
    setVolume(scene.volume);
    setPink(scene.pink);
    setBrown(scene.brown);
    setSpeechShield(scene.speech);
    setNature(scene.nature);
    setMusicEnabled(scene.music);
    setMusicLevel(scene.musicLevel);
    setMode(scene.mode);
    setNightSafe(scene.nightSafe);
    setSpatialMotion(scene.motion);
    setRoomMix(scene.room);
  }

  return (
    <section aria-labelledby="listening-room-title" className="studio">
      <div className="studio-intro">
        <p className="eyebrow">TONRELLO · ON-DEVICE AUDIO</p>
        <h2 id="listening-room-title">Build your listening environment.</h2>
        <p>Mix procedural sound layers, coloured noise and original generative tones. Audio is generated in your browser; playback begins only after you press start.</p>
        <div className="studio-actions">
          <button type="button" onClick={togglePlayback} disabled={busy} aria-pressed={playing} className="tool-button">
            {busy ? 'Starting…' : playing ? 'Pause audio' : 'Start listening'}
          </button>
          <LevelControl label="Master output" value={volume} onChange={setVolume} />
        </div>
        <p className="copy" role={error ? 'alert' : 'status'} aria-live="polite">
          {error ? error : interrupted ? 'Audio was interrupted by the device. Press start to resume.' : playing ? 'Playing on this device.' : 'Playback stopped.'}
        </p>
      </div>

      <section className="studio-card scene-picker" aria-label="Starting scenes">
        <h3>Start with a scene</h3>
        <p>Choose a starting mix, then adjust any control below.</p>
        <div className="scene-buttons">
          <button type="button" className="tool-button secondary" onClick={() => applyScene('rain')}>Rain room</button>
          <button type="button" className="tool-button secondary" onClick={() => applyScene('focus')}>Quiet focus</button>
          <button type="button" className="tool-button secondary" onClick={() => applyScene('night')}>Night</button>
          <button type="button" className="tool-button secondary" onClick={() => applyScene('coast')}>Open coast</button>
        </div>
      </section>

      <div className="studio-grid">
        <section className="studio-card" aria-labelledby="noise-title">
          <h3 id="noise-title">Colored noise & speech masking</h3>
          <p>Noise is synthesized locally. Speech emphasis can add energy in the vocal-frequency region; it does not guarantee speech privacy or complete masking.</p>
          <LevelControl label="Pink noise" value={pink} onChange={setPink} />
          <LevelControl label="Brown noise" value={brown} onChange={setBrown} />
          <LevelControl label="Speech-band emphasis" value={speechShield} onChange={setSpeechShield}
            help="A spectral emphasis control, not a speech-removal filter." />
        </section>

        <section className="studio-card" aria-labelledby="nature-title">
          <h3 id="nature-title">Nature layers</h3>
          <p>Blend continuously generated ambient textures.</p>
          {(Object.keys(natureLabels) as NatureLayer[]).map((layer) => (
            <LevelControl key={layer} label={natureLabels[layer]} value={nature[layer]}
              onChange={(value) => updateNature(layer, value)} />
          ))}
        </section>

        <section className="studio-card" aria-labelledby="music-title">
          <h3 id="music-title">Generative composition</h3>
          <label className="studio-toggle"><input type="checkbox" checked={musicEnabled}
            onChange={(event) => setMusicEnabled(event.currentTarget.checked)} /> Enable generative music</label>
          <LevelControl label="Music level" value={musicLevel} onChange={setMusicLevel} />
          <label className="studio-control"><span>Scale</span>
            <select value={musicScale} onChange={(event) => setMusicScale(event.currentTarget.value as EngineSnapshot['musicScale'])}>
              <option value="pentatonic">Pentatonic</option><option value="hirajoshi">Hirajoshi</option>
              <option value="lydian">Lydian</option><option value="drone">Drone</option>
            </select>
          </label>
          <label className="studio-control"><span>Density</span>
            <select value={musicPace} onChange={(event) => setMusicPace(event.currentTarget.value as NonNullable<EngineSnapshot['musicPace']>)}>
              <option value="sparse">Sparse</option><option value="balanced">Balanced</option><option value="flowing">Flowing</option>
            </select>
          </label>
          <div className="studio-checks">
            <label><input type="checkbox" checked={musicPad} onChange={(event) => setMusicPad(event.currentTarget.checked)} /> Sustained pads</label>
            <label><input type="checkbox" checked={musicPlucks} onChange={(event) => setMusicPlucks(event.currentTarget.checked)} /> Plucked tones</label>
            <label><input type="checkbox" checked={musicBowls} onChange={(event) => setMusicBowls(event.currentTarget.checked)} /> Bowl tones</label>
          </div>
        </section>

        <section className="studio-card" aria-labelledby="spatial-title">
          <h3 id="spatial-title">Spatial field & tone</h3>
          <p>Rotate the encoded sound field, adjust source motion and blend in a short diffuse room response. Spatial rendering is binaural when the decoder loads successfully.</p>
          <label className="studio-control"><span>Sound-field rotation · {Math.round(spatialRotation)}°</span>
            <input type="range" min="0" max="360" step="1" value={spatialRotation}
              onChange={(event) => setSpatialRotation(Number(event.currentTarget.value))} />
          </label>
          <LevelControl label="Orbital movement" value={spatialMotion} onChange={setSpatialMotion}
            help="Controls the movement of wind and bowl layers around the listener." />
          <LevelControl label="Room reflections" value={roomMix} onChange={setRoomMix}
            help="Adds a short diffuse reflection tail; keep low for a more direct sound." />
          <label className="studio-control"><span>Entrainment mode</span>
            <select value={mode} onChange={(event) => setMode(event.currentTarget.value as EntrainmentMode)}>
              <option value="off">Off</option><option value="binaural">Binaural beat</option>
              <option value="isochronic">Isochronic pulse</option><option value="hybrid">Hybrid</option>
            </select>
          </label>
          <LevelControl label="Tone level" value={entrainmentLevel} onChange={setEntrainmentLevel} />
          <label className="studio-control"><span>Beat frequency · {beatHz.toFixed(1)} Hz</span>
            <input type="range" min="0.5" max="40" step="0.5" value={beatHz}
              onChange={(event) => setBeatHz(Number(event.currentTarget.value))} />
          </label>
          <label className="studio-toggle"><input type="checkbox" checked={nightSafe}
            onChange={(event) => setNightSafe(event.currentTarget.checked)} /> Reduced high frequencies</label>
          <label className="studio-toggle"><input type="checkbox" checked={ecoSpatial}
            onChange={(event) => setEcoSpatial(event.currentTarget.checked)} /> Lower-cost first-order spatial rendering</label>
          <small>Binaural beats and binaural spatial cues require stereo headphones. If the spatial decoder is unavailable, the signal falls back to the browser's stereo output.</small>
        </section>
      </div>
    </section>
  );
}
