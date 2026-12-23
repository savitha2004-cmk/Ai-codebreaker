import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Eye,
  Flame,
  Lightbulb,
  ScrollText,
  Swords,
  Timer,
} from 'lucide-react';
import type { DragonSkinId, LevelConfig } from '../game/levels';
import {
  evaluatePlayerGuess,
  getPlayerHint,
  runAIRivalForPuzzle,
  type GeneratedPuzzle,
  type PlayerGuessFeedback,
  type RivalComparison,
} from '../game/puzzleEngine';
import { playSolvedChord, playStepTone, playTrapTone } from '../utils/sound';
import { DragonMascot } from '../components/DragonMascot';
import { TreasureVault } from '../components/TreasureVault';

interface GameplayScreenProps {
  level: LevelConfig;
  isDaily: boolean;
  puzzle: GeneratedPuzzle;
  equippedSkin: DragonSkinId;
  soundEnabled: boolean;
  onBackToMap: () => void;
  onSwitchToDuel: () => void;
  onWin: (payload: {
    attemptsUsed: number;
    hintsUsed: number;
    elapsedMs: number;
    openedWithDoubleZero: boolean;
    rivalComparison: RivalComparison;
  }) => void;
  onLose: (payload: {
    attemptsUsed: number;
    closestFitness: number;
    rivalComparison: RivalComparison;
  }) => void;
}

