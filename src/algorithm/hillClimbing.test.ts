/**
 * Edge-case verification suite for the Hill Climbing algorithm module.
 * Run with: npx tsx src/algorithm/hillClimbing.test.ts
 */

import assert from 'node:assert/strict';
import {
  MAX_POSSIBLE_FITNESS,
  calculateFitness,
  formatCode,
  generateNeighbors,
  getNextStepHint,
  isValidCode,
  runHillClimbing,
  selectBestNeighbor,
  stepHillClimbingOnce,
} from './hillClimbing.ts';

let passed = 0;

function test(name: string, fn: () => void): void {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

test('validates and formats 4-digit codes while preserving leading zeros', () => {
  assert.equal(isValidCode('0000'), true);
  assert.equal(isValidCode('0042'), true);
  assert.equal(isValidCode('9999'), true);
  assert.equal(isValidCode('123'), false);
  assert.equal(isValidCode('12345'), false);
  assert.equal(isValidCode('12a4'), false);
  assert.equal(formatCode(7), '0007');
  assert.equal(formatCode('0091'), '0091');
  assert.throws(() => formatCode(-1));
  assert.throws(() => formatCode(10000));
  assert.throws(() => formatCode('abcd'));
});

test('computes exact L1 sum of absolute digit differences', () => {
  assert.equal(calculateFitness('0000', '0000'), 0);
  assert.equal(calculateFitness('0000', '9999'), MAX_POSSIBLE_FITNESS);
  assert.equal(calculateFitness('9999', '0000'), 36);
  assert.equal(calculateFitness('0123', '0124'), 1);
  assert.equal(calculateFitness('1928', '9182'), 8 + 8 + 6 + 6);
});

test('generates exact valid single-digit neighbors at boundaries and interior', () => {
  const zeroNeighbors = generateNeighbors('0000');
  assert.equal(zeroNeighbors.length, 4);
  assert.deepEqual(
    zeroNeighbors.map((n) => n.code),
    ['1000', '0100', '0010', '0001'],
  );

  const nineNeighbors = generateNeighbors('9999');
  assert.equal(nineNeighbors.length, 4);
  assert.deepEqual(
    nineNeighbors.map((n) => n.code),
    ['8999', '9899', '9989', '9998'],
  );

  const midNeighbors = generateNeighbors('5555');
  assert.equal(midNeighbors.length, 8);
  assert.deepEqual(
    midNeighbors.map((n) => n.code),
    ['4555', '6555', '5455', '5655', '5545', '5565', '5554', '5556'],
  );

  const mixedNeighbors = generateNeighbors('0595');
  assert.equal(mixedNeighbors.length, 6);
});

test('solves secret code 0000 from multiple starting points including 9999', () => {
  const resMax = runHillClimbing('9999', '0000');
  assert.equal(resMax.solved, true);
  assert.equal(resMax.finalGuess, '0000');
  assert.equal(resMax.finalFitness, 0);
  assert.equal(resMax.startingFitness, 36);
  assert.equal(resMax.iterations, 36);
  assert.equal(resMax.terminationReason, 'solved');

  const resMid = runHillClimbing('0309', '0000');
  assert.equal(resMid.solved, true);
  assert.equal(resMid.finalGuess, '0000');
  assert.equal(resMid.iterations, 12);
});

test('solves secret code 9999 from multiple starting points including 0000', () => {
  const resMin = runHillClimbing('0000', '9999');
  assert.equal(resMin.solved, true);
  assert.equal(resMin.finalGuess, '9999');
  assert.equal(resMin.finalFitness, 0);
  assert.equal(resMin.startingFitness, 36);
  assert.equal(resMin.iterations, 36);
  assert.equal(resMin.terminationReason, 'solved');

  const resClose = runHillClimbing('9998', '9999');
  assert.equal(resClose.solved, true);
  assert.equal(resClose.iterations, 1);
});

test('handles already-correct guesses cleanly with zero iterations', () => {
  for (const code of ['0000', '0427', '5555', '9999']) {
    const res = runHillClimbing(code, code);
    assert.equal(res.solved, true);
    assert.equal(res.iterations, 0);
    assert.equal(res.startingFitness, 0);
    assert.equal(res.finalFitness, 0);
    assert.equal(res.terminationReason, 'already_solved');
    assert.equal(res.steps.length, 1);
  }
});

test('preserves deterministic tie-breaking (lowest index, then -1 before +1)', () => {
  // All 4 digits differ from 5555 equally; index 0 with -1 should win.
  const firstSelection = selectBestNeighbor('5555', '0000');
  assert.equal(firstSelection.tiesCount, 4);
  assert.equal(firstSelection.best?.digitIndex, 0);
  assert.equal(firstSelection.best?.delta, -1);
  assert.equal(firstSelection.best?.code, '4555');

  const runA = runHillClimbing('4827', '0091');
  const runB = runHillClimbing('4827', '0091');
  assert.deepEqual(
    runA.steps.map((s) => s.guess),
    runB.steps.map((s) => s.guess),
  );
  assert.deepEqual(
    runA.steps.map((s) => s.fitness),
    runB.steps.map((s) => s.fitness),
  );
});

test('enforces maximum iteration limit and avoids infinite loops', () => {
  const capped = runHillClimbing('0000', '9999', { maxIterations: 5 });
  assert.equal(capped.solved, false);
  assert.equal(capped.iterations, 5);
  assert.equal(capped.terminationReason, 'max_iterations');
  assert.equal(capped.finalFitness, 31);

  const zeroCap = runHillClimbing('0000', '0005', { maxIterations: 0 });
  assert.equal(zeroCap.solved, false);
  assert.equal(zeroCap.iterations, 0);
  assert.equal(zeroCap.terminationReason, 'max_iterations');
});

test('provides accurate next-step hints for active and solved states', () => {
  const hint = getNextStepHint('0500', '0300');
  assert.equal(hint.isSolved, false);
  assert.equal(hint.recommendedNeighbor?.code, '0400');
  assert.equal(hint.recommendedNeighbor?.fitness, 1);
  assert.match(hint.explanation, /0400/);

  const solvedHint = getNextStepHint('0300', '0300');
  assert.equal(solvedHint.isSolved, true);
  assert.equal(solvedHint.recommendedNeighbor, null);
});

test('converges monotonically to fitness 0 across 200 diverse pairs', () => {
  // Deterministic LCG PRNG for reproducible test verification
  let seed = 421987;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed % 10000;
  };

  for (let i = 0; i < 200; i += 1) {
    const start = formatCode(nextRand());
    const secret = formatCode(nextRand());
    const res = runHillClimbing(start, secret);
    assert.equal(res.solved, true, `Failed to solve ${start} -> ${secret}`);
    assert.equal(res.finalGuess, secret);
    assert.equal(res.iterations, res.startingFitness);

    for (let s = 1; s < res.steps.length; s += 1) {
      assert.equal(
        res.steps[s].fitness,
        res.steps[s - 1].fitness - 1,
        `Non-monotonic step at ${s} for ${start} -> ${secret}`,
      );
    }
  }
});

test('stepHillClimbingOnce restarts cleanly after secret changes mid-search', () => {
  const visited = new Set<string>(['5000']);
  const first = stepHillClimbingOnce('5000', '5003', 1, visited);
  assert.equal(first.step?.guess, '5001');
  assert.equal(first.step?.fitness, 2);

  // Secret suddenly changes (Trap the AI) and visited set resets
  const freshVisited = new Set<string>(['5001']);
  const trapped = stepHillClimbingOnce('5001', '0001', 1, freshVisited);
  assert.equal(trapped.step?.guess, '4001');
  assert.equal(trapped.step?.fitness, 4);
});

console.log(`\nAll ${passed} Hill Climbing tests passed.`);
