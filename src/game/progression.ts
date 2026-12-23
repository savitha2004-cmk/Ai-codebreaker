import { DRAGON_SKINS, LEVELS, type DragonSkinId } from './levels';

export type AdventureAchievementId =
  | 'first_flame'
  | 'code_hunter'
  | 'fitness_master'
  | 'vault_breaker'
  | 'dragon_legend'
  | 'rival_slayer'
  | 'daily_hero'
  | 'streak_starter'
  | 'skin_collector'
  | 'hidden_zero_master'
  | 'hidden_speed_demon'
  | 'hidden_no_hint';

export interface AdventureAchievementDef {
  id: AdventureAchievementId;
  title: string;
  description: string;
  hidden?: boolean;
  hiddenHint?: string;
}

export const ADVENTURE_ACHIEVEMENTS: AdventureAchievementDef[] = [
  { id: 'first_flame', title: 'First Flame', description: 'Unlock your first treasure vault.' },
  { id: 'code_hunter', title: 'Code Hunter', description: 'Clear 3 different adventure levels.' },
  { id: 'fitness_master', title: 'Fitness Master', description: 'Unlock a vault with 3 stars or ≤ 10 AI steps.' },
  { id: 'vault_breaker', title: 'Vault Breaker', description: 'Beat Trap the AI in the sandbox lab.' },
  { id: 'dragon_legend', title: 'Dragon Legend', description: "Conquer The Dragon King's Final Vault." },
  { id: 'rival_slayer', title: 'Rival Slayer', description: 'Beat the AI Dragon Rival in fewer attempts.' },
  { id: 'daily_hero', title: 'Daily Champion', description: 'Complete the Daily Vault challenge.' },
  { id: 'streak_starter', title: 'Blazing Streak', description: 'Reach a winning streak of 3 vaults.' },
  { id: 'skin_collector', title: 'Scale Collector', description: 'Unlock any new Dragon Skin.' },
  {
    id: 'hidden_zero_master',
    title: 'Zero Whisperer',
    description: 'Won a vault after opening with a leading "00" guess.',
    hidden: true,
    hiddenHint: 'Mystery achievement: Try honoring the leading zeros...',
  },
  {
    id: 'hidden_speed_demon',
    title: 'Lightning Flame',
    description: 'Solved a vault in under 15 seconds.',
    hidden: true,
    hiddenHint: 'Mystery achievement: Only the fastest codebreakers claim this.',
  },
  {
    id: 'hidden_no_hint',
    title: 'Pure Mind',
    description: 'Cleared Level 5 or higher without spending a hint.',
    hidden: true,
    hiddenHint: 'Mystery achievement: Brave the icy depths unaided.',
  },
];

export interface PlayerProgress {
  xp: number;
  coins: number;
  currentStreak: number;
  bestStreak: number;
  completedLevels: Record<number, number>; // levelId -> best stars (1..3)
  bestAttemptsByLevel: Record<number, number>;
  totalVaultsSolved: number;
  bestOverallTimeMs: number | null;
  lastDailyDateCompleted: string | null;
  unopenedChests: number;
  unlockedSkins: DragonSkinId[];
  equippedSkin: DragonSkinId;
  unlockedAchievements: AdventureAchievementId[];
}

export const PROGRESS_STORAGE_KEY = 'dragon_codebreaker_progress_v1';

export function createDefaultProgress(): PlayerProgress {
  return {
    xp: 0,
    coins: 60,
    currentStreak: 0,
    bestStreak: 0,
    completedLevels: {},
    bestAttemptsByLevel: {},
    totalVaultsSolved: 0,
    bestOverallTimeMs: null,
    lastDailyDateCompleted: null,
    unopenedChests: 0,
    unlockedSkins: ['ember'],
    equippedSkin: 'ember',
    unlockedAchievements: [],
  };
}

export function getPlayerLevelFromXp(xp: number): { level: number; currentXp: number; nextLevelXp: number } {
  const perLevel = 250;
  const level = Math.floor(xp / perLevel) + 1;
  return {
    level,
    currentXp: xp % perLevel,
    nextLevelXp: perLevel,
  };
}

