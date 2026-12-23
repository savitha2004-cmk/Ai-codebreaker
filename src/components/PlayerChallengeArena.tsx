import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Coins,
  Crown,
  Eye,
  Flame,
  Gift,
  Lightbulb,
  Play,
  RotateCcw,
  ScrollText,
  Sparkles,
  Star,
  Swords,
  Timer,
  XCircle,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { isValidCode } from '../algorithm/hillClimbing';
import { LEVELS, type DragonSkinId, type LevelConfig } from '../game/levels';
import type { AdventureAchievementId, LevelWinResult } from '../game/progression';
import { ADVENTURE_ACHIEVEMENTS } from '../game/progression';
import {
  evaluatePlayerGuess,
  generatePuzzle,
  getPlayerHint,
  getTodayDateKey,
  hashDateToSeed,
  runAIRivalForPuzzle,
  type GeneratedPuzzle,
  type PlayerGuessFeedback,
  type RivalComparison,
} from '../game/puzzleEngine';
import { playSolvedChord, playStepTone, playTrapTone } from '../utils/sound';
import { DragonMascot } from './DragonMascot';
import { TreasureVault } from './TreasureVault';

interface PlayerChallengeArenaProps {
  level: LevelConfig;
  isDaily: boolean;
  equippedSkin: DragonSkinId;
  soundEnabled: boolean;
  onBackToMap: () => void;
  onSelectNextLevel: (level: LevelConfig) => void;
  onVictory: (payload: {
    levelId: number;
    isDaily: boolean;
    dailyDateKey?: string;
    attemptsUsed: number;
    maxAttempts: number;
    hintsUsed: number;
    elapsedMs: number;
    xpReward: number;
    coinReward: number;
    beatRival: boolean;
    openedWithDoubleZero: boolean;
  }) => LevelWinResult;
  onLoss: () => void;
}

