import { EnemyDef, EnemyKind, LevelDef, PlatformDef } from './types';

export interface MilestoneChallengeInfo {
  sectorNumber: number;
  kind: 'mechanics' | 'mini-boss' | 'boss' | 'final-boss';
  title: string;
  subtitle: string;
}

export const MILESTONE_CHALLENGES: MilestoneChallengeInfo[] = [
  { sectorNumber: 1, kind: 'mechanics', title: 'Gravity Fundamentals', subtitle: '4-way gravity shift & safe crystal training' },
  { sectorNumber: 4, kind: 'mechanics', title: 'Patrol Drones', subtitle: 'First aerial drone patrols & dash-strikes' },
  { sectorNumber: 5, kind: 'mini-boss', title: 'SKYGUARD SENTINEL', subtitle: 'Mini-Boss · Chimney Relay Encounter' },
  { sectorNumber: 10, kind: 'boss', title: 'VALKYRIE-09 APEX', subtitle: 'World 01 Boss · Plasma Volleys & Sweepers' },
  { sectorNumber: 15, kind: 'mini-boss', title: 'CRYO VANGUARD', subtitle: 'Mini-Boss · Dual Polarity Vault' },
  { sectorNumber: 20, kind: 'boss', title: 'CHRONOS HYDRA APEX', subtitle: 'World 02 Boss · Stasis Mines & Drones' },
  { sectorNumber: 25, kind: 'mini-boss', title: 'PRISM WARDEN', subtitle: 'Mini-Boss · Dual-Wing Seal Guardian' },
  { sectorNumber: 30, kind: 'boss', title: 'SOLARIUM SOVEREIGN', subtitle: 'World 03 Boss · Solar Shockwaves' },
  { sectorNumber: 35, kind: 'mini-boss', title: 'OBSERVATORY SERPENT', subtitle: 'Mini-Boss · Twin Laser Domes' },
  { sectorNumber: 40, kind: 'boss', title: 'GLACIAL ARCHON', subtitle: 'World 04 Boss · Cryo-Prism Arena' },
  { sectorNumber: 45, kind: 'mini-boss', title: 'NEXUS ENFORCER', subtitle: 'Mini-Boss · Gyro Tower Guardian' },
  { sectorNumber: 50, kind: 'boss', title: 'OMEGA APEX', subtitle: 'World 05 Boss · Quad-Node Sanctum' },
  { sectorNumber: 55, kind: 'mini-boss', title: 'ATOLL INTERCEPTOR', subtitle: 'Mini-Boss · Floating Archipelago' },
  { sectorNumber: 60, kind: 'boss', title: 'AEGIS SOVEREIGN', subtitle: 'World 06 Boss · Zenith Crown Citadel' },
  { sectorNumber: 65, kind: 'mini-boss', title: 'CHRONO STALKER', subtitle: 'Mini-Boss · Timed Velocity Arena' },
  { sectorNumber: 70, kind: 'boss', title: 'CHRONO SINGULARITY', subtitle: 'World 07 Boss · Overdrive Lockdown' },
  { sectorNumber: 75, kind: 'mini-boss', title: 'UMBRAL WARDEN', subtitle: 'Mini-Boss · Dark Dimension Conduit' },
  { sectorNumber: 80, kind: 'boss', title: 'XENO MATRIARCH', subtitle: 'World 08 Boss · Cloaked Sanctum' },
  { sectorNumber: 85, kind: 'mini-boss', title: 'VOID WARDEN-X', subtitle: 'Mini-Boss · Void Mines & Crossbeams' },
  { sectorNumber: 90, kind: 'boss', title: 'RIFT OVERLORD ZETA', subtitle: 'World 09 Boss · Meteor Columns' },
  { sectorNumber: 95, kind: 'mini-boss', title: 'CELESTIAL WARDEN', subtitle: 'Mini-Boss · Golden Sanctum Sentinel' },
  { sectorNumber: 99, kind: 'boss', title: 'CHRONOS EMPEROR', subtitle: 'Pre-Finale Overlord · Tri-Core Gauntlet' },
  { sectorNumber: 100, kind: 'final-boss', title: 'AETHERION INFINITY', subtitle: 'Final Boss · 3-Phase Celestial Sovereign' },
];

export const MINI_BOSS_SECTORS = new Set<number>([
  5, 15, 25, 35, 45, 55, 65, 75, 85, 95,
]);

