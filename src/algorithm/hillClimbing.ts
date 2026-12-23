/**
 * Pure Hill Climbing Algorithm Module for AI Codebreaker.
 *
 * Implements steepest-descent local search over 4-digit codes (0000–9999)
 * using the L1 (Manhattan) distance fitness function:
 *
 *   fitness(guess, secret) = Σ |guess[i] - secret[i]|  for i ∈ {0, 1, 2, 3}
 *
 * Because this objective function is discrete, convex, and unimodal on the
 * 4D integer hypergrid [0..9]^4, steepest-descent Hill Climbing with ±1
 * single-digit neighbors strictly decreases fitness by 1 at every iteration
 * until fitness reaches 0 (exact match) — with zero local optima or plateaus.
 *
 * Completely decoupled from React or any UI state.
 */

export const CODE_LENGTH = 4;
export const MIN_DIGIT = 0;
export const MAX_DIGIT = 9;
export const DEFAULT_MAX_ITERATIONS = 100;
export const MAX_POSSIBLE_FITNESS = CODE_LENGTH * (MAX_DIGIT - MIN_DIGIT); // 36

export type DigitDelta = -1 | 1;

export type TerminationReason =
  | 'solved'
  | 'already_solved'
  | 'local_optimum'
  | 'max_iterations'
  | 'cycle_detected';

export type StepStatus = 'start' | 'improved' | 'solved' | 'stalled';

export interface NeighborCandidate {
  /** 4-digit code string preserving leading zeros (e.g. "0419"). */
  code: string;
  /** Zero-based index of the modified digit (0..3). */
  digitIndex: number;
  /** Direction the digit moved (-1 or +1). */
  delta: DigitDelta;
  /** Digit value before the move. */
  fromDigit: number;
  /** Digit value after the move. */
  toDigit: number;
}

export interface EvaluatedNeighbor extends NeighborCandidate {
  /** Fitness score of this neighbor relative to the target secret code. */
  fitness: number;
  /** Fitness change relative to the current code (negative = improvement). */
  fitnessDelta: number;
  /** True if this neighbor was chosen by steepest-descent + tie-breaking. */
  isSelected: boolean;
  /** True if this neighbor tied for the lowest fitness among all neighbors. */
  isTiedForBest: boolean;
  /** True if this neighbor improves strictly upon the current fitness. */
  isImprovement: boolean;
}

export interface SearchStep {
  iteration: number;
  guess: string;
  previousGuess: string | null;
  fitness: number;
  fitnessDelta: number;
  status: StepStatus;
  changedIndex: number | null;
  changeDelta: DigitDelta | null;
  fromDigit: number | null;
  toDigit: number | null;
  neighborsEvaluated: number;
  tiesAtBest: number;
  digitDistances: number[];
  evaluatedNeighbors: EvaluatedNeighbor[];
}

export interface HillClimbingOptions {
  /** Hard upper bound on iterations to guarantee termination. Defaults to 100. */
  maxIterations?: number;
}

export interface HillClimbingResult {
  startGuess: string;
  secret: string;
  finalGuess: string;
  startingFitness: number;
  finalFitness: number;
  /** Number of transition moves executed (0 if already solved). */
  iterations: number;
  maxIterations: number;
  solved: boolean;
  terminationReason: TerminationReason;
  /** High-resolution elapsed time in milliseconds. */
  executionTimeMs: number;
  /** Cumulative count of neighbor candidates evaluated across all iterations. */
  totalNeighborsEvaluated: number;
  /** Complete trace including iteration 0 (starting guess). */
  steps: SearchStep[];
}

export interface HintInfo {
  isSolved: boolean;
  currentCode: string;
  currentFitness: number;
  recommendedNeighbor: EvaluatedNeighbor | null;
  neighborsCount: number;
  tiesCount: number;
  digitDistances: number[];
  explanation: string;
}

export interface SingleStepOutcome {
  step: SearchStep | null;
  bestNeighbor: EvaluatedNeighbor | null;
  allNeighbors: EvaluatedNeighbor[];
  terminationReason: TerminationReason | null;
}

/**
 * Validates that a string is exactly 4 ASCII digits (0000–9999).
 */
export function isValidCode(code: string): boolean {
  return typeof code === 'string' && /^\d{4}$/.test(code);
}

/**
 * Normalizes a numeric or string value into a zero-padded 4-digit code string.
 * Throws if out of range [0, 9999] or non-numeric.
 */
