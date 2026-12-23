import { Award, Crown, EyeOff, Flame, Lock, Shield, Sparkles, Star, Target, Zap } from 'lucide-react';
import {
  ADVENTURE_ACHIEVEMENTS,
  type AdventureAchievementId,
  type PlayerProgress,
} from '../game/progression';

interface AdventureAchievementsPanelProps {
  progress: PlayerProgress;
  onResetProgress: () => void;
}

const ICONS: Record<AdventureAchievementId, typeof Flame> = {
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

export function AdventureAchievementsPanel({
  progress,
  onResetProgress,
}: AdventureAchievementsPanelProps) {
  return (
    <section id="achievements" className="scroll-mt-24">
      <div className="quest-panel-gold rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#FACC15]/15 pb-5">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-wide text-[#FEF3C7] sm:text-3xl">
              Dragon Trophy Hall
            </h2>
            <p className="mt-1 text-sm text-[#C4B5FD]">
              {progress.unlockedAchievements.length} / {ADVENTURE_ACHIEVEMENTS.length} achievements unlocked (includes 3 hidden mysteries!)
            </p>
          </div>
          <button
            type="button"
            onClick={onResetProgress}
            className="text-xs font-medium text-[#A798C2] underline-offset-4 transition-colors hover:text-[#FECACA] hover:underline"
          >
            Reset saved progress
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {ADVENTURE_ACHIEVEMENTS.map((badge) => {
            const earned = progress.unlockedAchievements.includes(badge.id);
            const Icon = ICONS[badge.id];
            const isHiddenLocked = badge.hidden && !earned;

            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-4 transition-all ${
                  earned
                    ? 'border-[#FACC15]/55 bg-gradient-to-br from-[#352336] to-[#1A1026]'
                    : 'border-white/[0.07] bg-[#130C1E]/75 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                      earned
                        ? 'border-[#FACC15]/35 bg-[#FACC15]/15 text-[#FACC15]'
                        : 'border-white/10 bg-white/[0.03] text-[#7C6A99]'
                    }`}
                  >
                    {earned ? <Icon className="h-4.5 w-4.5" /> : <Lock className="h-4 w-4" />}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      earned ? 'text-[#34D399]' : isHiddenLocked ? 'text-[#C084FC]' : 'text-[#8B7AA8]'
                    }`}
                  >
                    {earned ? 'Unlocked' : isHiddenLocked ? 'Hidden' : 'Locked'}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-sm font-bold text-[#FEF3C7]">
                  {isHiddenLocked ? '??? Secret Badge' : badge.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#B8A9D4]">
                  {isHiddenLocked ? badge.hiddenHint : badge.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
