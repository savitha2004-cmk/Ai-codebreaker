import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Coins,
  Compass,
  Flame,
  FlaskConical,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { DragonSkinId } from '../game/levels';
import { DragonMascot } from '../components/DragonMascot';
import { TreasureVault } from '../components/TreasureVault';

interface TitleScreenProps {
  equippedSkin: DragonSkinId;
  completedCount: number;
  coins: number;
  unlockedAchievements: number;
  totalAchievements: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onPlayAdventure: () => void;
  onStartDuel: () => void;
  onOpenCollection: () => void;
  onOpenLab: () => void;
}

const CAVERN_BG = '/src/assets/images/dragon_vault_cavern_1798037358035.jpg';

const FLOATING_RUNES = [
  { glyph: '07', top: '20%', left: '7%', duration: '5.6s', delay: '0s' },
  { glyph: '42', top: '28%', right: '8%', duration: '6.4s', delay: '1.1s' },
  { glyph: '99', bottom: '18%', left: '11%', duration: '5.8s', delay: '0.7s' },
  { glyph: '00', bottom: '22%', right: '13%', duration: '6.8s', delay: '1.6s' },
];

export function TitleScreen({
  equippedSkin,
  completedCount,
  coins,
  unlockedAchievements,
  totalAchievements,
  soundEnabled,
  onToggleSound,
  onPlayAdventure,
  onStartDuel,
  onOpenCollection,
  onOpenLab,
}: TitleScreenProps) {
  const [bgFailed, setBgFailed] = useState(false);

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#0C0716]">
      {/* Full-viewport handcrafted cavern backdrop */}
      {!bgFailed && (
        <img
          src={CAVERN_BG}
          alt="Ancient midnight purple dragon treasure cavern"
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0C0716] via-[#0C0716]/45 to-[#0C0716]/72"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-radial from-transparent via-[#0C0716]/25 to-[#0C0716]/85"
      />

      {/* Ambient floating vault digits */}
      <div aria-hidden="true" className="pointer-events-none hidden sm:block">
        {FLOATING_RUNES.map((rune) => (
          <span
            key={rune.glyph}
            className="float-digit absolute font-mono text-3xl font-bold text-[#FACC15]/18 select-none"
            style={{
              top: rune.top,
              bottom: rune.bottom,
              left: rune.left,
              right: rune.right,
              animationDuration: rune.duration,
              animationDelay: rune.delay,
            }}
          >
            {rune.glyph}
          </span>
        ))}
      </div>

      {/* Minimal Top Corner HUD */}
      <header className="relative z-10 flex items-center justify-between px-5 py-4 sm:px-8 sm:py-6">
        <div className="flex items-center gap-5 font-mono text-xs tabular-nums text-[#FDE68A]/90">
          <span className="inline-flex items-center gap-1.5">
            <Coins className="h-4 w-4 text-[#FACC15]" />
            {coins}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Award className="h-4 w-4 text-[#FF9240]" />
            {unlockedAchievements}/{totalAchievements}
          </span>
          <span className="hidden text-[#C4B5FD] sm:inline">
            Vaults {completedCount}/10
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[#FACC15]/30 bg-[#120B1F]/75 px-3.5 text-xs font-medium text-[#FEF3C7] backdrop-blur-sm transition-colors hover:border-[#FACC15]/70"
          aria-label={soundEnabled ? 'Mute audio' : 'Enable audio'}
        >
          {soundEnabled ? (
            <>
              <Volume2 className="h-4 w-4 text-[#34D399]" />
              <span className="hidden sm:inline">Audio On</span>
            </>
          ) : (
            <>
              <VolumeX className="h-4 w-4 text-[#B8A9D4]" />
              <span className="hidden sm:inline">Audio Off</span>
            </>
          )}
        </button>
      </header>

      {/* Center Game Stage: Logo + Mascot + Vault + Arcade Menu */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 py-4 text-center sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center"
        >
          <span className="text-xs font-semibold tracking-[0.28em] text-[#FDE047]/90">
            A Fantasy Vault Puzzle
          </span>
          <h1 className="mt-2 font-display text-5xl font-extrabold leading-[1.02] tracking-wide gold-text-gradient drop-shadow-[0_10px_28px_rgba(0,0,0,0.85)] sm:text-6xl lg:text-7xl">
            DRAGON
            <br />
            CODEBREAKER
          </h1>
          <p className="mt-3 max-w-md text-sm text-[#E9E0F7]/90 sm:text-base">
            Crack ancient four-rune treasure locks alongside your dragon before the embers fade.
          </p>
        </motion.div>

        {/* Character & Vault Duo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 flex items-center justify-center gap-0 sm:gap-4"
        >
          <DragonMascot mood="idle" skinId={equippedSkin} size="hero" />
          <div className="hidden sm:block">
            <TreasureVault
              isUnlocked={false}
              isTrembling={false}
              isTrapped={false}
              code="????"
              revealCode={false}
              size="hero"
            />
          </div>
        </motion.div>

        {/* Clean Indie Game Menu Stack */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 flex w-full max-w-xs flex-col gap-3 sm:max-w-lg sm:flex-row sm:flex-wrap sm:justify-center"
        >
          <button
            type="button"
            onClick={onPlayAdventure}
            className="fire-button inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl px-8 font-display text-base font-bold tracking-wide text-white transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] sm:w-auto sm:min-w-[240px]"
          >
            <Flame className="h-5 w-5 fill-[#FEF08A] text-[#FEF08A]" />
            Play Adventure
          </button>

          <button
            type="button"
            onClick={onStartDuel}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#FACC15]/45 bg-[#1B122B]/85 px-6 font-display text-sm font-bold tracking-wide text-[#FEF08A] backdrop-blur-sm transition-all hover:border-[#FACC15] hover:bg-[#2A1C42] active:scale-[0.97] sm:w-auto"
          >
            <Swords className="h-4.5 w-4.5 text-[#FF9240]" />
            AI vs Player
          </button>

          <div className="flex w-full justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenCollection}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#120B1F]/80 px-4 py-2.5 text-xs font-semibold text-[#E9E0F7] transition-colors hover:border-[#FACC15]/55 hover:text-[#FEF08A]"
            >
              <Compass className="h-3.5 w-3.5 text-[#FACC15]" />
              Collection
            </button>
            <button
              type="button"
              onClick={onOpenLab}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#120B1F]/80 px-4 py-2.5 text-xs font-semibold text-[#E9E0F7] transition-colors hover:border-[#FF6B1A]/65 hover:text-[#FF9240]"
            >
              <FlaskConical className="h-3.5 w-3.5 text-[#FF9240]" />
              AI Solver Lab
            </button>
          </div>
        </motion.div>
      </main>

      {/* Quiet Studio Footer */}
      <footer className="relative z-10 flex items-center justify-center px-5 pb-5 text-xs text-[#9D8EB8]">
        <span>Dragon Codebreaker · Powered by local Hill Climbing</span>
      </footer>
    </div>
  );
}