export const WORLD_BOSS_SECTORS = new Set<number>([
  10, 20, 30, 40, 50, 60, 70, 80, 90, 99, 100,
]);

export function isMiniBossSector(sectorNumber: number): boolean {
  return MINI_BOSS_SECTORS.has(sectorNumber);
}

export function isBossSector(sectorNumber: number): boolean {
  return WORLD_BOSS_SECTORS.has(sectorNumber);
}

export function getChallengeTierForLevel(sectorNumber: number): string {
  if (sectorNumber <= 3) return 'Gravity Calibration';
  if (sectorNumber <= 10) return 'Skyward Patrols & Switches';
  if (sectorNumber <= 20) return 'Sniper Drones & Moving Bridges';
  if (sectorNumber <= 30) return 'Hunter AI & Dual Security Seals';
  if (sectorNumber <= 40) return 'Timed Spans & Cryo Chambers';
  if (sectorNumber <= 50) return 'Multi-Axis Sanctum Gauntlets';
  if (sectorNumber <= 60) return 'Warden Spreads & High-Altitude Orbits';
  if (sectorNumber <= 70) return 'Strict Timers & Overdrive Relays';
  if (sectorNumber <= 80) return 'Dark Dimension Cloaked Paths';
  if (sectorNumber <= 90) return 'Extreme Quad-Axis Lockdowns';
  return 'Celestial Crown & Final Ascension';
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function dist2D(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}

interface CandidateSpot {
  x: number;
  y: number;
  axis: 'x' | 'y';
  range: number;
}

function isSafeEnemySpot(level: LevelDef, x: number, y: number): boolean {
  const { bounds, spawnPos, portalPos, hazards, doors } = level;
  if (
    x < bounds.minX + 1.8 ||
    x > bounds.maxX - 1.8 ||
    y < bounds.minY + 1.8 ||
    y > bounds.maxY - 1.8
  ) {
    return false;
  }
  if (dist2D(x, y, spawnPos.x, spawnPos.y) < 5.4) return false;
  if (dist2D(x, y, portalPos.x, portalPos.y) < 3.4) return false;

  for (const h of hazards) {
    const hw = Math.max(1.2, h.size.x * 0.5 + 0.9);
    const hh = Math.max(1.2, h.size.y * 0.5 + 0.9);
    if (Math.abs(x - h.pos.x) < hw && Math.abs(y - h.pos.y) < hh) {
      return false;
    }
  }
  for (const d of doors ?? []) {
    if (Math.abs(x - d.pos.x) < d.size.x * 0.5 + 1.2 && Math.abs(y - d.pos.y) < d.size.y * 0.5 + 0.8) {
      return false;
    }
  }
  return true;
}

function collectCandidateSpots(level: LevelDef): CandidateSpot[] {
  const spots: CandidateSpot[] = [];
  const { bounds } = level;

  const isAnchorable = (p: PlatformDef): boolean =>
    p.kind !== 'divider' &&
    !p.invisible &&
    p.kind !== 'falling' &&
    p.kind !== 'vanish' &&
    p.kind !== 'timed';

  // Primary: Hover lanes above floors/floating decks or below ceilings
  for (const p of level.platforms) {
    if (!isAnchorable(p)) continue;

    if (p.kind === 'floor' || p.kind === 'floating' || p.kind === 'moving' || p.kind === 'rotating') {
      const hoverY = clamp(p.pos.y + p.size.y * 0.5 + 2.15, bounds.minY + 2.0, bounds.maxY - 2.0);
      const span = Math.max(1.2, Math.min(3.4, p.size.x * 0.34));
      const offsets = p.size.x >= 14 ? [-p.size.x * 0.25, 0, p.size.x * 0.25] : [0];
      for (const ox of offsets) {
        const cx = clamp(p.pos.x + ox, bounds.minX + 2.0, bounds.maxX - 2.0);
        if (isSafeEnemySpot(level, cx, hoverY)) {
          spots.push({ x: Number(cx.toFixed(2)), y: Number(hoverY.toFixed(2)), axis: 'x', range: Number(span.toFixed(2)) });
        }
      }
    } else if (p.kind === 'ceiling') {
      const hoverY = clamp(p.pos.y - p.size.y * 0.5 - 2.2, bounds.minY + 2.0, bounds.maxY - 2.0);
      const span = Math.max(1.2, Math.min(3.2, p.size.x * 0.3));
      const offsets = p.size.x >= 14 ? [-p.size.x * 0.22, p.size.x * 0.22] : [0];
      for (const ox of offsets) {
        const cx = clamp(p.pos.x + ox, bounds.minX + 2.0, bounds.maxX - 2.0);
        if (isSafeEnemySpot(level, cx, hoverY)) {
          spots.push({ x: Number(cx.toFixed(2)), y: Number(hoverY.toFixed(2)), axis: 'x', range: Number(span.toFixed(2)) });
        }
      }
    } else if (p.kind === 'wall') {
      const side = p.pos.x < 0 ? 1 : -1;
      const cx = clamp(p.pos.x + side * (p.size.x * 0.5 + 2.3), bounds.minX + 2.0, bounds.maxX - 2.0);
      const cy = clamp(p.pos.y, bounds.minY + 2.5, bounds.maxY - 2.5);
      const range = Math.max(1.4, Math.min(3.2, p.size.y * 0.22));
      if (isSafeEnemySpot(level, cx, cy)) {
        spots.push({ x: Number(cx.toFixed(2)), y: Number(cy.toFixed(2)), axis: 'y', range: Number(range.toFixed(2)) });
      }
    }
  }

  // Fallback sweep along the travel vector between spawn and portal
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const fx = clamp(level.spawnPos.x + (level.portalPos.x - level.spawnPos.x) * t, bounds.minX + 2.5, bounds.maxX - 2.5);
    const fy = clamp(
      level.spawnPos.y + (level.portalPos.y - level.spawnPos.y) * t + (i % 2 === 0 ? 2.4 : 1.4),
      bounds.minY + 2.5,
      bounds.maxY - 2.5,
    );
    if (isSafeEnemySpot(level, fx, fy)) {
      spots.push({ x: Number(fx.toFixed(2)), y: Number(fy.toFixed(2)), axis: 'x', range: 1.8 });
    }
  }

  // Deduplicate spots too close to one another
  const filtered: CandidateSpot[] = [];
  for (const s of spots) {
    if (filtered.every((prev) => dist2D(prev.x, prev.y, s.x, s.y) >= 3.2)) {
      filtered.push(s);
    }
  }
  return filtered;
}

