import assert from 'node:assert/strict';
import {
  claimAchievementReward,
  equipShopItem,
  purchaseShopItem,
  SHOP_ITEMS,
} from '../src/game/economy.ts';
import {
  isBossSector,
  isMiniBossSector,
  MINI_BOSS_SECTORS,
  WORLD_BOSS_SECTORS,
} from '../src/game/levelProgression.ts';
import { LEVELS } from '../src/game/levels.ts';
import {
  getOfflineMissionByNumber,
  OFFLINE_MISSIONS,
} from '../src/game/offlineMissions.ts';
import { stepPhysics } from '../src/game/physics.ts';
import {
  computeHighestMissionUnlocked,
  computeHighestStoryUnlocked,
  computeHighestUnlocked,
  DEFAULT_SAVE,
  flushSaveData,
  getCompletedCount,
  getTotalStars,
  hydrateSaveObject,
  isLevelUnlocked,
  loadSaveData,
  STORAGE_KEY,
  writeSaveData,
} from '../src/game/storage.ts';
import {
  getStoryChapterByNumber,
  isStoryChapterUnlocked,
  STORY_CHAPTERS,
} from '../src/game/storyMode.ts';
import type { LevelDef } from '../src/game/types.ts';
import { getWorldForLevel, WORLDS } from '../src/game/worlds.ts';

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: mockStorage,
    configurable: true,
    writable: true,
  });
  return store;
}

function assertValidLevelGeometry(label: string, lvl: LevelDef) {
  const { bounds } = lvl;
  assert.ok(bounds.maxX > bounds.minX, `${label}: invalid X bounds`);
  assert.ok(bounds.maxY > bounds.minY, `${label}: invalid Y bounds`);
  assert.ok(bounds.maxZ > bounds.minZ, `${label}: invalid Z bounds`);

  assert.ok(
    lvl.spawnPos.x >= bounds.minX && lvl.spawnPos.x <= bounds.maxX,
    `${label}: spawn X out of bounds`,
  );
  assert.ok(
    lvl.spawnPos.y >= bounds.minY && lvl.spawnPos.y <= bounds.maxY,
    `${label}: spawn Y out of bounds`,
  );
  assert.ok(
    lvl.portalPos.x >= bounds.minX && lvl.portalPos.x <= bounds.maxX,
    `${label}: portal X out of bounds`,
  );
  assert.ok(
    lvl.portalPos.y >= bounds.minY && lvl.portalPos.y <= bounds.maxY,
    `${label}: portal Y out of bounds`,
  );

  assert.ok(lvl.platforms.length >= 2, `${label}: expected >= 2 platforms`);
  for (const p of lvl.platforms) {
    assert.ok(p.size.x > 0 && p.size.y > 0 && p.size.z > 0, `${label}:${p.id}: invalid platform size`);
  }

  const switchIds = new Set((lvl.switches ?? []).map((sw) => sw.id));
  for (const door of lvl.doors ?? []) {
    for (const reqId of door.requiredSwitchIds) {
      assert.ok(switchIds.has(reqId), `${label}:${door.id} references missing switch ${reqId}`);
    }
    for (const altId of door.alternateUnlockSwitchIds ?? []) {
      assert.ok(switchIds.has(altId), `${label}:${door.id} references missing alt switch ${altId}`);
    }
  }
  for (const reqId of lvl.portalUnlockSwitches ?? []) {
    assert.ok(switchIds.has(reqId), `${label}: portalUnlockSwitches references missing ${reqId}`);
  }
}

