import { useCallback, useEffect, useState } from 'react';

export type AchievementId =
  | 'first_flame'
  | 'code_hunter'
  | 'fitness_master'
  | 'vault_breaker'
  | 'dragon_legend';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
  accent: 'orange' | 'gold' | 'emerald' | 'red' | 'purple';
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_flame',
    title: 'First Flame',
    description: 'Unlock your very first treasure vault.',
    accent: 'orange',
  },
  {
    id: 'code_hunter',
    title: 'Code Hunter',
    description: 'Complete 3 separate vault challenges.',
    accent: 'gold',
  },
  {
    id: 'fitness_master',
    title: 'Fitness Master',
    description: 'Crack a vault in 10 iterations or fewer.',
    accent: 'emerald',
  },
  {
    id: 'vault_breaker',
    title: 'Vault Breaker',
    description: 'Trigger Trap the AI and still unlock the vault.',
    accent: 'purple',
  },
  {
    id: 'dragon_legend',
    title: 'Dragon Legend',
    description: 'Solve a vault starting from fitness 20+ or win 5 quests.',
    accent: 'red',
  },
];

export interface QuestStats {
  completedChallenges: number;
  bestIterations: number | null;
  trapsSurvived: number;
  highestStartFitness: number;
  unlocked: AchievementId[];
}

const STORAGE_KEY = 'codebreaker_quest_stats_v1';

const DEFAULT_STATS: QuestStats = {
  completedChallenges: 0,
  bestIterations: null,
  trapsSurvived: 0,
  highestStartFitness: 0,
  unlocked: [],
};

function loadStats(): QuestStats {
  if (typeof window === 'undefined') return DEFAULT_STATS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<QuestStats>;
    return {
      completedChallenges:
        typeof parsed.completedChallenges === 'number' ? parsed.completedChallenges : 0,
      bestIterations:
        typeof parsed.bestIterations === 'number' ? parsed.bestIterations : null,
      trapsSurvived: typeof parsed.trapsSurvived === 'number' ? parsed.trapsSurvived : 0,
      highestStartFitness:
        typeof parsed.highestStartFitness === 'number' ? parsed.highestStartFitness : 0,
      unlocked: Array.isArray(parsed.unlocked)
        ? (parsed.unlocked.filter((id) =>
            ACHIEVEMENTS.some((a) => a.id === id),
          ) as AchievementId[])
        : [],
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function useQuestStats() {
  const [stats, setStats] = useState<QuestStats>(() => loadStats());
  const [recentUnlock, setRecentUnlock] = useState<AchievementDef | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // Ignore storage quota errors
    }
  }, [stats]);

  const recordVictory = useCallback(
    (iterations: number, startingFitness: number, hadTrap: boolean) => {
      setStats((prev) => {
        const completedChallenges = prev.completedChallenges + 1;
        const bestIterations =
          prev.bestIterations === null
            ? iterations
            : Math.min(prev.bestIterations, iterations);
        const trapsSurvived = prev.trapsSurvived + (hadTrap ? 1 : 0);
        const highestStartFitness = Math.max(prev.highestStartFitness, startingFitness);

        const nextUnlocked = new Set<AchievementId>(prev.unlocked);
        const newlyEarned: AchievementId[] = [];

        const grant = (id: AchievementId, condition: boolean) => {
          if (condition && !nextUnlocked.has(id)) {
            nextUnlocked.add(id);
            newlyEarned.push(id);
          }
        };

        grant('first_flame', completedChallenges >= 1);
        grant('code_hunter', completedChallenges >= 3);
        grant('fitness_master', iterations <= 10);
        grant('vault_breaker', hadTrap);
        grant('dragon_legend', highestStartFitness >= 20 || completedChallenges >= 5);

        if (newlyEarned.length > 0) {
          const badge = ACHIEVEMENTS.find((a) => a.id === newlyEarned[0]) ?? null;
          setRecentUnlock(badge);
        }

        return {
          completedChallenges,
          bestIterations,
          trapsSurvived,
          highestStartFitness,
          unlocked: Array.from(nextUnlocked),
        };
      });
    },
    [],
  );

  const dismissRecentUnlock = useCallback(() => setRecentUnlock(null), []);

  const clearStats = useCallback(() => {
    setStats(DEFAULT_STATS);
    setRecentUnlock(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
    stats,
    recentUnlock,
    dismissRecentUnlock,
    recordVictory,
    clearStats,
  };
}