export function isLevelUnlocked(levelId: number, progress: PlayerProgress): boolean {
  if (levelId === 0 || levelId === 1) return true;
  return Boolean(progress.completedLevels[levelId - 1]);
}

export function calculateStars(
  attemptsUsed: number,
  maxAttempts: number,
  hintsUsed: number,
): 1 | 2 | 3 {
  const ratio = attemptsUsed / Math.max(1, maxAttempts);
  if (ratio <= 0.6 && hintsUsed === 0) return 3;
  if (ratio <= 0.78 && hintsUsed <= 1) return 2;
  return 1;
}

export interface LevelWinPayload {
  levelId: number;
  isDaily?: boolean;
  dailyDateKey?: string;
  attemptsUsed: number;
  maxAttempts: number;
  hintsUsed: number;
  elapsedMs: number;
  xpReward: number;
  coinReward: number;
  beatRival: boolean;
  openedWithDoubleZero: boolean;
}

export interface LevelWinResult {
  nextProgress: PlayerProgress;
  stars: 1 | 2 | 3;
  xpEarned: number;
  coinsEarned: number;
  earnedChest: boolean;
  newlyUnlocked: AdventureAchievementId[];
}

export function applyLevelWin(
  progress: PlayerProgress,
  payload: LevelWinPayload,
): LevelWinResult {
  const stars = calculateStars(payload.attemptsUsed, payload.maxAttempts, payload.hintsUsed);
  const currentStreak = progress.currentStreak + 1;
  const bestStreak = Math.max(progress.bestStreak, currentStreak);
  const streakBonusCoins = Math.min(80, (currentStreak - 1) * 15);
  const starBonusXp = stars === 3 ? 50 : stars === 2 ? 20 : 0;

  const xpEarned = payload.xpReward + starBonusXp + (payload.beatRival ? 40 : 0);
  const coinsEarned = payload.coinReward + streakBonusCoins + (payload.beatRival ? 35 : 0);

  const completedLevels = { ...progress.completedLevels };
  const bestAttemptsByLevel = { ...progress.bestAttemptsByLevel };

  if (!payload.isDaily) {
    completedLevels[payload.levelId] = Math.max(completedLevels[payload.levelId] ?? 0, stars);
    const prevBest = bestAttemptsByLevel[payload.levelId];
    bestAttemptsByLevel[payload.levelId] =
      typeof prevBest === 'number' ? Math.min(prevBest, payload.attemptsUsed) : payload.attemptsUsed;
  }

  const earnedChest =
    stars === 3 || payload.levelId === 5 || payload.levelId === 9 || payload.levelId === 10;

  const unlockedSet = new Set<AdventureAchievementId>(progress.unlockedAchievements);
  const newlyUnlocked: AdventureAchievementId[] = [];
  const grant = (id: AdventureAchievementId, cond: boolean) => {
    if (cond && !unlockedSet.has(id)) {
      unlockedSet.add(id);
      newlyUnlocked.push(id);
    }
  };

  const totalVaultsSolved = progress.totalVaultsSolved + 1;
  const distinctCleared = Object.keys(completedLevels).length;

  grant('first_flame', totalVaultsSolved >= 1);
  grant('code_hunter', distinctCleared >= 3);
  grant('fitness_master', stars === 3);
  grant('dragon_legend', Boolean(completedLevels[10]));
  grant('rival_slayer', payload.beatRival);
  grant('daily_hero', Boolean(payload.isDaily));
  grant('streak_starter', currentStreak >= 3);
  grant('hidden_zero_master', payload.openedWithDoubleZero);
  grant('hidden_speed_demon', payload.elapsedMs > 0 && payload.elapsedMs < 15000);
  grant('hidden_no_hint', !payload.isDaily && payload.levelId >= 5 && payload.hintsUsed === 0);

  const unlockedSkins = [...progress.unlockedSkins];
  if (payload.levelId === 10 && !unlockedSkins.includes('sovereign')) {
    unlockedSkins.push('sovereign');
  }

  const nextProgress: PlayerProgress = {
    ...progress,
    xp: progress.xp + xpEarned,
    coins: progress.coins + coinsEarned,
    currentStreak,
    bestStreak,
    completedLevels,
    bestAttemptsByLevel,
    totalVaultsSolved,
    bestOverallTimeMs:
      progress.bestOverallTimeMs === null
        ? payload.elapsedMs
        : Math.min(progress.bestOverallTimeMs, payload.elapsedMs),
    lastDailyDateCompleted: payload.isDaily
      ? payload.dailyDateKey ?? progress.lastDailyDateCompleted
      : progress.lastDailyDateCompleted,
    unopenedChests: progress.unopenedChests + (earnedChest ? 1 : 0),
    unlockedSkins,
    unlockedAchievements: Array.from(unlockedSet),
  };

  return {
    nextProgress,
    stars,
    xpEarned,
    coinsEarned,
    earnedChest,
    newlyUnlocked,
  };
}

