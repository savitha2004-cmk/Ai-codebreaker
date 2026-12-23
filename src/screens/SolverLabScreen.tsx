import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Shuffle,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import type { DragonSkinId } from '../game/levels';
import type { AdventureAchievementId } from '../game/progression';
import { useCodebreakerGame } from '../hooks/useCodebreakerGame';
import { SPEED_CONFIGS, type GameStatus, type SpeedPreset } from '../types/game';
import { getDragonMessage, getDragonMood } from '../utils/dragonQuotes';
import { DigitReel } from '../components/DigitReel';
import { DragonMascot } from '../components/DragonMascot';
import { FitnessChart } from '../components/FitnessChart';
import { GuessHistoryTable } from '../components/GuessHistoryTable';
import { HowItWorksSection } from '../components/HowItWorksSection';
import { NeighborhoodInspector } from '../components/NeighborhoodInspector';
import { TreasureVault } from '../components/TreasureVault';
import { VictoryConfetti } from '../components/VictoryConfetti';

interface SolverLabScreenProps {
  equippedSkin: DragonSkinId;
  onBack: () => void;
  onGrantAchievement: (id: AdventureAchievementId) => void;
}

const STATUS_DISPLAY: Record<GameStatus, { label: string; colorClass: string }> = {
  idle: { label: 'Ready', colorClass: 'text-[#FDE68A]' },
  searching: { label: 'Searching', colorClass: 'text-[#FF9240]' },
  improved: { label: 'Warmer!', colorClass: 'text-[#FACC15]' },
  paused: { label: 'Paused', colorClass: 'text-[#C4B5FD]' },
  trapped: { label: 'Furious!', colorClass: 'text-[#F87171]' },
  solved: { label: 'Unlocked!', colorClass: 'text-[#34D399]' },
  max_iterations: { label: 'Stuck', colorClass: 'text-[#FACC15]' },
};

