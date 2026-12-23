import type { EvaluatedNeighbor, StepStatus } from '../algorithm/hillClimbing';

export type GameStatus =
  | 'idle'
  | 'searching'
  | 'improved'
  | 'paused'
  | 'trapped'
  | 'solved'
  | 'max_iterations';

export type SpeedPreset = 'slow' | 'normal' | 'fast';

export interface HistoryEntry {
  /** Monotonic row index across the full session timeline (includes post-trap restart). */
  stepIndex: number;
  /** Iteration within the current search attempt (0 = start/restart point). */
  iteration: number;
  guess: string;
  previousGuess: string | null;
  fitness: number;
  fitnessDelta: number;
  status: StepStatus | 'trapped';
  changedIndex: number | null;
  changeDelta: -1 | 1 | null;
  fromDigit: number | null;
  toDigit: number | null;
  neighborsEvaluated: number;
  tiesAtBest: number;
  digitDistances: number[];
  evaluatedNeighbors: EvaluatedNeighbor[];
  /** True if the AI was trapped right before this entry (secret changed mid-game). */
  isTrapMarker?: boolean;
  elapsedMs: number;
}

export interface SpeedConfig {
  label: string;
  delayMs: number;
  description: string;
}

export const SPEED_CONFIGS: Record<SpeedPreset, SpeedConfig> = {
  slow: { label: 'Slow', delayMs: 900, description: '900ms / step' },
  normal: { label: 'Normal', delayMs: 420, description: '420ms / step' },
  fast: { label: 'Fast', delayMs: 110, description: '110ms / step' },
};