function getEnemyWaveConfig(levelNum: number): {
  count: number;
  roles: EnemyKind[];
  hp: number;
  speed: number;
  fireInterval: number;
  projectileSpeed: number;
  aggroRange: number;
  spreadCount: number;
} {
  if (levelNum <= 3) {
    return { count: 0, roles: [], hp: 1, speed: 1.5, fireInterval: 0, projectileSpeed: 6, aggroRange: 8, spreadCount: 1 };
  }
  if (levelNum <= 9) {
    const count = levelNum <= 6 ? 1 : 2;
    return {
      count,
      roles: levelNum <= 6 ? ['patrol'] : ['patrol', 'sniper'],
      hp: 1,
      speed: 1.7 + (levelNum - 4) * 0.1,
      fireInterval: levelNum <= 5 ? 0 : Math.max(2.9, 3.4 - (levelNum - 6) * 0.14),
      projectileSpeed: 6.8 + (levelNum - 4) * 0.15,
      aggroRange: 9.0,
      spreadCount: 1,
    };
  }
  if (levelNum <= 19) {
    return {
      count: 2,
      roles: ['patrol', 'sniper'],
      hp: levelNum >= 16 ? 2 : 1,
      speed: 2.1 + (levelNum - 11) * 0.05,
      fireInterval: 2.75 - (levelNum - 11) * 0.03,
      projectileSpeed: 7.5 + (levelNum - 11) * 0.08,
      aggroRange: 9.8,
      spreadCount: 1,
    };
  }
  if (levelNum <= 39) {
    const count = levelNum >= 28 ? 3 : 2;
    return {
      count,
      roles: ['patrol', 'hunter', 'sniper'],
      hp: 2,
      speed: 2.45 + (levelNum - 21) * 0.03,
      fireInterval: 2.45 - (levelNum - 21) * 0.02,
      projectileSpeed: 8.2 + (levelNum - 21) * 0.06,
      aggroRange: 10.8,
      spreadCount: 1,
    };
  }
  if (levelNum <= 69) {
    return {
      count: 3,
      roles: ['hunter', 'sniper', 'warden'],
      hp: levelNum >= 56 ? 3 : 2,
      speed: 2.8 + (levelNum - 41) * 0.02,
      fireInterval: 2.2 - (levelNum - 41) * 0.012,
      projectileSpeed: 9.1 + (levelNum - 41) * 0.04,
      aggroRange: 11.8,
      spreadCount: 3,
    };
  }
  const count = levelNum >= 82 ? 4 : 3;
  return {
    count,
    roles: ['hunter', 'warden', 'sniper', 'hunter'],
    hp: levelNum >= 86 ? 4 : 3,
    speed: 3.25 + (levelNum - 71) * 0.02,
    fireInterval: Math.max(1.55, 1.95 - (levelNum - 71) * 0.015),
    projectileSpeed: 10.2 + (levelNum - 71) * 0.04,
    aggroRange: 12.8,
    spreadCount: 3,
  };
}

