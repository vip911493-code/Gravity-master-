import {
  ACHIEVEMENTS,
  DEFAULT_APPEARANCE,
  DEFAULT_OWNED_ITEM_IDS,
  DEFAULT_UNLOCKED_POWERS,
  isAchievementUnlocked,
  reconcileUnlockedPowers,
} from './economy';
import { LEVELS } from './levels';
import { OFFLINE_MISSIONS } from './offlineMissions';
import { STORY_CHAPTERS } from './storyMode';
import {
  AvatarPresetId,
  BossStat,
  GameSettings,
  GraphicsQuality,
  GravityDir,
  LevelStat,
  OfflineMissionStat,
  PowerId,
  ProfileAvatarMode,
  ProfilePreferences,
  PublicPlayerStats,
  RecentCompletedLevel,
  SaveData,
  ShadowQuality,
  StoryChapterStat,
} from './types';

export const STORAGE_KEY = 'gravity_master_save_v1';
export const CALLSIGN_MAX_LEN = 18;
export const DEFAULT_PLAYER_NAME = 'Pilot';

export const VALID_AVATAR_PRESET_IDS: AvatarPresetId[] = [
  'vanguard-crest',
  'nova-core',
  'solaris-crown',
  'spectre-visor',
  'emerald-reactor',
  'omega-star',
];

export const DEFAULT_PROFILE_PREFS: ProfilePreferences = {
  avatarMode: 'suit',
  avatarPresetId: 'vanguard-crest',
  nicknameCustomized: false,
};

export const GRAPHICS_PRESET_DEFAULTS: Record<
  GraphicsQuality,
  { shadowQuality: ShadowQuality; renderScale: number }
> = {
  low: { shadowQuality: 'off', renderScale: 0.7 },
  medium: { shadowQuality: 'low', renderScale: 0.85 },
  high: { shadowQuality: 'medium', renderScale: 1.0 },
  ultra: { shadowQuality: 'high', renderScale: 1.0 },
};

export const DEFAULT_SETTINGS: GameSettings = {
  sfxEnabled: true,
  musicEnabled: true,
  sfxVolume: 0.85,
  musicVolume: 0.45,
  graphicsQuality: 'high',
  shadowQuality: 'medium',
  renderScale: 1.0,
  cameraMode: 'world',
  touchControls: 'auto',
  joystickSensitivity: 1.0,
  autoFullscreen: true,
  preferLandscape: true,
};

export const DEFAULT_SAVE: SaveData = {
  playerName: DEFAULT_PLAYER_NAME,
  coins: 120,
  crystals: 2,
  highestUnlocked: 1,
  highestStoryUnlocked: 1,
  highestMissionUnlocked: 3,
  levelStats: {},
  bossStats: {},
  storyStats: {},
  missionStats: {},
  defeatedBossIds: [],
  unlockedPowers: [...DEFAULT_UNLOCKED_POWERS],
  settings: { ...DEFAULT_SETTINGS },
  ownedItemIds: [...DEFAULT_OWNED_ITEM_IDS],
  equipped: { ...DEFAULT_APPEARANCE },
  dailyRewards: {
    currentDay: 1,
    lastClaimDate: null,
    claimedDaysInCycle: [],
    totalClaims: 0,
  },
  claimedAchievements: [],
  claimedClearBonuses: [],
  claimedStarRewards: {},
  claimedCoinIds: [],
  claimedCrystalIds: [],
  stats: {
    totalCoinsCollected: 0,
    totalCoinsEarned: 120,
    totalCrystalsCollected: 0,
    totalGravityShifts: 0,
    zeroDeathClears: 0,
    usedGravityDirs: [],
    totalPlayTimeSec: 0,
  },
  recentCompletedLevels: [],
  profilePrefs: { ...DEFAULT_PROFILE_PREFS },
};

function clamp01(val: unknown, fallback: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.max(0, Math.min(1, val));
}

export function clampRenderScale(val: unknown, fallback = 1): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.round(Math.max(0.6, Math.min(1.0, val)) * 100) / 100;
}

function uniqueStringArray(val: unknown, defaults: string[] = []): string[] {
  const arr = Array.isArray(val) ? val.filter((v): v is string => typeof v === 'string') : [];
  return Array.from(new Set([...defaults, ...arr]));
}

export function sanitizeCallsignInput(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, CALLSIGN_MAX_LEN);
  return cleaned;
}