function formatClock(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export function GameplayScreen({
  level,
  isDaily,
  puzzle,
  equippedSkin,
  soundEnabled,
  onBackToMap,
  onSwitchToDuel,
  onWin,
  onLose,
}: GameplayScreenProps) {
  const [digits, setDigits] = useState<number[]>([0, 0, 0, 0]);
  const [guesses, setGuesses] = useState<PlayerGuessFeedback[]>([]);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [hintLines, setHintLines] = useState<string[]>([]);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [cluesFaded, setCluesFaded] = useState<boolean>(false);
  const [peekClues, setPeekClues] = useState<boolean>(false);

  const startedAtRef = useRef<number>(Date.now());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setDigits([0, 0, 0, 0]);
    setGuesses([]);
    setHintsUsed(0);
    setHintLines([]);
    setElapsedMs(0);
    setCluesFaded(false);
    setPeekClues(false);
    startedAtRef.current = Date.now();
  }, [puzzle.seed]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsedMs(Date.now() - startedAtRef.current);
    }, 250);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [puzzle.seed]);

  useEffect(() => {
    if (!level.memoryFadeMs) {
      setCluesFaded(false);
      return;
    }
    const t = setTimeout(() => setCluesFaded(true), level.memoryFadeMs);
    return () => clearTimeout(t);
  }, [level.memoryFadeMs, puzzle.seed]);

  const attemptsLeft = Math.max(0, level.maxAttempts - guesses.length);
  const hintsLeft = Math.max(0, level.maxHints - hintsUsed);
  const lastGuess = guesses.length > 0 ? guesses[guesses.length - 1] : null;
  const currentCode = digits.join('');

  const dragonMoodAndLine = useMemo(() => {
    if (!lastGuess) {
      return {
        mood: level.isBoss ? ('furious' as const) : ('idle' as const),
        text: level.isBoss && level.rivalTaunt ? level.rivalTaunt : "Turn the rune dials and let's crack this lock!",
      };
    }
    if (lastGuess.fitness <= 3) {
      return { mood: 'excited' as const, text: 'The vault is trembling! Almost open!' };
    }
    if (lastGuess.fitnessDelta < 0) {
      return { mood: 'excited' as const, text: 'Getting warmer! Great move!' };
    }
    if (lastGuess.fitnessDelta > 0) {
      return { mood: 'confused' as const, text: 'A bit colder — check the rune arrows!' };
    }
    return { mood: 'idle' as const, text: 'Same distance — try twisting a different dial.' };
  }, [lastGuess, level]);

  const nudgeDigit = (index: number, delta: -1 | 1) => {
    setDigits((prev) => {
      const next = [...prev];
      next[index] = (next[index] + delta + 10) % 10;
      return next;
    });
  };

  // Keyboard support: type digits 0–9 directly or Backspace to clear, Enter to submit
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    const nowElapsed = Date.now() - startedAtRef.current;
    const feedback = evaluatePlayerGuess(
      currentCode,
      puzzle.secret,
      lastGuess ? lastGuess.fitness : null,
      nowElapsed,
    );
    const nextGuesses = [...guesses, feedback];
    setGuesses(nextGuesses);

    if (feedback.solved) {
      playSolvedChord(soundEnabled);
      const rivalComparison = runAIRivalForPuzzle(
        puzzle.secret,
        puzzle.rivalStartGuess,
        nextGuesses.length,
        nowElapsed,
        true,
      );
      onWin({
        attemptsUsed: nextGuesses.length,
        hintsUsed,
        elapsedMs: nowElapsed,
        openedWithDoubleZero: nextGuesses[0]?.guess.startsWith('00') ?? false,
        rivalComparison,
      });
      return;
    }

    if (nextGuesses.length >= level.maxAttempts) {
      playTrapTone(soundEnabled);
      const closest = Math.min(...nextGuesses.map((g) => g.fitness));
      const rivalComparison = runAIRivalForPuzzle(
        puzzle.secret,
        puzzle.rivalStartGuess,
        nextGuesses.length,
        nowElapsed,
        false,
      );
      onLose({
        attemptsUsed: nextGuesses.length,
        closestFitness: closest,
        rivalComparison,
      });
      return;
    }

    playStepTone(feedback.fitness, 36, soundEnabled);
  };

  const handleUseHint = () => {
    if (hintsLeft <= 0) return;
    const lockedPositions = lastGuess
      ? lastGuess.perDigit.map((s, idx) => (s === 'exact' ? idx : -1)).filter((i) => i >= 0)
      : [];
    const hint = getPlayerHint(puzzle.secret, hintsUsed, lockedPositions);
    setHintLines((prev) => [...prev, hint]);
    setHintsUsed((c) => c + 1);
  };

  return (
    <div
      className="relative flex min-h-screen w-full flex-col justify-between overflow-x-hidden bg-[radial-gradient(ellipse_at_top,#261542_0%,#110A1E_58%,#08050F_100%)]"
      onKeyDown={handleKeyDown}
    >
      {/* Top Minimal Game HUD */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#FACC15]/15 bg-[#0C0716]/65 px-4 py-3.5 backdrop-blur-md sm:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToMap}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#150E24] px-3.5 text-xs font-bold text-[#FEF3C7] hover:border-[#FACC15]/60"
          >
            <ArrowLeft className="h-4 w-4" />
            Map
          </button>
          <div>
            <div className="text-[11px] font-bold tracking-wider text-[#FACC15]">
              {isDaily ? 'Daily Vault' : `Level ${level.id} · ${level.difficulty}`}
            </div>
            <div className="font-display text-base font-extrabold text-[#FEF3C7] sm:text-lg">
              {level.name}
            </div>
          </div>
        </div>

        {/* Physical Attempt Gems + Timer */}
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-1 sm:flex" aria-label={`${attemptsLeft} attempts left`}>
            {Array.from({ length: level.maxAttempts }).map((_, i) => (
              <span
                key={i}
                className={`h-3 w-3 rounded-full border transition-all ${
                  i < attemptsLeft
                    ? 'border-[#FEF08A] bg-gradient-to-br from-[#FF7B1F] to-[#EF4444] shadow-[0_0_8px_rgba(255,107,26,0.75)]'
                    : 'border-white/15 bg-white/5'
                }`}
              />
            ))}
          </div>
          <span className="font-mono text-xs font-bold text-[#FF9240] sm:hidden">
            {attemptsLeft}/{level.maxAttempts} tries
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-[#FDE68A]">
            <Timer className="h-4 w-4 text-[#FF9240]" />
            {formatClock(elapsedMs)}
          </span>
          <button
            type="button"
            onClick={onSwitchToDuel}
            className="hidden items-center gap-1.5 rounded-xl border border-[#FACC15]/30 bg-[#1B122B] px-3 py-2 text-xs font-bold text-[#FEF08A] hover:border-[#FACC15] md:inline-flex"
          >
            <Swords className="h-3.5 w-3.5 text-[#FF9240]" />
            Duel AI
          </button>
        </div>
      </header>

      {/* Center Focused Puzzle Table */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6 px-4 py-6 sm:px-6">
        {/* Compact Verified Clue Ribbon */}
        <div
          onMouseEnter={() => setPeekClues(true)}
          onMouseLeave={() => setPeekClues(false)}
          className="w-full rounded-2xl border border-[#FACC15]/25 bg-[#150E24]/85 px-4 py-3.5 sm:px-5"
        >
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#FACC15]">
              <ScrollText className="h-3.5 w-3.5" />
              Vault Clues
            </span>
            {level.memoryFadeMs && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#7DD3FC]">
                <Eye className="h-3 w-3" />
                {cluesFaded && !peekClues ? 'Frosted — hover to recall' : 'Memory active'}
              </span>
            )}
          </div>
          <div
            className={`flex flex-wrap gap-2 transition-all duration-300 ${
              cluesFaded && !peekClues ? 'blur-[5px] opacity-60' : ''
            }`}
          >
            {puzzle.clues.map((clue) => (
              <span
                key={clue.id}
                className="rounded-xl border border-white/10 bg-[#0D0818]/90 px-3 py-1.5 text-xs text-[#F1E8FF]"
              >
                <strong className="font-mono text-[#FDE047]">{clue.label}:</strong> {clue.text}
              </span>
            ))}
            {hintLines.map((line, idx) => (
              <span
                key={`hint-${idx}`}
                className="rounded-xl border border-[#38BDF8]/40 bg-[#0E243B]/80 px-3 py-1.5 text-xs text-[#BAE6FD]"
              >
                <Lightbulb className="mr-1 inline h-3 w-3 text-[#FACC15]" />
                {line}
              </span>
            ))}
          </div>
        </div>

        {/* Hero Interaction: Vault Lock Dials + Dragon Mascot */}
        <div className="grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          {/* 4 Physical Tactile Tumbler Wheels */}
          <div className="quest-panel-gold flex flex-col items-center rounded-[2rem] p-6 sm:p-8">
            <div className="grid w-full max-w-md grid-cols-4 gap-3 sm:gap-4">
              {digits.map((val, idx) => {
                const prevState = lastGuess?.perDigit[idx] ?? null;
                const borderColor =
                  prevState === 'exact'
                    ? 'border-[#10B981]'
                    : prevState === 'present'
                      ? 'border-[#FACC15]'
                      : 'border-[#FACC15]/30';
                return (
                  <div key={idx} className="flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={() => nudgeDigit(idx, 1)}
                      aria-label={`Increase digit ${idx + 1}`}
                      className="flex h-10 w-full items-center justify-center rounded-xl border border-white/10 bg-[#1B122B] text-[#FDE68A] transition-colors hover:border-[#FF6B1A] hover:bg-[#361B25]"
                    >
                      <ChevronUp className="h-5 w-5" />
                    </button>

                    <div
                      className={`flex h-20 w-full items-center justify-center rounded-2xl border-2 bg-gradient-to-b from-[#2A1B40] to-[#110A1E] font-mono text-4xl font-extrabold text-[#FEF9E7] shadow-[inset_0_3px_10px_rgba(0,0,0,0.65)] sm:h-24 sm:text-5xl ${borderColor}`}
                    >
                      <motion.span
                        key={`${idx}-${val}`}
                        initial={{ y: -8, opacity: 0.4 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.14 }}
                      >
                        {val}
                      </motion.span>
                    </div>

                    <button
                      type="button"
                      onClick={() => nudgeDigit(idx, -1)}
                      aria-label={`Decrease digit ${idx + 1}`}
                      className="flex h-10 w-full items-center justify-center rounded-xl border border-white/10 bg-[#1B122B] text-[#FDE68A] transition-colors hover:border-[#FF6B1A] hover:bg-[#361B25]"
                    >
                      <ChevronDown className="h-5 w-5" />
                    </button>

                    <span className="font-mono text-[11px] text-[#A798C2]">
                      {prevState === 'exact'
                        ? 'MATCH'
                        : prevState === 'present'
                          ? 'SPOT'
                          : prevState === 'higher'
                            ? '↑ HIGH'
                            : prevState === 'lower'
                              ? '↓ LOW'
                              : `R${idx + 1}`}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex w-full max-w-md flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleSubmit}
                className="fire-button inline-flex h-13 flex-1 items-center justify-center gap-2 rounded-2xl font-display text-base font-bold tracking-wide text-white active:scale-[0.98]"
              >
                <Flame className="h-5 w-5" />
                Unlock Attempt
              </button>
              <button
                type="button"
                disabled={hintsLeft <= 0}
                onClick={handleUseHint}
                className="inline-flex h-13 items-center justify-center gap-1.5 rounded-2xl border border-[#FACC15]/35 bg-[#1B122B] px-5 text-sm font-bold text-[#FEF08A] hover:border-[#FACC15] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Lightbulb className="h-4 w-4" />
                Hint ({hintsLeft})
              </button>
            </div>
          </div>

          {/* Expressive Dragon Companion + Vault */}
          <div className="flex flex-col items-center justify-center gap-3 text-center">
            <div className="flex items-center justify-center gap-1">
              <DragonMascot mood={dragonMoodAndLine.mood} skinId={equippedSkin} size="compact" />
              <TreasureVault
                isUnlocked={false}
                isTrembling={Boolean(lastGuess && lastGuess.fitness <= 3)}
                isTrapped={false}
                code="????"
                revealCode={false}
                size="compact"
              />
            </div>
            <motion.div
              key={dragonMoodAndLine.text}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-xs rounded-2xl border border-[#FACC15]/25 bg-[#140C24]/92 px-4 py-3 text-sm font-semibold text-[#FEF3C7]"
            >
              “{dragonMoodAndLine.text}”
            </motion.div>
            {lastGuess && (
              <div className="font-mono text-xs tabular-nums text-[#C4B5FD]">
                Distance <strong className="text-[#FF9240]">{lastGuess.fitness}</strong> ·{' '}
                <strong className="text-[#34D399]">{lastGuess.exactMatches} exact</strong> ·{' '}
                <strong className="text-[#FACC15]">{lastGuess.presentMatches} spot</strong>
              </div>
            )}
          </div>
        </div>

        {/* Compact Recent Guesses Strip */}
        <div className="w-full">
          <div className="mb-2 flex items-center justify-between text-xs text-[#B8A9D4]">
            <span>Previous Rune Attempts ({guesses.length})</span>
            <span>Emerald = Exact · Gold = Wrong spot · Arrows = Higher / Lower</span>
          </div>
          {guesses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 py-4 text-center text-xs text-[#8B7AA8]">
              Twist the dials above and press Unlock Attempt to test your first code.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {[...guesses].reverse().map((g, revIdx) => {
                const num = guesses.length - revIdx;
                return (
                  <div
                    key={`${num}-${g.guess}`}
                    className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#140C24]/90 px-3 py-2"
                  >
                    <span className="font-mono text-[11px] text-[#8B7AA8]">#{num}</span>
                    <div className="flex gap-1">
                      {g.guess.split('').map((d, i) => {
                        const st = g.perDigit[i];
                        const cls =
                          st === 'exact'
                            ? 'bg-[#10B981]/25 text-[#6EE7B7] border-[#10B981]/60'
                            : st === 'present'
                              ? 'bg-[#FACC15]/20 text-[#FEF08A] border-[#FACC15]/60'
                              : 'bg-[#1E142D] text-[#E9E0F7] border-white/10';
                        return (
                          <span
                            key={i}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border font-mono text-sm font-bold ${cls}`}
                          >
                            {d}
                            {st === 'higher' && <ArrowUp className="h-2.5 w-2.5 text-[#7DD3FC]" />}
                            {st === 'lower' && <ArrowDown className="h-2.5 w-2.5 text-[#FF9240]" />}
                          </span>
                        );
                      })}
                    </div>
                    <span className="font-mono text-[11px] text-[#FF9240]">Δ{g.fitness}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
