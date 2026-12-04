import assert from 'node:assert/strict';
import { LEVELS } from '../src/game/levels.ts';
import {
  buildPublicStatsSnapshot,
  CALLSIGN_MAX_LEN,
  DEFAULT_PLAYER_NAME,
  DEFAULT_PROFILE_PREFS,
  DEFAULT_SAVE,
  formatPlayTime,
  getSavedPlayerName,
  hydrateSaveObject,
  recordCompletedLevelEntry,
  sanitizeCallsignInput,
  setSavedPlayerName,
} from '../src/game/storage.ts';
import type { SaveData } from '../src/game/types.ts';

function makeLocalSaveA(): SaveData {
  const base = structuredClone(DEFAULT_SAVE);
  base.playerName = 'AetherRunner';
  base.coins = 1850;
  base.crystals = 14;
  base.highestUnlocked = 11;
  base.defeatedBossIds = ['boss-valkyrie'];
  base.bossStats = {
    'boss-valkyrie': { defeated: true, bestScore: 4200, bestTime: 48.2, victories: 1 },
  };
  base.storyStats = {
    'story-01': { completed: true, bestScore: 3100, bestTime: 44.1, stars: 3, completions: 1 },
  };
  base.missionStats = {
    'mission-01': { completed: true, bestScore: 2200, bestTime: 26.5, stars: 3, completions: 1 },
    'mission-02': { completed: true, bestScore: 2400, bestTime: 48.2, stars: 2, completions: 1 },
  };
  base.stats.totalPlayTimeSec = 1920;
  base.stats.totalCoinsCollected = 90;
  base.stats.totalCoinsEarned = 2400;
  base.stats.zeroDeathClears = 4;
  for (let i = 1; i <= 10; i++) {
    const lvl = LEVELS[i - 1];
    base.levelStats[lvl.id] = {
      completed: true,
      bestScore: 1000 + i * 100,
      bestCrystals: 1,
      bestTime: 22.5,
      stars: i % 2 === 0 ? 3 : 2,
    };
    base.recentCompletedLevels = recordCompletedLevelEntry(base.recentCompletedLevels, {
      levelId: lvl.id,
      levelNumber: lvl.number,
      levelName: lvl.name,
      stars: base.levelStats[lvl.id].stars,
      clearTime: 22.5,
      completedAtMs: 1_700_000_000_000 + i * 10_000,
    });
  }
  return hydrateSaveObject(base);
}

async function runTests() {
  // 1. Callsign sanitization & length cap
  assert.equal(sanitizeCallsignInput('  Aether\tRunner  '), 'Aether Runner');
  assert.equal(sanitizeCallsignInput(''), '');
  assert.equal(sanitizeCallsignInput('X'.repeat(40)).length, CALLSIGN_MAX_LEN);

  let customSave = setSavedPlayerName(structuredClone(DEFAULT_SAVE), 'NovaPilot');
  assert.equal(getSavedPlayerName(customSave), 'NovaPilot');
  assert.equal(customSave.profilePrefs?.nicknameCustomized, true);

  customSave = setSavedPlayerName(customSave, '   ');
  assert.equal(getSavedPlayerName(customSave), DEFAULT_PLAYER_NAME);

  // 2. Legacy 'google' avatarMode migration to clean offline 'suit' mode
  const legacyHydrated = hydrateSaveObject({
    coins: 500,
    profilePrefs: {
      avatarMode: 'google' as unknown as 'suit',
      avatarPresetId: 'nova-core',
      nicknameCustomized: true,
    },
  });
  assert.equal(legacyHydrated.profilePrefs?.avatarMode, DEFAULT_PROFILE_PREFS.avatarMode);
  assert.equal(legacyHydrated.profilePrefs?.avatarPresetId, 'nova-core');

  // 3. Recent completed level deduplication & cap (8 local / 6 snapshot)
  const saveA = makeLocalSaveA();
  const recentA = saveA.recentCompletedLevels ?? [];
  assert.equal(recentA.length, 8);
  assert.equal(recentA[0].levelNumber, 10);
  const duped = recordCompletedLevelEntry(recentA, {
    levelId: LEVELS[9].id,
    levelNumber: 10,
    levelName: LEVELS[9].name,
    stars: 3,
    clearTime: 22.0,
    completedAtMs: recentA[0].completedAtMs + 500,
  });
  assert.equal(duped.length, 8);

  const snapshotA = buildPublicStatsSnapshot(saveA);
  assert.equal(snapshotA.levelsCompleted, 10);
  assert.equal(snapshotA.highestUnlocked, 11);
  assert.equal(snapshotA.storyChaptersCleared, 1);
  assert.equal(snapshotA.missionsCompleted, 2);
  assert.equal(snapshotA.bossesDefeated, 1);
  assert.equal(snapshotA.recentCompleted.length, 6);
  assert.equal(snapshotA.totalPlayTimeSec, 1920);

  // 4. Play time formatting
  assert.equal(formatPlayTime(42), '42s');
  assert.equal(formatPlayTime(125), '2m 5s');
  assert.equal(formatPlayTime(3725), '1h 2m');

  console.log('ALL PROFILE INTEGRATION TESTS PASSED');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('PROFILE INTEGRATION TEST FAILED:', err);
    process.exit(1);
  });
