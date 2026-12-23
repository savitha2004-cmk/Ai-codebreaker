import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Coins,
  Crown,
  Flame,
  Gift,
  Lock,
  Play,
  Sparkles,
  Star,
  Swords,
} from 'lucide-react';
import {
  LEVELS,
  getDailyLevelConfig,
  type LevelConfig,
} from '../game/levels';
import {
  getPlayerLevelFromXp,
  isLevelUnlocked,
  type PlayerProgress,
} from '../game/progression';
import { getTodayDateKey } from '../game/puzzleEngine';

interface WorldMapScreenProps {
  progress: PlayerProgress;
  onBackToTitle: () => void;
  onSelectLevel: (level: LevelConfig, isDaily?: boolean) => void;
  onStartDuel: (level: LevelConfig) => void;
  onOpenCollection: () => void;
  onOpenChest: () => void;
}

const MAP_BG = '/src/assets/images/dragon_quest_map_bg_1798038119861.jpg';

const DIFFICULTY_TEXT: Record<LevelConfig['difficulty'], string> = {
  Beginner: 'text-[#6EE7B7]',
  Easy: 'text-[#7DD3FC]',
  Medium: 'text-[#FDE047]',
  Hard: 'text-[#FF9240]',
  Boss: 'text-[#F87171]',
  'Final Boss': 'text-[#FACC15]',
};

