import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Crown,
  Flame,
  Play,
  RotateCcw,
  Swords,
  Timer,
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
import {
  calculateFitness,
  stepHillClimbingOnce,
  type SearchStep,
} from '../algorithm/hillClimbing';
import type { DragonSkinId, LevelConfig } from '../game/levels';
import {
  evaluatePlayerGuess,
  generatePuzzle,
  type GeneratedPuzzle,
  type PlayerGuessFeedback,
} from '../game/puzzleEngine';
import { playSolvedChord, playStepTone } from '../utils/sound';
import { DigitReel } from '../components/DigitReel';
import { DragonMascot } from '../components/DragonMascot';

interface DuelScreenProps {
  level: LevelConfig;
  equippedSkin: DragonSkinId;
  soundEnabled: boolean;
  onBack: () => void;
  onDuelFinished: (winner: 'player' | 'ai' | 'tie', attempts: number, elapsedMs: number) => void;
}

export function DuelScreen({
  level,
  equippedSkin,
  soundEnabled,
  onBack,
  onDuelFinished,
}: DuelScreenProps) {
  const [puzzle, setPuzzle] = useState<GeneratedPuzzle>(() => generatePuzzle(level));
  const [raceStarted, setRaceStarted] = useState<boolean>(false);
  const [playerDigits, setPlayerDigits] = useState<number[]>([0, 0, 0, 0]);
  const [playerGuesses, setPlayerGuesses] = useState<PlayerGuessFeedback[]>([]);
  const [playerDone, setPlayerDone] = useState<boolean>(false);

  // Live AI Dragon Rival state executing real Hill Climbing step-by-step
  const [aiGuess, setAiGuess] = useState<string>(puzzle.rivalStartGuess);
  const [aiFitness, setAiFitness] = useState<number>(() =>
    calculateFitness(puzzle.rivalStartGuess, puzzle.secret),
  );
  const [aiSteps, setAiSteps] = useState<SearchStep[]>([]);
  const [aiDone, setAiDone] = useState<boolean>(false);
  const [aiLastChangedIdx, setAiLastChangedIdx] = useState<number | null>(null);
  const [aiLastDelta, setAiLastDelta] = useState<-1 | 1 | null>(null);
  const [winner, setWinner] = useState<'player' | 'ai' | 'tie' | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number>(0);

  const visitedRef = useRef<Set<string>>(new Set([puzzle.rivalStartGuess]));
  const aiGuessRef = useRef<string>(puzzle.rivalStartGuess);
  const aiIterRef = useRef<number>(0);
  const startedAtRef = useRef<number>(0);

  const resetRace = () => {
    const fresh = generatePuzzle(level);
    setPuzzle(fresh);
    setRaceStarted(false);
    setPlayerDigits([0, 0, 0, 0]);
    setPlayerGuesses([]);
    setPlayerDone(false);
    setAiGuess(fresh.rivalStartGuess);
    setAiFitness(calculateFitness(fresh.rivalStartGuess, fresh.secret));
    setAiSteps([]);
    setAiDone(false);
    setAiLastChangedIdx(null);
    setAiLastDelta(null);
    setWinner(null);
    setElapsedMs(0);
    visitedRef.current = new Set([fresh.rivalStartGuess]);
    aiGuessRef.current = fresh.rivalStartGuess;
    aiIterRef.current = 0;
  };

  // Race timer
  useEffect(() => {
    if (!raceStarted || winner) return;
    const t = setInterval(() => setElapsedMs(Date.now() - startedAtRef.current), 200);
    return () => clearInterval(t);
  }, [raceStarted, winner]);

  // Live AI Rival stepping every 1.45 seconds using the real Hill Climbing module
  useEffect(() => {
    if (!raceStarted || aiDone || winner === 'player') return;
    const timer = setTimeout(() => {
      const nextIter = aiIterRef.current + 1;
      const outcome = stepHillClimbingOnce(
        aiGuessRef.current,
        puzzle.secret,
        nextIter,
        visitedRef.current,
      );
      if (!outcome.step) {
        setAiDone(true);
        return;
      }
      const step = outcome.step;
      aiGuessRef.current = step.guess;
      aiIterRef.current = step.iteration;
      visitedRef.current.add(step.guess);
      setAiGuess(step.guess);
      setAiFitness(step.fitness);
      setAiLastChangedIdx(step.changedIndex);
      setAiLastDelta(step.changeDelta);
      setAiSteps((prev) => [...prev, step]);

      if (outcome.terminationReason === 'solved') {
        setAiDone(true);
        setWinner((prev) => {
          const decided = prev ?? (playerDone ? 'tie' : 'ai');
          onDuelFinished(decided, playerGuesses.length, Date.now() - startedAtRef.current);
          return decided;
        });
      }
    }, 1450);

    return () => clearTimeout(timer);
  }, [raceStarted, aiDone, winner, aiSteps.length, puzzle.secret, playerDone, playerGuesses.length, onDuelFinished]);

  const startRace = () => {
    startedAtRef.current = Date.now();
    setRaceStarted(true);
  };

  const nudgeDigit = (index: number, delta: -1 | 1) => {
    setPlayerDigits((prev) => {
      const next = [...prev];
      next[index] = (next[index] + delta + 10) % 10;
      return next;
    });
  };

  const handlePlayerSubmit = () => {
    if (!raceStarted || playerDone || winner) return;
    const code = playerDigits.join('');
    const prevFit = playerGuesses.length > 0 ? playerGuesses[playerGuesses.length - 1].fitness : null;
    const nowElapsed = Date.now() - startedAtRef.current;
    const fb = evaluatePlayerGuess(code, puzzle.secret, prevFit, nowElapsed);
    const nextGuesses = [...playerGuesses, fb];
    setPlayerGuesses(nextGuesses);

    if (fb.solved) {
      playSolvedChord(soundEnabled);
      setPlayerDone(true);
      const decided = aiDone ? 'tie' : 'player';
      setWinner(decided);
      onDuelFinished(decided, nextGuesses.length, nowElapsed);
    } else {
      playStepTone(fb.fitness, 36, soundEnabled);
    }
  };

  const playerCurrentFit =
    playerGuesses.length > 0 ? playerGuesses[playerGuesses.length - 1].fitness : null;

  const chartData = useMemo(() => {
    const len = Math.max(playerGuesses.length, aiSteps.length, 1);
    return Array.from({ length: len }, (_, idx) => ({
      step: idx + 1,
      player: idx < playerGuesses.length ? playerGuesses[idx].fitness : undefined,
      ai: idx < aiSteps.length ? aiSteps[idx].fitness : undefined,
    }));
  }, [playerGuesses, aiSteps]);

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-[radial-gradient(ellipse_at_top,#33163D_0%,#110A1E_55%,#08050F_100%)]">
      {/* Top Versus Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FACC15]/20 bg-[#0C0716]/80 px-4 py-3.5 backdrop-blur-md sm:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#150E24] px-3.5 text-xs font-bold text-[#FEF3C7] hover:border-[#FACC15]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#FF9240]">
              <Swords className="h-3.5 w-3.5" />
              Head-to-Head Duel
            </div>
            <h1 className="font-display text-lg font-extrabold text-[#FEF3C7]">
              Player vs AI Dragon Rival
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-[#FDE68A]">
            <Timer className="h-4 w-4 text-[#FF9240]" />
            {(elapsedMs / 1000).toFixed(1)}s
          </span>
          <button
            type="button"
            onClick={resetRace}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-[#150E24] px-3 text-xs font-semibold text-[#E9E0F7] hover:border-[#FACC15]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Match
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
        {/* Shared Clues Banner */}
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#FACC15]/25 bg-[#150E24]/85 px-4 py-3 text-xs">
          <span className="font-bold text-[#FACC15]">Same Vault Clues:</span>
          {puzzle.clues.map((c) => (
            <span key={c.id} className="rounded-lg border border-white/10 bg-[#0D0818] px-2.5 py-1 text-[#EFE8FB]">
              <strong className="font-mono text-[#FDE047]">{c.label}:</strong> {c.text}
            </span>
          ))}
        </div>

        {/* Winner Banner or Start Race Button */}
        {!raceStarted ? (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={startRace}
              className="fire-button inline-flex h-14 items-center gap-2.5 rounded-2xl px-8 font-display text-base font-bold text-white"
            >
              <Play className="h-5 w-5 fill-current" />
              Begin Duel!
            </button>
          </div>
        ) : winner ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`flex flex-wrap items-center justify-center gap-3 rounded-2xl border px-5 py-4 text-center font-display text-lg font-extrabold ${
              winner === 'player'
                ? 'border-[#10B981]/60 bg-[#064E3B]/55 text-[#6EE7B7]'
                : winner === 'tie'
                  ? 'border-[#FACC15]/60 bg-[#3A2C12]/70 text-[#FEF08A]'
                  : 'border-[#EF4444]/60 bg-[#3C141E]/75 text-[#FECACA]'
            }`}
          >
            <Crown className="h-5 w-5" />
            {winner === 'player'
              ? `VICTORY! You beat the AI in ${playerGuesses.length} guesses! Code: ${puzzle.secret}`
              : winner === 'tie'
                ? `DRAW! Both unlocked ${puzzle.secret} simultaneously!`
                : `AI RIVAL WON in ${aiSteps.length} steps! Secret was ${puzzle.secret}`}
          </motion.div>
        ) : null}

        {/* Twin Head-to-Head Arena */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* LEFT: PLAYER */}
          <section className="quest-panel flex flex-col justify-between rounded-3xl p-5 sm:p-6">
            <div>
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-display text-lg font-bold text-[#6EE7B7]">YOU</span>
                  <span className="font-mono text-xs text-[#C4B5FD]">
                    {playerGuesses.length} tries
                  </span>
                </div>
                <span className="font-mono text-sm font-bold text-[#34D399]">
                  {playerCurrentFit !== null ? `Dist ${playerCurrentFit}` : 'Ready'}
                </span>
              </div>

              <div className="mx-auto grid max-w-sm grid-cols-4 gap-2.5">
                {playerDigits.map((val, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1.5">
                    <button
                      type="button"
                      disabled={!raceStarted || Boolean(winner)}
                      onClick={() => nudgeDigit(idx, 1)}
                      className="flex h-9 w-full items-center justify-center rounded-lg border border-white/10 bg-[#1B122B] text-[#6EE7B7] disabled:opacity-40"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                    <div className="flex h-16 w-full items-center justify-center rounded-xl border-2 border-[#10B981]/45 bg-[#0D0818] font-mono text-3xl font-bold text-white">
                      {val}
                    </div>
                    <button
                      type="button"
                      disabled={!raceStarted || Boolean(winner)}
                      onClick={() => nudgeDigit(idx, -1)}
                      className="flex h-9 w-full items-center justify-center rounded-lg border border-white/10 bg-[#1B122B] text-[#6EE7B7] disabled:opacity-40"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={!raceStarted || Boolean(winner)}
              onClick={handlePlayerSubmit}
              className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#10B981] to-[#059669] font-display text-sm font-bold text-white shadow-lg disabled:opacity-40"
            >
              <Flame className="h-4 w-4" />
              Submit Guess
            </button>
          </section>

          {/* RIGHT: AI DRAGON RIVAL (Live Hill Climbing) */}
          <section className="quest-panel-ember flex flex-col justify-between rounded-3xl p-5 sm:p-6">
            <div>
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-display text-lg font-bold text-[#FF9240]">
                    AI DRAGON RIVAL
                  </span>
                  <span className="font-mono text-xs text-[#C4B5FD]">
                    {aiSteps.length} steps
                  </span>
                </div>
                <span className="font-mono text-sm font-bold text-[#FACC15]">
                  Dist {aiFitness}
                </span>
              </div>

              <DigitReel
                code={aiGuess}
                label="Live Hill Climbing Steepest Descent"
                isSolved={aiDone && aiFitness === 0}
                changedIndex={aiLastChangedIdx}
                changedDelta={aiLastDelta}
                size="md"
              />
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <DragonMascot
                  mood={
                    winner === 'ai'
                      ? 'celebrating'
                      : winner === 'player'
                        ? 'confused'
                        : raceStarted
                          ? 'booster'
                          : 'idle'
                  }
                  skinId={equippedSkin === 'sovereign' ? 'amethyst' : 'sovereign'}
                  size="compact"
                />
                <p className="max-w-[190px] text-xs font-semibold text-[#FEF3C7]">
                  {winner === 'player'
                    ? 'No way! You beat my steepest descent!'
                    : winner === 'ai'
                      ? 'Hill Climbing claims the crown!'
                      : raceStarted
                        ? 'Scanning single-digit neighbors...'
                        : 'Waiting for the horn to sound!'}
                </p>
              </div>
              <span className="font-mono text-[11px] text-[#B8A9D4]">
                Start: {puzzle.rivalStartGuess}
              </span>
            </div>
          </section>
        </div>

        {/* Live Head-to-Head Fitness Race Chart */}
        <div className="quest-panel rounded-3xl p-4 sm:p-5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-display text-sm font-bold text-[#FEF3C7]">
              Live Fitness Race (0 = Unlocked)
            </span>
            <span className="font-mono text-[#B8A9D4]">You vs Hill Climbing</span>
          </div>
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height={190}>
              <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="step" tick={{ fill: '#B8A9D4', fontSize: 10 }} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#B8A9D4', fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: '#160E26',
                    border: '1px solid rgba(250,204,21,0.35)',
                    borderRadius: '12px',
                    fontSize: '11px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="player" name="You" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
                <Line type="monotone" dataKey="ai" name="AI Rival" stroke="#FF6B1A" strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
}
