import { Award, Crown, Flame, Lock, Shield, Target } from 'lucide-react';
import { ACHIEVEMENTS, type AchievementDef, type QuestStats } from '../hooks/useQuestStats';

interface AchievementsPanelProps {
  stats: QuestStats;
  onResetStats: () => void;
}

const BADGE_ICONS = {
  first_flame: Flame,
  code_hunter: Target,
  fitness_master: Award,
  vault_breaker: Shield,
  dragon_legend: Crown,
};

const ACCENT_STYLES: Record<AchievementDef['accent'], { earned: string; icon: string }> = {
  orange: {
    earned: 'border-[#FF6B1A]/60 bg-gradient-to-br from-[#3A1B14] to-[#1A1026]',
    icon: 'text-[#FF822E]',
  },
  gold: {
    earned: 'border-[#FACC15]/60 bg-gradient-to-br from-[#362912] to-[#1A1026]',
    icon: 'text-[#FACC15]',
  },
  emerald: {
    earned: 'border-[#10B981]/60 bg-gradient-to-br from-[#0F3128] to-[#141122]',
    icon: 'text-[#34D399]',
  },
  purple: {
    earned: 'border-[#A855F7]/65 bg-gradient-to-br from-[#2B1745] to-[#160F24]',
    icon: 'text-[#C084FC]',
  },
  red: {
    earned: 'border-[#EF4444]/65 bg-gradient-to-br from-[#3C141E] to-[#180E22]',
    icon: 'text-[#F87171]',
  },
};

export function AchievementsPanel({ stats, onResetStats }: AchievementsPanelProps) {
  return (
    <section id="achievements" className="scroll-mt-24 pt-2">
      <div className="quest-panel-gold rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#FACC15]/15 pb-5">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-wide text-[#FEF3C7] sm:text-3xl">
              Dragon Trophy Hall
            </h2>
            <p className="mt-1.5 text-sm text-[#C4B5FD]">
              {stats.unlocked.length} of {ACHIEVEMENTS.length} badges earned · Saved locally in your browser
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-mono text-xs tabular-nums">
            <div>
              <span className="text-[#9D8EB8]">Vaults Solved </span>
              <span className="font-bold text-[#FACC15]">{stats.completedChallenges}</span>
            </div>
            <div>
              <span className="text-[#9D8EB8]">Best Score </span>
              <span className="font-bold text-[#34D399]">
                {stats.bestIterations !== null ? `${stats.bestIterations} iter` : '—'}
              </span>
            </div>
            <div>
              <span className="text-[#9D8EB8]">Traps Beaten </span>
              <span className="font-bold text-[#FF9240]">{stats.trapsSurvived}</span>
            </div>
            {stats.completedChallenges > 0 && (
              <button
                type="button"
                onClick={onResetStats}
                className="font-sans text-xs font-medium text-[#A798C2] underline-offset-4 transition-colors hover:text-[#FECACA] hover:underline"
              >
                Reset trophies
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {ACHIEVEMENTS.map((badge) => {
            const earned = stats.unlocked.includes(badge.id);
            const Icon = BADGE_ICONS[badge.id];
            const style = ACCENT_STYLES[badge.accent];

            return (
              <div
                key={badge.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition-transform duration-150 ${
                  earned
                    ? `${style.earned} hover:-translate-y-0.5`
                    : 'border-white/[0.07] bg-[#130C1E]/70 opacity-70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                        earned
                          ? 'border-white/15 bg-black/25'
                          : 'border-white/[0.06] bg-white/[0.03]'
                      }`}
                    >
                      {earned ? (
                        <Icon className={`h-5 w-5 ${style.icon}`} />
                      ) : (
                        <Lock className="h-4 w-4 text-[#7C6A99]" />
                      )}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        earned ? 'text-[#34D399]' : 'text-[#8B7AA8]'
                      }`}
                    >
                      {earned ? 'Earned' : 'Locked'}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-base font-bold text-[#FEF9E7]">
                    {badge.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#B8A9D4]">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
