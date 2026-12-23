export type DifficultyTier = 'Beginner' | 'Easy' | 'Medium' | 'Hard' | 'Boss' | 'Final Boss';

export type ClueMechanic =
  | 'digit_sum'
  | 'odd_even'
  | 'uniqueness'
  | 'position'
  | 'arithmetic'
  | 'pattern'
  | 'memory';

export interface LevelConfig {
  id: number;
  name: string;
  story: string;
  difficulty: DifficultyTier;
  mechanics: ClueMechanic[];
  maxAttempts: number;
  maxHints: number;
  xpReward: number;
  coinReward: number;
  requiresUniqueDigits?: boolean;
  requiresRepeatedDigit?: boolean;
  memoryFadeMs?: number;
  isBoss?: boolean;
  rivalTaunt?: string;
  rivalLoseQuote?: string;
  ruleSummary: string;
  /** X/Y percentages for winding fantasy map layout on desktop. */
  mapX: number;
  mapY: number;
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "Baby Dragon's First Vault",
    story: 'Ember found a dusty brass chest beneath the moss. Crack the warm-up lock to earn your first sparks.',
    difficulty: 'Beginner',
    mechanics: ['digit_sum', 'position'],
    maxAttempts: 10,
    maxHints: 3,
    xpReward: 60,
    coinReward: 40,
    ruleSummary: 'Digit sum clue + directional feedback after every guess.',
    mapX: 15,
    mapY: 78,
  },
  {
    id: 2,
    name: 'The Number Hunter',
    story: 'Ancient tracks lead to a hunter’s lockbox. Use position hints and distance scores to narrow the trail.',
    difficulty: 'Beginner',
    mechanics: ['digit_sum', 'position'],
    maxAttempts: 9,
    maxHints: 3,
    xpReward: 85,
    coinReward: 60,
    ruleSummary: 'Exact rune position clue + Bulls & Cows feedback.',
    mapX: 26,
    mapY: 50,
  },
  {
    id: 3,
    name: 'The Forest of Odd Numbers',
    story: 'Whispering pines hide codes forged from odd and even spirits. Read the parity spell carefully.',
    difficulty: 'Easy',
    mechanics: ['odd_even', 'digit_sum'],
    maxAttempts: 9,
    maxHints: 2,
    xpReward: 110,
    coinReward: 85,
    ruleSummary: 'Odd/even parity breakdown for every digit position.',
    mapX: 35,
    mapY: 68,
  },
  {
    id: 4,
    name: 'The Ancient Runes',
    story: 'Carved basalt gates forbid echoing digits. Every rune in this vault is strictly unique.',
    difficulty: 'Easy',
    mechanics: ['uniqueness', 'odd_even', 'position'],
    maxAttempts: 8,
    maxHints: 2,
    xpReward: 140,
    coinReward: 110,
    requiresUniqueDigits: true,
    ruleSummary: 'All 4 digits are unique — no duplicates allowed.',
    mapX: 39,
    mapY: 35,
  },
  {
    id: 5,
    name: 'The Frozen Vault',
    story: 'Frost seals the dial inside a glacial cavern. Solve addition & subtraction clues before your clues ice over!',
    difficulty: 'Medium',
    mechanics: ['arithmetic', 'digit_sum', 'memory'],
    maxAttempts: 8,
    maxHints: 2,
    xpReward: 175,
    coinReward: 140,
    memoryFadeMs: 9000,
    ruleSummary: 'Addition/subtraction clues + memory fade (hover to peek).',
    mapX: 49,
    mapY: 27,
  },
  {
    id: 6,
    name: 'The Fire Trial',
    story: 'Sparks erupt along the magma bridge. Decode the repeating or rising number pattern hidden in the flames.',
    difficulty: 'Medium',
    mechanics: ['pattern', 'arithmetic', 'uniqueness'],
    maxAttempts: 7,
    maxHints: 2,
    xpReward: 210,
    coinReward: 175,
    requiresRepeatedDigit: true,
    ruleSummary: 'Number pattern clue + guaranteed repeated digit.',
    mapX: 49,
    mapY: 62,
  },
  {
    id: 7,
    name: 'The Deception Chamber',
    story: 'Mirrors distort the chamber, yet every single clue remains logically true. Combine them with sharp deduction.',
    difficulty: 'Hard',
    mechanics: ['arithmetic', 'odd_even', 'pattern', 'uniqueness'],
    maxAttempts: 7,
    maxHints: 1,
    xpReward: 260,
    coinReward: 210,
    ruleSummary: 'Multi-clue deduction with only 1 emergency hint.',
    mapX: 66,
    mapY: 65,
  },
  {
    id: 8,
    name: 'The Labyrinth',
    story: 'Stone corridors shift behind you. Remember past guesses as feedback dims after a short glance.',
    difficulty: 'Hard',
    mechanics: ['memory', 'arithmetic', 'odd_even', 'position'],
    maxAttempts: 7,
    maxHints: 1,
    xpReward: 310,
    coinReward: 260,
    memoryFadeMs: 6500,
    ruleSummary: 'Memory challenge: clue runes fade after 6.5s (hover to recall).',
    mapX: 69,
    mapY: 36,
  },
  {
    id: 9,
    name: 'Dragon vs Dragon',
    story: 'A rival drake challenges you to unlock the twin-flame vault using the exact same Hill Climbing code!',
    difficulty: 'Boss',
    mechanics: ['digit_sum', 'arithmetic', 'odd_even', 'pattern'],
    maxAttempts: 6,
    maxHints: 1,
    xpReward: 380,
    coinReward: 340,
    isBoss: true,
    rivalTaunt: 'Think you can out-climb my steepest descent? Watch these scales burn!',
    rivalLoseQuote: 'Impossible! A mortal outsmarted my hill-climbing flame?!',
    ruleSummary: 'Boss Race: Solve in 6 attempts or beat the AI Dragon Rival.',
    mapX: 79,
    mapY: 50,
  },
  {
    id: 10,
    name: "The Dragon King's Final Vault",
    story: 'The sovereign treasure awaits atop Obsidian Peak. Master every clue mechanic to claim the Dragon King crown.',
    difficulty: 'Final Boss',
    mechanics: ['digit_sum', 'odd_even', 'uniqueness', 'arithmetic', 'pattern', 'memory'],
    maxAttempts: 6,
    maxHints: 1,
    xpReward: 550,
    coinReward: 500,
    requiresUniqueDigits: true,
    isBoss: true,
    rivalTaunt: 'Kneel before the Obsidian Crown! My algorithms never miss.',
    rivalLoseQuote: 'The crown is yours, Codebreaker... you mastered the climb!',
    ruleSummary: 'Final Boss: All unique runes, memory fade, tight 6 attempts & Rival Duel.',
    mapX: 87,
    mapY: 22,
  },
];

