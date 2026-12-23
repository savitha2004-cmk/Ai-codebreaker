import { motion } from 'framer-motion';
import { Lock, Map as MapIcon, RotateCcw, Swords } from 'lucide-react';
import type { DragonSkinId, LevelConfig } from '../game/levels';
import { DragonMascot } from '../components/DragonMascot';
import { TreasureVault } from '../components/TreasureVault';

interface DefeatScreenProps {
  level: LevelConfig;
  secretCode: string;
  equippedSkin: DragonSkinId;
  attemptsUsed: number;
  closestFitness: number;
  onRetry: () => void;
  onWatchAI: () => void;
  onOpenMap: () => void;
}

export function DefeatScreen({
  level,
  secretCode,
  equippedSkin,
  attemptsUsed,
  closestFitness,
  onRetry,
  onWatchAI,
  onOpenMap,
}: DefeatScreenProps) {
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,#3A1320_0%,#140A1C_56%,#07040D_100%)] px-5 py-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex w-full max-w-xl flex-col items-center text-center"
      >
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.24em] text-[#F87171]">
          <Lock className="h-3.5 w-3.5" />
          Level {level.id} Sealed
        </span>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-wide text-[#FECACA] sm:text-5xl">
          VAULT LOCKED
        </h1>
        <p className="mt-2 text-sm text-[#E2B7BF]">
          The iron bolts snapped shut after {attemptsUsed} attempts — give it another shot!
        </p>

        {/* Confused / Furious Dragon + Sealed Vault */}
        <div className="mt-5 flex items-center justify-center gap-3 sm:gap-6">
          <DragonMascot mood="confused" skinId={equippedSkin} size="compact" />
          <TreasureVault
            isUnlocked={false}
            isTrembling={false}
            isTrapped
            code={secretCode}
            revealCode
            size="hero"
          />
        </div>

        <div className="mt-4 flex w-full items-center justify-around rounded-3xl border border-[#EF4444]/35 bg-[#1B0D18]/90 px-5 py-4 font-mono tabular-nums">
          <div>
            <div className="font-sans text-[11px] text-[#CBA4AE]">Secret Code</div>
            <div className="mt-1 text-2xl font-bold tracking-widest text-[#FEF08A]">
              {secretCode}
            </div>
          </div>
          <div className="h-10 w-px bg-white/10" />
          <div>
            <div className="font-sans text-[11px] text-[#CBA4AE]">Closest Distance</div>
            <div className="mt-1 text-2xl font-bold text-[#FF9240]">{closestFitness}</div>
          </div>
        </div>

        <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onRetry}
            className="fire-button inline-flex h-13 items-center justify-center gap-2 rounded-2xl px-8 font-display text-sm font-bold tracking-wide text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Retry Vault
          </button>
          <button
            type="button"
            onClick={onWatchAI}
            className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl border border-[#FACC15]/35 bg-[#1E1329] px-6 text-sm font-bold text-[#FEF08A] hover:border-[#FACC15]"
          >
            <Swords className="h-4 w-4 text-[#FF9240]" />
            See AI Solution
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