export function getSavedPlayerName(save: SaveData): string {
  const clean = sanitizeCallsignInput(save.playerName);
  return clean || DEFAULT_PLAYER_NAME;
}

export function setSavedPlayerName(save: SaveData, rawName: string): SaveData {
  const clean = sanitizeCallsignInput(rawName) || DEFAULT_PLAYER_NAME;
  return {
    ...save,
    playerName: clean,
    profilePrefs: {
      ...(save.profilePrefs ?? DEFAULT_PROFILE_PREFS),
      nicknameCustomized: clean !== DEFAULT_PLAYER_NAME,
    },
  };
}

export function sanitizeAvatarMode(val: unknown): ProfileAvatarMode {
  if (val === 'suit' || val === 'preset') return val;
  return 'suit';
}

export function sanitizeAvatarPresetId(val: unknown): AvatarPresetId {
  if (typeof val === 'string' && VALID_AVATAR_PRESET_IDS.includes(val as AvatarPresetId)) {
    return val as AvatarPresetId;
  }
  return 'vanguard-crest';
}

export function sanitizeRecentCompletedLevels(
  raw: unknown,
  limit = 8,
): RecentCompletedLevel[] {
  if (!Array.isArray(raw)) return [];
  const clean: RecentCompletedLevel[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<RecentCompletedLevel>;
    if (
      typeof obj.levelId !== 'string' ||
      !obj.levelId.trim() ||
      typeof obj.levelName !== 'string' ||
      !obj.levelName.trim()
    ) {
      continue;
    }
    const levelNumber =
      typeof obj.levelNumber === 'number' && Number.isFinite(obj.levelNumber)
        ? Math.max(1, Math.min(100, Math.floor(obj.levelNumber)))
        : 1;
    const stars =
      typeof obj.stars === 'number' && Number.isFinite(obj.stars)
        ? Math.max(0, Math.min(3, Math.floor(obj.stars)))
        : 0;
    const clearTime =
      typeof obj.clearTime === 'number' && Number.isFinite(obj.clearTime)
        ? Math.round(Math.max(0, Math.min(86400, obj.clearTime)) * 100) / 100
        : 0;
    const completedAtMs =
      typeof obj.completedAtMs === 'number' && Number.isFinite(obj.completedAtMs)
        ? Math.max(0, Math.floor(obj.completedAtMs))
        : Date.now();
    clean.push({
      levelId: obj.levelId.trim().slice(0, 64),
      levelNumber,
      levelName: obj.levelName.trim().slice(0, 64),
      stars,
      clearTime,
      ...(typeof obj.isBoss === 'boolean' ? { isBoss: obj.isBoss } : {}),
      ...(typeof obj.isStory === 'boolean' ? { isStory: obj.isStory } : {}),
      ...(typeof obj.isMission === 'boolean' ? { isMission: obj.isMission } : {}),
      completedAtMs,
    });
  }
  clean.sort((a, b) => b.completedAtMs - a.completedAtMs);
  return clean.slice(0, limit);
}

export function recordCompletedLevelEntry(
  prev: RecentCompletedLevel[] | undefined,
  entry: RecentCompletedLevel,
  limit = 8,
): RecentCompletedLevel[] {
  const existing = sanitizeRecentCompletedLevels(prev, limit);
  const filtered = existing.filter(
    (item) =>
      !(
        item.levelId === entry.levelId &&
        Math.abs(item.completedAtMs - entry.completedAtMs) < 1500
      ),
  );
  return sanitizeRecentCompletedLevels([entry, ...filtered], limit);
}

export function computeHighestUnlocked(
  levelStats: Record<string, LevelStat>,
  storedHighest?: number,
): number {
  let highest =
    typeof storedHighest === 'number' && storedHighest >= 1 ? Math.floor(storedHighest) : 1;
  for (let i = 0; i < LEVELS.length; i++) {
    const lvl = LEVELS[i];
    if (levelStats[lvl.id]?.completed) {
      highest = Math.max(highest, Math.min(LEVELS.length, lvl.number + 1));
    }
  }
  return Math.min(LEVELS.length, Math.max(1, highest));
}

export function computeHighestStoryUnlocked(
  storyStats: Record<string, StoryChapterStat>,
  storedHighest?: number,
): number {
  let highest =
    typeof storedHighest === 'number' && storedHighest >= 1 ? Math.floor(storedHighest) : 1;
  for (let i = 0; i < STORY_CHAPTERS.length; i++) {
    const ch = STORY_CHAPTERS[i];
    if (storyStats[ch.id]?.completed) {
      highest = Math.max(highest, Math.min(STORY_CHAPTERS.length, ch.number + 1));
    }
  }
  return Math.min(STORY_CHAPTERS.length, Math.max(1, highest));
}