export const DAILY_LEVEL_ID = 0;

export function getDailyLevelConfig(dateKey: string): LevelConfig {
  return {
    id: DAILY_LEVEL_ID,
    name: `Daily Vault (${dateKey})`,
    story: 'A special treasure vault forged once per day. Everyone gets the same puzzle — keep your winning streak alive!',
    difficulty: 'Medium',
    mechanics: ['digit_sum', 'odd_even', 'arithmetic', 'position'],
    maxAttempts: 7,
    maxHints: 2,
    xpReward: 220,
    coinReward: 180,
    ruleSummary: 'Daily challenge — same seed all day, bonus streak XP & coins.',
    mapX: 50,
    mapY: 10,
  };
}

export type DragonSkinId = 'ember' | 'jade' | 'frost' | 'amethyst' | 'sovereign';

export interface DragonSkinDef {
  id: DragonSkinId;
  name: string;
  description: string;
  cost: number;
  unlockByLevel?: number;
  swatch: string;
  bodyTop: string;
  bodyMid: string;
  bodyDark: string;
  belly: string;
  spine: string;
  wingTop: string;
  wingDark: string;
  aura: string;
}

export const DRAGON_SKINS: DragonSkinDef[] = [
  {
    id: 'ember',
    name: 'Ember Hatchling',
    description: 'Classic fiery orange scales forged in the starter cavern.',
    cost: 0,
    swatch: 'from-[#FF822E] to-[#991B1B]',
    bodyTop: '#FF822E',
    bodyMid: '#EA580C',
    bodyDark: '#991B1B',
    belly: '#FDE047',
    spine: '#FACC15',
    wingTop: '#FACC15',
    wingDark: '#B91C1C',
    aura: 'rgba(255,107,26,0.42)',
  },
  {
    id: 'jade',
    name: 'Jade Wyrm',
    description: 'Forest emerald scales shimmering with ancient luck.',
    cost: 120,
    swatch: 'from-[#34D399] to-[#065F46]',
    bodyTop: '#34D399',
    bodyMid: '#10B981',
    bodyDark: '#065F46',
    belly: '#FEF08A',
    spine: '#6EE7B7',
    wingTop: '#FDE047',
    wingDark: '#047857',
    aura: 'rgba(16,185,129,0.45)',
  },
  {
    id: 'frost',
    name: 'Frost Drake',
    description: 'Glacial azure scales tempered inside The Frozen Vault.',
    cost: 220,
    swatch: 'from-[#38BDF8] to-[#1E3A8A]',
    bodyTop: '#7DD3FC',
    bodyMid: '#0EA5E9',
    bodyDark: '#1E3A8A',
    belly: '#E0F2FE',
    spine: '#BAE6FD',
    wingTop: '#38BDF8',
    wingDark: '#1D4ED8',
    aura: 'rgba(56,189,248,0.48)',
  },
  {
    id: 'amethyst',
    name: 'Void Mystic',
    description: 'Starlight violet scales infused with arcane runes.',
    cost: 350,
    swatch: 'from-[#C084FC] to-[#4C1D95]',
    bodyTop: '#C084FC',
    bodyMid: '#9333EA',
    bodyDark: '#4C1D95',
    belly: '#FDE68A',
    spine: '#E879F9',
    wingTop: '#FACC15',
    wingDark: '#581C87',
    aura: 'rgba(168,85,247,0.48)',
  },
  {
    id: 'sovereign',
    name: 'Dragon King',
    description: 'Molten royal gold & crimson scales. Clear Level 10 or buy!',
    cost: 600,
    unlockByLevel: 10,
    swatch: 'from-[#FEF08A] via-[#F59E0B] to-[#991B1B]',
    bodyTop: '#FDE047',
    bodyMid: '#F59E0B',
    bodyDark: '#991B1B',
    belly: '#FFFBEB',
    spine: '#FEF08A',
    wingTop: '#FEF08A',
    wingDark: '#B91C1C',
    aura: 'rgba(250,204,21,0.58)',
  },
];

export function getSkinById(id: DragonSkinId): DragonSkinDef {
  return DRAGON_SKINS.find((s) => s.id === id) ?? DRAGON_SKINS[0];
}
