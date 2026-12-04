import { useCallback, useEffect, useRef, useState } from 'react';
import { BossHudOverlay } from './components/BossHudOverlay';
import { BossSelectModal } from './components/BossSelectModal';
import { FailedModal } from './components/FailedModal';
import { GameHud } from './components/GameHud';
import {
  LevelSelectInitialView,
  LevelSelectModal,
} from './components/LevelSelectModal';
import { MainMenu } from './components/MainMenu';
import { MobileControls } from './components/MobileControls';
import { OfflineMissionsModal } from './components/OfflineMissionsModal';
import { PauseModal } from './components/PauseModal';
import { PlayerProfileModal } from './components/PlayerProfileModal';
import { PowerBar } from './components/PowerBar';
import { RewardsModal } from './components/RewardsModal';
import { SettingsModal } from './components/SettingsModal';
import { ShopModal } from './components/ShopModal';
import { StoryModeModal } from './components/StoryModeModal';
import { VictoryModal } from './components/VictoryModal';
import { MusicTrack, soundEngine } from './game/audio';
import { BOSS_DEFS, getBossLevelById, isBossUnlocked } from './game/bosses';
import {
  canClaimDailyToday,
  claimAchievementReward,
  claimDailyReward,
  DEFAULT_UNLOCKED_POWERS,
  equipShopItem,
  getClaimableAchievementsCount,
  getLevelCoins,
  POWER_DEFS,
  POWER_ORDER,
  purchaseShopItem,
  reconcileUnlockedPowers,
  SHOP_ITEMS,
} from './game/economy';
import {
  enterGameMode,
  exitImmersiveMode,
  isFullscreenActive,
  requestScreenWakeLock,
  useViewportOrientation,
} from './game/fullscreen';
import { GravitySceneEngine } from './game/GravitySceneEngine';
import { LEVELS } from './game/levels';
import {
  getMissionsCompletedCount,
  getOfflineMissionById,
  getOfflineMissionByNumber,
  isMissionUnlocked,
  OFFLINE_MISSIONS,
} from './game/offlineMissions';
import { installRotatedTouchScroll } from './game/rotatedTouchScroll';
import {
  computeHighestMissionUnlocked,
  computeHighestStoryUnlocked,
  computeHighestUnlocked,
  DEFAULT_SAVE,
  flushSaveData,
  getCompletedCount,
  getLevelStat,
  getSavedPlayerName,
  getTotalStars,
  loadSaveData,
  recordCompletedLevelEntry,
  setSavedPlayerName,
  writeSaveData,
} from './game/storage';
import {
  getStoryChapterById,
  getStoryChapterByNumber,
  getStoryClearedCount,
  isStoryChapterUnlocked,
  STORY_CHAPTERS,
} from './game/storyMode';
import {
  AchievementDef,
  AvatarPresetId,
  BossId,
  DailyRewardTier,
  FailSummary,
  GamePhase,
  GameSettings,
  GravityDir,
  HudSnapshot,
  OfflineMissionDef,
  PowerId,
  ProfileAvatarMode,
  SaveData,
  ShopCategory,
  ShopItem,
  StoryChapterDef,
  VictorySummary,
} from './game/types';
import { getWorldForLevel } from './game/worlds';

