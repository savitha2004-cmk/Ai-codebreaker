import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_MAX_ITERATIONS,
  calculateDigitDistances,
  calculateFitness,
  formatCode,
  generateDifferentCode,
  generateRandomCode,
  getNextStepHint,
  isValidCode,
  selectBestNeighbor,
  stepHillClimbingOnce,
  type EvaluatedNeighbor,
  type HintInfo,
} from '../algorithm/hillClimbing';
import { SPEED_CONFIGS, type GameStatus, type HistoryEntry, type SpeedPreset } from '../types/game';
import { playSolvedChord, playStepTone, playTrapTone } from '../utils/sound';

const INITIAL_GUESS = '0000';

export function useCodebreakerGame() {
  const [secretCode, setSecretCode] = useState<string>(() => generateDifferentCode(INITIAL_GUESS));
  const [startGuessInput, setStartGuessInput] = useState<string>(INITIAL_GUESS);
  const [inputError, setInputError] = useState<string | null>(null);
  const [currentGuess, setCurrentGuess] = useState<string>(INITIAL_GUESS);
  const [startingFitness, setStartingFitness] = useState<number>(() => 0);
  const [currentFitness, setCurrentFitness] = useState<number>(() => 0);
  const [iteration, setIteration] = useState<number>(0);
  const [status, setStatus] = useState<GameStatus>('idle');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [revealSecret, setRevealSecret] = useState<boolean>(false);
  const [speed, setSpeed] = useState<SpeedPreset>('normal');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [executionTimeMs, setExecutionTimeMs] = useState<number>(0);
  const [algorithmComputeMs, setAlgorithmComputeMs] = useState<number>(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [lastChangedIndex, setLastChangedIndex] = useState<number | null>(null);
  const [lastChangedDelta, setLastChangedDelta] = useState<-1 | 1 | null>(null);
  const [evaluatedNeighbors, setEvaluatedNeighbors] = useState<EvaluatedNeighbor[]>([]);
  const [trapNotice, setTrapNotice] = useState<string | null>(null);
  const [trapCount, setTrapCount] = useState<number>(0);
  const [totalNeighborsEvaluated, setTotalNeighborsEvaluated] = useState<number>(0);
  const [hintVisible, setHintVisible] = useState<boolean>(false);
  const [maxIterations, setMaxIterations] = useState<number>(DEFAULT_MAX_ITERATIONS);

  // Refs hold live mutable search context so intervals never read stale React state
  const secretRef = useRef<string>(secretCode);
  const guessRef = useRef<string>(currentGuess);
  const iterationRef = useRef<number>(iteration);
  const visitedRef = useRef<Set<string>>(new Set([INITIAL_GUESS]));
  const stepIndexRef = useRef<number>(0);
  const runStartedAtRef = useRef<number>(0);
  const accumulatedElapsedRef = useRef<number>(0);
  const computeMsRef = useRef<number>(0);
  const totalNeighborsRef = useRef<number>(0);
  const startingFitnessRef = useRef<number>(0);
  const trapBannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const statusFlashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (stepTimerRef.current) {
      clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
    if (statusFlashTimerRef.current) {
      clearTimeout(statusFlashTimerRef.current);
      statusFlashTimerRef.current = null;
    }
  }, []);

  const syncInitialSnapshot = useCallback((guess: string, secret: string) => {
    const initialFit = calculateFitness(guess, secret);
    const { allNeighbors } = selectBestNeighbor(guess, secret);
    const distances = calculateDigitDistances(guess, secret);

    secretRef.current = secret;
    guessRef.current = guess;
    iterationRef.current = 0;
    visitedRef.current = new Set([guess]);
    stepIndexRef.current = 0;
    accumulatedElapsedRef.current = 0;
    computeMsRef.current = 0;
    totalNeighborsRef.current = 0;
    startingFitnessRef.current = initialFit;

    setCurrentGuess(guess);
    setStartingFitness(initialFit);
    setCurrentFitness(initialFit);
    setIteration(0);
    setExecutionTimeMs(0);
    setAlgorithmComputeMs(0);
    setTotalNeighborsEvaluated(0);
    setLastChangedIndex(null);
    setLastChangedDelta(null);
    setEvaluatedNeighbors(initialFit === 0 ? [] : allNeighbors);
    setHistory([
      {
        stepIndex: 0,
        iteration: 0,
        guess,
        previousGuess: null,
        fitness: initialFit,
        fitnessDelta: 0,
        status: initialFit === 0 ? 'solved' : 'start',
        changedIndex: null,
        changeDelta: null,
        fromDigit: null,
        toDigit: null,
        neighborsEvaluated: 0,
        tiesAtBest: allNeighbors.filter((n) => n.isTiedForBest).length,
        digitDistances: distances,
        evaluatedNeighbors: initialFit === 0 ? [] : allNeighbors,
        elapsedMs: 0,
      },
    ]);
  }, []);

  // Initialize starting metrics once mount produces the initial random secret
  useEffect(() => {
    syncInitialSnapshot(INITIAL_GUESS, secretCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cleanup all timers on unmount
  useEffect(() => {
    return () => {
      clearTimers();
      if (trapBannerTimerRef.current) clearTimeout(trapBannerTimerRef.current);
    };
  }, [clearTimers]);

  const validateAndNormalizeStart = useCallback((raw: string): string | null => {
    const cleaned = raw.replace(/\D/g, '').slice(0, 4);
    if (!isValidCode(cleaned)) {
      setInputError('Enter exactly 4 digits (0000–9999). Leading zeros are preserved.');
      return null;
    }
    setInputError(null);
    return formatCode(cleaned);
  }, []);

  const handleStartInputChange = useCallback(
    (value: string) => {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 4);
      setStartGuessInput(digitsOnly);
      if (inputError && digitsOnly.length === 4) {
        setInputError(null);
      }
      // When idle, keep the vault preview synced as the user completes 4 digits
      if (!isRunning && status === 'idle' && digitsOnly.length === 4) {
        syncInitialSnapshot(digitsOnly, secretRef.current);
      }
    },
    [inputError, isRunning, status, syncInitialSnapshot],
  );

  const performSingleStep = useCallback((): boolean => {
    const activeSecret = secretRef.current;
    const activeGuess = guessRef.current;
    const nextIter = iterationRef.current + 1;

    const t0 = performance.now();
    const outcome = stepHillClimbingOnce(
      activeGuess,
      activeSecret,
      nextIter,
      visitedRef.current,
      maxIterations,
    );
    const t1 = performance.now();

    computeMsRef.current += t1 - t0;
    setAlgorithmComputeMs(computeMsRef.current);

    const wallElapsed = accumulatedElapsedRef.current + (performance.now() - runStartedAtRef.current);
    setExecutionTimeMs(wallElapsed);

    if (!outcome.step) {
      setIsRunning(false);
      if (outcome.terminationReason === 'max_iterations') {
        setStatus('max_iterations');
      } else {
        setStatus('solved');
        setRevealSecret(true);
        playSolvedChord(soundEnabled);
      }
      return false;
    }

    const step = outcome.step;
    guessRef.current = step.guess;
    iterationRef.current = step.iteration;
    visitedRef.current.add(step.guess);
    stepIndexRef.current += 1;
    totalNeighborsRef.current += step.neighborsEvaluated;

    const entry: HistoryEntry = {
      stepIndex: stepIndexRef.current,
      iteration: step.iteration,
      guess: step.guess,
      previousGuess: step.previousGuess,
      fitness: step.fitness,
      fitnessDelta: step.fitnessDelta,
      status: step.status,
      changedIndex: step.changedIndex,
      changeDelta: step.changeDelta,
      fromDigit: step.fromDigit,
      toDigit: step.toDigit,
      neighborsEvaluated: step.neighborsEvaluated,
      tiesAtBest: step.tiesAtBest,
      digitDistances: step.digitDistances,
      evaluatedNeighbors: step.evaluatedNeighbors,
      elapsedMs: wallElapsed,
    };

    setCurrentGuess(step.guess);
    setCurrentFitness(step.fitness);
    setIteration(step.iteration);
    setLastChangedIndex(step.changedIndex);
    setLastChangedDelta(step.changeDelta);
    setEvaluatedNeighbors(step.evaluatedNeighbors);
    setTotalNeighborsEvaluated(totalNeighborsRef.current);
    setHistory((prev) => [...prev, entry]);

    if (outcome.terminationReason === 'solved') {
      accumulatedElapsedRef.current = wallElapsed;
      setIsRunning(false);
      setStatus('solved');
      setRevealSecret(true);
      playSolvedChord(soundEnabled);
      return false;
    }

    // Show "Improved" briefly then settle back to "Searching" for live status clarity
    setStatus('improved');
    playStepTone(step.fitness, Math.max(1, startingFitnessRef.current), soundEnabled);

    if (statusFlashTimerRef.current) clearTimeout(statusFlashTimerRef.current);
    const flashDuration = Math.min(260, SPEED_CONFIGS[speed].delayMs * 0.55);
    statusFlashTimerRef.current = setTimeout(() => {
      setStatus((prev) => (prev === 'improved' ? 'searching' : prev));
    }, flashDuration);

    return true;
  }, [maxIterations, soundEnabled, speed]);

  // Animation loop driven by setTimeout so speed adjustments apply instantly mid-search
  useEffect(() => {
    if (!isRunning) {
      if (stepTimerRef.current) {
        clearTimeout(stepTimerRef.current);
        stepTimerRef.current = null;
      }
      return;
    }

    const delay = SPEED_CONFIGS[speed].delayMs;
    stepTimerRef.current = setTimeout(() => {
      const shouldContinue = performSingleStep();
      if (!shouldContinue && stepTimerRef.current) {
        clearTimeout(stepTimerRef.current);
        stepTimerRef.current = null;
      }
    }, delay);

    return () => {
      if (stepTimerRef.current) {
        clearTimeout(stepTimerRef.current);
        stepTimerRef.current = null;
      }
    };
  }, [isRunning, iteration, speed, trapCount, performSingleStep]);

  const startAI = useCallback(() => {
    const normalized = validateAndNormalizeStart(startGuessInput);
    if (!normalized) return;

    clearTimers();
    setTrapNotice(null);
    setRevealSecret(false);

    // If starting from a solved/maxed/idle state or user edited start guess, initialize fresh
    const initialFit = calculateFitness(normalized, secretRef.current);
    syncInitialSnapshot(normalized, secretRef.current);

    if (initialFit === 0) {
      setStatus('solved');
      setIsRunning(false);
      setRevealSecret(true);
      playSolvedChord(soundEnabled);
      return;
    }

    runStartedAtRef.current = performance.now();
    accumulatedElapsedRef.current = 0;
    setStatus('searching');
    setIsRunning(true);
  }, [clearTimers, soundEnabled, startGuessInput, syncInitialSnapshot, validateAndNormalizeStart]);

  const togglePause = useCallback(() => {
    if (status === 'paused') {
      runStartedAtRef.current = performance.now();
      setStatus('searching');
      setIsRunning(true);
    } else if (isRunning || status === 'searching' || status === 'improved' || status === 'trapped') {
      accumulatedElapsedRef.current += performance.now() - runStartedAtRef.current;
      clearTimers();
      setIsRunning(false);
      setStatus('paused');
    }
  }, [clearTimers, isRunning, status]);

  const resetGame = useCallback(() => {
    clearTimers();
    setIsRunning(false);
    setTrapNotice(null);
    setTrapCount(0);
    setRevealSecret(false);
    setHintVisible(false);
    setInputError(null);

    const safeStart = isValidCode(startGuessInput) ? startGuessInput : INITIAL_GUESS;
    if (!isValidCode(startGuessInput)) {
      setStartGuessInput(INITIAL_GUESS);
    }

    syncInitialSnapshot(safeStart, secretRef.current);
    setStatus('idle');
  }, [clearTimers, startGuessInput, syncInitialSnapshot]);

  const randomizePuzzle = useCallback(() => {
    clearTimers();
    setIsRunning(false);
    setTrapNotice(null);
    setTrapCount(0);
    setRevealSecret(false);
    setHintVisible(false);
    setInputError(null);

    const nextSecret = generateRandomCode();
    const safeStart = isValidCode(startGuessInput) ? startGuessInput : INITIAL_GUESS;
    setSecretCode(nextSecret);
    syncInitialSnapshot(safeStart, nextSecret);
    setStatus('idle');
  }, [clearTimers, startGuessInput, syncInitialSnapshot]);

  const randomizeStartGuess = useCallback(() => {
    if (isRunning) return;
    const candidate = generateDifferentCode(secretRef.current);
    setStartGuessInput(candidate);
    setInputError(null);
    setRevealSecret(false);
    syncInitialSnapshot(candidate, secretRef.current);
    setStatus('idle');
  }, [isRunning, syncInitialSnapshot]);

  /**
   * TRAP THE AI: Replaces the secret code mid-search!
   * Because the fitness landscape shifted instantaneously, Hill Climbing must
   * clear its visited set and restart local steepest-descent from its current guess.
   */
  const trapAI = useCallback(() => {
    const newSecret = generateDifferentCode(guessRef.current);
    const activeGuess = guessRef.current;
    const newFitness = calculateFitness(activeGuess, newSecret);
    const { allNeighbors } = selectBestNeighbor(activeGuess, newSecret);
    const distances = calculateDigitDistances(activeGuess, newSecret);

    secretRef.current = newSecret;
    setSecretCode(newSecret);
    setRevealSecret(false);

    // Clear visited states and reset local iteration counter for the restarted search
    visitedRef.current = new Set([activeGuess]);
    iterationRef.current = 0;
    startingFitnessRef.current = newFitness;
    stepIndexRef.current += 1;

    const wallElapsed =
      isRunning || status === 'searching' || status === 'improved'
        ? accumulatedElapsedRef.current + (performance.now() - runStartedAtRef.current)
        : accumulatedElapsedRef.current;

    const trapEntry: HistoryEntry = {
      stepIndex: stepIndexRef.current,
      iteration: 0,
      guess: activeGuess,
      previousGuess: null,
      fitness: newFitness,
      fitnessDelta: newFitness - currentFitness,
      status: 'trapped',
      changedIndex: null,
      changeDelta: null,
      fromDigit: null,
      toDigit: null,
      neighborsEvaluated: 0,
      tiesAtBest: allNeighbors.filter((n) => n.isTiedForBest).length,
      digitDistances: distances,
      evaluatedNeighbors: allNeighbors,
      isTrapMarker: true,
      elapsedMs: wallElapsed,
    };

    setStartingFitness(newFitness);
    setCurrentFitness(newFitness);
    setIteration(0);
    setLastChangedIndex(null);
    setLastChangedDelta(null);
    setEvaluatedNeighbors(allNeighbors);
    setTrapCount((c) => c + 1);
    setHistory((prev) => [...prev, trapEntry]);
    setTrapNotice(
      `You changed the vault! The dragon is furious! Because the hidden code shifted mid-quest, Hill Climbing cleared its memory and restarted steepest-descent search from ${activeGuess} against the new target (new distance: ${newFitness}).`,
    );

    playTrapTone(soundEnabled);

    if (trapBannerTimerRef.current) clearTimeout(trapBannerTimerRef.current);
    trapBannerTimerRef.current = setTimeout(() => {
      setTrapNotice(null);
    }, 9000);

    // Restart live search immediately if active, or keep ready to run
    if (status === 'paused' || status === 'idle' || status === 'solved' || status === 'max_iterations') {
      runStartedAtRef.current = performance.now();
      accumulatedElapsedRef.current = wallElapsed;
      setStatus('trapped');
      setIsRunning(true);
    } else {
      setStatus('trapped');
    }
  }, [currentFitness, isRunning, soundEnabled, status]);

  const hint: HintInfo = useMemo(
    () => getNextStepHint(currentGuess, secretCode),
    [currentGuess, secretCode],
  );

  const bestEntry: HistoryEntry | null = useMemo(() => {
    if (history.length === 0) return null;
    return history.reduce((best, entry) => {
      if (entry.fitness < best.fitness) return entry;
      if (entry.fitness === best.fitness && entry.stepIndex < best.stepIndex) return entry;
      return best;
    }, history[0]);
  }, [history]);

  const progressPercent = useMemo(() => {
    if (currentFitness === 0) return 100;
    if (startingFitness <= 0) return 0;
    const raw = ((startingFitness - currentFitness) / startingFitness) * 100;
    return Math.max(0, Math.min(100, Math.round(raw)));
  }, [currentFitness, startingFitness]);

  const digitDistances = useMemo(
    () => calculateDigitDistances(currentGuess, secretCode),
    [currentGuess, secretCode],
  );

  return {
    secretCode,
    startGuessInput,
    inputError,
    currentGuess,
    startingFitness,
    currentFitness,
    iteration,
    maxIterations,
    setMaxIterations,
    status,
    isRunning,
    revealSecret,
    setRevealSecret,
    speed,
    setSpeed,
    soundEnabled,
    setSoundEnabled,
    executionTimeMs,
    algorithmComputeMs,
    history,
    lastChangedIndex,
    lastChangedDelta,
    evaluatedNeighbors,
    trapNotice,
    setTrapNotice,
    trapCount,
    totalNeighborsEvaluated,
    hint,
    hintVisible,
    setHintVisible,
    bestEntry,
    progressPercent,
    digitDistances,
    handleStartInputChange,
    startAI,
    togglePause,
    resetGame,
    randomizePuzzle,
    randomizeStartGuess,
    trapAI,
  };
}
