/**
 * Pure Player Puzzle Generation, Clue Verification, and Feedback Engine.
 * Kept strictly separate from the Hill Climbing algorithm module while reusing
 * its canonical L1 fitness calculation and runner for the AI Dragon Rival.
 */

import {
  calculateFitness,
  formatCode,
  isValidCode,
  runHillClimbing,
  type HillClimbingResult,
} from '../algorithm/hillClimbing';
import type { ClueMechanic, LevelConfig } from './levels';

export interface PuzzleClue {
  id: string;
  mechanic: ClueMechanic;
  label: string;
  text: string;
  /** Verified predicate proving this clue holds true for the secret code. */
  verify: (secret: string) => boolean;
}

export interface GeneratedPuzzle {
  levelId: number;
  secret: string;
  /** Shared starting reference guess for fair AI Dragon Rival comparison. */
  rivalStartGuess: string;
  clues: PuzzleClue[];
  seed: number;
}

export type DigitFeedbackState = 'exact' | 'present' | 'higher' | 'lower';

export interface PlayerGuessFeedback {
  guess: string;
  exactMatches: number;
  presentMatches: number;
  fitness: number;
  fitnessDelta: number;
  solved: boolean;
  /** Per-position hint: exact match, present elsewhere, or direction to move. */
  perDigit: DigitFeedbackState[];
  timestampMs: number;
}

export interface RivalComparison {
  playerAttempts: number;
  aiAttempts: number;
  playerTimeMs: number;
  aiTimeMs: number;
  playerSolved: boolean;
  aiResult: HillClimbingResult;
  winner: 'player' | 'ai' | 'tie';
}