export function WorldMapScreen({
  progress,
  onBackToTitle,
  onSelectLevel,
  onStartDuel,
  onOpenCollection,
  onOpenChest,
}: WorldMapScreenProps) {
  const [mapFailed, setMapFailed] = useState(false);
  const [selectedId, setSelectedId] = useState<number>(() => {
    const nextOpen = LEVELS.find(
      (l) => isLevelUnlocked(l.id, progress) && !progress.completedLevels[l.id],
    );
    return nextOpen ? nextOpen.id : 1;
  });

  const selectedLevel = LEVELS.find((l) => l.id === selectedId) ?? LEVELS[0];
  const selectedUnlocked = isLevelUnlocked(selectedLevel.id, progress);
  const selectedStars = progress.completedLevels[selectedLevel.id] ?? 0;

  const xpInfo = getPlayerLevelFromXp(progress.xp);
  const totalStars = Object.values(progress.completedLevels).reduce((a, b) => a + b, 0);
  const todayKey = getTodayDateKey();
  const dailyConfig = getDailyLevelConfig(todayKey);
  const dailyDone = progress.lastDailyDateCompleted === todayKey;

  const pathCoords = LEVELS.map((l) => `${l.mapX * 10},${l.mapY * 5.6}`).join(' ');

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#0C0716]">
      {/* Illustrated Realm Map Backdrop */}
      {!mapFailed && (
        <img
          src={MAP_BG}
          alt="Illustrated fantasy realm map with forest, golden ruins, frozen peak, lava canyon, labyrinth, and obsidian citadel"
          referrerPolicy="no-referrer"
          onError={() => setMapFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0C0716]/82 via-[#0C0716]/18 to-[#0C0716]/88"
      />

      {/* Compact Top Game HUD */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-7 sm:py-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToTitle}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#FACC15]/30 bg-[#140C24]/90 px-3.5 text-xs font-bold text-[#FEF3C7] backdrop-blur-md transition-colors hover:border-[#FACC15]"
          >
            <ArrowLeft className="h-4 w-4" />
            Title
          </button>
          <span className="hidden font-display text-lg font-extrabold tracking-wide gold-text-gradient sm:inline">
            Vault Realm
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
          <div className="flex items-center gap-3 rounded-xl border border-[#FACC15]/25 bg-[#140C24]/90 px-3.5 py-2 font-mono text-xs tabular-nums backdrop-blur-md">
            <span className="inline-flex items-center gap-1 font-bold text-[#FF9240]">
              <Sparkles className="h-3.5 w-3.5" />
              Lv {xpInfo.level}
            </span>
            <span aria-hidden="true" className="text-white/20">|</span>
            <span className="inline-flex items-center gap-1 font-bold text-[#FACC15]">
              <Coins className="h-3.5 w-3.5" />
              {progress.coins}
            </span>
            <span aria-hidden="true" className="text-white/20">|</span>
            <span className="inline-flex items-center gap-1 font-bold text-[#FDE047]">
              <Star className="h-3.5 w-3.5 fill-[#FACC15] text-[#FACC15]" />
              {totalStars}/30
            </span>
            <span className="hidden items-center gap-1 font-bold text-[#FF822E] sm:inline-flex">
              <Flame className="h-3.5 w-3.5" />
              {progress.currentStreak}
            </span>
          </div>

          {progress.unopenedChests > 0 && (
            <button
              type="button"
              onClick={onOpenChest}
              className="fire-button inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold text-white"
            >
              <Gift className="h-4 w-4" />
              {progress.unopenedChests}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCollection}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#FACC15]/30 bg-[#140C24]/90 px-3.5 text-xs font-bold text-[#FEF08A] backdrop-blur-md hover:border-[#FACC15]"
          >
            Collection
          </button>
        </div>
      </header>

      {/* Main Map Playfield */}
      <div className="relative z-10 flex flex-1 flex-col justify-between px-4 pb-5 sm:px-7">
        {/* Daily Vault Floating Seal (top-left) */}
        <div className="mt-1 flex items-start justify-start">
          <button
            type="button"
            onClick={() => onSelectLevel(dailyConfig, true)}
            className="inline-flex items-center gap-2.5 rounded-2xl border border-[#FF6B1A]/50 bg-[#1A0F28]/90 px-4 py-2.5 text-left backdrop-blur-md transition-transform hover:scale-[1.03]"
          >
            <Calendar className="h-4 w-4 text-[#FF9240]" />
            <div>
              <div className="text-[11px] font-bold tracking-wider text-[#FACC15]">
                Daily Vault {dailyDone ? '· Cleared' : ''}
              </div>
              <div className="font-mono text-[11px] text-[#E9E0F7]">{todayKey}</div>
            </div>
          </button>
        </div>

        {/* Desktop Interactive Landmark Nodes Overlay */}
        <div className="relative hidden flex-1 md:block min-h-[380px]">
          <svg
            viewBox="0 0 1000 560"
            className="pointer-events-none absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polyline
              points={pathCoords}
              fill="none"
              stroke="rgba(250,204,21,0.45)"
              strokeWidth="4"
              strokeDasharray="10 12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {LEVELS.map((lvl) => {
            const unlocked = isLevelUnlocked(lvl.id, progress);
            const stars = progress.completedLevels[lvl.id] ?? 0;
            const isSelected = selectedId === lvl.id;

            return (
              <motion.button
                key={lvl.id}
                type="button"
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedId(lvl.id)}
                style={{ left: `${lvl.mapX}%`, top: `${lvl.mapY}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none"
                aria-label={`Level ${lvl.id}: ${lvl.name}${unlocked ? '' : ' (Locked)'}`}
              >
                <span
                  className={`relative flex h-13 w-13 items-center justify-center rounded-full border-3 font-display text-base font-extrabold transition-all ${
                    isSelected
                      ? 'border-[#FEF08A] bg-gradient-to-br from-[#FF6B1A] to-[#EF4444] text-white shadow-[0_0_28px_rgba(255,107,26,0.95)]'
                      : stars > 0
                        ? 'border-[#6EE7B7] bg-gradient-to-br from-[#10B981] to-[#065F46] text-white shadow-[0_0_18px_rgba(16,185,129,0.55)]'
                        : unlocked
                          ? 'border-[#FACC15] bg-gradient-to-br from-[#3A225E] to-[#1A102D] text-[#FEF08A] shadow-[0_0_20px_rgba(250,204,21,0.5)]'
                          : 'border-white/25 bg-[#120C1E]/90 text-[#7A6B94]'
                  }`}
                >
                  {lvl.isBoss && unlocked && (
                    <Crown className="absolute -top-4 h-4.5 w-4.5 text-[#FACC15] drop-shadow" />
                  )}
                  {unlocked ? lvl.id : <Lock className="h-4.5 w-4.5" />}
                </span>

                {stars > 0 && (
                  <span className="mt-1 flex gap-0.5 rounded-full bg-[#0C0716]/85 px-1.5 py-0.5">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`h-2.5 w-2.5 ${
                          n <= stars ? 'fill-[#FACC15] text-[#FACC15]' : 'text-white/20'
                        }`}
                      />
                    ))}
                  </span>
                )}
                {isSelected && (
                  <span className="mt-1 whitespace-nowrap rounded-lg bg-[#0C0716]/92 px-2.5 py-0.5 text-[11px] font-bold text-[#FEF08A] shadow-lg">
                    {lvl.name}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Mobile / Tablet Compact Scrollable Map Grid */}
        <div className="my-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5 md:hidden">
          {LEVELS.map((lvl) => {
            const unlocked = isLevelUnlocked(lvl.id, progress);
            const stars = progress.completedLevels[lvl.id] ?? 0;
            const isSelected = selectedId === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setSelectedId(lvl.id)}
                className={`flex flex-col items-start rounded-2xl border p-3 text-left backdrop-blur-md ${
                  isSelected
                    ? 'border-[#FACC15] bg-[#361B26]/95'
                    : unlocked
                      ? 'border-[#FACC15]/30 bg-[#140C24]/90'
                      : 'border-white/10 bg-[#0D0817]/85 opacity-60'
                }`}
              >
                <div className="flex w-full items-center justify-between font-mono text-xs">
                  <span className={unlocked ? 'font-bold text-[#FACC15]' : 'text-[#8B7AA8]'}>
                    Lv {lvl.id}
                  </span>
                  {!unlocked ? (
                    <Lock className="h-3.5 w-3.5 text-[#8B7AA8]" />
                  ) : stars > 0 ? (
                    <span className="text-[#FDE047]">★{stars}</span>
                  ) : null}
                </div>
                <div className="mt-1 line-clamp-1 text-xs font-semibold text-[#FEF3C7]">
                  {lvl.name}
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Floating Selected Level Banner */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedLevel.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="quest-panel-gold mx-auto flex w-full max-w-4xl flex-col items-start justify-between gap-4 rounded-3xl px-5 py-4 backdrop-blur-md sm:flex-row sm:items-center sm:px-7 sm:py-5"
          >
            <div className="max-w-lg">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className={DIFFICULTY_TEXT[selectedLevel.difficulty]}>
                  Level {selectedLevel.id} · {selectedLevel.difficulty}
                </span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span className="font-mono text-[#E9E0F7]">
                  {selectedLevel.maxAttempts} tries · {selectedLevel.maxHints} hint{selectedLevel.maxHints === 1 ? '' : 's'}
                </span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span className="font-mono text-[#34D399]">
                  +{selectedLevel.xpReward} XP · +{selectedLevel.coinReward}g
                </span>
              </div>
              <h2 className="mt-1 font-display text-xl font-extrabold text-[#FEF3C7] sm:text-2xl">
                {selectedLevel.name}
              </h2>
              <p className="mt-0.5 text-xs text-[#D8CCF0] sm:text-sm">
                {selectedLevel.story}
              </p>
            </div>

            <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
              {selectedUnlocked ? (
                <>
                  <button
                    type="button"
                    onClick={() => onSelectLevel(selectedLevel, false)}
                    className="fire-button inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-6 font-display text-sm font-bold text-white"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    {selectedStars > 0 ? 'Replay Vault' : 'Enter Vault'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartDuel(selectedLevel)}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-[#FACC15]/40 bg-[#1B122B] px-4 text-xs font-bold text-[#FEF08A] hover:border-[#FACC15]"
                  >
                    <Swords className="h-4 w-4 text-[#FF9240]" />
                    Duel AI
                  </button>
                </>
              ) : (
                <div className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#120B1F] px-5 text-xs font-semibold text-[#A798C2]">
                  <Lock className="h-4 w-4" />
                  Clear Level {selectedLevel.id - 1} First
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