export function computeHighestMissionUnlocked(
  missionStats: Record<string, OfflineMissionStat>,
  storedHighest?: number,
): number {
  let highest =
    typeof storedHighest === 'number' && storedHighest >= 3 ? Math.floor(storedHighest) : 3;
  for (let i = 0; i < OFFLINE_MISSIONS.length; i++) {
    const m = OFFLINE_MISSIONS[i];
    if (missionStats[m.id]?.completed) {
      highest = Math.max(highest, Math.min(OFFLINE_MISSIONS.length, m.number + 1));
    }
  }
  return Math.min(OFFLINE_MISSIONS.length, Math.max(3, highest));
}

export function hydrateSaveObject(parsed: Partial<SaveData> | null | undefined): SaveData {
  if (!parsed || typeof parsed !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const levelStats =
    parsed.levelStats && typeof parsed.levelStats === 'object' ? parsed.levelStats : {};
  const bossStats: Record<string, BossStat> =
    parsed.bossStats && typeof parsed.bossStats === 'object' ? parsed.bossStats : {};
  const storyStats: Record<string, StoryChapterStat> =
    parsed.storyStats && typeof parsed.storyStats === 'object' ? parsed.storyStats : {};
  const missionStats: Record<string, OfflineMissionStat> =
    parsed.missionStats && typeof parsed.missionStats === 'object' ? parsed.missionStats : {};

  const defeatedBossIds = uniqueStringArray(parsed.defeatedBossIds);
  for (const [bId, st] of Object.entries(bossStats)) {
    if (st?.defeated && !defeatedBossIds.includes(bId)) {
      defeatedBossIds.push(bId);
    }
  }

  const VALID_QUALITY: GraphicsQuality[] = ['low', 'medium', 'high', 'ultra'];
  const VALID_SHADOW: ShadowQuality[] = ['off', 'low', 'medium', 'high'];
  const rawQuality = parsed.settings?.graphicsQuality;
  const graphicsQuality: GraphicsQuality = VALID_QUALITY.includes(rawQuality as GraphicsQuality)
    ? (rawQuality as GraphicsQuality)
    : DEFAULT_SETTINGS.graphicsQuality;
  const presetDefaults = GRAPHICS_PRESET_DEFAULTS[graphicsQuality];
  const rawShadow = parsed.settings?.shadowQuality;
  const shadowQuality: ShadowQuality = VALID_SHADOW.includes(rawShadow as ShadowQuality)
    ? (rawShadow as ShadowQuality)
    : presetDefaults.shadowQuality;

  const mergedSettings: GameSettings = {
    ...DEFAULT_SETTINGS,
    ...(parsed.settings ?? {}),
    graphicsQuality,
    shadowQuality,
    renderScale: clampRenderScale(parsed.settings?.renderScale, presetDefaults.renderScale),
    sfxVolume: clamp01(parsed.settings?.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
    musicVolume: clamp01(parsed.settings?.musicVolume, DEFAULT_SETTINGS.musicVolume),
  };

  const ownedItemIds = uniqueStringArray(parsed.ownedItemIds, DEFAULT_OWNED_ITEM_IDS);
  const equipped = {
    ...DEFAULT_APPEARANCE,
    ...(parsed.equipped ?? {}),
  };

  const VALID_POWERS: PowerId[] = ['blast', 'shield', 'freeze', 'dash'];
  const rawPowers = Array.isArray(parsed.unlockedPowers)
    ? parsed.unlockedPowers.filter((p): p is PowerId => VALID_POWERS.includes(p as PowerId))
    : [];
  const unlockedPowers = Array.from(new Set<PowerId>([...DEFAULT_UNLOCKED_POWERS, ...rawPowers]));

  const dailyRaw = parsed.dailyRewards;
  const dailyRewards = {
    currentDay:
      typeof dailyRaw?.currentDay === 'number' &&
      dailyRaw.currentDay >= 1 &&
      dailyRaw.currentDay <= 7
        ? Math.floor(dailyRaw.currentDay)
        : 1,
    lastClaimDate: typeof dailyRaw?.lastClaimDate === 'string' ? dailyRaw.lastClaimDate : null,
    claimedDaysInCycle: Array.isArray(dailyRaw?.claimedDaysInCycle)
      ? dailyRaw.claimedDaysInCycle.filter((d): d is number => typeof d === 'number')
      : [],
    totalClaims: typeof dailyRaw?.totalClaims === 'number' ? Math.max(0, dailyRaw.totalClaims) : 0,
  };

  const VALID_DIRS: GravityDir[] = ['down', 'up', 'left', 'right'];
  const statsRaw = parsed.stats;
  const loadedCoins =
    typeof parsed.coins === 'number' && parsed.coins >= 0
      ? Math.floor(parsed.coins)
      : DEFAULT_SAVE.coins;
  const totalCoinsCollected =
    typeof statsRaw?.totalCoinsCollected === 'number'
      ? Math.max(0, statsRaw.totalCoinsCollected)
      : 0;
  const totalCoinsEarned =
    typeof statsRaw?.totalCoinsEarned === 'number'
      ? Math.max(loadedCoins, statsRaw.totalCoinsEarned)
      : Math.max(loadedCoins, totalCoinsCollected * 15);
  const usedGravityDirs = Array.isArray(statsRaw?.usedGravityDirs)
    ? Array.from(
        new Set(
          statsRaw.usedGravityDirs.filter((d): d is GravityDir => VALID_DIRS.includes(d as GravityDir)),
        ),
      )
    : [];

  const inferredLevelTimeSec = Math.round(
    Object.values(levelStats).reduce(
      (sum, st) => sum + (typeof st?.bestTime === 'number' && st.bestTime > 0 ? st.bestTime : 0),
      0,
    ) +
      Object.values(bossStats).reduce(
        (sum, st) => sum + (typeof st?.bestTime === 'number' && st.bestTime > 0 ? st.bestTime : 0),
        0,
      ) +
      Object.values(storyStats).reduce(
        (sum, st) => sum + (typeof st?.bestTime === 'number' && st.bestTime > 0 ? st.bestTime : 0),
        0,
      ) +
      Object.values(missionStats).reduce(
        (sum, st) => sum + (typeof st?.bestTime === 'number' && st.bestTime > 0 ? st.bestTime : 0),
        0,
      ),
  );
  const storedPlayTimeSec =
    typeof statsRaw?.totalPlayTimeSec === 'number' && Number.isFinite(statsRaw.totalPlayTimeSec)
      ? Math.max(0, Math.floor(statsRaw.totalPlayTimeSec))
      : 0;

  const stats = {
    totalCoinsCollected,
    totalCoinsEarned,
    totalCrystalsCollected:
      typeof statsRaw?.totalCrystalsCollected === 'number'
        ? Math.max(0, statsRaw.totalCrystalsCollected)
        : 0,
    totalGravityShifts:
      typeof statsRaw?.totalGravityShifts === 'number'
        ? Math.max(0, statsRaw.totalGravityShifts)
        : 0,
    zeroDeathClears:
      typeof statsRaw?.zeroDeathClears === 'number' ? Math.max(0, statsRaw.zeroDeathClears) : 0,
    usedGravityDirs,
    totalPlayTimeSec: Math.max(storedPlayTimeSec, inferredLevelTimeSec),
  };

  const recentCompletedLevels = sanitizeRecentCompletedLevels(parsed.recentCompletedLevels, 8);
  const profilePrefs: ProfilePreferences = {
    avatarMode: sanitizeAvatarMode(parsed.profilePrefs?.avatarMode),
    avatarPresetId: sanitizeAvatarPresetId(parsed.profilePrefs?.avatarPresetId),
    nicknameCustomized: Boolean(parsed.profilePrefs?.nicknameCustomized),
  };

  const playerName = sanitizeCallsignInput(parsed.playerName) || DEFAULT_PLAYER_NAME;

  const hydrated: SaveData = {
    playerName,
    coins: loadedCoins,
    crystals:
      typeof parsed.crystals === 'number' && parsed.crystals >= 0
        ? Math.floor(parsed.crystals)
        : DEFAULT_SAVE.crystals,
    highestUnlocked: computeHighestUnlocked(levelStats, parsed.highestUnlocked),
    highestStoryUnlocked: computeHighestStoryUnlocked(storyStats, parsed.highestStoryUnlocked),
    highestMissionUnlocked: computeHighestMissionUnlocked(
      missionStats,
      parsed.highestMissionUnlocked,
    ),
    levelStats,
    bossStats,
    storyStats,
    missionStats,
    defeatedBossIds,
    unlockedPowers,
    settings: mergedSettings,
    ownedItemIds,
    equipped,
    dailyRewards,
    claimedAchievements: uniqueStringArray(parsed.claimedAchievements),
    claimedClearBonuses: uniqueStringArray(parsed.claimedClearBonuses),
    claimedStarRewards:
      parsed.claimedStarRewards && typeof parsed.claimedStarRewards === 'object'
        ? parsed.claimedStarRewards
        : {},
    claimedCoinIds: uniqueStringArray(parsed.claimedCoinIds),
    claimedCrystalIds: uniqueStringArray(parsed.claimedCrystalIds),
    stats,
    recentCompletedLevels,
    profilePrefs,
  };

  const reconciled = reconcileUnlockedPowers(hydrated);
  hydrated.unlockedPowers = reconciled.unlockedPowers;
  hydrated.ownedItemIds = reconciled.ownedItemIds;

  return hydrated;
}

export function loadSaveData(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return hydrateSaveObject(parsed);
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function writeSaveData(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function flushSaveData(data: SaveData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function getLevelStat(save: SaveData, levelId: string): LevelStat {
  return (
    save.levelStats[levelId] ?? {
      completed: false,
      bestScore: 0,
      bestCrystals: 0,
      bestTime: 0,
      stars: 0,
    }
  );
}

export function isLevelUnlocked(save: SaveData, levelNumber: number): boolean {
  if (levelNumber <= 1) return true;
  if (levelNumber <= save.highestUnlocked) return true;
  const prev = LEVELS.find((l) => l.number === levelNumber - 1);
  return prev ? Boolean(save.levelStats[prev.id]?.completed) : false;
}

export function getTotalStars(save: SaveData): number {
  let stars = 0;
  for (const lvl of LEVELS) {
    stars += save.levelStats[lvl.id]?.stars ?? 0;
  }
  return stars;
}

export function getCompletedCount(save: SaveData): number {
  let count = 0;
  for (const lvl of LEVELS) {
    if (save.levelStats[lvl.id]?.completed) count++;
  }
  return count;
}

export function getStoryClearedTotal(save: SaveData): number {
  let count = 0;
  for (const ch of STORY_CHAPTERS) {
    if (save.storyStats?.[ch.id]?.completed) count++;
  }
  return count;
}

export function getMissionsCompletedTotal(save: SaveData): number {
  let count = 0;
  for (const m of OFFLINE_MISSIONS) {
    if (save.missionStats?.[m.id]?.completed) count++;
  }
  return count;
}

export function getDefeatedBossesCount(save: SaveData): number {
  const set = new Set<string>(save.defeatedBossIds);
  for (const [id, st] of Object.entries(save.bossStats ?? {})) {
    if (st?.defeated) set.add(id);
  }
  return Math.min(10, set.size);
}

export function getUnlockedAchievementsCount(save: SaveData): number {
  return ACHIEVEMENTS.filter(
    (ach) => isAchievementUnlocked(ach, save) || save.claimedAchievements.includes(ach.id),
  ).length;
}

export function buildPublicStatsSnapshot(save: SaveData): PublicPlayerStats {
  return {
    levelsCompleted: Math.max(0, Math.min(100, getCompletedCount(save))),
    highestUnlocked: Math.max(1, Math.min(100, save.highestUnlocked)),
    storyChaptersCleared: Math.max(0, Math.min(STORY_CHAPTERS.length, getStoryClearedTotal(save))),
    missionsCompleted: Math.max(0, Math.min(OFFLINE_MISSIONS.length, getMissionsCompletedTotal(save))),
    totalStars: Math.max(0, Math.min(300, getTotalStars(save))),
    coins: Math.max(0, Math.min(100_000_000, Math.floor(save.coins))),
    crystals: Math.max(0, Math.min(10_000_000, Math.floor(save.crystals))),
    bossesDefeated: Math.max(0, Math.min(10, getDefeatedBossesCount(save))),
    achievementsUnlocked: Math.max(0, Math.min(100, getUnlockedAchievementsCount(save))),
    totalPlayTimeSec: Math.max(0, Math.min(100_000_000, Math.floor(save.stats.totalPlayTimeSec ?? 0))),
    recentCompleted: sanitizeRecentCompletedLevels(save.recentCompletedLevels, 6),
  };
}

export function formatPlayTime(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const remSec = sec % 60;
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  if (mins > 0) {
    return `${mins}m ${remSec}s`;
  }
  return `${remSec}s`;
}