/** Deterministic PRNG for reproducible tests and daily puzzles. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashDateToSeed(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i += 1) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDigits(code: string): number[] {
  return formatCode(code).split('').map(Number);
}

function generateSecretForLevel(level: LevelConfig, rand: () => number): string {
  if (level.requiresUniqueDigits) {
    const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 4).join('');
  }

  if (level.requiresRepeatedDigit) {
    const digits = [
      Math.floor(rand() * 10),
      Math.floor(rand() * 10),
      Math.floor(rand() * 10),
      Math.floor(rand() * 10),
    ];
    const i = Math.floor(rand() * 4);
    let j = Math.floor(rand() * 4);
    if (j === i) j = (i + 1) % 4;
    digits[j] = digits[i];
    return digits.join('');
  }

  const value = Math.floor(rand() * 10000);
  return formatCode(value);
}

function buildCluesForSecret(
  level: LevelConfig,
  secret: string,
  rand: () => number,
): PuzzleClue[] {
  const d = getDigits(secret);
  const clues: PuzzleClue[] = [];

  for (const mechanic of level.mechanics) {
    if (mechanic === 'memory') continue;

    if (mechanic === 'digit_sum') {
      const sum = d[0] + d[1] + d[2] + d[3];
      clues.push({
        id: 'clue-sum',
        mechanic: 'digit_sum',
        label: 'Digit Sum',
        text: `All four runes add up to exactly ${sum}.`,
        verify: (s) => {
          const sd = getDigits(s);
          return sd[0] + sd[1] + sd[2] + sd[3] === sum;
        },
      });
    }

    if (mechanic === 'odd_even') {
      const parityLabels = d.map((n) => (n % 2 === 0 ? 'Even' : 'Odd'));
      const oddCount = d.filter((n) => n % 2 === 1).length;
      if (level.id === 3) {
        clues.push({
          id: 'clue-parity',
          mechanic: 'odd_even',
          label: 'Parity Pattern',
          text: `Rune parity (R1–R4): ${parityLabels.join(' · ')}.`,
          verify: (s) =>
            getDigits(s)
              .map((n) => (n % 2 === 0 ? 'Even' : 'Odd'))
              .join(',') === parityLabels.join(','),
        });
      } else {
        clues.push({
          id: 'clue-parity-count',
          mechanic: 'odd_even',
          label: 'Odd & Even',
          text: `Contains ${oddCount} odd and ${4 - oddCount} even rune${4 - oddCount === 1 ? '' : 's'}.`,
          verify: (s) => getDigits(s).filter((n) => n % 2 === 1).length === oddCount,
        });
      }
    }

    if (mechanic === 'uniqueness') {
      const uniqueCount = new Set(d).size;
      const text =
        uniqueCount === 4
          ? 'Every rune is unique — zero repeated digits.'
          : `Exactly ${4 - uniqueCount} digit repeat${4 - uniqueCount === 1 ? 's' : ''} (${uniqueCount} unique values).`;
      clues.push({
        id: 'clue-unique',
        mechanic: 'uniqueness',
        label: 'Uniqueness',
        text,
        verify: (s) => new Set(getDigits(s)).size === uniqueCount,
      });
    }

    if (mechanic === 'position') {
      const idx = Math.floor(rand() * 4);
      const val = d[idx];
      if (level.id === 2 || level.id === 8 || level.id === 0) {
        clues.push({
          id: `clue-pos-${idx}`,
          mechanic: 'position',
          label: `Rune R${idx + 1}`,
          text: `Rune R${idx + 1} is exactly ${val}.`,
          verify: (s) => getDigits(s)[idx] === val,
        });
      } else {
        const isHigh = val >= 5;
        clues.push({
          id: `clue-range-${idx}`,
          mechanic: 'position',
          label: `Rune R${idx + 1} Range`,
          text: `Rune R${idx + 1} is ${isHigh ? '5 or higher (5–9)' : '4 or lower (0–4)'}.`,
          verify: (s) => (getDigits(s)[idx] >= 5) === isHigh,
        });
      }
    }

    if (mechanic === 'arithmetic') {
      const useAddition = rand() < 0.55;
      const i = Math.floor(rand() * 4);
      let j = Math.floor(rand() * 4);
      if (j === i) j = (i + 1) % 4;
      const a = Math.min(i, j);
      const b = Math.max(i, j);
      if (useAddition) {
        const total = d[a] + d[b];
        clues.push({
          id: `clue-add-${a}-${b}`,
          mechanic: 'arithmetic',
          label: 'Sum Link',
          text: `R${a + 1} + R${b + 1} = ${total}.`,
          verify: (s) => {
            const sd = getDigits(s);
            return sd[a] + sd[b] === total;
          },
        });
      } else {
        const diff = d[b] - d[a];
        clues.push({
          id: `clue-sub-${a}-${b}`,
          mechanic: 'arithmetic',
          label: 'Difference Link',
          text: `R${b + 1} − R${a + 1} = ${diff}.`,
          verify: (s) => {
            const sd = getDigits(s);
            return sd[b] - sd[a] === diff;
          },
        });
      }
    }

    if (mechanic === 'pattern') {
      const maxVal = Math.max(...d);
      const minVal = Math.min(...d);
      const span = maxVal - minVal;
      const firstHalf = d[0] + d[1];
      const secondHalf = d[2] + d[3];

      if (level.requiresRepeatedDigit && new Set(d).size < 4) {
        const repeated = d.find((val, idx) => d.indexOf(val) !== idx) ?? d[0];
        clues.push({
          id: 'clue-pattern-dup',
          mechanic: 'pattern',
          label: 'Flame Echo',
          text: `The digit ${repeated} appears more than once in the code.`,
          verify: (s) => getDigits(s).filter((n) => n === repeated).length >= 2,
        });
      } else if (firstHalf === secondHalf) {
        clues.push({
          id: 'clue-pattern-balance',
          mechanic: 'pattern',
          label: 'Balanced Pattern',
          text: 'The sum of the first two runes equals the sum of the last two runes.',
          verify: (s) => {
            const sd = getDigits(s);
            return sd[0] + sd[1] === sd[2] + sd[3];
          },
        });
      } else {
        const relation = firstHalf > secondHalf ? 'greater than' : 'less than';
        clues.push({
          id: 'clue-pattern-span',
          mechanic: 'pattern',
          label: 'Rune Pattern',
          text: `(R1 + R2) is ${relation} (R3 + R4), and max − min = ${span}.`,
          verify: (s) => {
            const sd = getDigits(s);
            const fh = sd[0] + sd[1];
            const sh = sd[2] + sd[3];
            const sp = Math.max(...sd) - Math.min(...sd);
            return (firstHalf > secondHalf ? fh > sh : fh < sh) && sp === span;
          },
        });
      }
    }
  }

  return clues;
}

/**
 * Confirms every single clue holds mathematically true for the generated secret.
 */
export function verifyPuzzleConsistency(secret: string, clues: PuzzleClue[]): boolean {
  if (!isValidCode(secret)) return false;
  return clues.every((clue) => clue.verify(secret));
}