async function runTests() {
  installMemoryLocalStorage();

  // 1. Validate all 10 Story Chapters and world mapping
  assert.equal(STORY_CHAPTERS.length, 10);
  for (let i = 0; i < STORY_CHAPTERS.length; i++) {
    const ch = STORY_CHAPTERS[i];
    assert.equal(ch.number, i + 1);
    assert.equal(ch.id, `story-${String(i + 1).padStart(2, '0')}`);
    assert.equal(ch.level.isStory, true);
    assert.ok(ch.introDialogue.length >= 1, `${ch.id}: needs intro dialogue`);
    assert.ok(ch.outroDialogue.length >= 1, `${ch.id}: needs outro dialogue`);
    assertValidLevelGeometry(ch.id, ch.level);
    const world = getWorldForLevel(ch.worldNumber, ch.id);
    assert.equal(world.number, i + 1);
    assert.equal(getStoryChapterByNumber(ch.number)?.id, ch.id);
  }

  // 2. Validate all 15 Offline Missions
  assert.equal(OFFLINE_MISSIONS.length, 15);
  for (let i = 0; i < OFFLINE_MISSIONS.length; i++) {
    const m = OFFLINE_MISSIONS[i];
    assert.equal(m.number, i + 1);
    assert.equal(m.id, `mission-${String(i + 1).padStart(2, '0')}`);
    assert.equal(m.level.isMission, true);
    assertValidLevelGeometry(m.id, m.level);
    const world = getWorldForLevel(m.worldNumber, m.id);
    assert.equal(world.number, m.worldNumber);
    assert.equal(getOfflineMissionByNumber(m.number)?.id, m.id);
  }

  // 3. Physics step sanity on Story Ch 1 in pure offline mode
  const storyOne = STORY_CHAPTERS[0].level;
  const simState = {
    pos: { ...storyOne.spawnPos },
    vel: { x: 0, y: 0, z: 0 },
    gravity: storyOne.initialGravity,
    grounded: false,
    groundedPlatformId: null,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    gravityCooldown: 0,
    squash: 1,
    facingYaw: 0,
    runCycle: 0,
    activeSwitches: new Set<string>(),
    openedDoors: new Set<string>(),
    dynamicPlatforms: new Map(),
  };
  const simEvents = stepPhysics(
    simState,
    storyOne,
    {
      joyX: 1,
      joyY: 0,
      jumpJustPressed: false,
      cameraMode: 'world',
    },
    0,
    1 / 60,
    1 / 60,
  );
  assert.ok(Number.isFinite(simState.pos.x) && Number.isFinite(simState.pos.y));
  assert.equal(simEvents.outOfBounds, false);

  // 4. Local device persistence round-trip (close & reopen in airplane mode)
  let save = structuredClone(DEFAULT_SAVE);
  assert.equal(isStoryChapterUnlocked(save, 1), true);
  assert.equal(isStoryChapterUnlocked(save, 2), false);

  save.coins = 5000;
  save.crystals = 40;
  save.settings.sfxVolume = 0.6;
  save.settings.preferLandscape = false;
  save.storyStats = {
    'story-01': { completed: true, bestScore: 2800, bestTime: 41.2, stars: 3, completions: 1 },
    'story-02': { completed: true, bestScore: 3100, bestTime: 46.5, stars: 3, completions: 1 },
    'story-03': { completed: true, bestScore: 3400, bestTime: 52.1, stars: 3, completions: 1 },
  };
  save.highestStoryUnlocked = computeHighestStoryUnlocked(save.storyStats, 2);
  save.missionStats = {
    'mission-01': { completed: true, bestScore: 2100, bestTime: 24.5, stars: 3, completions: 1 },
    'mission-02': { completed: true, bestScore: 2500, bestTime: 44.0, stars: 3, completions: 1 },
    'mission-03': { completed: true, bestScore: 3000, bestTime: 51.0, stars: 3, completions: 1 },
  };
  save.highestMissionUnlocked = computeHighestMissionUnlocked(save.missionStats, 4);

  const skinItem = SHOP_ITEMS.find((i) => i.id === 'skin-spectre');
  assert.ok(skinItem);
  const purchaseRes = purchaseShopItem(save, skinItem);
  assert.equal(purchaseRes.ok, true);
  save = equipShopItem(purchaseRes.updated, skinItem);

  const achRes = claimAchievementReward(save, 'ach-story-initiate');
  assert.ok(achRes);
  save = achRes.updated;

  assert.equal(flushSaveData(save), true);
  writeSaveData(save);

  const reopened = loadSaveData();
  assert.equal(reopened.equipped.skinId, 'spectre');
  assert.ok(reopened.ownedItemIds.includes('skin-spectre'));
  assert.equal(reopened.settings.sfxVolume, 0.6);
  assert.equal(reopened.settings.preferLandscape, false);
  assert.equal(isStoryChapterUnlocked(reopened, 4), true);
  assert.equal(reopened.highestMissionUnlocked, 4);
  assert.ok(reopened.claimedAchievements.includes('ach-story-initiate'));
  assert.ok(localStorage.getItem(STORAGE_KEY));

  // Verify corrupted JSON gracefully falls back without crashing offline startup
  localStorage.setItem(STORAGE_KEY, '{corrupt-json');
  const recovered = hydrateSaveObject(loadSaveData());
  assert.equal(recovered.highestUnlocked, 1);

  // 5. Validate all 100 Campaign Levels, World diversity, Mini-Bosses, World Bosses, & Final Boss
  assert.equal(LEVELS.length, 100);
  assert.equal(WORLDS.length, 10);

  const worldIdsSeen = new Set<number>();
  let prevMiniBossHp = 0;
  let prevWorldBossHp = 0;

  for (let i = 0; i < LEVELS.length; i++) {
    const lvl = LEVELS[i];
    const num = i + 1;
    assert.equal(lvl.number, num);
    assert.equal(lvl.id, `sector-${String(num).padStart(2, '0')}`);
    assertValidLevelGeometry(lvl.id, lvl);

    const world = getWorldForLevel(num, lvl.id);
    worldIdsSeen.add(world.number);

    // Verify all enemies are inside bounds & clear of spawn
    for (const enemy of lvl.enemies ?? []) {
      assert.ok(
        enemy.pos.x >= lvl.bounds.minX && enemy.pos.x <= lvl.bounds.maxX,
        `${lvl.id}: enemy ${enemy.id} X out of bounds`,
      );
      assert.ok(
        enemy.pos.y >= lvl.bounds.minY && enemy.pos.y <= lvl.bounds.maxY,
        `${lvl.id}: enemy ${enemy.id} Y out of bounds`,
      );
      const spawnDist = Math.hypot(enemy.pos.x - lvl.spawnPos.x, enemy.pos.y - lvl.spawnPos.y);
      assert.ok(spawnDist >= 4.5, `${lvl.id}: enemy ${enemy.id} spawned too close to player`);
    }

    if (num === 1) {
      assert.equal(lvl.difficulty, 'Training');
      assert.equal(lvl.isTutorial, true);
      assert.equal(lvl.hazards.length, 0, 'Sector 01 must have zero hazards');
      assert.equal((lvl.enemies ?? []).length, 0, 'Sector 01 must have zero enemies');
      assert.equal((lvl.doors ?? []).length, 0, 'Sector 01 must have zero locked doors');
    } else if (num <= 3) {
      assert.equal(lvl.difficulty, 'Training');
      assert.equal((lvl.enemies ?? []).length, 0, `Sector ${num} Training must have zero enemies`);
    } else if (num <= 35) {
      assert.equal(lvl.difficulty, 'Standard');
    } else {
      assert.equal(lvl.difficulty, 'Expert');
    }

    if (MINI_BOSS_SECTORS.has(num)) {
      assert.equal(isMiniBossSector(num), true);
      assert.ok(lvl.boss, `Sector ${num} must have a mini-boss`);
      assert.equal(lvl.boss.isMiniBoss, true, `Sector ${num} boss must be marked isMiniBoss`);
      assert.ok(
        lvl.boss.maxHp > prevMiniBossHp,
        `Sector ${num} mini-boss HP (${lvl.boss.maxHp}) should exceed previous (${prevMiniBossHp})`,
      );
      prevMiniBossHp = lvl.boss.maxHp;
    } else if (WORLD_BOSS_SECTORS.has(num)) {
      assert.equal(isBossSector(num), true);
      assert.ok(lvl.boss, `Sector ${num} must have a world boss`);
      assert.ok(!lvl.boss.isMiniBoss, `Sector ${num} boss must not be marked isMiniBoss`);
      assert.ok(
        lvl.boss.maxHp > prevWorldBossHp,
        `Sector ${num} boss HP (${lvl.boss.maxHp}) should exceed previous (${prevWorldBossHp})`,
      );
      prevWorldBossHp = lvl.boss.maxHp;
    } else {
      assert.equal(lvl.boss, undefined, `Non-milestone Sector ${num} should not have a boss`);
      if (num >= 4) {
        assert.ok((lvl.enemies ?? []).length >= 1, `Sector ${num} should deploy enemy drone wave`);
      }
    }

    if (lvl.boss) {
      assert.ok(
        lvl.boss.homePos.x >= lvl.bounds.minX && lvl.boss.homePos.x <= lvl.bounds.maxX,
        `${lvl.id}: boss homePos X out of bounds`,
      );
      assert.ok(
        lvl.boss.homePos.y >= lvl.bounds.minY && lvl.boss.homePos.y <= lvl.bounds.maxY,
        `${lvl.id}: boss homePos Y out of bounds`,
      );
    }
  }

  assert.equal(worldIdsSeen.size, 10, 'All 10 worlds must be represented across 100 levels');

  // Verify enemy escalation from early (Sector 4) -> mid (Sector 42) -> late (Sector 94)
  const earlyEnemy = LEVELS[3].enemies?.[0];
  const midEnemy = LEVELS[41].enemies?.[0];
  const lateEnemy = LEVELS[93].enemies?.[0];
  assert.ok(earlyEnemy && midEnemy && lateEnemy);
  assert.ok(
    earlyEnemy.speed !== undefined && midEnemy.speed !== undefined && midEnemy.speed > earlyEnemy.speed,
    'Mid-game enemies must move faster than early-game',
  );
  assert.ok(lateEnemy.hp > earlyEnemy.hp, 'Late-game enemies must have higher HP than early-game');

  // Verify Level 100 unique 3-phase final boss
  const finalLevel = LEVELS[99];
  assert.equal(finalLevel.boss?.id, 'boss-aetherion');
  assert.equal(finalLevel.boss?.name, 'AETHERION INFINITY');
  assert.equal(finalLevel.boss?.maxHp, 1350);
  assert.equal(finalLevel.boss?.maxPhases, 3);

  // 6. Physics sanity step on Sector 01
  const secOne = LEVELS[0];
  const secOneSim = {
    pos: { ...secOne.spawnPos },
    vel: { x: 0, y: 0, z: 0 },
    gravity: secOne.initialGravity,
    grounded: false,
    groundedPlatformId: null,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    gravityCooldown: 0,
    squash: 1,
    facingYaw: 0,
    runCycle: 0,
    activeSwitches: new Set<string>(),
    openedDoors: new Set<string>(),
    dynamicPlatforms: new Map(),
  };
  const secOneEvents = stepPhysics(
    secOneSim,
    secOne,
    { joyX: 1, joyY: 0, jumpJustPressed: false, cameraMode: 'world' },
    0,
    1 / 60,
    1 / 60,
  );
  assert.ok(Number.isFinite(secOneSim.pos.x) && Number.isFinite(secOneSim.pos.y));
  assert.equal(secOneEvents.outOfBounds, false);

  // 7. Sequential 1 -> 100 level unlock & local save persistence test
  let campaignSave = structuredClone(DEFAULT_SAVE);
  assert.equal(isLevelUnlocked(campaignSave, 1), true);
  assert.equal(isLevelUnlocked(campaignSave, 2), false);
  assert.equal(isLevelUnlocked(campaignSave, 100), false);

  for (let i = 0; i < 99; i++) {
    const lvl = LEVELS[i];
    campaignSave.levelStats[lvl.id] = {
      completed: true,
      bestScore: 2000 + lvl.number * 25,
      bestCrystals: lvl.crystals.length,
      bestTime: Math.max(15, lvl.parTime - 2),
      stars: 3,
    };
    campaignSave.highestUnlocked = computeHighestUnlocked(
      campaignSave.levelStats,
      campaignSave.highestUnlocked,
    );
    assert.equal(isLevelUnlocked(campaignSave, lvl.number + 1), true);
    if (lvl.number + 2 <= 100) {
      assert.equal(isLevelUnlocked(campaignSave, lvl.number + 2), false);
    }
  }
  campaignSave.levelStats['sector-100'] = {
    completed: true,
    bestScore: 9900,
    bestCrystals: finalLevel.crystals.length,
    bestTime: 92.5,
    stars: 3,
  };
  flushSaveData(campaignSave);

  const reloadedCampaign = loadSaveData();
  assert.equal(reloadedCampaign.highestUnlocked, 100);
  assert.equal(getCompletedCount(reloadedCampaign), 100);
  assert.equal(getTotalStars(reloadedCampaign), 300);
  assert.equal(isLevelUnlocked(reloadedCampaign, 100), true);

  console.log('ALL OFFLINE GAMEPLAY & PERSISTENCE TESTS PASSED');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('OFFLINE INTEGRATION TEST FAILED:', err);
    process.exit(1);
  });
