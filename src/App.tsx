import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LEVELS, type LevelConfig } from './game/levels';
import { applyLevelWin, type LevelWinResult } from './game/progression';
import {
  generatePuzzle,
  getTodayDateKey,
  hashDateToSeed,
  type GeneratedPuzzle,
  type RivalComparison,
} from './game/puzzleEngine';
import { usePlayerProgress } from './hooks/usePlayerProgress';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { CollectionScreen } from './screens/CollectionScreen';
import { DefeatScreen } from './screens/DefeatScreen';
import { DuelScreen } from './screens/DuelScreen';
import { GameplayScreen } from './screens/GameplayScreen';
import { SolverLabScreen } from './screens/SolverLabScreen';
import { TitleScreen } from './screens/TitleScreen';
import { VictoryScreen } from './screens/VictoryScreen';
import { WorldMapScreen } from './screens/WorldMapScreen';

type GameScreen =
  | 'title'
  | 'map'
  | 'play'
  | 'duel'
  | 'victory'
  | 'defeat'
  | 'collection'
  | 'lab';

export default function App() {
  const adventure = usePlayerProgress();
  const [screen, setScreen] = useState<GameScreen>('title');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [activeLevel, setActiveLevel] = useState<LevelConfig>(LEVELS[0]);
  const [isDaily, setIsDaily] = useState<boolean>(false);
  const [activePuzzle, setActivePuzzle] = useState<GeneratedPuzzle>(() =>
    generatePuzzle(LEVELS[0]),
  );

  // Victory & Defeat screen snapshots
  const [lastWinResult, setLastWinResult] = useState<LevelWinResult | null>(null);
  const [lastRivalComparison, setLastRivalComparison] = useState<RivalComparison | null>(null);
  const [lastDefeatStats, setLastDefeatStats] = useState<{
    attemptsUsed: number;
    closestFitness: number;
  }>({ attemptsUsed: 0, closestFitness: 0 });

  const launchLevel = (level: LevelConfig, daily = false) => {
    const seed = daily ? hashDateToSeed(getTodayDateKey()) : undefined;
    setActiveLevel(level);
    setIsDaily(daily);
    setActivePuzzle(generatePuzzle(level, seed));
    setLastWinResult(null);
    setLastRivalComparison(null);
    setScreen('play');
  };

  const launchDuel = (level: LevelConfig = LEVELS[8]) => {
    setActiveLevel(level);
    setIsDaily(false);
    setScreen('duel');
  };

  const handlePlayWin = (payload: {
    attemptsUsed: number;
    hintsUsed: number;
    elapsedMs: number;
    openedWithDoubleZero: boolean;
    rivalComparison: RivalComparison;
  }) => {
    const winPayload = {
      levelId: activeLevel.id,
      isDaily,
      dailyDateKey: isDaily ? getTodayDateKey() : undefined,
      attemptsUsed: payload.attemptsUsed,
      maxAttempts: activeLevel.maxAttempts,
      hintsUsed: payload.hintsUsed,
      elapsedMs: payload.elapsedMs,
      xpReward: activeLevel.xpReward,
      coinReward: activeLevel.coinReward,
      beatRival: payload.rivalComparison.winner === 'player',
      openedWithDoubleZero: payload.openedWithDoubleZero,
    };
    const result = applyLevelWin(adventure.progress, winPayload);
    adventure.recordWin(winPayload);
    setLastWinResult(result);
    setLastRivalComparison(payload.rivalComparison);
    setScreen('victory');
  };

  const handlePlayLose = (payload: {
    attemptsUsed: number;
    closestFitness: number;
    rivalComparison: RivalComparison;
  }) => {
    adventure.recordLoss();
    setLastDefeatStats({
      attemptsUsed: payload.attemptsUsed,
      closestFitness: payload.closestFitness,
    });
    setLastRivalComparison(payload.rivalComparison);
    setScreen('defeat');
  };

  const handleDuelFinished = (
    winner: 'player' | 'ai' | 'tie',
    attempts: number,
    elapsedMs: number,
  ) => {
    if (winner === 'player') {
      adventure.recordWin({
        levelId: activeLevel.id,
        isDaily: false,
        attemptsUsed: Math.max(1, attempts),
        maxAttempts: Math.max(6, activeLevel.maxAttempts),
        hintsUsed: 0,
        elapsedMs,
        xpReward: 180,
        coinReward: 140,
        beatRival: true,
        openedWithDoubleZero: false,
      });
    } else if (winner === 'ai') {
      adventure.recordLoss();
    }
  };

  const nextLevel =
    !isDaily && activeLevel.id >= 1 && activeLevel.id < LEVELS.length
      ? LEVELS[activeLevel.id]
      : null;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0C0716] text-[#F8F3EC]">
      <AmbientBackdrop />

      <AnimatePresence mode="wait">
        {screen === 'title' && (
          <motion.div
            key="screen-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <TitleScreen
              equippedSkin={adventure.progress.equippedSkin}
              completedCount={Object.keys(adventure.progress.completedLevels).length}
              coins={adventure.progress.coins}
              unlockedAchievements={adventure.progress.unlockedAchievements.length}
              totalAchievements={12}
              soundEnabled={soundEnabled}
              onToggleSound={() => setSoundEnabled((s) => !s)}
              onPlayAdventure={() => setScreen('map')}
              onStartDuel={() => launchDuel(LEVELS[8])}
              onOpenCollection={() => setScreen('collection')}
              onOpenLab={() => setScreen('lab')}
            />
          </motion.div>
        )}

        {screen === 'map' && (
          <motion.div
            key="screen-map"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <WorldMapScreen
              progress={adventure.progress}
              onBackToTitle={() => setScreen('title')}
              onSelectLevel={launchLevel}
              onStartDuel={launchDuel}
              onOpenCollection={() => setScreen('collection')}
              onOpenChest={() => setScreen('collection')}
            />
          </motion.div>
        )}

        {screen === 'play' && (
          <motion.div
            key="screen-play"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <GameplayScreen
              level={activeLevel}
              isDaily={isDaily}
              puzzle={activePuzzle}
              equippedSkin={adventure.progress.equippedSkin}
              soundEnabled={soundEnabled}
              onBackToMap={() => setScreen('map')}
              onSwitchToDuel={() => launchDuel(activeLevel)}
              onWin={handlePlayWin}
              onLose={handlePlayLose}
            />
          </motion.div>
        )}

        {screen === 'duel' && (
          <motion.div
            key="screen-duel"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <DuelScreen
              level={activeLevel}
              equippedSkin={adventure.progress.equippedSkin}
              soundEnabled={soundEnabled}
              onBack={() => setScreen('map')}
              onDuelFinished={handleDuelFinished}
            />
          </motion.div>
        )}

        {screen === 'victory' && lastWinResult && (
          <motion.div
            key="screen-victory"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <VictoryScreen
              level={activeLevel}
              isDaily={isDaily}
              secretCode={activePuzzle.secret}
              equippedSkin={adventure.progress.equippedSkin}
              winResult={lastWinResult}
              rivalComparison={lastRivalComparison}
              nextLevel={nextLevel}
              onNextLevel={() => {
                if (nextLevel) launchLevel(nextLevel, false);
              }}
              onReplay={() => launchLevel(activeLevel, isDaily)}
              onOpenMap={() => setScreen('map')}
              onViewDuel={() => launchDuel(activeLevel)}
            />
          </motion.div>
        )}

        {screen === 'defeat' && (
          <motion.div
            key="screen-defeat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <DefeatScreen
              level={activeLevel}
              secretCode={activePuzzle.secret}
              equippedSkin={adventure.progress.equippedSkin}
              attemptsUsed={lastDefeatStats.attemptsUsed}
              closestFitness={lastDefeatStats.closestFitness}
              onRetry={() => launchLevel(activeLevel, isDaily)}
              onWatchAI={() => setScreen('lab')}
              onOpenMap={() => setScreen('map')}
            />
          </motion.div>
        )}

        {screen === 'collection' && (
          <motion.div
            key="screen-collection"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <CollectionScreen
              progress={adventure.progress}
              onBack={() => setScreen('map')}
              onBuyOrEquipSkin={adventure.handleBuyOrEquipSkin}
              onOpenChest={adventure.handleOpenChest}
              onResetProgress={adventure.resetProgress}
            />
          </motion.div>
        )}

        {screen === 'lab' && (
          <motion.div
            key="screen-lab"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <SolverLabScreen
              equippedSkin={adventure.progress.equippedSkin}
              onBack={() => setScreen('title')}
              onGrantAchievement={adventure.grantAchievement}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
