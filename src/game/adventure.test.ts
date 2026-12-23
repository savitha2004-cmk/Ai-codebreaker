/**
 * Automated verification suite for the Dragon Codebreaker adventure systems:
 *   - Level metadata & progression rules
 *   - Puzzle generation & clue consistency across all 10 levels + Daily Vault
 *   - Duplicate-digit Bulls & Cows feedback accuracy
 *   - Level unlocking, star ratings, XP/coins, streaks, chests, skins & hidden badges
 *   - AI Dragon Rival using the exact same secret code and Hill Climbing engine
 *
 * Run with: npx tsx src/game/adventure.test.ts
 */

import assert from 'node:assert/strict';
import { isValidCode } from '../algorithm/hillClimbing.ts';
import { LEVELS, getDailyLevelConfig } from './levels.ts';
import {
  applyLevelLoss,
  applyLevelWin,
  calculateStars,
  createDefaultProgress,
  equipSkin,
  isLevelUnlocked,
  openTreasureChest,
  purchaseSkin,
} from './progression.ts';
import {
  evaluatePlayerGuess,
  generatePuzzle,
  getPlayerHint,
  hashDateToSeed,
  runAIRivalForPuzzle,
  verifyPuzzleConsistency,
} from './puzzleEngine.ts';

let passed = 0;