function formatTimeMs(ms: number): string {
  if (ms < 1000) return `${ms.toFixed(ms < 10 ? 2 : 0)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export function SolverLabScreen({
  equippedSkin,
  onBack,
  onGrantAchievement,
}: SolverLabScreenProps) {
  const game = useCodebreakerGame();
  const [boosterMode, setBoosterMode] = useState(false);
  const [trapFlashKey, setTrapFlashKey] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const prevStatusRef = useRef<GameStatus>(game.status);

  const isSolved = game.status === 'solved';
  const isActive =
    game.isRunning ||
    game.status === 'searching' ||
    game.status === 'improved' ||
    game.status === 'trapped';
  const canPause = isActive || game.status === 'paused';

  const statusMeta = STATUS_DISPLAY[game.status];
  const dragonMood = getDragonMood(game.status, boosterMode);
  const dragonLine = getDragonMessage(
    game.status,
    game.currentFitness,
    game.startingFitness,
    game.iteration,
    boosterMode,
  );

  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = game.status;
    if (game.status === 'solved' && prev !== 'solved') {
      onGrantAchievement('first_flame');
      if (game.iteration <= 10) onGrantAchievement('fitness_master');
      if (game.trapCount > 0) onGrantAchievement('vault_breaker');
      setShowConfetti(true);
    }
  }, [game.status, game.iteration, game.trapCount, onGrantAchievement]);

  useEffect(() => {
    if (!showConfetti) return;
    const t = setTimeout(() => setShowConfetti(false), 2400);
    return () => clearTimeout(t);
  }, [showConfetti]);

  const handleTrap = () => {
    setTrapFlashKey((k) => k + 1);
    game.trapAI();
  };

  return (
    <div className="relative min-h-screen w-full bg-[radial-gradient(ellipse_at_top,#25153D_0%,#0E091A_60%,#07040D_100%)] pb-16">
      {trapFlashKey > 0 && (
        <div
          key={trapFlashKey}
          aria-hidden="true"
          className="vault-screen-flash pointer-events-none fixed inset-0 z-40 bg-gradient-to-br from-[#EF4444]/60 via-[#FF6B1A]/35 to-transparent"
        />
      )}
      <VictoryConfetti active={showConfetti} />

      <header className="sticky top-0 z-30 border-b border-[#FACC15]/15 bg-[#0C0716]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#150E24] px-3.5 text-xs font-bold text-[#FEF3C7] hover:border-[#FACC15]"
            >
              <ArrowLeft className="h-4 w-4" />
              Title
            </button>
            <h1 className="font-display text-lg font-extrabold gold-text-gradient">
              AI Solver Lab
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => game.setSoundEnabled(!game.soundEnabled)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#150E24] text-[#C4B5FD]"
              aria-label="Toggle sound"
            >
              {game.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#34D399]" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={game.randomizePuzzle}
              className="fire-button inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-bold text-white"
            >
              <Shuffle className="h-3.5 w-3.5" />
              New Vault
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] space-y-6 px-4 pt-6 sm:px-6">
        <AnimatePresence>
          {game.trapNotice && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex items-start justify-between gap-4 rounded-2xl border border-[#EF4444]/60 bg-gradient-to-r from-[#45111A] to-[#231029] px-5 py-4 text-sm text-[#FEE2E2]"
              role="status"
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#F87171]" />
                <div>
                  <div className="font-display text-base font-bold text-[#FEF08A]">
                    You Changed the Vault!
                  </div>
                  <p className="mt-0.5 text-xs text-[#FECACA] sm:text-sm">{game.trapNotice}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => game.setTrapNotice(null)}
                className="rounded-lg p-1 text-[#FECACA] hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
          <div className="flex flex-col gap-6">
            <div className={boosterMode ? 'quest-panel-ember rounded-3xl p-5 sm:p-7' : 'quest-panel rounded-3xl p-5 sm:p-7'}>
              <div className="mb-5 flex flex-wrap items-center gap-4 border-b border-[#FACC15]/15 pb-4">
                <DragonMascot mood={dragonMood} skinId={equippedSkin} size="compact" />
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <span className={statusMeta.colorClass}>{statusMeta.label}</span>
                    <span aria-hidden="true" className="text-[#7C6A99]">·</span>
                    <span className="font-mono text-[#C4B5FD]">Iter {game.iteration}</span>
                  </div>
                  <div className="mt-1.5 rounded-xl border border-[#FACC15]/25 bg-[#120B1F] px-3.5 py-2 text-sm font-semibold text-[#FEF3C7]">
                    “{dragonLine}”
                  </div>
                </div>
              </div>

              <DigitReel
                code={game.currentGuess}
                label="Steepest-Descent Hill Climbing Guess"
                isSolved={isSolved}
                isTrapped={game.status === 'trapped'}
                changedIndex={game.lastChangedIndex}
                changedDelta={game.lastChangedDelta}
                digitDistances={game.digitDistances}
                showDistanceBars
                size="lg"
              />

              <div className="mt-6">
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-[#FDE68A]/85">Convergence Progress</span>
                  <span className="font-mono text-[#FEF9E7]">
                    {game.progressPercent}% · Dist {game.currentFitness} / {game.startingFitness}
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[#10091C] p-0.5">
                  <motion.div
                    className={`h-full rounded-full ${
                      isSolved
                        ? 'bg-gradient-to-r from-[#10B981] to-[#6EE7B7]'
                        : 'bg-gradient-to-r from-[#EF4444] via-[#FF6B1A] to-[#FACC15]'
                    }`}
                    animate={{ scaleX: Math.max(0.02, game.progressPercent / 100) }}
                    style={{ transformOrigin: 'left center' }}
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#FACC15]/15 pt-5">
                <div className="flex items-center gap-3">
                  <TreasureVault
                    isUnlocked={isSolved}
                    isTrembling={game.currentFitness <= 3 && !isSolved && game.iteration > 0}
                    isTrapped={game.status === 'trapped'}
                    code={game.secretCode}
                    revealCode={game.revealSecret}
                    size="compact"
                  />
                  <button
                    type="button"
                    onClick={() => game.setRevealSecret((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#FACC15]/30 bg-[#120B1F] px-3 py-2 text-xs font-semibold text-[#FEF08A]"
                  >
                    {game.revealSecret || isSolved ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {game.revealSecret || isSolved ? 'Hide Code' : 'Peek Code'}
                  </button>
                </div>
                {isSolved ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#34D399]">
                    <CheckCircle2 className="h-5 w-5" />
                    Solved in {formatTimeMs(game.executionTimeMs)}!
                  </span>
                ) : game.status === 'max_iterations' ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FACC15]">
                    <AlertTriangle className="h-5 w-5" />
                    Limit Hit
                  </span>
                ) : null}
              </div>
            </div>

            <NeighborhoodInspector
              currentCode={game.currentGuess}
              currentFitness={game.currentFitness}
              neighbors={game.evaluatedNeighbors}
              isSolved={isSolved}
            />
          </div>

          <aside className="flex flex-col gap-5">
            <div className="quest-panel rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#FEF3C7]">Controls</h2>
                <button
                  type="button"
                  onClick={() => {
                    const next = !boosterMode;
                    setBoosterMode(next);
                    game.setSpeed(next ? 'fast' : 'normal');
                  }}
                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                    boosterMode
                      ? 'border-[#FACC15] bg-gradient-to-r from-[#FF6B1A] to-[#EF4444] text-white'
                      : 'border-[#FACC15]/30 bg-[#120B1F] text-[#FDE68A]'
                  }`}
                >
                  <Zap className="h-3.5 w-3.5" />
                  {boosterMode ? 'Booster ON' : 'Booster'}
                </button>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-xs">
                  <label htmlFor="lab-start" className="text-[#FDE68A]/80">Start Guess</label>
                  <button
                    type="button"
                    disabled={game.isRunning}
                    onClick={game.randomizeStartGuess}
                    className="text-[#FF9240] disabled:opacity-40"
                  >
                    Randomize
                  </button>
                </div>
                <input
                  id="lab-start"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  disabled={game.isRunning}
                  value={game.startGuessInput}
                  onChange={(e) => game.handleStartInputChange(e.target.value)}
                  className="mt-1.5 h-12 w-full rounded-xl border-2 border-[#FACC15]/25 bg-[#0D0818] px-4 font-mono text-xl font-bold tracking-[0.35em] text-[#FEF9E7] focus:border-[#FF6B1A] focus:outline-none disabled:opacity-55"
                />
                {game.inputError && <p className="mt-1 text-xs text-[#F87171]">{game.inputError}</p>}
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={game.startAI}
                  className="fire-button inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-white"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {isSolved ? 'Run Again' : isActive ? 'Restart AI' : 'Start AI'}
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={!canPause}
                    onClick={game.togglePause}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#FACC15]/25 bg-[#120B1F] text-sm font-semibold text-[#FEF3C7] disabled:opacity-40"
                  >
                    {game.status === 'paused' ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                    {game.status === 'paused' ? 'Resume' : 'Pause'}
                  </button>
                  <button
                    type="button"
                    onClick={game.resetGame}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#120B1F] text-sm font-semibold text-[#D8CCF0]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleTrap}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#EF4444]/55 bg-gradient-to-r from-[#45121B] to-[#301336] text-sm font-bold text-[#FECACA]"
                >
                  <ShieldAlert className="h-4 w-4 text-[#F87171]" />
                  Trap the AI
                </button>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-[#0D0818] p-1">
                {(['slow', 'normal', 'fast'] as SpeedPreset[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      game.setSpeed(p);
                      if (p !== 'fast' && boosterMode) setBoosterMode(false);
                    }}
                    className={`rounded-lg py-2 text-xs font-semibold ${
                      game.speed === p ? 'bg-[#2B1C42] text-[#FEF08A]' : 'text-[#A798C2]'
                    }`}
                  >
                    {SPEED_CONFIGS[p].label}
                  </button>
                ))}
              </div>

              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs">
                  <label htmlFor="lab-cap" className="text-[#FDE68A]/80">Max Iterations</label>
                  <span className="font-mono text-white">{game.maxIterations}</span>
                </div>
                <input
                  id="lab-cap"
                  type="range"
                  min={10}
                  max={150}
                  step={5}
                  value={game.maxIterations}
                  onChange={(e) => game.setMaxIterations(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#FF6B1A]"
                />
              </div>
            </div>

            <div className="quest-panel rounded-3xl p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#FEF3C7]">Next Move Hint</h3>
                <button
                  type="button"
                  onClick={() => game.setHintVisible((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#FACC15]/35 bg-[#FACC15]/10 px-3 py-1.5 text-xs font-bold text-[#FEF08A]"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  {game.hintVisible ? 'Hide' : 'Hint'}
                </button>
              </div>
              {game.hintVisible && (
                <p className="mt-3 rounded-xl border border-[#FACC15]/20 bg-[#0D0818] p-3 text-xs leading-relaxed text-[#E9E0F7]">
                  {game.hint.explanation}
                </p>
              )}
            </div>
          </aside>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.22fr_1fr]">
          <FitnessChart history={game.history} startingFitness={game.startingFitness} />
          <GuessHistoryTable history={game.history} bestStepIndex={game.bestEntry?.stepIndex ?? null} />
        </div>

        <HowItWorksSection onTryExample={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
      </main>
    </div>
  );
}
