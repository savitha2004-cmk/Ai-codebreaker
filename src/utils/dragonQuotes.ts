import type { GameStatus } from '../types/game';

export type DragonMood =
  | 'idle'
  | 'excited'
  | 'booster'
  | 'furious'
  | 'confused'
  | 'celebrating';

export function getDragonMood(
  status: GameStatus,
  boosterActive: boolean,
): DragonMood {
  if (status === 'solved') return 'celebrating';
  if (status === 'trapped') return 'furious';
  if (status === 'max_iterations' || status === 'paused') return 'confused';
  if (boosterActive && (status === 'searching' || status === 'improved')) {
    return 'booster';
  }
  if (status === 'improved' || status === 'searching') return 'excited';
  return 'idle';
}

export function getDragonMessage(
  status: GameStatus,
  currentFitness: number,
  startingFitness: number,
  iteration: number,
  boosterActive: boolean,
): string {
  switch (status) {
    case 'idle':
      return boosterActive
        ? "Booster charged! Let's roast this code!"
        : "Let's roast this code!";
    case 'trapped':
      return 'You changed the vault! The dragon is furious!';
    case 'solved':
      return 'TREASURE UNLOCKED!';
    case 'max_iterations':
      return 'Oops! I hit a dead end!';
    case 'paused':
      return 'Taking a quick breath... ready when you are!';
    case 'improved':
    case 'searching': {
      if (currentFitness === 1) {
        return 'One more move!';
      }
      if (currentFitness <= 3) {
        return 'The vault is trembling!';
      }
      if (boosterActive) {
        return 'Dragon Booster blazing through the digits!';
      }
      const progress =
        startingFitness > 0 ? (startingFitness - currentFitness) / startingFitness : 0;
      if (progress >= 0.5 || iteration % 3 === 0) {
        return 'Hmm... getting warmer!';
      }
      return 'Sniffing every neighboring rune...';
    }
  }
}