function test(name: string, fn: () => void): void {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

test('defines all 10 unique adventure levels with valid rewards and limits', () => {
  assert.equal(LEVELS.length, 10);
  const ids = LEVELS.map((l) => l.id);
  assert.deepEqual(ids, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

  for (const level of LEVELS) {
    assert.ok(level.name.length > 0);
    assert.ok(level.story.length > 0);
    assert.ok(level.maxAttempts >= 6 && level.maxAttempts <= 12);
    assert.ok(level.maxHints >= 1);
    assert.ok(level.xpReward > 0 && level.coinReward > 0);
  }
});

test('generates consistent, non-contradictory puzzles across all 10 levels (100 samples each)', () => {
  for (const level of LEVELS) {
    for (let s = 1; s <= 100; s += 1) {
      const puzzle = generatePuzzle(level, level.id * 10000 + s);
      assert.equal(isValidCode(puzzle.secret), true);
      assert.equal(isValidCode(puzzle.rivalStartGuess), true);
      assert.ok(puzzle.clues.length >= 1, `Level ${level.id} should have at least 1 clue`);
      assert.equal(
        verifyPuzzleConsistency(puzzle.secret, puzzle.clues),
        true,
        `Inconsistent clue generated for Level ${level.id} seed ${s}`,
      );

      if (level.requiresUniqueDigits) {
        assert.equal(
          new Set(puzzle.secret.split('')).size,
          4,
          `Level ${level.id} secret ${puzzle.secret} must have unique digits`,
        );
      }

      if (level.requiresRepeatedDigit) {
        assert.ok(
          new Set(puzzle.secret.split('')).size < 4,
          `Level ${level.id} secret ${puzzle.secret} must contain a repeated digit`,
        );
      }
    }
  }
});

test('generates deterministic daily puzzles for the same date key', () => {
  const daily = getDailyLevelConfig('2026-12-23');
  const seed = hashDateToSeed('2026-12-23');
  const a = generatePuzzle(daily, seed);
  const b = generatePuzzle(daily, seed);

  assert.equal(a.secret, b.secret);
  assert.deepEqual(
    a.clues.map((c) => c.text),
    b.clues.map((c) => c.text),
  );
  assert.equal(verifyPuzzleConsistency(a.secret, a.clues), true);
});

test('evaluates Bulls & Cows feedback accurately including duplicate digits', () => {
  const fb1 = evaluatePlayerGuess('1123', '1014', null, 5000);
  assert.equal(fb1.exactMatches, 1); // index 0 ('1')
  assert.equal(fb1.presentMatches, 1); // index 1 ('1') matches index 2 ('1')
  assert.equal(fb1.solved, false);
  assert.equal(fb1.perDigit[0], 'exact');
  assert.equal(fb1.perDigit[1], 'present');

  // Exact match
  const fbWin = evaluatePlayerGuess('0042', '0042', 8, 4200);
  assert.equal(fbWin.solved, true);
  assert.equal(fbWin.exactMatches, 4);
  assert.equal(fbWin.presentMatches, 0);
  assert.equal(fbWin.fitness, 0);
  assert.equal(fbWin.fitnessDelta, -8);

  // Leading-zero preservation
  const fbZero = evaluatePlayerGuess('0009', '0000', null, 1200);
  assert.equal(fbZero.exactMatches, 3);
  assert.equal(fbZero.fitness, 9);
});

test('provides accurate player hints derived from the true secret', () => {
  const hint0 = getPlayerHint('0472', 0, []);
  assert.match(hint0, /R1 is 0/);

  const hint1 = getPlayerHint('0472', 1, [0]);
  assert.match(hint1, /R3 \+ R4 = 9/);
  assert.match(hint1, /odd/);
});

test('enforces sequential level unlocking rules', () => {
  let progress = createDefaultProgress();
  assert.equal(isLevelUnlocked(0, progress), true); // Daily
  assert.equal(isLevelUnlocked(1, progress), true);
  assert.equal(isLevelUnlocked(2, progress), false);
  assert.equal(isLevelUnlocked(10, progress), false);

  const win1 = applyLevelWin(progress, {
    levelId: 1,
    attemptsUsed: 4,
    maxAttempts: 10,
    hintsUsed: 0,
    elapsedMs: 9000,
    xpReward: 60,
    coinReward: 40,
    beatRival: true,
    openedWithDoubleZero: true,
  });
  progress = win1.nextProgress;

  assert.equal(isLevelUnlocked(2, progress), true);
  assert.equal(isLevelUnlocked(3, progress), false);
  assert.equal(win1.stars, 3);
  assert.ok(win1.newlyUnlocked.includes('first_flame'));
  assert.ok(win1.newlyUnlocked.includes('rival_slayer'));
  assert.ok(win1.newlyUnlocked.includes('hidden_zero_master'));
  assert.ok(win1.newlyUnlocked.includes('hidden_speed_demon'));
});

test('calculates stars accurately based on attempts and hints', () => {
  assert.equal(calculateStars(5, 10, 0), 3);
  assert.equal(calculateStars(6, 10, 0), 3);
  assert.equal(calculateStars(7, 10, 1), 2);
  assert.equal(calculateStars(8, 10, 2), 1);
  assert.equal(calculateStars(10, 10, 0), 1);
});

test('manages streaks, losses, treasure chests, skins, and Level 10 reward', () => {
  let progress = createDefaultProgress();
  for (let i = 1; i <= 3; i += 1) {
    progress = applyLevelWin(progress, {
      levelId: i,
      attemptsUsed: 4,
      maxAttempts: 9,
      hintsUsed: 0,
      elapsedMs: 22000,
      xpReward: 80,
      coinReward: 60,
      beatRival: false,
      openedWithDoubleZero: false,
    }).nextProgress;
  }

  assert.equal(progress.currentStreak, 3);
  assert.equal(progress.bestStreak, 3);
  assert.ok(progress.unlockedAchievements.includes('code_hunter'));
  assert.ok(progress.unlockedAchievements.includes('streak_starter'));
  assert.ok(progress.unopenedChests >= 1);

  const chestsBefore = progress.unopenedChests;
  const coinsBefore = progress.coins;
  const chestRes = openTreasureChest(progress, 0.5);
  progress = chestRes.nextProgress;
  assert.equal(progress.unopenedChests, chestsBefore - 1);
  assert.ok(progress.coins > coinsBefore);

  // Purchase and equip Jade Wyrm skin
  const buy = purchaseSkin(progress, 'jade');
  assert.equal(buy.ok, true);
  progress = buy.nextProgress;
  assert.ok(progress.unlockedSkins.includes('jade'));
  assert.equal(progress.equippedSkin, 'jade');
  assert.ok(progress.unlockedAchievements.includes('skin_collector'));

  // Equipping an unlocked skin switches properly; locked skin is ignored
  progress = equipSkin(progress, 'ember');
  assert.equal(progress.equippedSkin, 'ember');
  progress = equipSkin(progress, 'frost');
  assert.equal(progress.equippedSkin, 'ember');

  // Losing resets current streak but keeps bestStreak
  progress = applyLevelLoss(progress);
  assert.equal(progress.currentStreak, 0);
  assert.equal(progress.bestStreak, 3);

  // Clearing Level 10 grants Dragon Legend & Sovereign skin
  progress = applyLevelWin(progress, {
    levelId: 10,
    attemptsUsed: 5,
    maxAttempts: 6,
    hintsUsed: 0,
    elapsedMs: 30000,
    xpReward: 550,
    coinReward: 500,
    beatRival: true,
    openedWithDoubleZero: false,
  }).nextProgress;
  assert.ok(progress.unlockedAchievements.includes('dragon_legend'));
  assert.ok(progress.unlockedAchievements.includes('hidden_no_hint'));
  assert.ok(progress.unlockedSkins.includes('sovereign'));
});

test('AI Dragon Rival solves the exact same secret using the real Hill Climbing algorithm', () => {
  const puzzle = generatePuzzle(LEVELS[8], 777123);
  const comp = runAIRivalForPuzzle(puzzle.secret, puzzle.rivalStartGuess, 4, 18500, true);

  assert.equal(comp.aiResult.solved, true);
  assert.equal(comp.aiResult.secret, puzzle.secret);
  assert.equal(comp.aiResult.finalGuess, puzzle.secret);
  assert.equal(comp.aiResult.startGuess, puzzle.rivalStartGuess);
  assert.equal(comp.playerAttempts, 4);
  assert.equal(
    comp.winner,
    comp.playerAttempts < comp.aiAttempts
      ? 'player'
      : comp.playerAttempts > comp.aiAttempts
        ? 'ai'
        : 'tie',
  );
});

console.log(`\nAll ${passed} Adventure Puzzle & Progression tests passed.`);