export function formatCode(value: number | string): string {
  if (typeof value === 'number') {
    if (!Number.isInteger(value) || value < 0 || value > 9999) {
      throw new RangeError(`Code value must be an integer between 0 and 9999, received: ${value}`);
    }
    return value.toString().padStart(CODE_LENGTH, '0');
  }

  const trimmed = value.trim();
  if (!isValidCode(trimmed)) {
    throw new Error(`Invalid 4-digit code "${value}". Expected exactly 4 digits (0000–9999).`);
  }
  return trimmed;
}

/**
 * Generates a uniformly random 4-digit code (0000–9999) preserving leading zeros.
 */
export function generateRandomCode(): string {
  const randomBuffer =
    typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function'
      ? globalThis.crypto.getRandomValues(new Uint32Array(1))[0]
      : Math.floor(Math.random() * 0xffffffff);
  const value = randomBuffer % 10000;
  return value.toString().padStart(CODE_LENGTH, '0');
}

/**
 * Generates a random 4-digit code guaranteed to differ from `exclude`.
 */
export function generateDifferentCode(exclude: string): string {
  let candidate = generateRandomCode();
  let guard = 0;
  while (candidate === exclude && guard < 32) {
    candidate = generateRandomCode();
    guard += 1;
  }
  if (candidate === exclude) {
    const numeric = (parseInt(exclude, 10) + 1379) % 10000;
    return formatCode(numeric);
  }
  return candidate;
}

/**
 * Computes the per-digit absolute difference |guess[i] - secret[i]|.
 */
export function calculateDigitDistances(guess: string, secret: string): number[] {
  const safeGuess = formatCode(guess);
  const safeSecret = formatCode(secret);
  const distances: number[] = [];

  for (let i = 0; i < CODE_LENGTH; i += 1) {
    distances.push(Math.abs(safeGuess.charCodeAt(i) - safeSecret.charCodeAt(i)));
  }

  return distances;
}

/**
 * Fitness function: sum of absolute differences between corresponding digits.
 * Lower is better; 0 indicates an exact match. Range: [0, 36].
 */
export function calculateFitness(guess: string, secret: string): number {
  const safeGuess = formatCode(guess);
  const safeSecret = formatCode(secret);
  let total = 0;

  for (let i = 0; i < CODE_LENGTH; i += 1) {
    total += Math.abs(safeGuess.charCodeAt(i) - safeSecret.charCodeAt(i));
  }

  return total;
}

/**
 * Generates ALL valid single-digit neighbors by changing exactly one digit
 * by -1 or +1 while staying within the bounds [0, 9].
 *
 * Deterministic generation order:
 *   digit index 0 -> 1 -> 2 -> 3, and for each index: -1 then +1.
 */
export function generateNeighbors(guess: string): NeighborCandidate[] {
  const safeGuess = formatCode(guess);
  const digits = safeGuess.split('').map((ch) => Number(ch));
  const neighbors: NeighborCandidate[] = [];
  const deltas: DigitDelta[] = [-1, 1];

  for (let i = 0; i < CODE_LENGTH; i += 1) {
    const currentDigit = digits[i];
    for (const delta of deltas) {
      const nextDigit = currentDigit + delta;
      if (nextDigit < MIN_DIGIT || nextDigit > MAX_DIGIT) {
        continue;
      }
      const nextDigits = [...digits];
      nextDigits[i] = nextDigit;
      neighbors.push({
        code: nextDigits.join(''),
        digitIndex: i,
        delta,
        fromDigit: currentDigit,
        toDigit: nextDigit,
      });
    }
  }

  return neighbors;
}

/**
 * Evaluates all valid single-digit neighbors and selects the best candidate
 * using steepest-descent (lowest fitness) with deterministic tie-breaking:
 *   1. Lowest fitness score
 *   2. Lowest digit index (left-to-right: 0, 1, 2, 3)
 *   3. Decrement (-1) before increment (+1)
 */
