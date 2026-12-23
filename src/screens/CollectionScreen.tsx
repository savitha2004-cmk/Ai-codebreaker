import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  Check,
  Coins,
  Crown,
  EyeOff,
  Flame,
  Gift,
  Lock,
  Shield,
  Sparkles,
  Star,
  Target,
  Zap,
} from 'lucide-react';
import { DRAGON_SKINS, getSkinById, type DragonSkinId } from '../game/levels';
import {
  ADVENTURE_ACHIEVEMENTS,
  type AdventureAchievementId,
  type PlayerProgress,
} from '../game/progression';
import { DragonMascot } from '../components/DragonMascot';
import { VictoryConfetti } from '../components/VictoryConfetti';

interface CollectionScreenProps {
  progress: PlayerProgress;
  onBack: () => void;
  onBuyOrEquipSkin: (skinId: DragonSkinId) => { ok: boolean; message: string };
  onOpenChest: () => { bonusCoins: number; bonusXp: number };
  onResetProgress: () => void;
}

const SANCTUARY_BG = '/src/assets/images/dragon_sanctuary_bg_1798038119992.jpg';

const BADGE_ICONS: Record<AdventureAchievementId, typeof Flame> = {
  first_flame: Flame,
  code_hunter: Target,
  fitness_master: Award,
  vault_breaker: Shield,
  dragon_legend: Crown,
  rival_slayer: Zap,
  daily_hero: Star,
  streak_starter: Flame,
  skin_collector: Sparkles,
  hidden_zero_master: EyeOff,
  hidden_speed_demon: Zap,
  hidden_no_hint: Crown,
};

