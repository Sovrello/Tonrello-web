import type { EngineSnapshot } from '../TonrelloEngine';

/**
 * UI-independent contract for Tonrello's playback runtime.
 * Implementations own AudioContext, worklets, routing and device lifecycle.
 */
export interface AudioEnginePort {
  start(snapshot: EngineSnapshot): Promise<void>;
  pause(): void;
  applySnapshot(snapshot: EngineSnapshot): void;
  setInterruptListener(listener: (interrupted: boolean) => void): void;
}