export function selectBestNeighbor(
  current: string,
  secret: string,
): {
  currentFitness: number;
  best: EvaluatedNeighbor | null;
  tiesCount: number;
  allNeighbors: EvaluatedNeighbor[];
} {
  const safeCurrent = formatCode(current);
  const safeSecret = formatCode(secret);
  const currentFitness = calculateFitness(safeCurrent, safeSecret);
  const rawNeighbors = generateNeighbors(safeCurrent);

  const scored = rawNeighbors.map((neighbor) => {
    const fitness = calculateFitness(neighbor.code, safeSecret);
    return {
      ...neighbor,
      fitness,
      fitnessDelta: fitness - currentFitness,
    };
  });

  if (scored.length === 0) {
    return { currentFitness, best: null, tiesCount: 0, allNeighbors: [] };
  }

  // Deterministic comparator for steepest-descent selection.
  const sorted = [...scored].sort((a, b) => {
    if (a.fitness !== b.fitness) return a.fitness - b.fitness;
    if (a.digitIndex !== b.digitIndex) return a.digitIndex - b.digitIndex;
    return a.delta - b.delta; // -1 comes before +1
  });

  const bestScore = sorted[0].fitness;
  const bestCandidate = sorted[0];
  const tiesCount = scored.filter((n) => n.fitness === bestScore).length;

  const allNeighbors: EvaluatedNeighbor[] = scored.map((n) => {
    const isSelected = n.digitIndex === bestCandidate.digitIndex && n.delta === bestCandidate.delta;
    return {
      ...n,
      isSelected,
      isTiedForBest: n.fitness === bestScore,
      isImprovement: n.fitness < currentFitness,
    };
  });

  const selectedEvaluated =
    allNeighbors.find((n) => n.isSelected) ?? null;

  return {
    currentFitness,
    best: selectedEvaluated,
    tiesCount,
    allNeighbors,
  };
}

/**
 * Executes a single steepest-descent step from `current` toward `secret`.
 * Used by both the batch runner and the live animated UI controller so that
 * every animation frame runs authentic neighbor evaluation.
 */
export function stepHillClimbingOnce(
  current: string,
  secret: string,
  nextIteration: number,
  visited: ReadonlySet<string>,
  maxIterations: number = DEFAULT_MAX_ITERATIONS,
): SingleStepOutcome {
  const safeCurrent = formatCode(current);
  const safeSecret = formatCode(secret);
  const currentFitness = calculateFitness(safeCurrent, safeSecret);

  if (currentFitness === 0) {
    return {
      step: null,
      bestNeighbor: null,
      allNeighbors: [],
      terminationReason: nextIteration <= 1 ? 'already_solved' : 'solved',
    };
  }

  if (nextIteration > maxIterations) {
    return {
      step: null,
      bestNeighbor: null,
      allNeighbors: [],
      terminationReason: 'max_iterations',
    };
  }

  const { best, tiesCount, allNeighbors } = selectBestNeighbor(safeCurrent, safeSecret);

  if (!best || best.fitness >= currentFitness) {
    return {
      step: null,
      bestNeighbor: best,
      allNeighbors,
      terminationReason: 'local_optimum',
    };
  }

  if (visited.has(best.code)) {
    return {
      step: null,
      bestNeighbor: best,
      allNeighbors,
      terminationReason: 'cycle_detected',
    };
  }

  const status: StepStatus = best.fitness === 0 ? 'solved' : 'improved';
  const step: SearchStep = {
    iteration: nextIteration,
    guess: best.code,
    previousGuess: safeCurrent,
    fitness: best.fitness,
    fitnessDelta: best.fitnessDelta,
    status,
    changedIndex: best.digitIndex,
    changeDelta: best.delta,
    fromDigit: best.fromDigit,
    toDigit: best.toDigit,
    neighborsEvaluated: allNeighbors.length,
    tiesAtBest: tiesCount,
    digitDistances: calculateDigitDistances(best.code, safeSecret),
    evaluatedNeighbors: allNeighbors,
  };

  return {
    step,
    bestNeighbor: best,
    allNeighbors,
    terminationReason: best.fitness === 0 ? 'solved' : null,
  };
}

/**
 * Generates an educational explanation of the very next optimization step
 * the Hill Climbing algorithm will take from the current guess.
 */
