import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Check,
  Coins,
  Crown,
  Flame,
  Gift,
  Lock,
  Play,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  DRAGON_SKINS,
  LEVELS,
  getDailyLevelConfig,
  type DragonSkinId,
  type LevelConfig,
} from '../game/levels';
import {
  getPlayerLevelFromXp,
  isLevelUnlocked,
  type PlayerProgress,
} from '../game/progression';
import { getTodayDateKey } from '../game/puzzleEngine';
import { DragonMascot } from './DragonMascot';

interface LevelMapViewProps {
  progress: PlayerProgress;
  onSelectLevel: (level: LevelConfig, isDaily?: boolean) => void;
  onOpenChest: () => void;
  onBuyOrEquipSkin: (skinId: DragonSkinId) => void;
  chestRewardText: string | null;
  skinFeedback: string | null;
}

const DIFFICULTY_COLORS: Record<LevelConfig['difficulty'], string> = {
  Beginner: 'text-[#6EE7B7]',
  Easy: 'text-[#7DD3FC]',
  Medium: 'text-[#FDE047]',
  Hard: 'text-[#FF9240]',
  Boss: 'text-[#F87171]',
  'Final Boss': 'text-[#FACC15]',
};

export function LevelMapView({
  progress,
  onSelectLevel,
  onOpenChest,
  onBuyOrEquipSkin,
  chestRewardText,
  skinFeedback,
}: LevelMapViewProps) {
  const [selectedId, setSelectedId] = useState<number>(() => {
    // Highlight the highest unlocked uncompleted level
    const nextOpen = LEVELS.find(
      (l) => isLevelUnlocked(l.id, progress) && !progress.completedLevels[l.id],
    );
    return nextOpen ? nextOpen.id : 1;
  });

  const selectedLevel = LEVELS.find((l) => l.id === selectedId) ?? LEVELS[0];
  const selectedUnlocked = isLevelUnlocked(selectedLevel.id, progress);
  const selectedStars = progress.completedLevels[selectedLevel.id] ?? 0;

  const xpInfo = getPlayerLevelFromXp(progress.xp);
  const todayKey = getTodayDateKey();
  const dailyConfig = getDailyLevelConfig(todayKey);
  const dailyDoneToday = progress.lastDailyDateCompleted === todayKey;

  const totalStars = Object.values(progress.completedLevels).reduce((a, b) => a + b, 0);

  // Build SVG connecting path through the 10 winding level coordinates
  const pathPoints = LEVELS.map((l) => `${l.mapX * 10},${l.mapY * 4.2}`).join(' ');

  return (
    <div className="space-y-8">
      {/* Player Adventure Header Bar */}
      <div className="quest-panel-gold grid grid-cols-2 gap-4 rounded-3xl p-5 sm:grid-cols-4 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF6B1A] to-[#EF4444] font-display text-xl font-extrabold text-white shadow-lg">
            {xpInfo.level}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-[#C4B5FD]">Dragon Rank</div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FF6B1A] to-[#FACC15]"
                style={{ width: `${Math.min(100, (xpInfo.currentXp / xpInfo.nextLevelXp) * 100)}%` }}
              />
            </div>
            <div className="mt-1 font-mono text-[11px] tabular-nums text-[#FDE68A]">
              {xpInfo.currentXp}/{xpInfo.nextLevelXp} XP
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <span className="text-xs text-[#C4B5FD]">Treasure Coins</span>
          <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-2xl font-bold tabular-nums text-[#FACC15]">
            <Coins className="h-5 w-5" />
            {progress.coins}
          </span>
        </div>

        <div className="flex flex-col justify-center">
          <span className="text-xs text-[#C4B5FD]">Stars & Streak</span>
          <div className="mt-1 flex items-center gap-4 font-mono text-lg font-bold tabular-nums">
            <span className="inline-flex items-center gap-1 text-[#FDE047]">
              <Star className="h-4 w-4 fill-[#FACC15] text-[#FACC15]" />
              {totalStars}/30
            </span>
            <span className="inline-flex items-center gap-1 text-[#FF9240]">
              <Flame className="h-4 w-4" />
              {progress.currentStreak}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="button"
            disabled={progress.unopenedChests === 0}
            onClick={onOpenChest}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition-all ${
              progress.unopenedChests > 0
                ? 'fire-button animate-pulse text-white'
                : 'border border-white/10 bg-[#120B1F] text-[#8B7AA8] opacity-75'
            }`}
          >
            <Gift className="h-4 w-4" />
            {progress.unopenedChests > 0
              ? `Open Chest (${progress.unopenedChests})`
              : '0 Chests'}
          </button>
        </div>
      </div>

      {chestRewardText && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2.5 rounded-2xl border border-[#FACC15]/50 bg-[#362912]/90 px-5 py-3 text-sm font-semibold text-[#FEF08A]"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-[#FACC15]" />
          {chestRewardText}
        </motion.div>
      )}

      {/* Daily Vault Spotlight */}
      <div className="quest-panel-ember flex flex-col items-start justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FF6B1A]/20 text-[#FF9240]">
            <Calendar className="h-6 w-6" />
          </span>
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#FDE047]">
              <span>Daily Puzzle</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{todayKey}</span>
              {dailyDoneToday && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#34D399]">Completed Today</span>
                </>
              )}
            </div>
            <h3 className="mt-0.5 font-display text-xl font-bold text-[#FEF3C7]">
              {dailyDoneToday ? 'Replay Today’s Vault' : 'Unlock Today’s Treasure Vault'}
            </h3>
            <p className="text-xs text-[#C4B5FD] sm:text-sm">
              {dailyConfig.ruleSummary} Rewards: +{dailyConfig.xpReward} XP · +{dailyConfig.coinReward} coins
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onSelectLevel(dailyConfig, true)}
          className="fire-button inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl px-5 py-3 text-sm font-bold text-white"
        >
          <Play className="h-4 w-4 fill-current" />
          {dailyDoneToday ? 'Practice Daily' : 'Play Daily Vault'}
        </button>
      </div>

      {/* Main Adventure Map Grid + Selected Level Details */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        {/* Interactive Fantasy Adventure Map */}
        <section className="quest-panel relative overflow-hidden rounded-3xl p-5 sm:p-6">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-wide text-[#FEF3C7]">
                Dragon Vault Quest Map
              </h2>
              <p className="mt-0.5 text-sm text-[#B8A9D4]">
                Clear each vault to unlock the next chamber on your climb to Obsidian Peak.
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#FACC15]">
              {Object.keys(progress.completedLevels).length}/10 cleared
            </span>
          </div>

          {/* Desktop Winding Map Canvas */}
          <div className="relative hidden h-[420px] w-full overflow-hidden rounded-2xl border border-[#FACC15]/15 bg-[radial-gradient(ellipse_at_top,#261642_0%,#110A1E_75%)] md:block">
            <svg
              viewBox="0 0 1000 420"
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polyline
                points={pathPoints}
                fill="none"
                stroke="rgba(250,204,21,0.22)"
                strokeWidth="5"
                strokeDasharray="10 10"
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
                  whileHover={{ scale: 1.09 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setSelectedId(lvl.id)}
                  style={{ left: `${lvl.mapX}%`, top: `${lvl.mapY}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none`}
                  aria-label={`Level ${lvl.id}: ${lvl.name}${unlocked ? '' : ' (Locked)'}`}
                >
                  <span
                    className={`relative flex h-12 w-12 items-center justify-center rounded-2xl border-2 font-mono text-sm font-bold transition-all ${
                      isSelected
                        ? 'border-[#FEF08A] bg-gradient-to-br from-[#FF6B1A] to-[#EF4444] text-white shadow-[0_0_24px_rgba(255,107,26,0.7)]'
                        : stars > 0
                          ? 'border-[#10B981]/80 bg-gradient-to-br from-[#065F46] to-[#0D2B24] text-[#6EE7B7]'
                          : unlocked
                            ? 'border-[#FACC15]/70 bg-gradient-to-br from-[#342056] to-[#1A102D] text-[#FEF08A] shadow-[0_0_16px_rgba(250,204,21,0.3)]'
                            : 'border-white/15 bg-[#120C1E]/90 text-[#6F6088]'
                    }`}
                  >
                    {lvl.isBoss && unlocked && (
                      <Crown className="absolute -top-3.5 h-4 w-4 text-[#FACC15]" />
                    )}
                    {unlocked ? lvl.id : <Lock className="h-4 w-4" />}
                  </span>

                  {/* Mini stars underneath cleared vaults */}
                  {stars > 0 && (
                    <span className="mt-1 flex gap-0.5">
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`h-3 w-3 ${
                            n <= stars ? 'fill-[#FACC15] text-[#FACC15]' : 'text-white/20'
                          }`}
                        />
                      ))}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Mobile / Tablet Compact Level Grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:hidden">
            {LEVELS.map((lvl) => {
              const unlocked = isLevelUnlocked(lvl.id, progress);
              const stars = progress.completedLevels[lvl.id] ?? 0;
              const isSelected = selectedId === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setSelectedId(lvl.id)}
                  className={`flex flex-col items-start rounded-2xl border p-3 text-left transition-colors ${
                    isSelected
                      ? 'border-[#FF6B1A] bg-[#361B26]'
                      : unlocked
                        ? 'border-[#FACC15]/25 bg-[#160E24]'
                        : 'border-white/10 bg-[#100A1B] opacity-65'
                  }`}
                >
                  <div className="flex w-full items-center justify-between font-mono text-xs">
                    <span className={unlocked ? 'font-bold text-[#FACC15]' : 'text-[#8B7AA8]'}>
                      Lvl {lvl.id}
                    </span>
                    {!unlocked ? (
                      <Lock className="h-3.5 w-3.5 text-[#8B7AA8]" />
                    ) : stars > 0 ? (
                      <span className="text-[#FDE047]">★ {stars}</span>
                    ) : null}
                  </div>
                  <div className="mt-1 line-clamp-2 text-xs font-semibold text-[#FEF3C7]">
                    {lvl.name}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Level Brief Card */}
        <aside className="quest-panel rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className={DIFFICULTY_COLORS[selectedLevel.difficulty]}>
              Level {selectedLevel.id} · {selectedLevel.difficulty}
            </span>
            {selectedStars > 0 && (
              <span className="inline-flex items-center gap-0.5 text-[#FACC15]">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`h-3.5 w-3.5 ${
                      n <= selectedStars ? 'fill-[#FACC15] text-[#FACC15]' : 'text-white/20'
                    }`}
                  />
                ))}
              </span>
            )}
          </div>

          <h3 className="mt-2 font-display text-2xl font-bold text-[#FEF3C7]">
            {selectedLevel.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#D8CCF0]">
            {selectedLevel.story}
          </p>

          <dl className="mt-5 space-y-2.5 border-y border-[#FACC15]/15 py-4 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-[#B8A9D4]">Rules</dt>
              <dd className="text-right font-medium text-[#FEF9E7]">{selectedLevel.ruleSummary}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#B8A9D4]">Attempt Limit</dt>
              <dd className="font-mono font-bold text-[#FF9240]">{selectedLevel.maxAttempts} guesses</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#B8A9D4]">Hints Available</dt>
              <dd className="font-mono font-bold text-[#FDE047]">{selectedLevel.maxHints}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#B8A9D4]">Reward</dt>
              <dd className="font-mono font-bold text-[#34D399]">
                +{selectedLevel.xpReward} XP · +{selectedLevel.coinReward} coins
              </dd>
            </div>
            {progress.bestAttemptsByLevel[selectedLevel.id] && (
              <div className="flex justify-between">
                <dt className="text-[#B8A9D4]">Your Best</dt>
                <dd className="font-mono font-bold text-[#FACC15]">
                  {progress.bestAttemptsByLevel[selectedLevel.id]} guesses
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-5">
            {selectedUnlocked ? (
              <button
                type="button"
                onClick={() => onSelectLevel(selectedLevel, false)}
                className="fire-button inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-white"
              >
                <Play className="h-4 w-4 fill-current" />
                {selectedStars > 0 ? 'Replay Vault' : 'Enter Vault'}
              </button>
            ) : (
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#120B1F] px-4 py-3 text-sm font-semibold text-[#9D8EB8]">
                <Lock className="h-4 w-4" />
                Clear Level {selectedLevel.id - 1} to unlock
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Dragon Skin Armory */}
      <section className="quest-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#FACC15]/15 pb-5">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-wide text-[#FEF3C7]">
              Dragon Skin Armory
            </h2>
            <p className="mt-1 text-sm text-[#B8A9D4]">
              Spend coins earned from cracking vaults to customize your dragon companion.
            </p>
          </div>
          {skinFeedback && (
            <span className="text-xs font-semibold text-[#FDE047]">{skinFeedback}</span>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {DRAGON_SKINS.map((skin) => {
            const unlocked = progress.unlockedSkins.includes(skin.id);
            const equipped = progress.equippedSkin === skin.id;

            return (
              <div
                key={skin.id}
                className={`flex flex-col items-center rounded-2xl border p-4 text-center transition-all ${
                  equipped
                    ? 'border-[#FACC15] bg-[#281B38] shadow-[0_0_24px_rgba(250,204,21,0.18)]'
                    : 'border-white/[0.08] bg-[#130C1F]/80'
                }`}
              >
                <div className="-my-2">
                  <DragonMascot mood={equipped ? 'excited' : 'idle'} skinId={skin.id} size="compact" />
                </div>
                <h3 className="mt-1 font-display text-sm font-bold text-[#FEF3C7]">
                  {skin.name}
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-[#B8A9D4]">
                  {skin.description}
                </p>

                <button
                  type="button"
                  onClick={() => onBuyOrEquipSkin(skin.id)}
                  className={`mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                    equipped
                      ? 'bg-[#10B981]/20 text-[#34D399]'
                      : unlocked
                        ? 'border border-[#FACC15]/40 bg-[#FACC15]/10 text-[#FEF08A] hover:bg-[#FACC15]/20'
                        : progress.coins >= skin.cost
                          ? 'fire-button text-white'
                          : 'border border-white/10 bg-white/5 text-[#8B7AA8]'
                  }`}
                >
                  {equipped ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Equipped
                    </>
                  ) : unlocked ? (
                    'Equip'
                  ) : (
                    <>
                      <Coins className="h-3.5 w-3.5" />
                      {skin.cost} coins
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
