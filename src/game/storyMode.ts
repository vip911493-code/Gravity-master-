import type { SaveData, StoryChapterDef } from './types';

export const STORY_CHAPTERS: StoryChapterDef[] = [
  {
    id: 'story-01',
    number: 1,
    chapterCode: 'CH 01',
    worldNumber: 1,
    worldId: 'sky-islands',
    title: 'Fractured Horizon',
    subtitle: 'Sky Islands · Awakening above the Cloudline',
    summary:
      'Gravity anchors across the Floating Sky Islands have destabilized. Calibrate your Vanguard rig, bridge the shattered sky-arch, and secure the beacon.',
    objectiveText: 'Traverse the fractured sky platforms, trigger the Resonance Switch, and reach the Beacon Portal.',
    rewardCoins: 180,
    rewardCrystals: 4,
    firstClearBonusCoins: 120,
    introDialogue: [
      {
        speaker: 'CONTROL-01',
        role: 'Orbital Telemetry',
        accentColor: '#38bdf8',
        line: 'Pilot online. Deep-orbit gravity arrays are fracturing across Sector Alpha. Sky Islands anchorage has dropped 42%.',
      },
      {
        speaker: 'VANGUARD PILOT',
        role: 'GRAVYX Unit 07',
        accentColor: '#22d3ee',
        line: 'Suit gyros locked in. Shifting vector upward to cross the broken skyway and restore the horizon relay.',
      },
    ],
    outroDialogue: [
      {
        speaker: 'CONTROL-01',
        role: 'Orbital Telemetry',
        accentColor: '#38bdf8',
        line: 'Beacon Alpha stabilized! Telemetry shows the anomalies originate below—inside the Neon City reactor grid.',
      },
    ],
    level: {
      id: 'story-01',
      number: 1,
      name: 'Ch 01 · Fractured Horizon',
      subtitle: 'Story Mode · Floating Sky Islands',
      objective: 'Activate the Sky Beacon Switch and enter the Warp Portal.',
      isTutorial: false,
      isStory: true,
      difficulty: 'Training',
      parTime: 75,
      spawnPos: { x: -12.0, y: -3.5, z: 0 },
      initialGravity: 'down',
      bounds: { minX: -18, maxX: 30, minY: -12, maxY: 14, minZ: -5.5, maxZ: 5.5 },
      platforms: [
        { id: 's1-start', pos: { x: -9.5, y: -5.2, z: 0 }, size: { x: 10.0, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x06b6d4 },
        { id: 's1-step', pos: { x: -2.0, y: -2.4, z: 0 }, size: { x: 4.5, y: 1.0, z: 4.8 }, kind: 'floating', style: 'safe-pad', accentColor: 0x38bdf8 },
        { id: 's1-ceil', pos: { x: 4.5, y: 7.4, z: 0 }, size: { x: 14.0, y: 1.4, z: 5.2 }, kind: 'ceiling', style: 'tower', accentColor: 0x818cf8 },
        { id: 's1-mid', pos: { x: 10.0, y: -5.2, z: 0 }, size: { x: 7.2, y: 1.5, z: 5.4 }, kind: 'floor', style: 'safe-pad', hasIslandBase: true, accentColor: 0x22d3ee },
        { id: 's1-bridge', pos: { x: 16.5, y: -4.9, z: 0 }, size: { x: 5.2, y: 0.75, z: 4.4 }, kind: 'moving', style: 'bridge', accentColor: 0x38bdf8, moveAxis: 'x', moveAmplitude: 1.6, moveSpeed: 1.3 },
        { id: 's1-exit', pos: { x: 23.2, y: -5.2, z: 0 }, size: { x: 7.4, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x10b981 },
      ],
      hazards: [
        { id: 's1-h1', kind: 'spikes', pos: { x: 4.5, y: 6.45, z: 0 }, size: { x: 2.8, y: 0.48, z: 4.4 }, normalDir: 'down' },
        { id: 's1-h2', kind: 'laser', pos: { x: 16.5, y: -8.1, z: 0 }, size: { x: 7.5, y: 0.5, z: 4.0 } },
      ],
      crystals: [
        { id: 's1-c1', pos: { x: -2.0, y: -0.6, z: 0 }, value: 120 },
        { id: 's1-c2', pos: { x: 1.5, y: 5.4, z: 0 }, value: 140 },
        { id: 's1-c3', pos: { x: 10.0, y: -3.2, z: 0 }, value: 140 },
        { id: 's1-c4', pos: { x: 16.5, y: -3.1, z: 0 }, value: 160 },
      ],
      checkpoints: [
        { id: 's1-cp1', pos: { x: 8.5, y: 6.7, z: 0 }, gravity: 'up' },
        { id: 's1-cp2', pos: { x: 10.0, y: -4.45, z: 0 }, gravity: 'down' },
      ],
      switches: [
        { id: 's1-sw1', kind: 'gravity', pos: { x: 10.2, y: 6.7, z: 0 }, normalDir: 'down', requiredGravity: 'up', latch: true, accentColor: 0x38bdf8, label: 'RELAY' },
      ],
      doors: [
        { id: 's1-door', pos: { x: 20.1, y: -1.4, z: 0 }, size: { x: 0.85, y: 6.4, z: 5.2 }, requiredSwitchIds: ['s1-sw1'], accentColor: 0x10b981 },
      ],
      portalUnlockSwitches: ['s1-sw1'],
      cues: [
        { id: 's1-cue1', pos: { x: -2.0, y: -1.2, z: 0 }, title: 'Skyway Inversion', subtitle: 'Invert gravity UP to ride the upper sky bridge and reach the Beacon Relay.', arrowDir: 'up', triggerRadius: 3.4 },
      ],
      portalPos: { x: 24.4, y: -4.45, z: 0 },
      portalGravity: 'down',
    },
  },

  {
    id: 'story-02',
    number: 2,
    chapterCode: 'CH 02',
    worldNumber: 2,
    worldId: 'neon-city',
    title: 'Neon Grid Blackout',
    subtitle: 'Neon City · Reactor Conduit Pursuit',
    summary:
      'Power across Sector Neon is fluctuating wildly. Synchronize the street-level and skyway override plates before the transit gate seals.',
    objectiveText: 'Flip both Neon Conduit switches to drop the security laser gate.',
    rewardCoins: 220,
    rewardCrystals: 5,
    firstClearBonusCoins: 140,
    introDialogue: [
      {
        speaker: 'CONTROL-01',
        role: 'Orbital Telemetry',
        accentColor: '#a855f7',
        line: 'A rogue pulse knocked out the Neon Metropolis transit spine. Timed conduits and vertical laser grids are cycling blind.',
      },
      {
        speaker: 'VANGUARD PILOT',
        role: 'GRAVYX Unit 07',
        accentColor: '#22d3ee',
        line: 'Tracking two override nodes along the corridor. Dropping onto the grid now.',
      },
    ],
    outroDialogue: [
      {
        speaker: 'VANGUARD PILOT',
        role: 'GRAVYX Unit 07',
        accentColor: '#22d3ee',
        line: 'Neon Grid restored. Wait—these harmonic signatures match artifacts buried beneath the Ancient Temple.',
      },
    ],
    level: {
      id: 'story-02',
      number: 2,
      name: 'Ch 02 · Neon Grid Blackout',
      subtitle: 'Story Mode · Futuristic Neon City',
      objective: 'Trip the Lower & Upper Conduit switches and escape through the Neon Portal.',
      isTutorial: false,
      isStory: true,
      difficulty: 'Training',
      parTime: 85,
      spawnPos: { x: -13.0, y: -3.5, z: 0 },
      initialGravity: 'down',
      bounds: { minX: -18, maxX: 32, minY: -12, maxY: 14, minZ: -5.5, maxZ: 5.5 },
      platforms: [
        { id: 's2-floor1', pos: { x: -4.0, y: -5.4, z: 0 }, size: { x: 24.0, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x06b6d4 },
        { id: 's2-ceil', pos: { x: 4.0, y: 7.4, z: 0 }, size: { x: 26.0, y: 1.5, z: 5.4 }, kind: 'ceiling', style: 'tower', accentColor: 0xa855f7 },
        { id: 's2-mid-pad', pos: { x: 4.5, y: 0.6, z: 0 }, size: { x: 5.2, y: 1.0, z: 4.6 }, kind: 'floating', style: 'safe-pad', accentColor: 0x22d3ee },
        { id: 's2-timed', pos: { x: 12.2, y: -2.2, z: 0 }, size: { x: 4.2, y: 0.85, z: 4.4 }, kind: 'timed', timedOnDuration: 3.0, timedOffDuration: 1.6, accentColor: 0xf472b6 },
        { id: 's2-exit', pos: { x: 22.0, y: -5.4, z: 0 }, size: { x: 12.0, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x10b981 },
      ],
      hazards: [
        { id: 's2-h1', kind: 'electric-floor', pos: { x: -5.5, y: -4.55, z: 0 }, size: { x: 2.6, y: 0.35, z: 4.4 }, normalDir: 'up', pulsePeriod: 2.8, pulseDuty: 0.4 },
        { id: 's2-h2', kind: 'rotating-laser', pos: { x: 4.5, y: 3.8, z: 0 }, size: { x: 4.0, y: 4.0, z: 1.0 }, beamLength: 4.0, rotSpeed: 1.05 },
        { id: 's2-h3', kind: 'spikes', pos: { x: 19.2, y: -4.55, z: 0 }, size: { x: 2.4, y: 0.48, z: 4.4 }, normalDir: 'up' },
      ],
      crystals: [
        { id: 's2-c1', pos: { x: -5.5, y: -2.2, z: 0 }, value: 130 },
        { id: 's2-c2', pos: { x: 4.5, y: 2.1, z: 0 }, value: 140 },
        { id: 's2-c3', pos: { x: 12.2, y: -0.3, z: 0 }, value: 160 },
        { id: 's2-c4', pos: { x: 14.5, y: 5.4, z: 0 }, value: 160 },
      ],
      checkpoints: [
        { id: 's2-cp1', pos: { x: 4.5, y: 1.1, z: 0 }, gravity: 'down' },
        { id: 's2-cp2', pos: { x: 17.5, y: -4.65, z: 0 }, gravity: 'down' },
      ],
      switches: [
        { id: 's2-sw1', kind: 'pressure', pos: { x: 2.2, y: -4.65, z: 0 }, normalDir: 'up', latch: true, accentColor: 0x22d3ee, label: 'GRID A' },
        { id: 's2-sw2', kind: 'gravity', pos: { x: 14.5, y: 6.65, z: 0 }, normalDir: 'down', requiredGravity: 'up', latch: true, accentColor: 0xa855f7, label: 'GRID B' },
      ],
      doors: [
        { id: 's2-door', pos: { x: 22.8, y: -1.4, z: 0 }, size: { x: 0.85, y: 6.6, z: 5.2 }, requiredSwitchIds: ['s2-sw1', 's2-sw2'], accentColor: 0x10b981 },
      ],
      portalUnlockSwitches: ['s2-sw1', 's2-sw2'],
      cues: [],
      portalPos: { x: 25.8, y: -4.65, z: 0 },
      portalGravity: 'down',
    },
  },

  {
    id: 'story-03',
    number: 3,
    chapterCode: 'CH 03',
    worldNumber: 3,
    worldId: 'ancient-temple',
    title: 'Vault of the Sun',
    subtitle: 'Ancient Temple · Gilded Sandstone Seals',
    summary:
      'Deep inside the Ancient Gravity Temple, golden monoliths lock the star-map behind wall-mounted gravity glyphs.',
    objectiveText: 'Align Left Wall and Ceiling Sun Glyphs to unseal the Inner Vault.',
    rewardCoins: 260,
    rewardCrystals: 6,
    firstClearBonusCoins: 160,
    introDialogue: [
      {
        speaker: 'ARCHIVE VOICE',
        role: 'Precursor Monolith',
        accentColor: '#fbbf24',
        line: 'Only pilots who bend all four axes may enter the Solar Reliquary. Beware the stone crushers.',
      },
    ],
    outroDialogue: [
      {
        speaker: 'CONTROL-01',
        role: 'Orbital Telemetry',
        accentColor: '#fbbf24',
        line: 'Star-map decoded! The anomaly coordinates point toward the Frozen Crystal Horizon.',
      },
    ],
    level: {
      id: 'story-03',
      number: 3,
      name: 'Ch 03 · Vault of the Sun',
      subtitle: 'Story Mode · Ancient Gravity Temple',
      objective: 'Trigger both Sun Glyphs on the Temple walls and unlock the Sanctuary Portal.',
      isTutorial: false,
      isStory: true,
      difficulty: 'Standard',
      parTime: 95,
      spawnPos: { x: -11.0, y: -4.2, z: 0 },
      initialGravity: 'down',
      bounds: { minX: -18, maxX: 30, minY: -12, maxY: 16, minZ: -5.5, maxZ: 5.5 },
      platforms: [
        { id: 's3-left-wall', pos: { x: -14.8, y: 2.0, z: 0 }, size: { x: 1.6, y: 18.0, z: 5.4 }, kind: 'wall', style: 'tower', accentColor: 0xf59e0b },
        { id: 's3-start', pos: { x: -7.5, y: -6.0, z: 0 }, size: { x: 13.0, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0xf59e0b },
        { id: 's3-ceil', pos: { x: 2.5, y: 10.2, z: 0 }, size: { x: 28.0, y: 1.5, z: 5.4 }, kind: 'ceiling', style: 'tower', accentColor: 0x14b8a6 },
        { id: 's3-altar', pos: { x: 4.5, y: -1.5, z: 0 }, size: { x: 5.4, y: 1.1, z: 4.8 }, kind: 'floating', style: 'safe-pad', accentColor: 0xfbbf24 },
        { id: 's3-right-wall', pos: { x: 17.2, y: 2.0, z: 0 }, size: { x: 1.6, y: 17.5, z: 5.4 }, kind: 'wall', style: 'tower', accentColor: 0x14b8a6 },
        { id: 's3-exit', pos: { x: 22.0, y: -6.0, z: 0 }, size: { x: 10.5, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x10b981 },
      ],
      hazards: [
        { id: 's3-h1', kind: 'crusher', pos: { x: -4.5, y: 8.1, z: 0 }, size: { x: 2.0, y: 2.1, z: 2.2 }, moveAxis: 'z', moveAmplitude: 1.5, moveSpeed: 1.75 },
        { id: 's3-h2', kind: 'spinner', pos: { x: 10.8, y: 2.2, z: 0 }, size: { x: 2.2, y: 2.2, z: 1.6 }, moveAxis: 'y', moveAmplitude: 3.2, moveSpeed: 1.4, rotSpeed: 4.6 },
        { id: 's3-h3', kind: 'spikes', pos: { x: 16.1, y: -1.5, z: 0 }, size: { x: 0.55, y: 2.6, z: 4.4 }, normalDir: 'left' },
      ],
      crystals: [
        { id: 's3-c1', pos: { x: -12.6, y: 2.5, z: 0 }, value: 140 },
        { id: 's3-c2', pos: { x: 4.5, y: 0.4, z: 0 }, value: 160 },
        { id: 's3-c3', pos: { x: 6.5, y: 8.0, z: 0 }, value: 160 },
        { id: 's3-c4', pos: { x: 14.8, y: 4.5, z: 0 }, value: 180 },
      ],
      checkpoints: [
        { id: 's3-cp1', pos: { x: -8.5, y: 9.45, z: 0 }, gravity: 'up' },
        { id: 's3-cp2', pos: { x: 4.5, y: -0.95, z: 0 }, gravity: 'down' },
      ],
      switches: [
        { id: 's3-sw1', kind: 'gravity', pos: { x: -14.0, y: 4.0, z: 0 }, normalDir: 'right', requiredGravity: 'left', latch: true, accentColor: 0xfbbf24, label: 'SUN I' },
        { id: 's3-sw2', kind: 'gravity', pos: { x: 9.5, y: 9.45, z: 0 }, normalDir: 'down', requiredGravity: 'up', latch: true, accentColor: 0x14b8a6, label: 'SUN II' },
      ],
      doors: [
        { id: 's3-door', pos: { x: 20.5, y: -2.0, z: 0 }, size: { x: 0.85, y: 6.8, z: 5.2 }, requiredSwitchIds: ['s3-sw1', 's3-sw2'], accentColor: 0xfbbf24 },
      ],
      portalUnlockSwitches: ['s3-sw1', 's3-sw2'],
      cues: [],
      portalPos: { x: 24.5, y: -5.25, z: 0 },
      portalGravity: 'down',
    },
  },

  {
    id: 'story-04',
    number: 4,
    chapterCode: 'CH 04',
    worldNumber: 4,
    worldId: 'frozen-planet',
    title: 'Sub-Zero Breach',
    subtitle: 'Frozen Planet · Glacial Prism Cavern',
    summary:
      'Temperatures have plunged near zero Kelvin. Cross unstable ice spans and unlock the Cryo Core chamber.',
    objectiveText: 'Cross the glacial bridges and activate the Cryo Seal.',
    rewardCoins: 300,
    rewardCrystals: 7,
    firstClearBonusCoins: 180,
    introDialogue: [
      {
        speaker: 'CONTROL-01',
        role: 'Orbital Telemetry',
        accentColor: '#7dd3fc',
        line: 'Glacial fissures detected ahead. Watch your footing—cracking crystal ledges will shatter moments after landing.',
      },
    ],
    outroDialogue: [
      {
        speaker: 'VANGUARD PILOT',
        role: 'GRAVYX Unit 07',
        accentColor: '#7dd3fc',
        line: 'Cryo Core retrieved. Deep thermal scans detect tectonic magma surges directly underneath this crust.',
      },
    ],
    level: {
      id: 'story-04',
      number: 4,
      name: 'Ch 04 · Sub-Zero Breach',
      subtitle: 'Story Mode · Frozen Crystal Planet',
      objective: 'Survive the shattering ice bridges and unlock the Cryo Portal.',
      isTutorial: false,
      isStory: true,
      difficulty: 'Standard',
      parTime: 90,
      spawnPos: { x: -12.0, y: -3.4, z: 0 },
      initialGravity: 'down',
      bounds: { minX: -18, maxX: 34, minY: -12, maxY: 15, minZ: -5.5, maxZ: 5.5 },
      platforms: [
        { id: 's4-start', pos: { x: -10.0, y: -5.2, z: 0 }, size: { x: 9.0, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x7dd3fc },
        { id: 's4-fall1', pos: { x: -2.2, y: -4.2, z: 0 }, size: { x: 3.4, y: 0.8, z: 4.4 }, kind: 'falling', vanishDelay: 0.75, respawnDelay: 2.5, accentColor: 0xbae6fd },
        { id: 's4-fall2', pos: { x: 3.0, y: -2.6, z: 0 }, size: { x: 3.4, y: 0.8, z: 4.4 }, kind: 'falling', vanishDelay: 0.75, respawnDelay: 2.5, accentColor: 0xbae6fd },
        { id: 's4-mid', pos: { x: 9.0, y: -1.8, z: 0 }, size: { x: 5.6, y: 1.2, z: 5.0 }, kind: 'floating', style: 'safe-pad', accentColor: 0x34d399 },
        { id: 's4-ceil', pos: { x: 17.0, y: 8.6, z: 0 }, size: { x: 15.0, y: 1.4, z: 5.2 }, kind: 'ceiling', style: 'tower', accentColor: 0x7dd3fc },
        { id: 's4-exit', pos: { x: 25.0, y: -5.2, z: 0 }, size: { x: 9.5, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x10b981 },
      ],
      hazards: [
        { id: 's4-h1', kind: 'laser', pos: { x: 0.4, y: -8.2, z: 0 }, size: { x: 11.5, y: 0.5, z: 4.0 } },
        { id: 's4-h2', kind: 'rotating-laser', pos: { x: 16.5, y: 2.8, z: 0 }, size: { x: 4.4, y: 4.4, z: 1.0 }, beamLength: 4.4, rotSpeed: 1.2 },
      ],
      crystals: [
        { id: 's4-c1', pos: { x: -2.2, y: -2.4, z: 0 }, value: 150 },
        { id: 's4-c2', pos: { x: 3.0, y: -0.8, z: 0 }, value: 160 },
        { id: 's4-c3', pos: { x: 14.0, y: 6.4, z: 0 }, value: 180 },
        { id: 's4-c4', pos: { x: 20.0, y: 6.4, z: 0 }, value: 180 },
      ],
      checkpoints: [
        { id: 's4-cp1', pos: { x: 9.0, y: -1.2, z: 0 }, gravity: 'down' },
        { id: 's4-cp2', pos: { x: 21.8, y: 7.9, z: 0 }, gravity: 'up' },
      ],
      switches: [
        { id: 's4-sw1', kind: 'gravity', pos: { x: 17.2, y: 7.9, z: 0 }, normalDir: 'down', requiredGravity: 'up', latch: true, accentColor: 0x7dd3fc, label: 'CRYO LOCK' },
      ],
      doors: [
        { id: 's4-door', pos: { x: 22.8, y: -1.4, z: 0 }, size: { x: 0.85, y: 6.6, z: 5.2 }, requiredSwitchIds: ['s4-sw1'], accentColor: 0x7dd3fc },
      ],
      portalUnlockSwitches: ['s4-sw1'],
      cues: [],
      portalPos: { x: 27.2, y: -4.45, z: 0 },
      portalGravity: 'down',
    },
  },

  {
    id: 'story-05',
    number: 5,
    chapterCode: 'CH 05',
    worldNumber: 5,
    worldId: 'volcanic-lava',
    title: 'Caldera Descent',
    subtitle: 'Volcanic Core · Molten Conduit Run',
    summary:
      'Navigate above rising volcanic magma vents and seal the Forge Regulators before critical meltdown.',
    objectiveText: 'Seal both Forge Regulators and evacuate via the upper extraction deck.',
    rewardCoins: 350,
    rewardCrystals: 8,
    firstClearBonusCoins: 200,
    introDialogue: [
      {
        speaker: 'CONTROL-01',
        role: 'Orbital Telemetry',
        accentColor: '#fb923c',
        line: 'Thermal warning! Core stabilizers are redlining inside the Pyroclast Caldera. Stay off the magma floor.',
      },
    ],
    outroDialogue: [
      {
        speaker: 'VANGUARD PILOT',
        role: 'GRAVYX Unit 07',
        accentColor: '#fb923c',
        line: 'Regulators locked. Ascending back into orbit—next stop is the derelict Orbital Space Station.',
      },
    ],
    level: {
      id: 'story-05',
      number: 5,
      name: 'Ch 05 · Caldera Descent',
      subtitle: 'Story Mode · Volcanic Lava World',
      objective: 'Activate Forge Regulators Alpha & Beta and exit the caldera.',
      isTutorial: false,
      isStory: true,
      difficulty: 'Standard',
      parTime: 100,
      spawnPos: { x: -13.0, y: -2.0, z: 0 },
      initialGravity: 'down',
      bounds: { minX: -19, maxX: 34, minY: -12, maxY: 16, minZ: -5.5, maxZ: 5.5 },
      platforms: [
        { id: 's5-start', pos: { x: -11.5, y: -3.8, z: 0 }, size: { x: 8.5, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0xf97316 },
        { id: 's5-rot', pos: { x: -3.2, y: -1.5, z: 0 }, size: { x: 4.8, y: 0.9, z: 4.4 }, kind: 'rotating', rotSpeed: 0.75, accentColor: 0xfb923c },
        { id: 's5-mid', pos: { x: 4.5, y: -0.5, z: 0 }, size: { x: 5.8, y: 1.2, z: 5.0 }, kind: 'floating', style: 'safe-pad', accentColor: 0xfacc15 },
        { id: 's5-elev', pos: { x: 11.8, y: 1.8, z: 0 }, size: { x: 3.8, y: 0.9, z: 4.6 }, kind: 'moving', style: 'bridge', accentColor: 0xf97316, moveAxis: 'y', moveAmplitude: 3.8, moveSpeed: 1.3 },
        { id: 's5-ceil', pos: { x: 17.5, y: 9.2, z: 0 }, size: { x: 16.0, y: 1.5, z: 5.4 }, kind: 'ceiling', style: 'tower', accentColor: 0xef4444 },
        { id: 's5-exit', pos: { x: 25.5, y: -3.8, z: 0 }, size: { x: 9.0, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x10b981 },
      ],
      hazards: [
        { id: 's5-h1', kind: 'laser', pos: { x: 6.0, y: -9.5, z: 0 }, size: { x: 38.0, y: 1.6, z: 6.0 } },
        { id: 's5-h2', kind: 'electric-floor', pos: { x: 17.5, y: 8.35, z: 0 }, size: { x: 2.8, y: 0.35, z: 4.4 }, normalDir: 'down', pulsePeriod: 2.5, pulseDuty: 0.42 },
        { id: 's5-h3', kind: 'spinner', pos: { x: 18.0, y: 2.0, z: 0 }, size: { x: 2.2, y: 2.2, z: 1.6 }, moveAxis: 'x', moveAmplitude: 3.2, moveSpeed: 1.45, rotSpeed: 4.8 },
      ],
      crystals: [
        { id: 's5-c1', pos: { x: -3.2, y: 0.8, z: 0 }, value: 160 },
        { id: 's5-c2', pos: { x: 4.5, y: 1.4, z: 0 }, value: 170 },
        { id: 's5-c3', pos: { x: 11.8, y: 6.0, z: 0 }, value: 180 },
        { id: 's5-c4', pos: { x: 22.0, y: 6.6, z: 0 }, value: 200 },
      ],
      checkpoints: [
        { id: 's5-cp1', pos: { x: 4.5, y: 0.1, z: 0 }, gravity: 'down' },
        { id: 's5-cp2', pos: { x: 14.5, y: 8.45, z: 0 }, gravity: 'up' },
      ],
      switches: [
        { id: 's5-sw1', kind: 'pressure', pos: { x: 6.2, y: 0.1, z: 0 }, normalDir: 'up', latch: true, accentColor: 0xfacc15, label: 'FORGE A' },
        { id: 's5-sw2', kind: 'gravity', pos: { x: 22.0, y: 8.45, z: 0 }, normalDir: 'down', requiredGravity: 'up', latch: true, accentColor: 0xf97316, label: 'FORGE B' },
      ],
      doors: [
        { id: 's5-door', pos: { x: 23.0, y: 0.2, z: 0 }, size: { x: 0.85, y: 6.8, z: 5.2 }, requiredSwitchIds: ['s5-sw1', 's5-sw2'], accentColor: 0xf97316 },
      ],
      portalUnlockSwitches: ['s5-sw1', 's5-sw2'],
      cues: [],
      portalPos: { x: 27.4, y: -3.05, z: 0 },
      portalGravity: 'down',
    },
  },

  {
    id: 'story-06',
    number: 6,
    chapterCode: 'CH 06',
    worldNumber: 6,
    worldId: 'space-station',
    title: 'Orbital Override',
    subtitle: 'Space Station · Zero-G Airlock Array',
    summary:
      'Board the silent Aegis Orbital Station, bypass automated defense lasers, and restore hull telemetry.',
    objectiveText: 'Link the Station Core and Airlock switches across 4-axis corridors.',
    rewardCoins: 420,
    rewardCrystals: 9,
    firstClearBonusCoins: 240,
    introDialogue: [
      {
        speaker: 'AEGIS AI',
        role: 'Station Security',
        accentColor: '#38bdf8',
        line: 'Alert: Unauthorized gravitational distortion detected inside Deck 06. Lockdown gates armed.',
      },
      {
        speaker: 'VANGUARD PILOT',
        role: 'GRAVYX Unit 07',
        accentColor: '#22d3ee',
        line: 'Overriding lockdown locally. Time to wake up the orbital array.',
      },
    ],
    outroDialogue: [
      {
        speaker: 'CONTROL-01',
        role: 'Orbital Telemetry',
        accentColor: '#38bdf8',
        line: 'Station telemetry restored! Look at those long-range sensors—a tear into the Dark Dimension is opening!',
      },
    ],
    level: {
      id: 'story-06',
      number: 6,
      name: 'Ch 06 · Orbital Override',
      subtitle: 'Story Mode · Orbital Space Station',
      objective: 'Bypass the Airlock security grids and restore Station Telemetry.',
      isTutorial: false,
      isStory: true,
      difficulty: 'Standard',
      parTime: 100,
      spawnPos: { x: -14.0, y: -3.4, z: 0 },
      initialGravity: 'down',
      bounds: { minX: -20, maxX: 36, minY: -13, maxY: 15, minZ: -5.5, maxZ: 5.5 },
      platforms: [
        { id: 's6-start', pos: { x: -11.5, y: -5.2, z: 0 }, size: { x: 10.0, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x38bdf8 },
        { id: 's6-wall-l', pos: { x: -17.0, y: 2.0, z: 0 }, size: { x: 1.6, y: 16.0, z: 5.4 }, kind: 'wall', style: 'tower', accentColor: 0x0ea5e9 },
        { id: 's6-ceil', pos: { x: 0.0, y: 9.2, z: 0 }, size: { x: 32.0, y: 1.5, z: 5.4 }, kind: 'ceiling', style: 'tower', accentColor: 0x6366f1 },
        { id: 's6-shuttle', pos: { x: 3.5, y: 0.5, z: 0 }, size: { x: 4.5, y: 0.9, z: 4.6 }, kind: 'moving', style: 'bridge', accentColor: 0x22d3ee, moveAxis: 'x', moveAmplitude: 4.2, moveSpeed: 1.4 },
        { id: 's6-mid', pos: { x: 14.0, y: -5.2, z: 0 }, size: { x: 8.5, y: 1.5, z: 5.4 }, kind: 'floor', style: 'safe-pad', hasIslandBase: true, accentColor: 0x38bdf8 },
        { id: 's6-wall-r', pos: { x: 20.5, y: 2.0, z: 0 }, size: { x: 1.6, y: 14.0, z: 5.4 }, kind: 'wall', style: 'tower', accentColor: 0x818cf8 },
        { id: 's6-exit', pos: { x: 28.0, y: -5.2, z: 0 }, size: { x: 9.0, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x10b981 },
      ],
      hazards: [
        { id: 's6-h1', kind: 'rotating-laser', pos: { x: -6.5, y: 2.0, z: 0 }, size: { x: 4.8, y: 4.8, z: 1.0 }, beamLength: 4.8, rotSpeed: 1.25 },
        { id: 's6-h2', kind: 'crusher', pos: { x: 9.5, y: 7.3, z: 0 }, size: { x: 2.0, y: 2.1, z: 2.2 }, moveAxis: 'z', moveAmplitude: 1.6, moveSpeed: 1.9 },
        { id: 's6-h3', kind: 'spikes', pos: { x: 19.4, y: 0.5, z: 0 }, size: { x: 0.55, y: 2.6, z: 4.4 }, normalDir: 'left' },
      ],
      crystals: [
        { id: 's6-c1', pos: { x: -14.5, y: 4.0, z: 0 }, value: 170 },
        { id: 's6-c2', pos: { x: 3.5, y: 2.2, z: 0 }, value: 180 },
        { id: 's6-c3', pos: { x: 14.0, y: -3.2, z: 0 }, value: 190 },
        { id: 's6-c4', pos: { x: 18.2, y: 6.4, z: 0 }, value: 210 },
      ],
      checkpoints: [
        { id: 's6-cp1', pos: { x: -5.0, y: 8.45, z: 0 }, gravity: 'up' },
        { id: 's6-cp2', pos: { x: 14.0, y: -4.45, z: 0 }, gravity: 'down' },
      ],
      switches: [
        { id: 's6-sw1', kind: 'gravity', pos: { x: -16.2, y: 5.0, z: 0 }, normalDir: 'right', requiredGravity: 'left', latch: true, accentColor: 0x38bdf8, label: 'AIRLOCK I' },
        { id: 's6-sw2', kind: 'gravity', pos: { x: 19.7, y: 5.5, z: 0 }, normalDir: 'left', requiredGravity: 'right', latch: true, accentColor: 0x818cf8, label: 'AIRLOCK II' },
      ],
      doors: [
        { id: 's6-door', pos: { x: 24.8, y: -1.4, z: 0 }, size: { x: 0.85, y: 6.8, z: 5.2 }, requiredSwitchIds: ['s6-sw1', 's6-sw2'], accentColor: 0x38bdf8 },
      ],
      portalUnlockSwitches: ['s6-sw1', 's6-sw2'],
      cues: [],
      portalPos: { x: 30.0, y: -4.45, z: 0 },
      portalGravity: 'down',
    },
  },

  {
    id: 'story-07',
    number: 7,
    chapterCode: 'CH 07',
    worldNumber: 7,
    worldId: 'dark-dimension',
    title: 'Singularity Rift',
    subtitle: 'Dark Dimension · Phase-Shifting Abyss',
    summary:
      'Step inside the violet Void Rift where platforms phase in and out of existence.',
    objectiveText: 'Traverse phase-locked islands and seal the Dark Rift anchors.',
    rewardCoins: 500,
    rewardCrystals: 11,
    firstClearBonusCoins: 280,
    introDialogue: [
      {
        speaker: 'CONTROL-01',
        role: 'Orbital Telemetry',
        accentColor: '#a78bfa',
        line: 'Signal interference maximal—entering the Dark Dimension. Timed reality platforms flicker every few seconds.',
      },
    ],
    outroDialogue: [
      {
        speaker: 'VANGUARD PILOT',
        role: 'GRAVYX Unit 07',
        accentColor: '#a78bfa',
        line: 'Rift stabilized! Emerging into uncharted space—the Alien Bio-Sphere lies dead ahead.',
      },
    ],
    level: {
      id: 'story-07',
      number: 7,
      name: 'Ch 07 · Singularity Rift',
      subtitle: 'Story Mode · Dark Void Dimension',
      objective: 'Time your gravity shifts across phase platforms and reach the Rift Exit.',
      isTutorial: false,
      isStory: true,
      difficulty: 'Expert',
      parTime: 105,
      spawnPos: { x: -13.5, y: -3.2, z: 0 },
      initialGravity: 'down',
      bounds: { minX: -20, maxX: 36, minY: -13, maxY: 16, minZ: -5.5, maxZ: 5.5 },
      platforms: [
        { id: 's7-start', pos: { x: -12.0, y: -5.0, z: 0 }, size: { x: 8.5, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0xa78bfa },
        { id: 's7-timed1', pos: { x: -3.5, y: -3.5, z: 0 }, size: { x: 4.0, y: 0.85, z: 4.4 }, kind: 'timed', timedOnDuration: 2.8, timedOffDuration: 1.6, accentColor: 0xc084fc },
        { id: 's7-timed2', pos: { x: 3.5, y: 4.5, z: 0 }, size: { x: 4.4, y: 0.9, z: 4.4 }, kind: 'timed', timedOnDuration: 2.8, timedOffDuration: 1.6, timedPhase: 1.2, accentColor: 0xa855f7 },
        { id: 's7-mid', pos: { x: 11.0, y: 0.0, z: 0 }, size: { x: 5.8, y: 1.2, z: 5.0 }, kind: 'floating', style: 'safe-pad', accentColor: 0x38bdf8 },
        { id: 's7-rot', pos: { x: 18.8, y: 2.0, z: 0 }, size: { x: 4.8, y: 0.9, z: 4.4 }, kind: 'rotating', rotSpeed: 0.95, accentColor: 0xf43f5e },
        { id: 's7-exit', pos: { x: 27.5, y: -5.0, z: 0 }, size: { x: 9.0, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x10b981 },
      ],
      hazards: [
        { id: 's7-h1', kind: 'spinner', pos: { x: 0.0, y: 0.5, z: 0 }, size: { x: 2.2, y: 2.2, z: 1.6 }, moveAxis: 'z', moveAmplitude: 1.6, moveSpeed: 1.9, rotSpeed: 5.2 },
        { id: 's7-h2', kind: 'rotating-laser', pos: { x: 18.8, y: -3.2, z: 0 }, size: { x: 4.4, y: 4.4, z: 1.0 }, beamLength: 4.4, rotSpeed: 1.35 },
      ],
      crystals: [
        { id: 's7-c1', pos: { x: -3.5, y: -1.6, z: 0 }, value: 180 },
        { id: 's7-c2', pos: { x: 3.5, y: 2.6, z: 0 }, value: 200 },
        { id: 's7-c3', pos: { x: 11.0, y: 1.9, z: 0 }, value: 200 },
        { id: 's7-c4', pos: { x: 18.8, y: 4.5, z: 0 }, value: 220 },
      ],
      checkpoints: [
        { id: 's7-cp1', pos: { x: 11.0, y: 0.6, z: 0 }, gravity: 'down' },
      ],
      switches: [
        { id: 's7-sw1', kind: 'gravity', pos: { x: 3.5, y: 4.05, z: 0 }, normalDir: 'down', requiredGravity: 'up', latch: true, accentColor: 0xa78bfa, label: 'VOID I' },
        { id: 's7-sw2', kind: 'pressure', pos: { x: 12.6, y: 0.6, z: 0 }, normalDir: 'up', latch: true, accentColor: 0xf43f5e, label: 'VOID II' },
      ],
      doors: [
        { id: 's7-door', pos: { x: 24.5, y: -1.2, z: 0 }, size: { x: 0.85, y: 6.8, z: 5.2 }, requiredSwitchIds: ['s7-sw1', 's7-sw2'], accentColor: 0xa78bfa },
      ],
      portalUnlockSwitches: ['s7-sw1', 's7-sw2'],
      cues: [],
      portalPos: { x: 29.5, y: -4.25, z: 0 },
      portalGravity: 'down',
    },
  },

  {
    id: 'story-08',
    number: 8,
    chapterCode: 'CH 08',
    worldNumber: 8,
    worldId: 'alien-planet',
    title: 'Xeno Hive Canopy',
    subtitle: 'Alien Planet · Bioluminescent Spore Web',
    summary:
      'Infiltrate the living Xeno Hive and extract its gravitational pheromone relay.',
    objectiveText: 'Navigate the vertical hive spires and open the Chrysalis Portal.',
    rewardCoins: 580,
    rewardCrystals: 13,
    firstClearBonusCoins: 320,
    introDialogue: [
      {
        speaker: 'CONTROL-01',
        role: 'Orbital Telemetry',
        accentColor: '#10b981',
        line: 'Bio-organic gravity pockets surround this world. Expect aggressive rotating hazards around the canopy nodes.',
      },
    ],
    outroDialogue: [
      {
        speaker: 'VANGUARD PILOT',
        role: 'GRAVYX Unit 07',
        accentColor: '#f472b6',
        line: 'Bio-relay extracted. Translating frequencies... it points directly into the Cybernetic Nexus Matrix.',
      },
    ],
    level: {
      id: 'story-08',
      number: 8,
      name: 'Ch 08 · Xeno Hive Canopy',
      subtitle: 'Story Mode · Alien Planet Xeno',
      objective: 'Scale the twin Hive Spires and neutralize the Chrysalis Seal.',
      isTutorial: false,
      isStory: true,
      difficulty: 'Expert',
      parTime: 110,
      spawnPos: { x: -13.0, y: -3.5, z: 0 },
      initialGravity: 'down',
      bounds: { minX: -20, maxX: 38, minY: -13, maxY: 17, minZ: -5.5, maxZ: 5.5 },
      platforms: [
        { id: 's8-start', pos: { x: -11.5, y: -5.2, z: 0 }, size: { x: 9.0, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x10b981 },
        { id: 's8-spire1', pos: { x: -4.0, y: 1.5, z: 0 }, size: { x: 1.8, y: 13.5, z: 5.2 }, kind: 'wall', style: 'tower', accentColor: 0x34d399 },
        { id: 's8-canopy', pos: { x: 4.5, y: 9.5, z: 0 }, size: { x: 16.0, y: 1.5, z: 5.4 }, kind: 'ceiling', style: 'tower', accentColor: 0xf472b6 },
        { id: 's8-elev', pos: { x: 14.5, y: 1.5, z: 0 }, size: { x: 4.2, y: 1.0, z: 4.6 }, kind: 'moving', style: 'bridge', accentColor: 0x10b981, moveAxis: 'y', moveAmplitude: 4.2, moveSpeed: 1.5 },
        { id: 's8-spire2', pos: { x: 22.0, y: 1.5, z: 0 }, size: { x: 1.8, y: 14.5, z: 5.2 }, kind: 'wall', style: 'tower', accentColor: 0xf472b6 },
        { id: 's8-exit', pos: { x: 29.0, y: -5.2, z: 0 }, size: { x: 10.0, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x10b981 },
      ],
      hazards: [
        { id: 's8-h1', kind: 'electric-floor', pos: { x: 4.5, y: 8.65, z: 0 }, size: { x: 3.0, y: 0.35, z: 4.4 }, normalDir: 'down', pulsePeriod: 2.3, pulseDuty: 0.44 },
        { id: 's8-h2', kind: 'spinner', pos: { x: 9.5, y: 2.0, z: 0 }, size: { x: 2.3, y: 2.3, z: 1.6 }, moveAxis: 'z', moveAmplitude: 1.6, moveSpeed: 2.0, rotSpeed: 5.4 },
        { id: 's8-h3', kind: 'spikes', pos: { x: 20.8, y: -2.0, z: 0 }, size: { x: 0.55, y: 2.6, z: 4.4 }, normalDir: 'left' },
      ],
      crystals: [
        { id: 's8-c1', pos: { x: -6.2, y: 3.5, z: 0 }, value: 190 },
        { id: 's8-c2', pos: { x: 4.5, y: 6.5, z: 0 }, value: 210 },
        { id: 's8-c3', pos: { x: 14.5, y: 5.2, z: 0 }, value: 210 },
        { id: 's8-c4', pos: { x: 19.6, y: 4.8, z: 0 }, value: 240 },
      ],
      checkpoints: [
        { id: 's8-cp1', pos: { x: -0.5, y: 8.75, z: 0 }, gravity: 'up' },
        { id: 's8-cp2', pos: { x: 14.5, y: 2.0, z: 0 }, gravity: 'down' },
      ],
      switches: [
        { id: 's8-sw1', kind: 'gravity', pos: { x: -4.9, y: 4.5, z: 0 }, normalDir: 'left', requiredGravity: 'right', latch: true, accentColor: 0x34d399, label: 'HIVE I' },
        { id: 's8-sw2', kind: 'gravity', pos: { x: 21.1, y: 5.0, z: 0 }, normalDir: 'left', requiredGravity: 'right', latch: true, accentColor: 0xf472b6, label: 'HIVE II' },
      ],
      doors: [
        { id: 's8-door', pos: { x: 25.8, y: -1.4, z: 0 }, size: { x: 0.85, y: 6.8, z: 5.2 }, requiredSwitchIds: ['s8-sw1', 's8-sw2'], accentColor: 0x10b981 },
      ],
      portalUnlockSwitches: ['s8-sw1', 's8-sw2'],
      cues: [],
      portalPos: { x: 31.0, y: -4.45, z: 0 },
      portalGravity: 'down',
    },
  },

  {
    id: 'story-09',
    number: 9,
    chapterCode: 'CH 09',
    worldNumber: 9,
    worldId: 'cybernetic-world',
    title: 'Firewall Citadel',
    subtitle: 'Cybernetic World · Nexus Data Core',
    summary:
      'Break through the Cybernetic Architect’s triple firewall and claim the Omega Key.',
    objectiveText: 'Trigger all 3 Firewall Nodes across the Cyber Matrix.',
    rewardCoins: 680,
    rewardCrystals: 15,
    firstClearBonusCoins: 380,
    introDialogue: [
      {
        speaker: 'NEXUS ARCHITECT',
        role: 'Cybernetic Sovereign',
        accentColor: '#22c55e',
        line: 'Firewall Citadel integrity at 100%. Pilot velocity inadequate. Initiating pulse sweeps.',
      },
      {
        speaker: 'VANGUARD PILOT',
        role: 'GRAVYX Unit 07',
        accentColor: '#22d3ee',
        line: 'Three encryption locks stand between me and the Cosmic Core. Going full throttle.',
      },
    ],
    outroDialogue: [
      {
        speaker: 'CONTROL-01',
        role: 'Orbital Telemetry',
        accentColor: '#22c55e',
        line: 'Omega Key acquired! The gateway to Cosmic Aetherion is open. Finish this, Pilot!',
      },
    ],
    level: {
      id: 'story-09',
      number: 9,
      name: 'Ch 09 · Firewall Citadel',
      subtitle: 'Story Mode · Cybernetic World',
      objective: 'Activate all 3 Cyber Matrix locks and breach the Final Gateway.',
      isTutorial: false,
      isStory: true,
      difficulty: 'Expert',
      parTime: 115,
      spawnPos: { x: -14.0, y: -3.5, z: 0 },
      initialGravity: 'down',
      bounds: { minX: -20, maxX: 40, minY: -13, maxY: 17, minZ: -5.5, maxZ: 5.5 },
      platforms: [
        { id: 's9-start', pos: { x: -11.5, y: -5.2, z: 0 }, size: { x: 9.0, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x22c55e },
        { id: 's9-moving1', pos: { x: -2.0, y: -4.2, z: 0 }, size: { x: 4.0, y: 0.9, z: 4.6 }, kind: 'moving', style: 'bridge', accentColor: 0x06b6d4, moveAxis: 'x', moveAmplitude: 2.8, moveSpeed: 1.6 },
        { id: 's9-hub', pos: { x: 6.5, y: -1.5, z: 0 }, size: { x: 6.2, y: 1.2, z: 5.0 }, kind: 'floating', style: 'safe-pad', accentColor: 0x22c55e },
        { id: 's9-ceil', pos: { x: 10.0, y: 9.4, z: 0 }, size: { x: 22.0, y: 1.5, z: 5.4 }, kind: 'ceiling', style: 'tower', accentColor: 0x06b6d4 },
        { id: 's9-fall', pos: { x: 17.5, y: 2.2, z: 0 }, size: { x: 3.8, y: 0.85, z: 4.4 }, kind: 'falling', vanishDelay: 0.7, respawnDelay: 2.4, accentColor: 0xf59e0b },
        { id: 's9-exit', pos: { x: 29.0, y: -5.2, z: 0 }, size: { x: 12.0, y: 1.5, z: 5.4 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0x10b981 },
      ],
      hazards: [
        { id: 's9-h1', kind: 'rotating-laser', pos: { x: 2.0, y: 3.8, z: 0 }, size: { x: 4.8, y: 4.8, z: 1.0 }, beamLength: 4.8, rotSpeed: 1.4 },
        { id: 's9-h2', kind: 'electric-floor', pos: { x: 14.0, y: 8.55, z: 0 }, size: { x: 2.8, y: 0.35, z: 4.4 }, normalDir: 'down', pulsePeriod: 2.2, pulseDuty: 0.45 },
        { id: 's9-h3', kind: 'crusher', pos: { x: 24.5, y: -2.2, z: 0 }, size: { x: 2.0, y: 2.2, z: 2.2 }, moveAxis: 'z', moveAmplitude: 1.6, moveSpeed: 2.1 },
      ],
      crystals: [
        { id: 's9-c1', pos: { x: -2.0, y: -2.2, z: 0 }, value: 200 },
        { id: 's9-c2', pos: { x: 6.5, y: 0.4, z: 0 }, value: 220 },
        { id: 's9-c3', pos: { x: 10.0, y: 7.0, z: 0 }, value: 240 },
        { id: 's9-c4', pos: { x: 17.5, y: 4.2, z: 0 }, value: 260 },
      ],
      checkpoints: [
        { id: 's9-cp1', pos: { x: 6.5, y: -0.9, z: 0 }, gravity: 'down' },
        { id: 's9-cp2', pos: { x: 18.5, y: 8.65, z: 0 }, gravity: 'up' },
      ],
      switches: [
        { id: 's9-sw1', kind: 'pressure', pos: { x: 8.2, y: -0.9, z: 0 }, normalDir: 'up', latch: true, accentColor: 0x22c55e, label: 'NODE 1' },
        { id: 's9-sw2', kind: 'gravity', pos: { x: 5.5, y: 8.65, z: 0 }, normalDir: 'down', requiredGravity: 'up', latch: true, accentColor: 0x06b6d4, label: 'NODE 2' },
        { id: 's9-sw3', kind: 'pressure', pos: { x: 24.8, y: -4.45, z: 0 }, normalDir: 'up', latch: true, accentColor: 0xfacc15, label: 'NODE 3' },
      ],
      doors: [
        { id: 's9-door', pos: { x: 27.5, y: -1.4, z: 0 }, size: { x: 0.85, y: 6.8, z: 5.2 }, requiredSwitchIds: ['s9-sw1', 's9-sw2', 's9-sw3'], accentColor: 0x22c55e },
      ],
      portalUnlockSwitches: ['s9-sw1', 's9-sw2', 's9-sw3'],
      cues: [],
      portalPos: { x: 32.0, y: -4.45, z: 0 },
      portalGravity: 'down',
    },
  },

  {
    id: 'story-10',
    number: 10,
    chapterCode: 'CH 10',
    worldNumber: 10,
    worldId: 'cosmic-legendary',
    title: 'Crown of Aetherion',
    subtitle: 'Cosmic Continuum · Beyond Gravity Finale',
    summary:
      'Enter the golden Aetherion Sanctuary at the edge of spacetime, synchronize the Celestial Seals, and restore universal gravity balance.',
    objectiveText: 'Harmonize all Cosmic Seals across 4 axes to ignite the Ascension Portal.',
    rewardCoins: 1200,
    rewardCrystals: 25,
    firstClearBonusCoins: 600,
    introDialogue: [
      {
        speaker: 'CONTROL-01',
        role: 'Orbital Telemetry',
        accentColor: '#fbbf24',
        line: 'This is it, Pilot—the Aetherion Core. Every world’s gravitational field converges here.',
      },
      {
        speaker: 'VANGUARD PILOT',
        role: 'GRAVYX Unit 07',
        accentColor: '#fde68a',
        line: 'All systems nominal. Stepping beyond gravity to restore the continuum.',
      },
    ],
    outroDialogue: [
      {
        speaker: 'AETHERION CORE',
        role: 'Celestial Resonance',
        accentColor: '#fde68a',
        line: 'Harmonic alignment 100%. All ten Gravity Worlds are restored. You are the Gravity Master.',
      },
    ],
    level: {
      id: 'story-10',
      number: 10,
      name: 'Ch 10 · Crown of Aetherion',
      subtitle: 'Story Mode Finale · Cosmic Legendary World',
      objective: 'Synchronize the 3 Celestial Seals and enter the Golden Ascension Portal.',
      isTutorial: false,
      isStory: true,
      difficulty: 'Expert',
      parTime: 130,
      spawnPos: { x: -14.5, y: -3.5, z: 0 },
      initialGravity: 'down',
      bounds: { minX: -22, maxX: 42, minY: -14, maxY: 18, minZ: -5.5, maxZ: 5.5 },
      platforms: [
        { id: 's10-start', pos: { x: -12.0, y: -5.5, z: 0 }, size: { x: 9.5, y: 1.5, z: 5.6 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0xfbbf24 },
        { id: 's10-wall-l', pos: { x: -18.0, y: 2.5, z: 0 }, size: { x: 1.6, y: 17.5, z: 5.4 }, kind: 'wall', style: 'tower', accentColor: 0xfde68a },
        { id: 's10-ceil', pos: { x: 2.0, y: 10.2, z: 0 }, size: { x: 34.0, y: 1.5, z: 5.6 }, kind: 'ceiling', style: 'tower', accentColor: 0xa855f7 },
        { id: 's10-rot', pos: { x: -1.5, y: 0.5, z: 0 }, size: { x: 5.2, y: 0.9, z: 4.6 }, kind: 'rotating', rotSpeed: 0.95, accentColor: 0xfbbf24 },
        { id: 's10-timed', pos: { x: 8.5, y: -2.0, z: 0 }, size: { x: 4.5, y: 0.9, z: 4.6 }, kind: 'timed', timedOnDuration: 3.0, timedOffDuration: 1.5, accentColor: 0x38bdf8 },
        { id: 's10-mid', pos: { x: 17.5, y: -5.5, z: 0 }, size: { x: 7.5, y: 1.5, z: 5.4 }, kind: 'floor', style: 'safe-pad', hasIslandBase: true, accentColor: 0xfbbf24 },
        { id: 's10-wall-r', pos: { x: 23.0, y: 2.5, z: 0 }, size: { x: 1.6, y: 16.5, z: 5.4 }, kind: 'wall', style: 'tower', accentColor: 0xfde68a },
        { id: 's10-exit', pos: { x: 31.5, y: -5.5, z: 0 }, size: { x: 11.0, y: 1.5, z: 5.6 }, kind: 'floor', style: 'island', hasIslandBase: true, accentColor: 0xfbbf24 },
      ],
      hazards: [
        { id: 's10-h1', kind: 'rotating-laser', pos: { x: -7.5, y: 3.5, z: 0 }, size: { x: 5.0, y: 5.0, z: 1.0 }, beamLength: 5.0, rotSpeed: 1.4 },
        { id: 's10-h2', kind: 'spinner', pos: { x: 12.5, y: 4.8, z: 0 }, size: { x: 2.3, y: 2.3, z: 1.6 }, moveAxis: 'z', moveAmplitude: 1.6, moveSpeed: 2.1, rotSpeed: 5.6 },
        { id: 's10-h3', kind: 'electric-floor', pos: { x: 17.5, y: -4.65, z: 0 }, size: { x: 2.4, y: 0.35, z: 4.4 }, normalDir: 'up', pulsePeriod: 2.2, pulseDuty: 0.44 },
      ],
      crystals: [
        { id: 's10-c1', pos: { x: -15.2, y: 4.2, z: 0 }, value: 250 },
        { id: 's10-c2', pos: { x: -1.5, y: 2.8, z: 0 }, value: 260 },
        { id: 's10-c3', pos: { x: 8.5, y: 0.0, z: 0 }, value: 280 },
        { id: 's10-c4', pos: { x: 20.5, y: 6.4, z: 0 }, value: 320 },
      ],
      checkpoints: [
        { id: 's10-cp1', pos: { x: -7.0, y: 9.45, z: 0 }, gravity: 'up' },
        { id: 's10-cp2', pos: { x: 19.5, y: -4.75, z: 0 }, gravity: 'down' },
      ],
      switches: [
        { id: 's10-sw1', kind: 'gravity', pos: { x: -17.2, y: 5.5, z: 0 }, normalDir: 'right', requiredGravity: 'left', latch: true, accentColor: 0xfbbf24, label: 'SEAL I' },
        { id: 's10-sw2', kind: 'gravity', pos: { x: 10.0, y: 9.45, z: 0 }, normalDir: 'down', requiredGravity: 'up', latch: true, accentColor: 0xa855f7, label: 'SEAL II' },
        { id: 's10-sw3', kind: 'gravity', pos: { x: 22.2, y: 5.5, z: 0 }, normalDir: 'left', requiredGravity: 'right', latch: true, accentColor: 0xfde68a, label: 'SEAL III' },
      ],
      doors: [
        { id: 's10-door', pos: { x: 27.2, y: -1.6, z: 0 }, size: { x: 0.85, y: 7.0, z: 5.4 }, requiredSwitchIds: ['s10-sw1', 's10-sw2', 's10-sw3'], accentColor: 0xfbbf24 },
      ],
      portalUnlockSwitches: ['s10-sw1', 's10-sw2', 's10-sw3'],
      cues: [],
      portalPos: { x: 33.8, y: -4.75, z: 0 },
      portalGravity: 'down',
    },
  },
];

export function getStoryChapterById(id: string): StoryChapterDef | undefined {
  return STORY_CHAPTERS.find((c) => c.id === id);
}

export function getStoryChapterByNumber(num: number): StoryChapterDef | undefined {
  return STORY_CHAPTERS.find((c) => c.number === num);
}

export function getStoryClearedCount(save: SaveData): number {
  let count = 0;
  for (const ch of STORY_CHAPTERS) {
    if (save.storyStats?.[ch.id]?.completed) count++;
  }
  return count;
}

export function isStoryChapterUnlocked(save: SaveData, chapterNumber: number): boolean {
  if (chapterNumber <= 1) return true;
  if (chapterNumber <= (save.highestStoryUnlocked ?? 1)) return true;
  const prev = getStoryChapterByNumber(chapterNumber - 1);
  return prev ? Boolean(save.storyStats?.[prev.id]?.completed) : false;
}