function getAccentForRole(kind: EnemyKind): number {
  switch (kind) {
    case 'patrol':
      return 0xf59e0b;
    case 'sniper':
      return 0xf43f5e;
    case 'hunter':
      return 0xa78bfa;
    case 'warden':
      return 0x22d3ee;
  }
}

export function calibrateCampaignLevels(rawLevels: LevelDef[]): LevelDef[] {
  return rawLevels.map((lvl) => {
    const n = lvl.number;
    const difficulty: LevelDef['difficulty'] =
      n <= 3 ? 'Training' : n <= 35 ? 'Standard' : 'Expert';

    // Preserve hand-crafted beginner sectors 1–10 and dedicated boss arenas verbatim for hazards/timers
    const hazardScale = n <= 10 || lvl.boss ? 1 : 1 + Math.min(0.28, (n - 10) * 0.0032);
    const calibratedHazards = lvl.hazards.map((h) => ({
      ...h,
      moveSpeed: h.moveSpeed !== undefined ? Number((h.moveSpeed * hazardScale).toFixed(2)) : undefined,
      rotSpeed: h.rotSpeed !== undefined ? Number((h.rotSpeed * hazardScale).toFixed(2)) : undefined,
      pulseDuty:
        h.pulseDuty !== undefined && n > 10 && !lvl.boss
          ? Number(Math.min(0.54, h.pulseDuty + (n - 10) * 0.001).toFixed(2))
          : h.pulseDuty,
    }));

    const calibratedCrystals = lvl.crystals.map((c, idx) => ({
      ...c,
      value: Math.max(c.value ?? 100, 90 + n * 4 + idx * 10),
    }));

    let enemies: EnemyDef[] = lvl.enemies ? [...lvl.enemies] : [];
    if (!lvl.boss && n >= 4 && enemies.length === 0) {
      const cfg = getEnemyWaveConfig(n);
      const spots = collectCandidateSpots(lvl);
      const chosenCount = Math.min(cfg.count, spots.length);
      enemies = spots.slice(0, chosenCount).map((spot, idx) => {
        const kind = cfg.roles[idx % cfg.roles.length];
        const isWarden = kind === 'warden';
        const isSniper = kind === 'sniper';
        return {
          id: `e-${n}-${idx + 1}`,
          kind,
          pos: { x: spot.x, y: spot.y, z: 0 },
          hp: isWarden ? cfg.hp + 1 : cfg.hp,
          moveAxis: spot.axis,
          moveRange: isSniper ? Math.min(1.4, spot.range) : spot.range,
          speed: Number((isWarden ? cfg.speed * 0.85 : cfg.speed).toFixed(2)),
          fireInterval:
            cfg.fireInterval <= 0
              ? 0
              : Number((isSniper ? cfg.fireInterval * 0.9 : cfg.fireInterval).toFixed(2)),
          projectileSpeed: Number(
            (isSniper ? cfg.projectileSpeed * 1.12 : cfg.projectileSpeed).toFixed(2),
          ),
          aggroRange: cfg.aggroRange,
          spreadCount: isWarden ? cfg.spreadCount : 1,
          accentColor: getAccentForRole(kind),
        };
      });
    }

    return {
      ...lvl,
      difficulty,
      hazards: calibratedHazards,
      crystals: calibratedCrystals,
      enemies,
    };
  });
}
