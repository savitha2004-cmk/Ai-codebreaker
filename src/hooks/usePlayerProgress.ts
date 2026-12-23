import { useCallback, useEffect, useState } from 'react';
import type { DragonSkinId } from '../game/levels';
import {
  applyLevelLoss,
  applyLevelWin,
  createDefaultProgress,
  equipSkin,
  grantLabAchievement,
  loadProgress,
  openTreasureChest,
  purchaseSkin,
  saveProgress,
  type AdventureAchievementId,
  type LevelWinPayload,
  type LevelWinResult,
  type PlayerProgress,
} from '../game/progression';

export function usePlayerProgress() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const recordWin = useCallback((payload: LevelWinPayload): LevelWinResult => {
    let computed!: LevelWinResult;
    setProgress((prev) => {
      computed = applyLevelWin(prev, payload);
      return computed.nextProgress;
    });
    return computed;
  }, []);

  const recordLoss = useCallback(() => {
    setProgress((prev) => applyLevelLoss(prev));
  }, []);

  const grantAchievement = useCallback((id: AdventureAchievementId) => {
    setProgress((prev) => grantLabAchievement(prev, id));
  }, []);

  const handleOpenChest = useCallback((): { bonusCoins: number; bonusXp: number } => {
    let reward = { bonusCoins: 0, bonusXp: 0 };
    setProgress((prev) => {
      const res = openTreasureChest(prev);
      reward = { bonusCoins: res.bonusCoins, bonusXp: res.bonusXp };
      return res.nextProgress;
    });
    return reward;
  }, []);

  const handleBuyOrEquipSkin = useCallback(
    (skinId: DragonSkinId): { ok: boolean; message: string } => {
      let result = { ok: false, message: '' };
      setProgress((prev) => {
        if (prev.unlockedSkins.includes(skinId)) {
          result = { ok: true, message: 'Dragon skin equipped!' };
          return equipSkin(prev, skinId);
        }
        const bought = purchaseSkin(prev, skinId);
        result = bought.ok
          ? { ok: true, message: 'New Dragon skin unlocked & equipped!' }
          : { ok: false, message: bought.reason ?? 'Not enough coins.' };
        return bought.nextProgress;
      });
      return result;
    },
    [],
  );

  const resetProgress = useCallback(() => {
    setProgress(createDefaultProgress());
  }, []);

  return {
    progress,
    recordWin,
    recordLoss,
    grantAchievement,
    handleOpenChest,
    handleBuyOrEquipSkin,
    resetProgress,
  };
}
