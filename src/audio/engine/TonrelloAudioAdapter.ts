import { tonrelloEngine, type EngineSnapshot } from '../TonrelloEngine';
import type { AudioEnginePort } from './AudioEnginePort';

/**
 * Adapter keeps the existing, validated-in-progress DSP implementation behind
 * a stable boundary. Replace the implementation only after parity tests exist.
 */
class TonrelloAudioAdapter implements AudioEnginePort {
  start(snapshot: EngineSnapshot): Promise<void> {
    return tonrelloEngine.start(snapshot);
  }

  pause(): void {
    tonrelloEngine.pause();
  }

  applySnapshot(snapshot: EngineSnapshot): void {
    tonrelloEngine.applySnapshot(snapshot);
  }

  setInterruptListener(listener: (interrupted: boolean) => void): void {
    tonrelloEngine.setInterruptListener(listener);
  }
}

export const audioEngine: AudioEnginePort = new TonrelloAudioAdapter();