function formatDuration(ms: number): string {
  const secs = Math.max(0, ms / 1000);
  if (secs < 60) return `${secs.toFixed(1)}s`;
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}m ${s}s`;
}

export function PlayerChallengeArena({
  level,
  isDaily,
  equippedSkin,
  soundEnabled,
  onBackToMap,
  onSelectNextLevel,
  onVictory,
  onLoss,
}: PlayerChallengeArenaProps) {
  const todayKey = getTodayDateKey();
  const [puzzle, setPuzzle] = useState<GeneratedPuzzle>(() =>
    generatePuzzle(level, isDaily ? hashDateToSeed(todayKey) : undefined),
  );
  const [guessInput, setGuessInput] = useState<string>('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [guesses, setGuesses] = useState<PlayerGuessFeedback[]>([]);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [hintMessages, setHintMessages] = useState<string[]>([]);
  const [phase, setPhase] = useState<'playing' | 'won' | 'lost'>('playing');
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [winResult, setWinResult] = useState<LevelWinResult | null>(null);
  const [rivalData, setRivalData] = useState<RivalComparison | null>(null);
  const [showRivalTrace, setShowRivalTrace] = useState<boolean>(Boolean(level.isBoss));
  const [cluesFaded, setCluesFaded] = useState<boolean>(false);
  const [peekingClues, setPeekingClues] = useState<boolean>(false);

  const startedAtRef = useRef<number>(Date.now());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Reset puzzle when switching levels
  useEffect(() => {
    const nextPuzzle = generatePuzzle(level, isDaily ? hashDateToSeed(todayKey) : undefined);
    setPuzzle(nextPuzzle);
    setGuessInput('');
    setInputError(null);
    setGuesses([]);
    setHintsUsed(0);
    setHintMessages([]);
    setPhase('playing');
    setElapsedMs(0);
    setWinResult(null);
    setRivalData(null);
    setShowRivalTrace(Boolean(level.isBoss));
    setCluesFaded(false);
    setPeekingClues(false);
    startedAtRef.current = Date.now();
  }, [level, isDaily, todayKey]);

  // Live timer during active challenge
  useEffect(() => {
    if (phase !== 'playing') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setElapsedMs(Date.now() - startedAtRef.current);
    }, 200);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase]);

  // Memory challenge clue fade timer on Levels 5, 8, and 10
  useEffect(() => {
    if (!level.memoryFadeMs || phase !== 'playing') {
      setCluesFaded(false);
      return;
    }
    setCluesFaded(false);
    const fadeTimer = setTimeout(() => setCluesFaded(true), level.memoryFadeMs);
    return () => clearTimeout(fadeTimer);
  }, [level.memoryFadeMs, puzzle.seed, phase]);

  const attemptsRemaining = Math.max(0, level.maxAttempts - guesses.length);
  const hintsRemaining = Math.max(0, level.maxHints - hintsUsed);
  const lastGuess = guesses.length > 0 ? guesses[guesses.length - 1] : null;

  // Dynamic dragon mood & playful dialogue reacting to player performance!
  const dragonState = useMemo(() => {
    if (phase === 'won') {
      const playerBeatAI = rivalData?.winner === 'player';
      if (level.isBoss && playerBeatAI && level.rivalLoseQuote) {
        return { mood: 'confused' as const, quote: level.rivalLoseQuote };
      }
      return {
        mood: 'celebrating' as const,
        quote: playerBeatAI
          ? 'You even beat the AI Dragon Rival! Legendary climb!'
          : 'TREASURE UNLOCKED! Brilliant codebreaking!',
      };
    }
    if (phase === 'lost') {
      return {
        mood: 'furious' as const,
        quote: `The vault sealed at ${puzzle.secret}! Ready for a rematch?`,
      };
    }
    if (!lastGuess) {
      if (level.isBoss && level.rivalTaunt) {
        return { mood: 'furious' as const, quote: level.rivalTaunt };
      }
      return { mood: 'idle' as const, quote: "Read the clues carefully — let's roast this vault!" };
    }
    if (lastGuess.fitness <= 3) {
      return { mood: 'excited' as const, quote: 'The vault is trembling! One more move!' };
    }
    if (lastGuess.fitnessDelta < 0) {
      return { mood: 'excited' as const, quote: 'Hmm... getting warmer! Keep climbing!' };
    }
    if (lastGuess.fitnessDelta > 0) {
      return { mood: 'confused' as const, quote: 'Whoa, colder guess! Re-check those runes.' };
    }
    return { mood: 'idle' as const, quote: 'Same distance — try shifting another digit!' };
  }, [lastGuess, level, phase, puzzle.secret, rivalData]);

  const handleRestartSameLevel = () => {
    const nextPuzzle = generatePuzzle(level, isDaily ? hashDateToSeed(todayKey) : undefined);
    setPuzzle(nextPuzzle);
    setGuessInput('');
    setInputError(null);
    setGuesses([]);
    setHintsUsed(0);
    setHintMessages([]);
    setPhase('playing');
    setElapsedMs(0);
    setWinResult(null);
    setRivalData(null);
    setCluesFaded(false);
    setPeekingClues(false);
    startedAtRef.current = Date.now();
    inputRef.current?.focus();
  };

  const handleSubmitGuess = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (phase !== 'playing') return;

    const cleaned = guessInput.replace(/\D/g, '');
    if (!isValidCode(cleaned)) {
      setInputError('Enter exactly 4 digits (0000–9999). Leading zeros count!');
      return;
    }

    setInputError(null);
    const nowElapsed = Date.now() - startedAtRef.current;
    const prevFitness = lastGuess ? lastGuess.fitness : null;
    const feedback = evaluatePlayerGuess(cleaned, puzzle.secret, prevFitness, nowElapsed);
    const nextGuesses = [...guesses, feedback];
    setGuesses(nextGuesses);
    setGuessInput('');
    setElapsedMs(nowElapsed);

    if (feedback.solved) {
      playSolvedChord(soundEnabled);
      const comparison = runAIRivalForPuzzle(
        puzzle.secret,
        puzzle.rivalStartGuess,
        nextGuesses.length,
        nowElapsed,
        true,
      );
      setRivalData(comparison);
      setShowRivalTrace(true);
      setPhase('won');

      const openedWithDoubleZero = nextGuesses[0]?.guess.startsWith('00') ?? false;
      const result = onVictory({
        levelId: level.id,
        isDaily,
        dailyDateKey: isDaily ? todayKey : undefined,
        attemptsUsed: nextGuesses.length,
        maxAttempts: level.maxAttempts,
        hintsUsed,
        elapsedMs: nowElapsed,
        xpReward: level.xpReward,
        coinReward: level.coinReward,
        beatRival: comparison.winner === 'player',
        openedWithDoubleZero,
      });
      setWinResult(result);
      return;
    }

    if (nextGuesses.length >= level.maxAttempts) {
      playTrapTone(soundEnabled);
      const comparison = runAIRivalForPuzzle(
        puzzle.secret,
        puzzle.rivalStartGuess,
        nextGuesses.length,
        nowElapsed,
        false,
      );
      setRivalData(comparison);
      setShowRivalTrace(true);
      setPhase('lost');
      onLoss();
      return;
    }

    playStepTone(feedback.fitness, 36, soundEnabled);
  };

  const handleUseHint = () => {
    if (phase !== 'playing' || hintsRemaining <= 0) return;
    const lockedPositions = lastGuess
      ? lastGuess.perDigit
          .map((state, idx) => (state === 'exact' ? idx : -1))
          .filter((idx) => idx >= 0)
      : [];
    const hintText = getPlayerHint(puzzle.secret, hintsUsed, lockedPositions);
    setHintMessages((prev) => [...prev, hintText]);
    setHintsUsed((c) => c + 1);
  };

  // Comparative chart merging player fitness per attempt vs real AI Hill Climbing fitness
  const chartData = useMemo(() => {
    if (!rivalData) return [];
    const maxSteps = Math.max(guesses.length, rivalData.aiResult.steps.length);
    const points: { step: number; player?: number; ai?: number }[] = [];
    for (let i = 0; i < maxSteps; i += 1) {
      points.push({
        step: i + 1,
        player: i < guesses.length ? guesses[i].fitness : undefined,
        ai:
          i < rivalData.aiResult.steps.length
            ? rivalData.aiResult.steps[i].fitness
            : undefined,
      });
    }
    return points;
  }, [guesses, rivalData]);

  const nextLevel =
    !isDaily && level.id >= 1 && level.id < LEVELS.length
      ? LEVELS[level.id] // zero-indexed: id 1 -> index 1 (level 2)
      : null;

  const badgeTitle = (id: AdventureAchievementId) =>
    ADVENTURE_ACHIEVEMENTS.find((b) => b.id === id)?.title ?? id;

  return (
    <div className="space-y-6">
      {/* Top Level Bar */}
      <div className="quest-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onBackToMap}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#120B1F] px-3 py-2 text-xs font-semibold text-[#FEF3C7] transition-colors hover:border-[#FACC15]/55"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Map
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="text-[#FACC15]">
                {isDaily ? 'Daily Challenge' : `Level ${level.id}`}
              </span>
              <span aria-hidden="true" className="text-[#7C6A99]">·</span>
              <span className="text-[#FF9240]">{level.difficulty}</span>
              {level.isBoss && (
                <>
                  <span aria-hidden="true" className="text-[#7C6A99]">·</span>
                  <span className="inline-flex items-center gap-1 text-[#F87171]">
                    <Crown className="h-3.5 w-3.5" />
                    Boss Duel
                  </span>
                </>
              )}
            </div>
            <h2 className="font-display text-xl font-bold text-[#FEF3C7] sm:text-2xl">
              {level.name}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 font-mono text-xs tabular-nums">
          <div className="flex items-center gap-1.5 text-[#FDE68A]">
            <Timer className="h-4 w-4 text-[#FF9240]" />
            {formatDuration(elapsedMs)}
          </div>
          <div>
            <span className="text-[#A798C2]">Attempts </span>
            <span className={attemptsRemaining <= 2 ? 'font-bold text-[#F87171]' : 'font-bold text-white'}>
              {attemptsRemaining}/{level.maxAttempts}
            </span>
          </div>
          <div>
            <span className="text-[#A798C2]">Hints </span>
            <span className="font-bold text-[#FACC15]">
              {hintsRemaining}/{level.maxHints}
            </span>
          </div>
        </div>
      </div>

      {/* Main Split: Player Controls + Clue Scroll | Dragon Rival & Vault */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.45fr_1fr] lg:items-start">
        <div className="flex flex-col gap-6">
          {/* Clue Scroll */}
          <section
            onMouseEnter={() => setPeekingClues(true)}
            onMouseLeave={() => setPeekingClues(false)}
            className="quest-panel rounded-3xl p-5 sm:p-6"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ScrollText className="h-4 w-4 text-[#FACC15]" />
                <h3 className="font-display text-base font-bold text-[#FEF3C7]">
                  Verified Vault Clues
                </h3>
              </div>
              {level.memoryFadeMs && phase === 'playing' && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#7DD3FC]">
                  <Eye className="h-3.5 w-3.5" />
                  {cluesFaded && !peekingClues ? 'Memory frosted (hover to recall)' : 'Memory challenge active'}
                </span>
              )}
            </div>

            <div
              className={`grid gap-2.5 sm:grid-cols-2 transition-all duration-300 ${
                cluesFaded && !peekingClues && phase === 'playing'
                  ? 'blur-[5px] opacity-60'
                  : 'blur-0 opacity-100'
              }`}
            >
              {puzzle.clues.map((clue) => (
                <div
                  key={clue.id}
                  className="rounded-2xl border border-[#FACC15]/20 bg-[#120B1F]/90 px-4 py-3 text-xs sm:text-sm"
                >
                  <div className="font-mono text-[11px] font-semibold text-[#FACC15]">
                    {clue.label}
                  </div>
                  <p className="mt-1 text-[#EFE8FB]">{clue.text}</p>
                </div>
              ))}
            </div>

            {hintMessages.length > 0 && (
              <div className="mt-3 space-y-2 border-t border-white/[0.08] pt-3">
                {hintMessages.map((msg, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded-xl border border-[#38BDF8]/30 bg-[#0D2136]/75 px-3.5 py-2 text-xs text-[#BAE6FD]"
                  >
                    <Lightbulb className="h-3.5 w-3.5 shrink-0 text-[#FACC15]" />
                    {msg}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Guess Input Panel */}
          <section className="quest-panel rounded-3xl p-5 sm:p-6">
            <form onSubmit={handleSubmitGuess} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="player-guess-input"
                  className="font-display text-lg font-bold text-[#FEF3C7]"
                >
                  Enter Your 4-Digit Guess
                </label>
                <span className="text-xs text-[#B8A9D4]">
                  Leading zeros preserved (e.g. 0042)
                </span>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  ref={inputRef}
                  id="player-guess-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  disabled={phase !== 'playing'}
                  value={guessInput}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setGuessInput(digits);
                    if (inputError && digits.length === 4) setInputError(null);
                  }}
                  placeholder="0000"
                  className="h-14 flex-1 rounded-2xl border-2 border-[#FACC15]/30 bg-[#0D0818] px-5 text-center font-mono text-3xl font-bold tracking-[0.45em] text-[#FEF9E7] placeholder:text-[#655482] focus:border-[#FF6B1A] focus:outline-none focus:ring-2 focus:ring-[#FF6B1A]/35 disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={phase !== 'playing'}
                  className="fire-button inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-2xl px-7 text-base font-bold text-white disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Flame className="h-5 w-5" />
                  Guess
                </button>
              </div>

              {inputError && (
                <p className="text-xs font-medium text-[#F87171]" role="alert">
                  {inputError}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={phase !== 'playing' || hintsRemaining <= 0}
                  onClick={handleUseHint}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#FACC15]/35 bg-[#FACC15]/10 px-4 py-2 text-xs font-bold text-[#FEF08A] transition-colors hover:bg-[#FACC15]/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  Use Hint ({hintsRemaining})
                </button>
                <button
                  type="button"
                  onClick={handleRestartSameLevel}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#120B1F] px-4 py-2 text-xs font-semibold text-[#D8CCF0] hover:border-white/30 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Fresh Puzzle
                </button>
              </div>
            </form>

            {/* Feedback Legend */}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/[0.08] pt-3.5 text-[11px] text-[#B8A9D4]">
              <span className="font-semibold text-[#34D399]">Emerald = Exact match</span>
              <span className="font-semibold text-[#FACC15]">Gold = Right digit, wrong spot</span>
              <span className="inline-flex items-center gap-0.5 text-[#7DD3FC]">
                <ArrowUp className="h-3 w-3" /> Higher / <ArrowDown className="h-3 w-3" /> Lower
              </span>
            </div>

            {/* Submitted Guesses History */}
            <div className="mt-4 space-y-2.5">
              {guesses.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-white/10 px-4 py-6 text-center text-xs text-[#9D8EB8]">
                  Make your first 4-digit guess above to test the vault runes.
                </p>
              ) : (
                [...guesses].reverse().map((g, revIdx) => {
                  const attemptNum = guesses.length - revIdx;
                  return (
                    <motion.div
                      key={`${attemptNum}-${g.guess}`}
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
                        g.solved
                          ? 'border-[#10B981]/60 bg-[#064E3B]/45'
                          : 'border-white/[0.08] bg-[#120B1F]/90'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 font-mono text-xs text-[#8B7AA8]">
                          #{attemptNum}
                        </span>
                        <div className="flex gap-1.5">
                          {g.guess.split('').map((digit, i) => {
                            const state = g.perDigit[i];
                            const tileClass =
                              state === 'exact'
                                ? 'border-[#10B981] bg-[#10B981]/20 text-[#6EE7B7]'
                                : state === 'present'
                                  ? 'border-[#FACC15] bg-[#FACC15]/15 text-[#FEF08A]'
                                  : 'border-white/10 bg-[#1B122B] text-[#E9E0F7]';
                            return (
                              <span
                                key={i}
                                className={`flex h-10 w-10 items-center justify-center rounded-xl border font-mono text-base font-bold ${tileClass}`}
                              >
                                {digit}
                                {state === 'higher' && (
                                  <ArrowUp className="ml-0.5 h-3 w-3 text-[#7DD3FC]" />
                                )}
                                {state === 'lower' && (
                                  <ArrowDown className="ml-0.5 h-3 w-3 text-[#FF9240]" />
                                )}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                        <span className="text-[#34D399]">{g.exactMatches} exact</span>
                        <span className="text-[#FACC15]">{g.presentMatches} spot</span>
                        <span
                          className={
                            g.fitnessDelta < 0
                              ? 'text-[#34D399]'
                              : g.fitnessDelta > 0
                                ? 'text-[#F87171]'
                                : 'text-[#C4B5FD]'
                          }
                        >
                          dist {g.fitness}
                        </span>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* RIGHT: Dragon Companion + Vault + Outcome */}
        <aside className="flex flex-col gap-6">
          <div className="quest-panel flex flex-col items-center rounded-3xl p-6 text-center">
            <div className="flex items-center justify-center gap-2">
              <DragonMascot mood={dragonState.mood} skinId={equippedSkin} size="compact" />
              <TreasureVault
                isUnlocked={phase === 'won'}
                isTrembling={Boolean(lastGuess && lastGuess.fitness <= 3 && phase === 'playing')}
                isTrapped={phase === 'lost'}
                code={puzzle.secret}
                revealCode={phase !== 'playing'}
                size="compact"
              />
            </div>

            <motion.div
              key={dragonState.quote}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 w-full rounded-2xl border border-[#FACC15]/25 bg-[#120B1F] px-4 py-3 text-sm font-semibold text-[#FEF3C7]"
            >
              “{dragonState.quote}”
            </motion.div>

            <p className="mt-3 text-xs leading-relaxed text-[#B8A9D4]">
              {level.story}
            </p>
          </div>

          {/* Victory / Defeat Summary Card */}
          <AnimatePresence>
            {phase === 'won' && winResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="quest-panel-gold rounded-3xl p-6 text-center"
              >
                <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#34D399]">
                  <CheckCircle2 className="h-4 w-4" />
                  Vault Unlocked!
                </div>
                <div className="mt-3 flex justify-center gap-2">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`h-8 w-8 ${
                        n <= winResult.stars
                          ? 'fill-[#FACC15] text-[#FACC15] drop-shadow-[0_0_12px_rgba(250,204,21,0.6)]'
                          : 'text-white/15'
                      }`}
                    />
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap justify-center gap-4 font-mono text-sm font-bold">
                  <span className="inline-flex items-center gap-1 text-[#FF9240]">
                    <Sparkles className="h-4 w-4" />
                    +{winResult.xpEarned} XP
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#FACC15]">
                    <Coins className="h-4 w-4" />
                    +{winResult.coinsEarned} coins
                  </span>
                </div>

                {winResult.earnedChest && (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FEF08A]">
                    <Gift className="h-4 w-4 text-[#FACC15]" />
                    Bonus Treasure Chest added to your Map!
                  </p>
                )}

                {winResult.newlyUnlocked.length > 0 && (
                  <div className="mt-3 rounded-xl border border-[#FACC15]/25 bg-[#120B1F] px-3 py-2 text-xs text-[#FDE68A]">
                    Badges unlocked:{' '}
                    <strong>{winResult.newlyUnlocked.map(badgeTitle).join(', ')}</strong>
                  </div>
                )}

                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                  {nextLevel ? (
                    <button
                      type="button"
                      onClick={() => onSelectNextLevel(nextLevel)}
                      className="fire-button inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white"
                    >
                      Next Level
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onBackToMap}
                      className="fire-button inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white"
                    >
                      Return to Map
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleRestartSameLevel}
                    className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-[#120B1F] px-4 py-3 text-sm font-semibold text-[#E9E0F7]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Replay
                  </button>
                </div>
              </motion.div>
            )}

            {phase === 'lost' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="rounded-3xl border border-[#EF4444]/55 bg-[#2A1019] p-6 text-center"
              >
                <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#F87171]">
                  <XCircle className="h-4 w-4" />
                  Out of Attempts
                </div>
                <p className="mt-2 text-sm text-[#FECACA]">
                  The secret vault code was{' '}
                  <strong className="font-mono text-base text-[#FEF08A]">{puzzle.secret}</strong>.
                </p>
                <div className="mt-4 flex gap-2.5">
                  <button
                    type="button"
                    onClick={handleRestartSameLevel}
                    className="fire-button inline-flex flex-1 items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold text-white"
                  >
                    <Play className="h-4 w-4" />
                    Try Again
                  </button>
                  <button
                    type="button"
                    onClick={onBackToMap}
                    className="rounded-2xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-[#E9E0F7]"
                  >
                    Map
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* AI Dragon Rival Showdown Card */}
          <div className="quest-panel rounded-3xl p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Swords className="h-4 w-4 text-[#FF9240]" />
                <h3 className="font-display text-base font-bold text-[#FEF3C7]">
                  AI Dragon Rival
                </h3>
              </div>
              <span className="font-mono text-[11px] text-[#B8A9D4]">
                Start: {puzzle.rivalStartGuess}
              </span>
            </div>

            {!rivalData ? (
              <p className="mt-2.5 text-xs leading-relaxed text-[#B8A9D4]">
                Finish this vault to race your attempts and time directly against the real Hill Climbing AI solving the exact same secret code ({showRivalTrace ? 'Boss Duel active' : 'revealed upon completion'}).
              </p>
            ) : (
              <div className="mt-3 space-y-4">
                <div
                  className={`rounded-2xl border px-4 py-2.5 text-center font-display text-sm font-bold ${
                    rivalData.winner === 'player'
                      ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#6EE7B7]'
                      : rivalData.winner === 'tie'
                        ? 'border-[#FACC15]/50 bg-[#FACC15]/15 text-[#FEF08A]'
                        : 'border-[#EF4444]/50 bg-[#EF4444]/15 text-[#FECACA]'
                  }`}
                >
                  {rivalData.winner === 'player'
                    ? 'Winner: You Out-Climbed the AI!'
                    : rivalData.winner === 'tie'
                      ? 'Draw: Equal Attempts!'
                      : 'Winner: AI Dragon Rival'}
                </div>

                <div className="grid grid-cols-2 gap-2.5 font-mono text-xs tabular-nums">
                  <div className="rounded-xl border border-white/10 bg-[#120B1F] p-3">
                    <div className="text-[#B8A9D4]">You</div>
                    <div className="mt-1 text-lg font-bold text-[#34D399]">
                      {rivalData.playerAttempts} tries
                    </div>
                    <div className="text-[11px] text-[#A798C2]">
                      {formatDuration(rivalData.playerTimeMs)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#120B1F] p-3">
                    <div className="text-[#B8A9D4]">AI Rival</div>
                    <div className="mt-1 text-lg font-bold text-[#FF9240]">
                      {rivalData.aiAttempts} steps
                    </div>
                    <div className="text-[11px] text-[#A798C2]">
                      {rivalData.aiTimeMs.toFixed(2)} ms
                    </div>
                  </div>
                </div>

                {/* Comparative Fitness Progression Chart */}
                <div className="h-[180px] w-full">
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                      <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="step" tick={{ fill: '#A798C2', fontSize: 10 }} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fill: '#A798C2', fontSize: 10 }} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          background: '#160E26',
                          border: '1px solid rgba(250,204,21,0.35)',
                          borderRadius: '12px',
                          fontSize: '11px',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Line
                        type="monotone"
                        dataKey="player"
                        name="You"
                        stroke="#10B981"
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                        connectNulls
                      />
                      <Line
                        type="monotone"
                        dataKey="ai"
                        name="AI Hill Climb"
                        stroke="#FF6B1A"
                        strokeWidth={2}
                        strokeDasharray="4 3"
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