export function applyLevelLoss(progress: PlayerProgress): PlayerProgress {
  return {
    ...progress,
    currentStreak: 0,
  };
}

export function grantLabAchievement(
  progress: PlayerProgress,
  id: AdventureAchievementId,
): PlayerProgress {
  if (progress.unlockedAchievements.includes(id)) return progress;
  return {
    ...progress,
    unlockedAchievements: [...progress.unlockedAchievements, id],
  };
}

export function openTreasureChest(
  progress: PlayerProgress,
  seedVal?: number,
): { nextProgress: PlayerProgress; bonusCoins: number; bonusXp: number } {
  if (progress.unopenedChests <= 0) {
    return { nextProgress: progress, bonusCoins: 0, bonusXp: 0 };
  }
  const factor = typeof seedVal === 'number' ? seedVal : Math.random();
  const bonusCoins = 45 + Math.floor(factor * 85);
  const bonusXp = 35 + Math.floor(factor * 60);
  return {
    nextProgress: {
      ...progress,
      unopenedChests: progress.unopenedChests - 1,
      coins: progress.coins + bonusCoins,
      xp: progress.xp + bonusXp,
    },
    bonusCoins,
    bonusXp,
  };
}

export function purchaseSkin(
  progress: PlayerProgress,
  skinId: DragonSkinId,
): { nextProgress: PlayerProgress; ok: boolean; reason?: string } {
  const skin = DRAGON_SKINS.find((s) => s.id === skinId);
  if (!skin) return { nextProgress: progress, ok: false, reason: 'Skin not found.' };
  if (progress.unlockedSkins.includes(skinId)) {
    return {
      nextProgress: { ...progress, equippedSkin: skinId },
      ok: true,
    };
  }
  if (progress.coins < skin.cost) {
    return { nextProgress: progress, ok: false, reason: `Need ${skin.cost - progress.coins} more coins.` };
  }
  const unlockedAchievements = new Set<AdventureAchievementId>(progress.unlockedAchievements);
  unlockedAchievements.add('skin_collector');
  return {
    nextProgress: {
      ...progress,
      coins: progress.coins - skin.cost,
      unlockedSkins: [...progress.unlockedSkins, skinId],
      equippedSkin: skinId,
      unlockedAchievements: Array.from(unlockedAchievements),
    },
    ok: true,
  };
}

export function equipSkin(progress: PlayerProgress, skinId: DragonSkinId): PlayerProgress {
  if (!progress.unlockedSkins.includes(skinId)) return progress;
  return { ...progress, equippedSkin: skinId };
}

export function getUnlockedLevelCount(progress: PlayerProgress): number {
  return LEVELS.filter((lvl) => isLevelUnlocked(lvl.id, progress)).length;
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const defaults = createDefaultProgress();
    return {
      ...defaults,
      ...parsed,
      completedLevels:
        parsed.completedLevels && typeof parsed.completedLevels === 'object'
          ? parsed.completedLevels
          : {},
      bestAttemptsByLevel:
        parsed.bestAttemptsByLevel && typeof parsed.bestAttemptsByLevel === 'object'
          ? parsed.bestAttemptsByLevel
          : {},
      unlockedSkins: Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length > 0
        ? parsed.unlockedSkins
        : ['ember'],
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}