export function getNextStepHint(current: string, secret: string): HintInfo {
  const safeCurrent = formatCode(current);
  const safeSecret = formatCode(secret);
  const { currentFitness, best, tiesCount, allNeighbors } = selectBestNeighbor(safeCurrent, safeSecret);
  const digitDistances = calculateDigitDistances(safeCurrent, safeSecret);

  if (currentFitness === 0 || !best) {
    return {
      isSolved: currentFitness === 0,
      currentCode: safeCurrent,
      currentFitness,
      recommendedNeighbor: null,
      neighborsCount: allNeighbors.length,
      tiesCount: 0,
      digitDistances,
      explanation:
        currentFitness === 0
          ? `Fitness is already 0 — code ${safeCurrent} matches the hidden target exactly.`
          : 'No valid improving neighbor exists from the current state.',
    };
  }

  const positionLabel = `Position ${best.digitIndex + 1}`;
  const directionLabel = best.delta === 1 ? 'increment by +1' : 'decrement by -1';
  const tieClause =
    tiesCount > 1
      ? ` ${tiesCount} neighbors tied at fitness ${best.fitness}; deterministic tie-breaking chose the leftmost digit index (and -1 before +1).`
      : ' This move uniquely achieved the lowest fitness score.';

  const explanation = `Evaluated all ${allNeighbors.length} single-digit neighbors. Best steepest-descent move: ${directionLabel} at ${positionLabel} (${best.fromDigit} → ${best.toDigit}) to reach ${best.code}, reducing fitness from ${currentFitness} to ${best.fitness} (${best.fitnessDelta}).${tieClause}`;

  return {
    isSolved: false,
    currentCode: safeCurrent,
    currentFitness,
    recommendedNeighbor: best,
    neighborsCount: allNeighbors.length,
    tiesCount,
    digitDistances,
    explanation,
  };
}

/**
 * Runs the complete Hill Climbing search from `startGuess` to `secret`
 * and returns a structured trace containing all guesses, fitness scores,
 * iteration count, timing, and termination metadata.
 */
export function runHillClimbing(
  startGuess: string,
  secret: string,
  options: HillClimbingOptions = {},
): HillClimbingResult {
  const safeStart = formatCode(startGuess);
  const safeSecret = formatCode(secret);
  const maxIterations = Math.max(0, Math.floor(options.maxIterations ?? DEFAULT_MAX_ITERATIONS));

  const startTime =
    typeof globalThis.performance !== 'undefined' && typeof globalThis.performance.now === 'function'
      ? globalThis.performance.now()
      : Date.now();

  const startingFitness = calculateFitness(safeStart, safeSecret);
  const visited = new Set<string>([safeStart]);

  const initialEvaluation = selectBestNeighbor(safeStart, safeSecret);
  const initialStep: SearchStep = {
    iteration: 0,
    guess: safeStart,
    previousGuess: null,
    fitness: startingFitness,
    fitnessDelta: 0,
    status: startingFitness === 0 ? 'solved' : 'start',
    changedIndex: null,
    changeDelta: null,
    fromDigit: null,
    toDigit: null,
    neighborsEvaluated: 0,
    tiesAtBest: initialEvaluation.tiesCount,
    digitDistances: calculateDigitDistances(safeStart, safeSecret),
    evaluatedNeighbors: startingFitness === 0 ? [] : initialEvaluation.allNeighbors,
  };

  const steps: SearchStep[] = [initialStep];
  let current = safeStart;
  let currentFitness = startingFitness;
  let totalNeighborsEvaluated = 0;
  let terminationReason: TerminationReason = 'solved';

  if (startingFitness === 0) {
    terminationReason = 'already_solved';
  } else if (maxIterations === 0) {
    terminationReason = 'max_iterations';
  } else {
    let iteration = 0;
    while (currentFitness > 0 && iteration < maxIterations) {
      iteration += 1;
      const outcome = stepHillClimbingOnce(current, safeSecret, iteration, visited, maxIterations);
      totalNeighborsEvaluated += outcome.allNeighbors.length;

      if (!outcome.step) {
        terminationReason = outcome.terminationReason ?? 'local_optimum';
        break;
      }

      steps.push(outcome.step);
      current = outcome.step.guess;
      currentFitness = outcome.step.fitness;
      visited.add(current);

      if (outcome.terminationReason === 'solved') {
        terminationReason = 'solved';
        break;
      }

      if (iteration === maxIterations && currentFitness > 0) {
        terminationReason = 'max_iterations';
      }
    }
  }

  const endTime =
    typeof globalThis.performance !== 'undefined' && typeof globalThis.performance.now === 'function'
      ? globalThis.performance.now()
      : Date.now();

  return {
    startGuess: safeStart,
    secret: safeSecret,
    finalGuess: current,
    startingFitness,
    finalFitness: currentFitness,
    iterations: steps.length - 1,
    maxIterations,
    solved: currentFitness === 0,
    terminationReason,
    executionTimeMs: Math.max(0, endTime - startTime),
    totalNeighborsEvaluated,
    steps,
  };
}