export function CollectionScreen({
  progress,
  onBack,
  onBuyOrEquipSkin,
  onOpenChest,
  onResetProgress,
}: CollectionScreenProps) {
  const [tab, setTab] = useState<'dragons' | 'trophies'>('dragons');
  const [previewSkinId, setPreviewSkinId] = useState<DragonSkinId>(progress.equippedSkin);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confetti, setConfetti] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);

  const previewSkin = getSkinById(previewSkinId);
  const isUnlocked = progress.unlockedSkins.includes(previewSkinId);
  const isEquipped = progress.equippedSkin === previewSkinId;

  const handleAction = (skinId: DragonSkinId) => {
    const res = onBuyOrEquipSkin(skinId);
    setFeedback(res.message);
    if (res.ok) {
      setConfetti(true);
      setTimeout(() => setConfetti(false), 1800);
    }
    setTimeout(() => setFeedback(null), 3200);
  };

  const handleChestClick = () => {
    const reward = onOpenChest();
    if (reward.bonusCoins > 0) {
      setConfetti(true);
      setFeedback(`Chest opened! +${reward.bonusCoins} coins & +${reward.bonusXp} XP!`);
      setTimeout(() => setConfetti(false), 2000);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#0C0716]">
      <VictoryConfetti active={confetti} />

      {/* Illustrated Royal Dragon Sanctuary Backdrop */}
      {!bgFailed && (
        <img
          src={SANCTUARY_BG}
          alt="Ancient royal dragon sanctuary with glowing gold braziers and central stone pedestal"
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0C0716]/80 via-[#0C0716]/25 to-[#0C0716]/94"
      />

      {/* Minimal Top HUD */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-8 sm:py-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#FACC15]/30 bg-[#140C24]/90 px-3.5 text-xs font-bold text-[#FEF3C7] backdrop-blur-md hover:border-[#FACC15]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          <h1 className="font-display text-lg font-extrabold tracking-wide gold-text-gradient sm:text-xl">
            Dragon Sanctuary
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 rounded-xl border border-[#FACC15]/25 bg-[#140C24]/90 px-3.5 py-2 font-mono text-xs tabular-nums backdrop-blur-md">
            <span className="inline-flex items-center gap-1 font-bold text-[#FACC15]">
              <Coins className="h-3.5 w-3.5" />
              {progress.coins}
            </span>
            <span aria-hidden="true" className="text-white/20">|</span>
            <span className="inline-flex items-center gap-1 font-bold text-[#34D399]">
              <Award className="h-3.5 w-3.5" />
              {progress.unlockedAchievements.length}/{ADVENTURE_ACHIEVEMENTS.length}
            </span>
          </div>

          {progress.unopenedChests > 0 && (
            <button
              type="button"
              onClick={handleChestClick}
              className="fire-button inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold text-white"
            >
              <Gift className="h-4 w-4" />
              Open ({progress.unopenedChests})
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-between gap-6 px-4 pb-8 sm:px-6">
        {/* Segmented Switcher: Dragons vs Trophies */}
        <div className="inline-flex rounded-2xl border border-[#FACC15]/25 bg-[#140C24]/90 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setTab('dragons')}
            className={`rounded-xl px-5 py-2 text-xs font-bold transition-colors sm:text-sm ${
              tab === 'dragons'
                ? 'bg-gradient-to-r from-[#FF6B1A] to-[#EF4444] text-white'
                : 'text-[#C4B5FD] hover:text-white'
            }`}
          >
            Dragon Collection ({progress.unlockedSkins.length}/{DRAGON_SKINS.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('trophies')}
            className={`rounded-xl px-5 py-2 text-xs font-bold transition-colors sm:text-sm ${
              tab === 'trophies'
                ? 'bg-gradient-to-r from-[#FF6B1A] to-[#EF4444] text-white'
                : 'text-[#C4B5FD] hover:text-white'
            }`}
          >
            Trophies ({progress.unlockedAchievements.length}/{ADVENTURE_ACHIEVEMENTS.length})
          </button>
        </div>

        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-[#FACC15]/50 bg-[#2C2012]/92 px-4 py-2 text-xs font-bold text-[#FEF08A]"
          >
            {feedback}
          </motion.div>
        )}

        {tab === 'dragons' ? (
          <div className="flex w-full flex-1 flex-col items-center justify-end gap-6">
            {/* Showcase Dragon right on the illustrated stone pedestal */}
            <div className="flex flex-col items-center text-center">
              <DragonMascot
                mood={isEquipped ? 'celebrating' : isUnlocked ? 'excited' : 'idle'}
                skinId={previewSkinId}
                size="hero"
              />
              <div className="mt-2 rounded-2xl border border-[#FACC15]/30 bg-[#140C24]/90 px-5 py-3 backdrop-blur-md">
                <h2 className="font-display text-xl font-extrabold text-[#FEF3C7]">
                  {previewSkin.name}
                </h2>
                <p className="mt-0.5 text-xs text-[#D8CCF0]">{previewSkin.description}</p>
                <button
                  type="button"
                  onClick={() => handleAction(previewSkinId)}
                  className={`mt-3 inline-flex h-10 items-center justify-center gap-2 rounded-xl px-6 text-xs font-bold ${
                    isEquipped
                      ? 'bg-[#10B981]/20 text-[#34D399]'
                      : isUnlocked
                        ? 'border border-[#FACC15]/50 bg-[#FACC15]/15 text-[#FEF08A]'
                        : progress.coins >= previewSkin.cost
                          ? 'fire-button text-white'
                          : 'border border-white/15 bg-white/5 text-[#A798C2]'
                  }`}
                >
                  {isEquipped ? (
                    <>
                      <Check className="h-4 w-4" />
                      Equipped
                    </>
                  ) : isUnlocked ? (
                    'Equip Dragon'
                  ) : (
                    <>
                      <Coins className="h-4 w-4" />
                      Unlock · {previewSkin.cost} coins
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Bottom Skin Selector Strip */}
            <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-5">
              {DRAGON_SKINS.map((skin) => {
                const owned = progress.unlockedSkins.includes(skin.id);
                const selected = previewSkinId === skin.id;
                return (
                  <button
                    key={skin.id}
                    type="button"
                    onClick={() => setPreviewSkinId(skin.id)}
                    className={`flex flex-col items-center rounded-2xl border p-2.5 backdrop-blur-md transition-all ${
                      selected
                        ? 'border-[#FACC15] bg-[#2D1D42]/92 shadow-[0_0_20px_rgba(250,204,21,0.3)]'
                        : 'border-white/12 bg-[#140C24]/85 hover:border-[#FACC15]/40'
                    }`}
                  >
                    <span
                      className={`h-8 w-8 rounded-full bg-gradient-to-br ${skin.swatch} ring-2 ring-white/20`}
                    />
                    <span className="mt-1.5 text-xs font-bold text-[#FEF3C7]">
                      {skin.name}
                    </span>
                    <span className="font-mono text-[10px] text-[#B8A9D4]">
                      {progress.equippedSkin === skin.id
                        ? 'Equipped'
                        : owned
                          ? 'Owned'
                          : `${skin.cost}g`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="w-full flex-1 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ADVENTURE_ACHIEVEMENTS.map((badge) => {
                const earned = progress.unlockedAchievements.includes(badge.id);
                const Icon = BADGE_ICONS[badge.id];
                const isHiddenLocked = badge.hidden && !earned;
                return (
                  <div
                    key={badge.id}
                    className={`flex items-start gap-3.5 rounded-2xl border p-4 backdrop-blur-md ${
                      earned
                        ? 'border-[#FACC15]/55 bg-[#261938]/92'
                        : 'border-white/10 bg-[#120B1F]/85 opacity-78'
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                        earned
                          ? 'border-[#FACC15]/40 bg-[#FACC15]/15 text-[#FACC15]'
                          : 'border-white/10 bg-white/5 text-[#7C6A99]'
                      }`}
                    >
                      {earned ? <Icon className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-sm font-bold text-[#FEF3C7]">
                          {isHiddenLocked ? '??? Secret Trophy' : badge.title}
                        </h3>
                        <span
                          className={`text-[10px] font-bold ${
                            earned ? 'text-[#34D399]' : isHiddenLocked ? 'text-[#C084FC]' : 'text-[#8B7AA8]'
                          }`}
                        >
                          {earned ? 'Earned' : isHiddenLocked ? 'Hidden' : 'Locked'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#C4B5FD]">
                        {isHiddenLocked ? badge.hiddenHint : badge.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={onResetProgress}
                className="text-xs text-[#A798C2] underline-offset-4 hover:text-[#FECACA] hover:underline"
              >
                Reset local save data
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