const INITIAL_HUD: HudSnapshot = {
  levelId: LEVELS[0].id,
  levelNumber: LEVELS[0].number,
  levelName: LEVELS[0].name,
  objective: LEVELS[0].objective,
  score: 0,
  crystalsCollected: 0,
  totalCrystals: LEVELS[0].crystals.length,
  coinsCollected: 0,
  totalCoins: getLevelCoins(LEVELS[0]).length,
  sessionCoinsEarned: 0,
  gravity: LEVELS[0].initialGravity,
  elapsedTime: 0,
  deaths: 0,
  shields: 3,
  maxShields: 3,
  switchesActive: 0,
  totalSwitches: LEVELS[0].switches?.length ?? 0,
  portalLocked: Boolean(
    (LEVELS[0].portalUnlockSwitches && LEVELS[0].portalUnlockSwitches.length > 0) ||
      (LEVELS[0].portalRequiredCrystals && LEVELS[0].portalRequiredCrystals > 0),
  ),
  portalStatusNote: null,
  activeCueTitle: null,
  activeCueSubtitle: null,
  boss: null,
  powers: POWER_ORDER.map((id) => ({
    id,
    unlocked: DEFAULT_UNLOCKED_POWERS.includes(id),
    cooldownRemaining: 0,
    cooldownTotal: POWER_DEFS[id].cooldown,
    activeRemaining: 0,
    activeTotal: POWER_DEFS[id].duration,
  })),
  shieldActive: false,
  timeFrozen: false,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GravitySceneEngine | null>(null);
  const [saveData, setSaveData] = useState<SaveData>(() => loadSaveData());
  const saveDataRef = useRef<SaveData>(saveData);
  saveDataRef.current = saveData;

  const viewport = useViewportOrientation(saveData.settings.preferLandscape);
  const [phase, setPhase] = useState<GamePhase>('menu');
  const [activeLevelIndex, setActiveLevelIndex] = useState(0);
  const [activeBossId, setActiveBossId] = useState<BossId | null>(null);
  const activeBossIdRef = useRef<BossId | null>(null);
  activeBossIdRef.current = activeBossId;

  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const activeStoryIdRef = useRef<string | null>(null);
  activeStoryIdRef.current = activeStoryId;

  const [activeMissionId, setActiveMissionId] = useState<string | null>(null);
  const activeMissionIdRef = useRef<string | null>(null);
  activeMissionIdRef.current = activeMissionId;

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [victorySummary, setVictorySummary] = useState<VictorySummary | null>(null);
  const [failSummary, setFailSummary] = useState<FailSummary | null>(null);
  const [showLevels, setShowLevels] = useState(false);
  const [levelsInitialView, setLevelsInitialView] =
    useState<LevelSelectInitialView>('sectors');
  const [showBosses, setShowBosses] = useState(false);
  const [showStory, setShowStory] = useState(false);
  const [showMissions, setShowMissions] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [shopInitialCategory, setShopInitialCategory] = useState<ShopCategory>('skins');
  const [showRewards, setShowRewards] = useState(false);
  const [rewardsInitialTab, setRewardsInitialTab] = useState<'daily' | 'achievements'>('daily');
  const [showSettings, setShowSettings] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [transitionVeil, setTransitionVeil] = useState<{
    title: string;
    worldTitle?: string;
    worldSubtitle?: string;
    uiTextClass?: string;
  } | null>(null);
  const lastLaunchedWorldIdRef = useRef<string | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const autoPausedByPortraitRef = useRef(false);
  const victoryAwardedRef = useRef(false);
  const portraitBlocked = viewport.isPortraitBlocked && saveData.settings.preferLandscape;

  const playerName = getSavedPlayerName(saveData);

  const triggerTransitionVeil = useCallback(
    (
      opts?: {
        title?: string;
        worldTitle?: string;
        worldSubtitle?: string;
        uiTextClass?: string;
        durationMs?: number;
      },
    ) => {
      if (transitionTimerRef.current !== null) {
        clearTimeout(transitionTimerRef.current);
      }
      setTransitionVeil({
        title: opts?.title ?? '',
        worldTitle: opts?.worldTitle,
        worldSubtitle: opts?.worldSubtitle,
        uiTextClass: opts?.uiTextClass,
      });
      transitionTimerRef.current = window.setTimeout(() => {
        setTransitionVeil(null);
        transitionTimerRef.current = null;
      }, opts?.durationMs ?? 280);
    },
    [],
  );

  useEffect(() => {
    const cleanupRotatedScroll = installRotatedTouchScroll();
    return () => {
      cleanupRotatedScroll();
      if (transitionTimerRef.current !== null) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // Automatically flush local save to device storage on close/background/hide (airplane mode safe)
  useEffect(() => {
    const persistNow = () => {
      flushSaveData(saveDataRef.current);
    };
    window.addEventListener('pagehide', persistNow);
    window.addEventListener('beforeunload', persistNow);
    return () => {
      persistNow();
      window.removeEventListener('pagehide', persistNow);
      window.removeEventListener('beforeunload', persistNow);
    };
  }, []);

  // Sync sound engine, graphics quality, and landscape/fullscreen DOM flags with settings
  useEffect(() => {
    soundEngine.setSfxVolume(saveData.settings.sfxVolume);
    soundEngine.setSfxEnabled(saveData.settings.sfxEnabled);
    soundEngine.setMusicVolume(saveData.settings.musicVolume);
    soundEngine.setMusicEnabled(saveData.settings.musicEnabled);
    engineRef.current?.setCameraMode(saveData.settings.cameraMode);
    engineRef.current?.setGraphicsQuality(saveData.settings.graphicsQuality);
    engineRef.current?.setShadowQuality(saveData.settings.shadowQuality);
    engineRef.current?.setRenderScale(saveData.settings.renderScale);
    document.documentElement.dataset.preferLandscape = String(saveData.settings.preferLandscape);
    document.documentElement.dataset.autoFullscreen = String(saveData.settings.autoFullscreen);
  }, [saveData.settings]);

  // Apply selected character skin, armor set, colors, and energy effect live
  useEffect(() => {
    engineRef.current?.setAppearance(saveData.equipped);
  }, [saveData.equipped]);

  // Sync unlocked Special Gravity Powers live
  useEffect(() => {
    engineRef.current?.setUnlockedPowers(saveData.unlockedPowers);
  }, [saveData.unlockedPowers]);

  const handleToggleFullscreen = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    if (viewport.isFullscreen) {
      (window as Window & { __manualFullscreenExit?: boolean }).__manualFullscreenExit = true;
      void exitImmersiveMode();
    } else {
      void enterGameMode(saveData.settings.preferLandscape);
    }
  }, [viewport.isFullscreen, saveData.settings.preferLandscape]);

  const handleVictory = useCallback((summary: VictorySummary) => {
    if (victoryAwardedRef.current) return;
    victoryAwardedRef.current = true;

    const prev = saveDataRef.current;
    const isBossArena = Boolean(summary.isBoss && activeBossIdRef.current);
    const storyChapter =
      summary.isStory || activeStoryIdRef.current
        ? getStoryChapterById(activeStoryIdRef.current ?? summary.levelId)
        : undefined;
    const offlineMission =
      summary.isMission || activeMissionIdRef.current
        ? getOfflineMissionById(activeMissionIdRef.current ?? summary.levelId)
        : undefined;

    const isCampaignSector = !isBossArena && !storyChapter && !offlineMission;
    const isCampaignFinale = isCampaignSector && summary.levelNumber >= LEVELS.length;
    const isMidMilestone = isCampaignSector && summary.levelNumber === 50;

    const newCoinIds = summary.collectedCoinIds.filter(
      (id) => !prev.claimedCoinIds.includes(id),
    );
    const newCrystalIds = summary.collectedCrystalIds.filter(
      (id) => !prev.claimedCrystalIds.includes(id),
    );

    const collectibleCoinsEarned = newCoinIds.length * 15;
    const skippedDuplicateCoins = summary.collectedCoinIds.length - newCoinIds.length;
    const skippedDuplicateCrystals =
      summary.collectedCrystalIds.length - newCrystalIds.length;

    let isNewBest = false;
    let crystalsEarned = newCrystalIds.length;
    let firstClearBonusCoins = 0;
    let completionCoinsEarned = 0;
    let milestoneRewardText: string | null = null;
    let legendaryRewardTitle: string | null = null;
    let duplicateRewardsPrevented =
      skippedDuplicateCoins > 0 || skippedDuplicateCrystals > 0;

    let nextLevelStats = prev.levelStats;
    let nextHighestUnlocked = prev.highestUnlocked;
    let nextStoryStats = prev.storyStats ?? {};
    let nextHighestStoryUnlocked = prev.highestStoryUnlocked ?? 1;
    let nextMissionStats = prev.missionStats ?? {};
    let nextHighestMissionUnlocked = prev.highestMissionUnlocked ?? 3;
    let nextClaimedClearBonuses = prev.claimedClearBonuses;
    let nextClaimedStarRewards = prev.claimedStarRewards;
    let nextBossStats = prev.bossStats;
    let nextDefeatedBossIds = prev.defeatedBossIds;

    let bossRewardTitle: string | null = null;
    let storyChapterTitle: string | null = storyChapter?.title ?? null;
    let missionCategory = offlineMission?.category ?? null;

    if (storyChapter) {
      const prevStory = nextStoryStats[storyChapter.id];
      isNewBest = summary.totalScore > (prevStory?.bestScore ?? 0);
      const alreadyCleared =
        Boolean(prevStory?.completed) || prev.claimedClearBonuses.includes(storyChapter.id);

      firstClearBonusCoins = alreadyCleared ? 0 : storyChapter.firstClearBonusCoins;
      const prevRewardedStars = prev.claimedStarRewards[storyChapter.id] ?? 0;
      const deltaStars = Math.max(0, summary.stars - prevRewardedStars);
      completionCoinsEarned =
        deltaStars * 30 +
        (alreadyCleared ? Math.round(storyChapter.rewardCoins * 0.35) : storyChapter.rewardCoins);
      crystalsEarned += alreadyCleared
        ? Math.max(1, Math.floor(storyChapter.rewardCrystals / 3))
        : storyChapter.rewardCrystals;
      duplicateRewardsPrevented = duplicateRewardsPrevented || alreadyCleared;

      if (!alreadyCleared && storyChapter.number === STORY_CHAPTERS.length) {
        milestoneRewardText =
          'Story Saga Completed! Orbit Stabilized across all 10 Gravity Realms!';
      }

      nextStoryStats = {
        ...nextStoryStats,
        [storyChapter.id]: {
          completed: true,
          bestScore: Math.max(prevStory?.bestScore ?? 0, summary.totalScore),
          bestTime:
            prevStory?.bestTime && prevStory.bestTime > 0
              ? Math.min(prevStory.bestTime, summary.elapsedTime)
              : summary.elapsedTime,
          stars: Math.max(prevStory?.stars ?? 0, summary.stars),
          completions: (prevStory?.completions ?? 0) + 1,
        },
      };
      nextHighestStoryUnlocked = computeHighestStoryUnlocked(
        nextStoryStats,
        Math.max(nextHighestStoryUnlocked, storyChapter.number + 1),
      );
      nextClaimedClearBonuses = alreadyCleared
        ? prev.claimedClearBonuses
        : [...prev.claimedClearBonuses, storyChapter.id];
      nextClaimedStarRewards = {
        ...prev.claimedStarRewards,
        [storyChapter.id]: Math.max(prevRewardedStars, summary.stars),
      };
      storyChapterTitle = storyChapter.title;
    } else if (offlineMission) {
      const prevMission = nextMissionStats[offlineMission.id];
      isNewBest = summary.totalScore > (prevMission?.bestScore ?? 0);
      const alreadyCleared =
        Boolean(prevMission?.completed) || prev.claimedClearBonuses.includes(offlineMission.id);

      firstClearBonusCoins = alreadyCleared ? 0 : offlineMission.firstClearBonusCoins;
      const prevRewardedStars = prev.claimedStarRewards[offlineMission.id] ?? 0;
      const deltaStars = Math.max(0, summary.stars - prevRewardedStars);
      completionCoinsEarned =
        deltaStars * 25 +
        (alreadyCleared
          ? Math.round(offlineMission.rewardCoins * 0.35)
          : offlineMission.rewardCoins);
      crystalsEarned += alreadyCleared
        ? Math.max(1, Math.floor(offlineMission.rewardCrystals / 3))
        : offlineMission.rewardCrystals;
      duplicateRewardsPrevented = duplicateRewardsPrevented || alreadyCleared;

      nextMissionStats = {
        ...nextMissionStats,
        [offlineMission.id]: {
          completed: true,
          bestScore: Math.max(prevMission?.bestScore ?? 0, summary.totalScore),
          bestTime:
            prevMission?.bestTime && prevMission.bestTime > 0
              ? Math.min(prevMission.bestTime, summary.elapsedTime)
              : summary.elapsedTime,
          stars: Math.max(prevMission?.stars ?? 0, summary.stars),
          completions: (prevMission?.completions ?? 0) + 1,
        },
      };
      nextHighestMissionUnlocked = computeHighestMissionUnlocked(
        nextMissionStats,
        Math.max(nextHighestMissionUnlocked, offlineMission.number + 1),
      );
      nextClaimedClearBonuses = alreadyCleared
        ? prev.claimedClearBonuses
        : [...prev.claimedClearBonuses, offlineMission.id];
      nextClaimedStarRewards = {
        ...prev.claimedStarRewards,
        [offlineMission.id]: Math.max(prevRewardedStars, summary.stars),
      };
      missionCategory = offlineMission.category;
    } else if (isBossArena && summary.bossId) {
      const bossDef = BOSS_DEFS.find((b) => b.id === summary.bossId);
      const prevBossStat = prev.bossStats[summary.bossId];
      isNewBest = summary.totalScore > (prevBossStat?.bestScore ?? 0);
      const alreadyDefeated =
        Boolean(prevBossStat?.defeated) || prev.defeatedBossIds.includes(summary.bossId);

      firstClearBonusCoins = !alreadyDefeated && bossDef ? bossDef.firstClearBonusCoins : 0;
      completionCoinsEarned = bossDef ? bossDef.rewardCoins : 250;
      crystalsEarned += !alreadyDefeated && bossDef
        ? bossDef.rewardCrystals
        : bossDef
          ? Math.max(1, Math.floor(bossDef.rewardCrystals / 3))
          : 2;
      duplicateRewardsPrevented = duplicateRewardsPrevented || alreadyDefeated;
      if (bossDef) {
        bossRewardTitle = alreadyDefeated
          ? `${bossDef.uniqueRewardName} (Owned in Hangar Shop)`
          : `${bossDef.uniqueRewardName} Unlocked in Hangar Shop!`;
      }

      nextBossStats = {
        ...prev.bossStats,
        [summary.bossId]: {
          defeated: true,
          bestScore: Math.max(prevBossStat?.bestScore ?? 0, summary.totalScore),
          bestTime:
            prevBossStat?.bestTime && prevBossStat.bestTime > 0
              ? Math.min(prevBossStat.bestTime, summary.elapsedTime)
              : summary.elapsedTime,
          victories: (prevBossStat?.victories ?? 0) + 1,
        },
      };
      nextDefeatedBossIds = prev.defeatedBossIds.includes(summary.bossId)
        ? prev.defeatedBossIds
        : [...prev.defeatedBossIds, summary.bossId];
    } else {
      const prevStat = getLevelStat(prev, summary.levelId);
      isNewBest = summary.totalScore > prevStat.bestScore;
      const alreadyCleared = prev.claimedClearBonuses.includes(summary.levelId);
      firstClearBonusCoins = alreadyCleared ? 0 : 60 + summary.levelNumber * 10;

      const prevRewardedStars = prev.claimedStarRewards[summary.levelId] ?? 0;
      const deltaStars = Math.max(0, summary.stars - prevRewardedStars);
      completionCoinsEarned =
        deltaStars * 25 + newCrystalIds.length * 20 + (alreadyCleared ? 15 : 25);

      if (!alreadyCleared) {
        if (summary.levelNumber === 10) {
          completionCoinsEarned += 150;
          crystalsEarned += 3;
          milestoneRewardText =
            'World 01 Boss Defeated — Futuristic Neon City Unlocked (+150 Coins, +3 Crystals)';
        } else if (summary.levelNumber === 20) {
          completionCoinsEarned += 220;
          crystalsEarned += 4;
          milestoneRewardText =
            'World 02 Boss Shattered — Ancient Gravity Temple Unlocked (+220 Coins, +4 Crystals)';
        } else if (summary.levelNumber === 30) {
          completionCoinsEarned += 300;
          crystalsEarned += 5;
          milestoneRewardText =
            'World 03 Boss Toppled — Frozen Crystal Planet Unlocked (+300 Coins, +5 Crystals)';
        } else if (summary.levelNumber === 40) {
          completionCoinsEarned += 380;
          crystalsEarned += 7;
          milestoneRewardText =
            'World 04 Boss Cleared — Volcanic Lava World Unlocked (+380 Coins, +7 Crystals)';
        } else if (summary.levelNumber === 50) {
          completionCoinsEarned += 500;
          crystalsEarned += 10;
          milestoneRewardText =
            'Omega Sanctum Conquered! Sectors 51–100 Advanced Worlds Unlocked (+500 Coins, +10 Crystals)';
        } else if (summary.levelNumber === 60) {
          completionCoinsEarned += 250;
          crystalsEarned += 5;
          milestoneRewardText =
            'World 06 Dreadnought Destroyed — Dark Dimension Unlocked (+250 Bonus Coins, +5 Crystals)';
        } else if (summary.levelNumber === 70) {
          completionCoinsEarned += 350;
          crystalsEarned += 7;
          milestoneRewardText =
            'World 07 Singularity Conquered — Alien Hive World Unlocked (+350 Bonus Coins, +7 Crystals)';
        } else if (summary.levelNumber === 80) {
          completionCoinsEarned += 450;
          crystalsEarned += 9;
          milestoneRewardText =
            'World 08 Xeno Queen Defeated — Cybernetic World Unlocked (+450 Bonus Coins, +9 Crystals)';
        } else if (summary.levelNumber === 90) {
          completionCoinsEarned += 600;
          crystalsEarned += 12;
          milestoneRewardText =
            'World 09 Nexus Architect Vanquished — Cosmic Legendary Dimension Unlocked (+600 Coins, +12 Crystals)';
        } else if (summary.levelNumber === 95) {
          completionCoinsEarned += 500;
          crystalsEarned += 10;
          milestoneRewardText =
            'Celestial Warden Defeated (+500 Bonus Coins, +10 Crystals)';
        } else if (summary.levelNumber === 99) {
          completionCoinsEarned += 750;
          crystalsEarned += 15;
          milestoneRewardText =
            'Chronos Emperor Shattered — Sector 100 Final Gate Unsealed (+750 Coins, +15 Crystals)';
        } else if (summary.isMiniBoss) {
          const miniBonus = 80 + summary.levelNumber * 2;
          const miniCry = Math.max(2, Math.round(summary.levelNumber / 20) + 1);
          completionCoinsEarned += miniBonus;
          crystalsEarned += miniCry;
          milestoneRewardText = `Sector ${String(summary.levelNumber).padStart(2, '0')} Mini-Boss Vanquished (+${miniBonus} Bonus Coins, +${miniCry} Crystals)`;
        }
      }

      if (isCampaignFinale) {
        crystalsEarned += alreadyCleared ? 5 : 25;
        if (!alreadyCleared) {
          completionCoinsEarned += 1500;
          legendaryRewardTitle =
            'Aetherion Sovereign Suit & Celestial Ascendancy Aura Unlocked (+1,500 Coins, +25 Crystals)';
        } else {
          legendaryRewardTitle =
            'Aetherion Sovereign Suit & Celestial Ascendancy Aura';
        }
      }
      duplicateRewardsPrevented = duplicateRewardsPrevented || alreadyCleared;

      nextLevelStats = {
        ...prev.levelStats,
        [summary.levelId]: {
          completed: true,
          bestScore: Math.max(prevStat.bestScore, summary.totalScore),
          bestCrystals: Math.max(prevStat.bestCrystals, summary.crystalsCollected),
          bestTime:
            prevStat.bestTime > 0
              ? Math.min(prevStat.bestTime, summary.elapsedTime)
              : summary.elapsedTime,
          stars: Math.max(prevStat.stars, summary.stars),
        },
      };
      nextHighestUnlocked = computeHighestUnlocked(
        nextLevelStats,
        Math.max(prev.highestUnlocked, summary.levelNumber + 1),
      );
      nextClaimedClearBonuses = alreadyCleared
        ? prev.claimedClearBonuses
        : [...prev.claimedClearBonuses, summary.levelId];
      nextClaimedStarRewards = {
        ...prev.claimedStarRewards,
        [summary.levelId]: Math.max(prevRewardedStars, summary.stars),
      };
    }

    const coinsEarned =
      collectibleCoinsEarned + firstClearBonusCoins + completionCoinsEarned;

    const mergedGravityDirs = Array.from(
      new Set([...prev.stats.usedGravityDirs, ...summary.usedGravityDirs]),
    );

    const nextRecentCompleted = recordCompletedLevelEntry(prev.recentCompletedLevels, {
      levelId: summary.levelId,
      levelNumber: summary.levelNumber,
      levelName: summary.levelName,
      stars: summary.stars,
      clearTime: summary.elapsedTime,
      ...(isBossArena ? { isBoss: true } : {}),
      ...(storyChapter ? { isStory: true } : {}),
      ...(offlineMission ? { isMission: true } : {}),
      completedAtMs: Date.now(),
    });

    const draftSave: SaveData = {
      ...prev,
      coins: prev.coins + coinsEarned,
      crystals: prev.crystals + crystalsEarned,
      highestUnlocked: nextHighestUnlocked,
      highestStoryUnlocked: nextHighestStoryUnlocked,
      highestMissionUnlocked: nextHighestMissionUnlocked,
      levelStats: nextLevelStats,
      bossStats: nextBossStats,
      storyStats: nextStoryStats,
      missionStats: nextMissionStats,
      defeatedBossIds: nextDefeatedBossIds,
      claimedClearBonuses: nextClaimedClearBonuses,
      claimedStarRewards: nextClaimedStarRewards,
      claimedCoinIds:
        newCoinIds.length > 0
          ? [...prev.claimedCoinIds, ...newCoinIds]
          : prev.claimedCoinIds,
      claimedCrystalIds:
        newCrystalIds.length > 0
          ? [...prev.claimedCrystalIds, ...newCrystalIds]
          : prev.claimedCrystalIds,
      stats: {
        totalCoinsCollected: prev.stats.totalCoinsCollected + newCoinIds.length,
        totalCoinsEarned: prev.stats.totalCoinsEarned + coinsEarned,
        totalCrystalsCollected:
          prev.stats.totalCrystalsCollected + newCrystalIds.length,
        totalGravityShifts: prev.stats.totalGravityShifts + summary.gravityShiftsUsed,
        zeroDeathClears:
          prev.stats.zeroDeathClears + (summary.deaths === 0 ? 1 : 0),
        usedGravityDirs: mergedGravityDirs,
        totalPlayTimeSec:
          (prev.stats.totalPlayTimeSec ?? 0) + Math.max(0, Math.round(summary.elapsedTime)),
      },
      recentCompletedLevels: nextRecentCompleted,
    };

    const reconciled = reconcileUnlockedPowers(draftSave);
    const updated: SaveData = {
      ...draftSave,
      unlockedPowers: reconciled.unlockedPowers,
      ownedItemIds: reconciled.ownedItemIds,
    };

    const prevClaimable = getClaimableAchievementsCount(prev);
    const nextClaimable = getClaimableAchievementsCount(updated);
    const newlyUnlockedAchievements = Math.max(0, nextClaimable - prevClaimable);

    writeSaveData(updated);
    saveDataRef.current = updated;
    setSaveData(updated);

    if (newlyUnlockedAchievements > 0) {
      window.setTimeout(() => {
        soundEngine.playAchievementUnlock();
      }, 280);
    }

    setVictorySummary({
      ...summary,
      isBossArena,
      isStory: Boolean(storyChapter),
      storyChapterTitle,
      isMission: Boolean(offlineMission),
      missionCategory,
      isMidMilestone,
      isCampaignFinale,
      bossRewardTitle,
      legendaryRewardTitle,
      milestoneRewardText,
      isNewBest,
      coinsEarned,
      crystalsEarned,
      firstClearBonusCoins,
      collectibleCoinsEarned,
      completionCoinsEarned,
      duplicateRewardsPrevented,
      newlyUnlockedAchievements,
      newlyUnlockedPowers: reconciled.newlyUnlocked,
    });
    setFailSummary(null);
    setPhase('victory');
  }, []);

  const handleFailed = useCallback((summary: FailSummary) => {
    const attemptSec = Math.max(0, Math.round(summary.elapsedTime));
    if (attemptSec > 0) {
      const prev = saveDataRef.current;
      const updated: SaveData = {
        ...prev,
        stats: {
          ...prev.stats,
          totalPlayTimeSec: (prev.stats.totalPlayTimeSec ?? 0) + attemptSec,
        },
      };
      writeSaveData(updated);
      saveDataRef.current = updated;
      setSaveData(updated);
    }
    setVictorySummary(null);
    setFailSummary(summary);
    setPhase('failed');
  }, []);

  const closeAllModals = useCallback(() => {
    setShowLevels(false);
    setShowBosses(false);
    setShowStory(false);
    setShowMissions(false);
    setShowShop(false);
    setShowRewards(false);
    setShowSettings(false);
    setShowProfile(false);
  }, []);

  const launchLevel = useCallback(
    (levelIndex: number) => {
      const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, levelIndex));
      const level = LEVELS[safeIdx] ?? LEVELS[0];
      soundEngine.unlock();
      soundEngine.playUiClick();

      if (saveData.settings.autoFullscreen) {
        void enterGameMode(saveData.settings.preferLandscape);
      } else {
        void requestScreenWakeLock();
      }

      victoryAwardedRef.current = false;
      autoPausedByPortraitRef.current = false;
      activeBossIdRef.current = null;
      activeStoryIdRef.current = null;
      activeMissionIdRef.current = null;
      setActiveBossId(null);
      setActiveStoryId(null);
      setActiveMissionId(null);
      setActiveLevelIndex(safeIdx);
      setVictorySummary(null);
      setFailSummary(null);
      closeAllModals();

      const world = getWorldForLevel(level.number, level.id);
      const isNewWorld = lastLaunchedWorldIdRef.current !== world.id;
      lastLaunchedWorldIdRef.current = world.id;
      engineRef.current?.loadLevel(level, false);
      triggerTransitionVeil({
        title: `SECTOR ${String(level.number).padStart(2, '0')} · ${level.name.toUpperCase()}`,
        worldTitle: `WORLD ${String(world.number).padStart(2, '0')} · ${world.name.toUpperCase()}`,
        worldSubtitle: isNewWorld ? world.subtitle : undefined,
        uiTextClass: world.uiTextClass,
        durationMs: isNewWorld ? 720 : 320,
      });
      engineRef.current?.setPhase('playing');
      setPhase('playing');
    },
    [
      saveData.settings.autoFullscreen,
      saveData.settings.preferLandscape,
      triggerTransitionVeil,
      closeAllModals,
    ],
  );

  const launchStoryChapter = useCallback(
    (chapter: StoryChapterDef) => {
      soundEngine.unlock();
      soundEngine.playUiClick();

      if (saveData.settings.autoFullscreen) {
        void enterGameMode(saveData.settings.preferLandscape);
      } else {
        void requestScreenWakeLock();
      }

      victoryAwardedRef.current = false;
      autoPausedByPortraitRef.current = false;
      activeBossIdRef.current = null;
      activeStoryIdRef.current = chapter.id;
      activeMissionIdRef.current = null;
      setActiveBossId(null);
      setActiveStoryId(chapter.id);
      setActiveMissionId(null);
      setVictorySummary(null);
      setFailSummary(null);
      closeAllModals();

      const world = getWorldForLevel(chapter.worldNumber, chapter.id);
      lastLaunchedWorldIdRef.current = world.id;
      engineRef.current?.loadLevel(chapter.level, false);
      triggerTransitionVeil({
        title: `${chapter.chapterCode} · ${chapter.title.toUpperCase()}`,
        worldTitle: `WORLD ${String(world.number).padStart(2, '0')} · ${world.name.toUpperCase()}`,
        worldSubtitle: chapter.subtitle,
        uiTextClass: world.uiTextClass,
        durationMs: 700,
      });
      engineRef.current?.setPhase('playing');
      setPhase('playing');
    },
    [
      saveData.settings.autoFullscreen,
      saveData.settings.preferLandscape,
      triggerTransitionVeil,
      closeAllModals,
    ],
  );

  const launchOfflineMission = useCallback(
    (mission: OfflineMissionDef) => {
      soundEngine.unlock();
      soundEngine.playUiClick();

      if (saveData.settings.autoFullscreen) {
        void enterGameMode(saveData.settings.preferLandscape);
      } else {
        void requestScreenWakeLock();
      }

      victoryAwardedRef.current = false;
      autoPausedByPortraitRef.current = false;
      activeBossIdRef.current = null;
      activeStoryIdRef.current = null;
      activeMissionIdRef.current = mission.id;
      setActiveBossId(null);
      setActiveStoryId(null);
      setActiveMissionId(mission.id);
      setVictorySummary(null);
      setFailSummary(null);
      closeAllModals();

      const world = getWorldForLevel(mission.worldNumber, mission.id);
      lastLaunchedWorldIdRef.current = world.id;
      engineRef.current?.loadLevel(mission.level, false);
      triggerTransitionVeil({
        title: `MISSION ${String(mission.number).padStart(2, '0')} · ${mission.title.toUpperCase()}`,
        worldTitle: `WORLD ${String(world.number).padStart(2, '0')} · ${world.name.toUpperCase()}`,
        worldSubtitle: `${mission.category} · ${mission.difficulty}`,
        uiTextClass: world.uiTextClass,
        durationMs: 620,
      });
      engineRef.current?.setPhase('playing');
      setPhase('playing');
    },
    [
      saveData.settings.autoFullscreen,
      saveData.settings.preferLandscape,
      triggerTransitionVeil,
      closeAllModals,
    ],
  );

  const launchBossLevel = useCallback(
    (bossId: BossId) => {
      const level = getBossLevelById(bossId);
      if (!level) return;
      soundEngine.unlock();
      soundEngine.playUiClick();

      if (saveData.settings.autoFullscreen) {
        void enterGameMode(saveData.settings.preferLandscape);
      } else {
        void requestScreenWakeLock();
      }

      victoryAwardedRef.current = false;
      autoPausedByPortraitRef.current = false;
      activeBossIdRef.current = bossId;
      activeStoryIdRef.current = null;
      activeMissionIdRef.current = null;
      setActiveBossId(bossId);
      setActiveStoryId(null);
      setActiveMissionId(null);
      setVictorySummary(null);
      setFailSummary(null);
      closeAllModals();

      const world = getWorldForLevel(level.number, level.id);
      lastLaunchedWorldIdRef.current = world.id;
      engineRef.current?.loadLevel(level, false);
      triggerTransitionVeil({
        title: `BOSS ARENA · ${level.boss?.name ?? level.name.toUpperCase()}`,
        worldTitle: `WORLD ${String(world.number).padStart(2, '0')} · ${world.name.toUpperCase()}`,
        worldSubtitle: world.subtitle,
        uiTextClass: world.uiTextClass,
        durationMs: 650,
      });
      engineRef.current?.setPhase('playing');
      setPhase('playing');
    },
    [
      saveData.settings.autoFullscreen,
      saveData.settings.preferLandscape,
      triggerTransitionVeil,
      closeAllModals,
    ],
  );

  const handleRestart = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    if (saveData.settings.autoFullscreen) {
      void enterGameMode(saveData.settings.preferLandscape);
    }
    victoryAwardedRef.current = false;
    autoPausedByPortraitRef.current = false;
    setVictorySummary(null);
    setFailSummary(null);
    triggerTransitionVeil();
    engineRef.current?.resetLevelState(false);
    engineRef.current?.setPhase('playing');
    setPhase('playing');
  }, [saveData.settings.autoFullscreen, saveData.settings.preferLandscape, triggerTransitionVeil]);

  const handlePause = useCallback(() => {
    soundEngine.playUiClick();
    autoPausedByPortraitRef.current = false;
    engineRef.current?.setPhase('paused');
    setPhase('paused');
  }, []);

  const handleResume = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    if (saveData.settings.autoFullscreen) {
      void enterGameMode(saveData.settings.preferLandscape);
    } else {
      void requestScreenWakeLock();
    }
    autoPausedByPortraitRef.current = false;
    engineRef.current?.setPhase('playing');
    setPhase('playing');
  }, [saveData.settings.autoFullscreen, saveData.settings.preferLandscape]);

  const handleMainMenu = useCallback(() => {
    soundEngine.playUiClick();
    victoryAwardedRef.current = false;
    activeBossIdRef.current = null;
    activeStoryIdRef.current = null;
    activeMissionIdRef.current = null;
    setActiveBossId(null);
    setActiveStoryId(null);
    setActiveMissionId(null);
    setVictorySummary(null);
    setFailSummary(null);
    closeAllModals();
    triggerTransitionVeil();
    engineRef.current?.loadLevel(LEVELS[0], true);
    engineRef.current?.setPhase('menu');
    setPhase('menu');
  }, [triggerTransitionVeil, closeAllModals]);

  const handleJoystickMove = useCallback((x: number, y: number) => {
    engineRef.current?.setJoystick(x, y);
  }, []);

  const handleShiftGravity = useCallback((dir: GravityDir) => {
    engineRef.current?.shiftGravity(dir);
  }, []);

  const handleJump = useCallback(() => {
    engineRef.current?.triggerJump();
  }, []);

  const handleTriggerPower = useCallback((id: PowerId) => {
    engineRef.current?.triggerPower(id);
  }, []);

  const callbacksRef = useRef({
    onHudUpdate: setHud,
    onVictory: handleVictory,
    onFailed: handleFailed,
    onPauseRequest: handlePause,
    onRestartRequest: handleRestart,
    onContextLost: setContextLost,
  });

  callbacksRef.current = {
    onHudUpdate: setHud,
    onVictory: handleVictory,
    onFailed: handleFailed,
    onPauseRequest: handlePause,
    onRestartRequest: handleRestart,
    onContextLost: setContextLost,
  };

  // Mount Three.js engine once in isolated container
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const engine = new GravitySceneEngine(mount, {
      onHudUpdate: (snap) => callbacksRef.current.onHudUpdate(snap),
      onVictory: (sum) => callbacksRef.current.onVictory(sum),
      onFailed: (sum) => callbacksRef.current.onFailed(sum),
      onPauseRequest: () => callbacksRef.current.onPauseRequest(),
      onRestartRequest: () => callbacksRef.current.onRestartRequest(),
      onContextLost: (lost) => callbacksRef.current.onContextLost(lost),
    });

    engine.setCameraMode(saveData.settings.cameraMode);
    engine.setGraphicsQuality(saveData.settings.graphicsQuality);
    engine.setShadowQuality(saveData.settings.shadowQuality);
    engine.setRenderScale(saveData.settings.renderScale);
    engine.setAppearance(saveData.equipped);
    engine.setUnlockedPowers(saveData.unlockedPowers);
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const continueIndex = Math.max(
    0,
    Math.min(LEVELS.length - 1, saveData.highestUnlocked - 1),
  );
  const continueLevel = LEVELS[continueIndex] ?? LEVELS[0];

  // Unlock Web Audio and keep WakeLock active on user interaction
  useEffect(() => {
    const onPointerUp = () => {
      soundEngine.unlock();
      if (isFullscreenActive() || phase === 'playing') {
        void requestScreenWakeLock();
      }
    };
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    return () => window.removeEventListener('pointerup', onPointerUp);
  }, [phase]);

  // Auto-pause on visibilitychange (tab/app switch), flush save, and suspend/resume audio
  useEffect(() => {
    const onVisibilityChange = () => {
      soundEngine.setAppHidden(document.hidden);
      if (document.hidden) {
        flushSaveData(saveDataRef.current);
        if (phase === 'playing') {
          autoPausedByPortraitRef.current = false;
          engineRef.current?.setPhase('paused');
          setPhase('paused');
        }
      } else if (saveData.settings.autoFullscreen || phase === 'playing') {
        void requestScreenWakeLock();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [phase, saveData.settings.autoFullscreen]);

  // Pause game while in portrait orientation and resume automatically when rotated back to landscape
  useEffect(() => {
    (window as Window & { gamePaused?: boolean }).gamePaused =
      portraitBlocked || phase === 'paused';
    if (portraitBlocked && phase === 'playing') {
      autoPausedByPortraitRef.current = true;
      engineRef.current?.setPhase('paused');
      setPhase('paused');
    } else if (!portraitBlocked && autoPausedByPortraitRef.current) {
      autoPausedByPortraitRef.current = false;
      if (!document.hidden && phase === 'paused') {
        engineRef.current?.setPhase('playing');
        setPhase('playing');
      }
    }
  }, [portraitBlocked, phase]);

  const anyModalOpen =
    showLevels ||
    showBosses ||
    showStory ||
    showMissions ||
    showShop ||
    showRewards ||
    showSettings ||
    showProfile;

  // Suspend background WebGL rendering while fullscreen modals are open
  useEffect(() => {
    engineRef.current?.setRenderSuspended(anyModalOpen);
  }, [anyModalOpen]);

  // Route adaptive background music track across menu, gameplay, boss battles, and victory
  useEffect(() => {
    let track: MusicTrack = 'menu';
    if (phase === 'victory') {
      track = 'victory';
    } else if (phase === 'failed') {
      track = 'silent';
    } else if (phase === 'playing' || phase === 'paused') {
      track = activeBossId || LEVELS[activeLevelIndex]?.boss ? 'boss' : 'gameplay';
    } else {
      track = 'menu';
    }
    const mutedOrFiltered = phase === 'paused' || anyModalOpen || portraitBlocked;
    soundEngine.setMusicTrack(track, mutedOrFiltered);
  }, [phase, activeBossId, activeLevelIndex, anyModalOpen, portraitBlocked]);

  // Keyboard shortcuts for Menu / Pause / Modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (portraitBlocked) return;
      if (anyModalOpen) {
        if (e.code === 'Escape') {
          e.preventDefault();
          closeAllModals();
        }
        return;
      }
      if (phase === 'menu') {
        const activeTag = document.activeElement?.tagName;
        if (
          activeTag === 'BUTTON' ||
          activeTag === 'INPUT' ||
          activeTag === 'A' ||
          document.activeElement?.getAttribute('role') === 'button'
        ) {
          return;
        }
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          launchLevel(continueIndex);
        }
      } else if (phase === 'paused') {
        if (e.code === 'Escape') {
          e.preventDefault();
          handleResume();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phase,
    anyModalOpen,
    launchLevel,
    continueIndex,
    handleResume,
    portraitBlocked,
    closeAllModals,
  ]);

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    setSaveData((prev) => {
      const next: SaveData = {
        ...prev,
        settings: { ...prev.settings, ...patch },
      };
      writeSaveData(next);
      return next;
    });
  }, []);

  const resetProgress = () => {
    soundEngine.playUiClick();
    const fresh = structuredClone(DEFAULT_SAVE);
    fresh.settings = { ...saveData.settings };
    writeSaveData(fresh);
    saveDataRef.current = fresh;
    setSaveData(fresh);
  };

  const toggleMute = useCallback(() => {
    const curSettings = saveDataRef.current.settings;
    const currentlyOn = curSettings.sfxEnabled || curSettings.musicEnabled;
    const nextEnabled = !currentlyOn;
    updateSettings({
      sfxEnabled: nextEnabled,
      musicEnabled: nextEnabled,
      ...(nextEnabled && curSettings.sfxVolume <= 0.01 ? { sfxVolume: 0.75 } : {}),
      ...(nextEnabled && curSettings.musicVolume <= 0.01 ? { musicVolume: 0.45 } : {}),
    });
  }, [updateSettings]);

  const handleSkipBossIntro = useCallback(() => {
    engineRef.current?.skipBossIntro();
  }, []);

  const handlePurchaseItem = (item: ShopItem): { ok: boolean; reason?: string } => {
    soundEngine.unlock();
    const res = purchaseShopItem(saveDataRef.current, item);
    if (!res.ok) {
      return { ok: false, reason: res.reason };
    }
    soundEngine.playPurchase();
    writeSaveData(res.updated);
    saveDataRef.current = res.updated;
    setSaveData(res.updated);
    return { ok: true };
  };

  const handleEquipItem = (item: ShopItem): void => {
    soundEngine.unlock();
    const updated = equipShopItem(saveDataRef.current, item);
    soundEngine.playEquip();
    writeSaveData(updated);
    saveDataRef.current = updated;
    setSaveData(updated);
  };

  const handleSaveProfileEdit = (payload: {
    nickname: string;
    avatarMode: ProfileAvatarMode;
    avatarPresetId: AvatarPresetId;
  }) => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    const withName = setSavedPlayerName(saveDataRef.current, payload.nickname);
    const updatedSave: SaveData = {
      ...withName,
      profilePrefs: {
        avatarMode: payload.avatarMode,
        avatarPresetId: payload.avatarPresetId,
        nicknameCustomized: true,
      },
    };
    writeSaveData(updatedSave);
    saveDataRef.current = updatedSave;
    setSaveData(updatedSave);
  };

  const handleClaimDaily = (): DailyRewardTier | null => {
    soundEngine.unlock();
    const res = claimDailyReward(saveDataRef.current);
    if (!res) return null;
    soundEngine.playRewardClaim();
    writeSaveData(res.updated);
    saveDataRef.current = res.updated;
    setSaveData(res.updated);
    return res.claimed;
  };

  const handleClaimAchievement = (achId: string): AchievementDef | null => {
    soundEngine.unlock();
    const res = claimAchievementReward(saveDataRef.current, achId);
    if (!res) return null;
    soundEngine.playRewardClaim();
    writeSaveData(res.updated);
    saveDataRef.current = res.updated;
    setSaveData(res.updated);
    return res.achievement;
  };

  const showTouchControls =
    phase === 'playing' && saveData.settings.touchControls !== 'off';

  const currentStoryChapter = activeStoryId
    ? getStoryChapterById(activeStoryId)
    : undefined;
  const currentOfflineMission = activeMissionId
    ? getOfflineMissionById(activeMissionId)
    : undefined;
  const currentLevel =
    currentStoryChapter?.level ??
    currentOfflineMission?.level ??
    (activeBossId ? getBossLevelById(activeBossId) : null) ??
    LEVELS[activeLevelIndex] ??
    LEVELS[0];

  const totalStars = getTotalStars(saveData);
  const completedCount = getCompletedCount(saveData);
  const storyClearedCount = getStoryClearedCount(saveData);
  const missionsCompletedCount = getMissionsCompletedCount(saveData);
  const equippedSkinName =
    SHOP_ITEMS.find((i) => i.skinId === saveData.equipped.skinId)?.name ??
    'Aegis Vanguard';
  const dailyAvailable = canClaimDailyToday(saveData);
  const claimableRewardsCount =
    (dailyAvailable ? 1 : 0) + getClaimableAchievementsCount(saveData);

  const nextBossForVictory =
    victorySummary?.isBossArena && victorySummary.bossId
      ? (() => {
          const idx = BOSS_DEFS.findIndex((b) => b.id === victorySummary.bossId);
          const candidate = idx >= 0 ? BOSS_DEFS[idx + 1] : undefined;
          return candidate && isBossUnlocked(saveData, candidate) ? candidate : null;
        })()
      : null;

  const nextStoryForVictory =
    victorySummary?.isStory
      ? (() => {
          const nextNum = victorySummary.levelNumber + 1;
          const candidate = getStoryChapterByNumber(nextNum);
          return candidate && isStoryChapterUnlocked(saveData, nextNum) ? candidate : null;
        })()
      : null;

  const nextMissionForVictory =
    victorySummary?.isMission
      ? (() => {
          const nextNum = victorySummary.levelNumber + 1;
          const candidate = getOfflineMissionByNumber(nextNum);
          return candidate && isMissionUnlocked(saveData, nextNum) ? candidate : null;
        })()
      : null;

  const victoryStoryOutroLines = victorySummary?.isStory
    ? getStoryChapterById(victorySummary.levelId)?.outroDialogue
    : undefined;

  const hasNextLevelForVictory = victorySummary?.isBossArena
    ? Boolean(nextBossForVictory)
    : victorySummary?.isStory
      ? Boolean(nextStoryForVictory)
      : victorySummary?.isMission
        ? Boolean(nextMissionForVictory)
        : activeLevelIndex + 1 < LEVELS.length;

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden bg-[#060a12] select-none overscroll-none touch-manipulation">
      {/* Isolated 100% Fullscreen WebGL Viewport Container */}
      <div
        ref={mountRef}
        className="fixed inset-0 w-full h-full z-0 overscroll-none touch-none"
      />

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 safe-area-screen flex items-center justify-center bg-[#060a12] text-center">
          <div className="max-w-sm bg-[#0b1322] border border-slate-700 rounded-xl p-6">
            <h2 className="font-display font-bold text-lg text-slate-100">
              Graphics Context Paused
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Your device temporarily suspended WebGL rendering. Reload or return to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 px-5 py-2.5 rounded-lg bg-cyan-500 text-slate-950 font-display font-bold text-sm cursor-pointer"
            >
              Reload Game
            </button>
          </div>
        </div>
      )}

      {/* Main Menu */}
      {phase === 'menu' && !anyModalOpen && (
        <MainMenu
          coins={saveData.coins}
          crystals={saveData.crystals}
          totalStars={totalStars}
          completedCount={completedCount}
          storyClearedCount={storyClearedCount}
          missionsCompletedCount={missionsCompletedCount}
          continueLevelNumber={continueLevel.number}
          continueLevelName={continueLevel.name}
          equippedSkinName={equippedSkinName}
          equippedSkinId={saveData.equipped.skinId}
          playerDisplayName={playerName}
          avatarMode={saveData.profilePrefs?.avatarMode ?? 'suit'}
          avatarPresetId={saveData.profilePrefs?.avatarPresetId ?? 'vanguard-crest'}
          claimableRewardsCount={claimableRewardsCount}
          dailyAvailable={dailyAvailable}
          defeatedBossCount={
            BOSS_DEFS.filter((b) =>
              Boolean(
                saveData.bossStats[b.id]?.defeated || saveData.defeatedBossIds.includes(b.id),
              ),
            ).length
          }
          audioEnabled={saveData.settings.sfxEnabled || saveData.settings.musicEnabled}
          viewport={viewport}
          onPlay={() => launchLevel(continueIndex)}
          onOpenProfile={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setShowProfile(true);
          }}
          onOpenLevels={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setLevelsInitialView('sectors');
            setShowLevels(true);
          }}
          onOpenWorlds={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setLevelsInitialView('worlds');
            setShowLevels(true);
          }}
          onOpenProgressMap={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setLevelsInitialView('map');
            setShowLevels(true);
          }}
          onOpenStory={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setShowStory(true);
          }}
          onOpenMissions={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setShowMissions(true);
          }}
          onOpenCharacters={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setShopInitialCategory('skins');
            setShowShop(true);
          }}
          onOpenShop={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setShopInitialCategory('armor');
            setShowShop(true);
          }}
          onOpenAchievements={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setRewardsInitialTab('achievements');
            setShowRewards(true);
          }}
          onOpenDailyRewards={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setRewardsInitialTab('daily');
            setShowRewards(true);
          }}
          onOpenBosses={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setShowBosses(true);
          }}
          onOpenSettings={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setShowSettings(true);
          }}
          onToggleMute={toggleMute}
          onToggleFullscreen={handleToggleFullscreen}
        />
      )}

      {/* Active Gameplay HUD, Boss Bar, Special Powers & Controls */}
      {phase === 'playing' && (
        <>
          <GameHud
            hud={hud}
            coins={saveData.coins}
            audioEnabled={saveData.settings.sfxEnabled || saveData.settings.musicEnabled}
            viewport={viewport}
            onPause={handlePause}
            onRestart={handleRestart}
            onToggleMute={toggleMute}
            onToggleFullscreen={handleToggleFullscreen}
          />
          <BossHudOverlay
            boss={hud.boss}
            playerHp={hud.shields}
            playerMaxHp={hud.maxShields}
            shieldActive={hud.shieldActive}
            timeFrozen={hud.timeFrozen}
            viewport={viewport}
            onSkipIntro={handleSkipBossIntro}
          />
          <PowerBar
            powers={hud.powers}
            viewport={viewport}
            introBlocking={Boolean(hud.boss?.introActive)}
            onTriggerPower={handleTriggerPower}
          />
          <MobileControls
            activeGravity={hud.gravity}
            sensitivity={saveData.settings.joystickSensitivity}
            visible={showTouchControls}
            viewport={viewport}
            onJoystickMove={handleJoystickMove}
            onShiftGravity={handleShiftGravity}
            onJump={handleJump}
          />
        </>
      )}

      {/* Pause, Victory, Failed & Sub-Modals */}
      {phase === 'paused' && !anyModalOpen && (
        <PauseModal
          levelNumber={currentLevel.number}
          levelName={currentLevel.name}
          isBoss={Boolean(activeBossId)}
          isStory={Boolean(activeStoryId)}
          isMission={Boolean(activeMissionId)}
          onResume={handleResume}
          onRestart={handleRestart}
          onOpenLevels={() => {
            soundEngine.playUiClick();
            if (activeBossId) {
              setShowBosses(true);
            } else if (activeStoryId) {
              setShowStory(true);
            } else if (activeMissionId) {
              setShowMissions(true);
            } else {
              setShowLevels(true);
            }
          }}
          onOpenSettings={() => {
            soundEngine.playUiClick();
            setShowSettings(true);
          }}
          onMainMenu={handleMainMenu}
        />
      )}

      {phase === 'victory' && victorySummary && !anyModalOpen && (
        <VictoryModal
          summary={victorySummary}
          hasNextLevel={hasNextLevelForVictory}
          storyOutroLines={victoryStoryOutroLines}
          onNextLevel={() => {
            if (victorySummary.isBossArena && nextBossForVictory) {
              launchBossLevel(nextBossForVictory.id);
            } else if (victorySummary.isStory && nextStoryForVictory) {
              launchStoryChapter(nextStoryForVictory);
            } else if (victorySummary.isMission && nextMissionForVictory) {
              launchOfflineMission(nextMissionForVictory);
            } else {
              launchLevel(activeLevelIndex + 1);
            }
          }}
          onReplay={handleRestart}
          onOpenShop={() => {
            soundEngine.playUiClick();
            setShopInitialCategory('skins');
            setShowShop(true);
          }}
          onOpenRewards={() => {
            soundEngine.playUiClick();
            setRewardsInitialTab('achievements');
            setShowRewards(true);
          }}
          onMainMenu={handleMainMenu}
        />
      )}

      {phase === 'failed' && failSummary && !anyModalOpen && (
        <FailedModal
          summary={failSummary}
          onRetry={handleRestart}
          onOpenLevels={() => {
            soundEngine.playUiClick();
            if (activeBossId) {
              setShowBosses(true);
            } else if (activeStoryId) {
              setShowStory(true);
            } else if (activeMissionId) {
              setShowMissions(true);
            } else {
              setShowLevels(true);
            }
          }}
          onMainMenu={handleMainMenu}
        />
      )}

      {showProfile && (
        <PlayerProfileModal
          playerName={playerName}
          saveData={saveData}
          onSaveProfileEdit={handleSaveProfileEdit}
          onClose={() => {
            soundEngine.playUiClick();
            setShowProfile(false);
          }}
        />
      )}

      {showStory && (
        <StoryModeModal
          saveData={saveData}
          onSelectChapter={launchStoryChapter}
          onClose={() => {
            soundEngine.playUiClick();
            setShowStory(false);
          }}
        />
      )}

      {showMissions && (
        <OfflineMissionsModal
          saveData={saveData}
          onSelectMission={launchOfflineMission}
          onClose={() => {
            soundEngine.playUiClick();
            setShowMissions(false);
          }}
        />
      )}

      {showLevels && (
        <LevelSelectModal
          saveData={saveData}
          initialView={levelsInitialView}
          onSelectLevel={(id) => {
            const idx = LEVELS.findIndex((l) => l.id === id);
            launchLevel(idx >= 0 ? idx : 0);
          }}
          onClose={() => {
            soundEngine.playUiClick();
            setShowLevels(false);
          }}
        />
      )}

      {showBosses && (
        <BossSelectModal
          saveData={saveData}
          onSelectBoss={launchBossLevel}
          onClose={() => {
            soundEngine.playUiClick();
            setShowBosses(false);
          }}
        />
      )}

      {showShop && (
        <ShopModal
          saveData={saveData}
          initialCategory={shopInitialCategory}
          onPurchase={handlePurchaseItem}
          onEquip={handleEquipItem}
          onClose={() => {
            soundEngine.playUiClick();
            setShowShop(false);
          }}
        />
      )}

      {showRewards && (
        <RewardsModal
          saveData={saveData}
          initialTab={rewardsInitialTab}
          onClaimDaily={handleClaimDaily}
          onClaimAchievement={handleClaimAchievement}
          onClose={() => {
            soundEngine.playUiClick();
            setShowRewards(false);
          }}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={saveData.settings}
          isFullscreen={viewport.isFullscreen}
          onUpdate={updateSettings}
          onToggleFullscreen={handleToggleFullscreen}
          onResetProgress={resetProgress}
          onClose={() => {
            soundEngine.playUiClick();
            setShowSettings(false);
          }}
        />
      )}

      {/* Smooth Cinematic World & Sector Launch Curtain */}
      {transitionVeil !== null && (
        <div className="fixed inset-0 z-[60] pointer-events-none flex flex-col items-center justify-center bg-[#04070e]/55 px-4 text-center transition-opacity duration-300">
          {transitionVeil.worldTitle && (
            <div
              className={`font-display font-bold text-base sm:text-2xl tracking-[0.22em] ${
                transitionVeil.uiTextClass ?? 'text-cyan-300'
              }`}
            >
              {transitionVeil.worldTitle}
            </div>
          )}
          {transitionVeil.worldSubtitle && (
            <div className="text-xs sm:text-sm text-slate-300 tracking-wide mt-1">
              {transitionVeil.worldSubtitle}
            </div>
          )}
          {transitionVeil.title && (
            <span className="font-display font-semibold text-xs sm:text-base tracking-[0.2em] text-slate-100 mt-2">
              {transitionVeil.title}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