export function generatePuzzle(level: LevelConfig, customSeed?: number): GeneratedPuzzle {
  const seed =
    typeof customSeed === 'number'
      ? customSeed >>> 0
      : Math.floor(Math.random() * 0xffffffff) >>> 0;
  const rand = mulberry32(seed);

  let secret = generateSecretForLevel(level, rand);
  let clues = buildCluesForSecret(level, secret, rand);

  // Re-verify safety guard so no contradictory clue can ever ship
  let guard = 0;
  while (!verifyPuzzleConsistency(secret, clues) && guard < 12) {
    secret = generateSecretForLevel(level, rand);
    clues = buildCluesForSecret(level, secret, rand);
    guard += 1;
  }

  // Shared starting guess for the AI Dragon Rival (guaranteed not already equal to secret)
  let rivalStartGuess = formatCode(Math.floor(rand() * 10000));
  let startGuard = 0;
  while (
    (rivalStartGuess === secret || calculateFitness(rivalStartGuess, secret) < 6) &&
    startGuard < 20
  ) {
    rivalStartGuess = formatCode((parseInt(rivalStartGuess, 10) + 1234) % 10000);
    startGuard += 1;
  }

  return {
    levelId: level.id,
    secret,
    rivalStartGuess,
    clues,
    seed,
  };
}

/**
 * Computes exact Bulls & Cows feedback (handling duplicate digits properly)
 * plus L1 fitness score and per-digit directional hints.
 */
export function evaluatePlayerGuess(
  guess: string,
  secret: string,
  previousFitness: number | null,
  elapsedMs: number,
): PlayerGuessFeedback {
  const safeGuess = formatCode(guess);
  const safeSecret = formatCode(secret);

  const gDigits = getDigits(safeGuess);
  const sDigits = getDigits(safeSecret);

  const exactMask = [false, false, false, false];
  const remainingSecretCounts = new Map<number, number>();
  let exactMatches = 0;

  for (let i = 0; i < 4; i += 1) {
    if (gDigits[i] === sDigits[i]) {
      exactMask[i] = true;
      exactMatches += 1;
    } else {
      remainingSecretCounts.set(sDigits[i], (remainingSecretCounts.get(sDigits[i]) ?? 0) + 1);
    }
  }

  const perDigit: DigitFeedbackState[] = ['lower', 'lower', 'lower', 'lower'];
  let presentMatches = 0;

  for (let i = 0; i < 4; i += 1) {
    if (exactMask[i]) {
      perDigit[i] = 'exact';
      continue;
    }
    const count = remainingSecretCounts.get(gDigits[i]) ?? 0;
    if (count > 0) {
      presentMatches += 1;
      remainingSecretCounts.set(gDigits[i], count - 1);
      perDigit[i] = 'present';
    } else {
      perDigit[i] = gDigits[i] < sDigits[i] ? 'higher' : 'lower';
    }
  }

  const fitness = calculateFitness(safeGuess, safeSecret);
  const fitnessDelta = previousFitness === null ? 0 : fitness - previousFitness;

  return {
    guess: safeGuess,
    exactMatches,
    presentMatches,
    fitness,
    fitnessDelta,
    solved: safeGuess === safeSecret,
    perDigit,
    timestampMs: elapsedMs,
  };
}

/**
 * Generates a verified, accurate player hint without revealing the entire code.
 */
export function getPlayerHint(
  secret: string,
  hintIndex: number,
  lockedPositions: number[] = [],
): string {
  const d = getDigits(secret);
  const unrevealed = [0, 1, 2, 3].filter((i) => !lockedPositions.includes(i));
  const pickIdx = unrevealed.length > 0 ? unrevealed[hintIndex % unrevealed.length] : hintIndex % 4;

  if (hintIndex % 2 === 0) {
    return `Exact Rune Reveal: Position R${pickIdx + 1} is ${d[pickIdx]}.`;
  }

  const partnerIdx = (pickIdx + 1) % 4;
  return `Rune Link: R${pickIdx + 1} + R${partnerIdx + 1} = ${d[pickIdx] + d[partnerIdx]}, and R${pickIdx + 1} is ${d[pickIdx] % 2 === 0 ? 'even' : 'odd'}.`;
}

/**
 * Runs the real existing Hill Climbing algorithm on the EXACT SAME puzzle secret
 * for fair side-by-side comparison against the player.
 */
export function runAIRivalForPuzzle(
  secret: string,
  rivalStartGuess: string,
  playerAttempts: number,
  playerTimeMs: number,
  playerSolved: boolean,
): RivalComparison {
  const aiResult = runHillClimbing(rivalStartGuess, secret);
  const aiAttempts = aiResult.iterations;

  let winner: 'player' | 'ai' | 'tie';
  if (!playerSolved) {
    winner = 'ai';
  } else if (playerAttempts < aiAttempts) {
    winner = 'player';
  } else if (playerAttempts > aiAttempts) {
    winner = 'ai';
  } else {
    winner = 'tie';
  }

  return {
    playerAttempts,
    aiAttempts,
    playerTimeMs,
    aiTimeMs: aiResult.executionTimeMs,
    playerSolved,
    aiResult,
    winner,
  };
}
