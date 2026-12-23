import { motion } from 'framer-motion';
import {
  ArrowRight,
  Coins,
  Gift,
  Map as MapIcon,
  RotateCcw,
  Sparkles,
  Star,
  Swords,
} from 'lucide-react';
import type { DragonSkinId, LevelConfig } from '../game/levels';
import { ADVENTURE_ACHIEVEMENTS, type LevelWinResult } from '../game/progression';
import type { RivalComparison } from '../game/puzzleEngine';
import { DragonMascot } from '../components/DragonMascot';
import { TreasureVault } from '../components/TreasureVault';
import { VictoryConfetti } from '../components/VictoryConfetti';

interface VictoryScreenProps {
  level: LevelConfig;
  isDaily: boolean;
  secretCode: string;
  equippedSkin: DragonSkinId;
  winResult: LevelWinResult;
  rivalComparison: RivalComparison | null;
  nextLevel: LevelConfig | null;
  onNextLevel: () => void;
  onReplay: () => void;
  onOpenMap: () => void;
  onViewDuel: () => void;
}

export function VictoryScreen({
  level,
  isDaily,
  secretCode,
  equippedSkin,
  winResult,
  rivalComparison,
  nextLevel,
  onNextLevel,
  onReplay,
  onOpenMap,
  onViewDuel,
}: VictoryScreenProps) {
  const playerWonRival = rivalComparison?.winner === 'player';

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,#2E1E38_0%,#110A1E_58%,#08050F_100%)] px-5 py-10">
      <VictoryConfetti active />

      {/* Warm radiant ceiling shaft */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[65vh] w-[90vw] -translate-x-1/2 rounded-full bg-radial from-[#FACC15]/18 via-[#10B981]/8 to-transparent blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center"
      >
        <span className="text-xs font-semibold tracking-[0.26em] text-[#34D399]">
          {isDaily ? 'Daily Vault Conquered' : `Level ${level.id} Complete`}
        </span>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-wide gold-text-gradient sm:text-5xl">
          TREASURE UNLOCKED
        </h1>
        <p className="mt-1.5 text-sm text-[#D8CCF0]">
          Vault code <strong className="font-mono text-[#6EE7B7]">{secretCode}</strong> cracked in{' '}
          <strong className="font-mono text-[#FEF08A]">
            {rivalComparison?.playerAttempts ?? '—'}
          </strong>{' '}
          attempts!
        </p>

        {/* Stars Slamming In */}
        <div className="mt-5 flex items-center justify-center gap-3">
          {[1, 2, 3].map((n) => {
            const filled = n <= winResult.stars;
            return (
              <motion.div
                key={n}
                initial={{ scale: 0, rotate: -25 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  delay: 0.12 + n * 0.12,
                  type: 'spring',
                  stiffness: 280,
                  damping: 16,
                }}
              >
                <Star
                  className={`h-11 w-11 sm:h-12 sm:w-12 ${
                    filled
                      ? 'fill-[#FACC15] text-[#FACC15] drop-shadow-[0_0_18px_rgba(250,204,21,0.75)]'
                      : 'text-white/15'
                  }`}
                />
              </motion.div>
            );
          })}
        </div>

        {/* Celebrating Dragon + Opening Chest */}
        <div className="mt-4 flex items-center justify-center gap-2 sm:gap-6">
          <DragonMascot mood="celebrating" skinId={equippedSkin} size="compact" />
          <TreasureVault
            isUnlocked
            isTrembling={false}
            isTrapped={false}
            code={secretCode}
            revealCode
            size="hero"
          />
        </div>

        {/* Reward Plaque */}
        <div className="quest-panel-gold mt-4 grid w-full grid-cols-2 gap-4 rounded-3xl p-5 sm:grid-cols-3">
          <div className="flex flex-col items-center">
            <span className="text-xs text-[#C4B5FD]">Coins Earned</span>
            <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-2xl font-bold text-[#FACC15]">
              <Coins className="h-5 w-5" />+{winResult.coinsEarned}
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-xs text-[#C4B5FD]">Dragon XP</span>
            <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-2xl font-bold text-[#FF9240]">
              <Sparkles className="h-5 w-5" />+{winResult.xpEarned}
            </span>
          </div>
          <div className="col-span-2 flex flex-col items-center sm:col-span-1">
            <span className="text-xs text-[#C4B5FD]">vs AI Rival</span>
            <span
              className={`mt-1 font-display text-base font-bold ${
                playerWonRival
                  ? 'text-[#34D399]'
                  : rivalComparison?.winner === 'tie'
                    ? 'text-[#FACC15]'
                    : 'text-[#FF9240]'
              }`}
            >
              {playerWonRival
                ? 'You Won!'
                : rivalComparison?.winner === 'tie'
                  ? 'Tie!'
                  : `${rivalComparison?.aiAttempts ?? '?'} AI Steps`}
            </span>
          </div>
        </div>

        {winResult.earnedChest && (
          <div className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#FEF08A]">
            <Gift className="h-4 w-4 text-[#FACC15]" />
            Bonus Treasure Chest ready to open in your Collection!
          </div>
        )}

        {winResult.newlyUnlocked.length > 0 && (
          <div className="mt-2.5 text-xs text-[#6EE7B7]">
            New Trophy:{' '}
            <strong>
              {winResult.newlyUnlocked
                .map((id) => ADVENTURE_ACHIEVEMENTS.find((b) => b.id === id)?.title ?? id)
                .join(' · ')}
            </strong>
          </div>
        )}

        {/* Primary Navigation Actions */}
        <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          {nextLevel && (
            <button
              type="button"
              onClick={onNextLevel}
              className="fire-button inline-flex h-13 items-center justify-center gap-2 rounded-2xl px-7 font-display text-sm font-bold tracking-wide text-white"
            >
              Next Vault
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onViewDuel}
            className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl border border-[#FACC15]/40 bg-[#1E142D] px-6 text-sm font-bold text-[#FEF08A] hover:border-[#FACC15]"
          >
            <Swords className="h-4 w-4 text-[#FF9240]" />
            Compare vs AI
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#120B1F] px-5 text-sm font-semibold text-[#E9E0F7] hover:border-white/30"
          >
            <RotateCcw className="h-4 w-4" />
            Replay
          </button>
          <button
            type="button"
            onClick={onOpenMap}
            className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#120B1F] px-5 text-sm font-semibold text-[#E9E0F7] hover:border-white/30"
          >
            <MapIcon className="h-4 w-4" />
            Map
          </button>
        </div>
      </motion.div>
    </div>
  );
}
