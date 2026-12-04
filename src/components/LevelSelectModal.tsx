import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Coins,
  Crown,
  Gem,
  Globe2,
  Layers,
  Lock,
  Map as MapIcon,
  Play,
  ShieldAlert,
  Skull,
  Star,
  Timer,
  X,
} from 'lucide-react';
import { BOSS_DEFS } from '../game/bosses';
import { getChallengeTierForLevel } from '../game/levelProgression';
import { LEVELS } from '../game/levels';
import { WORLDS } from '../game/worlds';
import {
  getCompletedCount,
  getLevelStat,
  getTotalStars,
  isLevelUnlocked,
} from '../game/storage';
import { SaveData } from '../game/types';

export type LevelSelectInitialView = 'sectors' | 'worlds' | 'map';

interface LevelSelectModalProps {
  saveData: SaveData;
  initialView?: LevelSelectInitialView;
  onSelectLevel: (levelId: string) => void;
  onClose: () => void;
}

const PAGE_SIZE = 10;

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  saveData,
  initialView = 'sectors',
  onSelectLevel,
  onClose,
}) => {
  const totalPages = Math.ceil(LEVELS.length / PAGE_SIZE);
  const initialPage = Math.min(
    totalPages - 1,
    Math.floor((Math.max(1, saveData.highestUnlocked) - 1) / PAGE_SIZE),
  );
  const [view, setView] = useState<LevelSelectInitialView>(initialView);
  const [page, setPage] = useState(initialPage);

  const visibleLevels = LEVELS.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalStars = getTotalStars(saveData);
  const maxStars = LEVELS.length * 3;
  const completedCount = getCompletedCount(saveData);
  const completionPct = Math.round((completedCount / LEVELS.length) * 100);
  const activeWorld = WORLDS[page] ?? WORLDS[0];

  return (
    <div className="fixed inset-0 z-50 safe-area-screen flex items-center justify-center bg-[#04070e]/92">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="@container relative w-full max-w-5xl h-full max-h-[94%] @md:max-h-[680px] flex flex-col bg-[#081020] border border-cyan-500/40 rounded-2xl p-3 @md:p-6 shadow-[0_0_50px_rgba(6,182,212,0.16)] overflow-hidden"
      >
        {/* Header Bar */}
        <div className="relative z-20 flex items-center justify-between gap-2 @md:gap-3 pb-2.5 @md:pb-3 border-b border-cyan-500/20 shrink-0">
          <div className="flex items-center gap-2 @md:gap-2.5 min-w-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="Back from level selection"
              className="flex items-center gap-1 min-h-[38px] @md:min-h-[40px] px-2.5 rounded-lg bg-[#0d1930] border border-slate-700 text-slate-200 hover:border-cyan-400 hover:text-white active:scale-95 text-xs font-display font-semibold cursor-pointer shrink-0 touch-manipulation"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>BACK</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base @md:text-2xl text-slate-100 tracking-wide truncate">
                  {view === 'worlds'
                    ? 'GALAXY WORLDS'
                    : view === 'map'
                      ? '100-LEVEL PROGRESS MAP'
                      : 'SECTOR SELECT'}
                </span>
                <span className="text-[11px] @md:text-xs font-mono-num px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 shrink-0">
                  {view === 'worlds'
                    ? `${WORLDS.length} WORLDS`
                    : view === 'map'
                      ? `${completedCount}/${LEVELS.length} CLEARED`
                      : `${LEVELS.length} SECTORS`}
                </span>
              </div>
              <p className="text-[11px] @md:text-xs text-slate-300 mt-0.5 truncate flex items-center gap-1.5">
                {view === 'worlds' ? (
                  <span className="text-slate-300">
                    Explore 10 unique gravity realms · Click any world to enter its sectors
                  </span>
                ) : view === 'map' ? (
                  <span className="text-slate-300">
                    Sectors 01–100 · Mini-Bosses at every x5 · World Bosses at every x10 · Final Boss at 100
                  </span>
                ) : (
                  <>
                    <span
                      className={`inline-block w-2 h-2 rounded-full shrink-0 ${activeWorld.uiDotClass}`}
                    />
                    <span className={`font-display font-semibold ${activeWorld.uiTextClass}`}>
                      WORLD {String(activeWorld.number).padStart(2, '0')} · {activeWorld.name}
                    </span>
                    <span className="hidden @md:inline text-slate-400">— {activeWorld.subtitle}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 @md:gap-2.5 shrink-0">
            {/* Worlds / Sectors / 100-Map Switcher */}
            <div className="flex items-center bg-[#0c172c] border border-cyan-500/35 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setView('worlds')}
                className={`flex items-center gap-1 px-2 @md:px-2.5 h-8 rounded-md font-display font-bold text-[11px] @md:text-xs transition-all cursor-pointer touch-manipulation ${
                  view === 'worlds'
                    ? 'bg-gradient-to-r from-violet-500 to-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>WORLDS</span>
              </button>
              <button
                type="button"
                onClick={() => setView('sectors')}
                className={`flex items-center gap-1 px-2 @md:px-2.5 h-8 rounded-md font-display font-bold text-[11px] @md:text-xs transition-all cursor-pointer touch-manipulation ${
                  view === 'sectors'
                    ? 'bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>SECTORS</span>
              </button>
              <button
                type="button"
                onClick={() => setView('map')}
                className={`flex items-center gap-1 px-2 @md:px-2.5 h-8 rounded-md font-display font-bold text-[11px] @md:text-xs transition-all cursor-pointer touch-manipulation ${
                  view === 'map'
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>100 MAP</span>
              </button>
            </div>

            <div className="hidden @sm:flex items-center gap-1.5 bg-[#0c172c] border border-slate-700/80 rounded-lg px-2.5 @md:px-3 py-1.5">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="font-mono-num text-xs @md:text-sm font-bold text-slate-100">
                {totalStars}/{maxStars}
              </span>
            </div>

            <div className="hidden @md:flex items-center gap-1.5 bg-[#0c172c] border border-slate-700/80 rounded-lg px-3 py-1.5">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="font-mono-num text-xs @md:text-sm font-bold text-amber-300">
                {saveData.coins.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="Close level selection"
              className="relative z-20 flex items-center justify-center w-10 h-10 @md:w-11 @md:h-11 rounded-full bg-[#0e1c36] hover:bg-rose-500/25 border border-slate-600/80 hover:border-rose-400 text-slate-100 hover:text-white active:scale-90 transition-all cursor-pointer shrink-0 touch-manipulation shadow-[0_2px_12px_rgba(0,0,0,0.45)]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body: 10 Worlds Showcase OR 10-Sector Page Grid */}
        <div
          data-levels-scroll="true"
          className="flex-1 min-h-0 scroll-area py-3 pr-1.5"
        >
          {view === 'worlds' ? (
            <div className="grid grid-cols-1 @sm:grid-cols-2 @lg:grid-cols-5 gap-2.5 @md:gap-3">
              {WORLDS.map((world, idx) => {
                const [startNum, endNum] = world.levelRange;
                const worldLevels = LEVELS.slice(startNum - 1, endNum);
                const worldUnlocked = saveData.highestUnlocked >= startNum;
                let worldCleared = 0;
                let worldStars = 0;
                for (const wl of worldLevels) {
                  const st = getLevelStat(saveData, wl.id);
                  if (st.completed) worldCleared++;
                  worldStars += st.stars;
                }
                const worldBoss = BOSS_DEFS.find((b) => b.worldId === world.id);
                const bossDefeated = Boolean(
                  worldBoss &&
                    (saveData.bossStats[worldBoss.id]?.defeated ||
                      saveData.defeatedBossIds.includes(worldBoss.id)),
                );
                const worldPct = Math.round((worldCleared / 10) * 100);

                return (
                  <button
                    key={world.id}
                    type="button"
                    onClick={() => {
                      setPage(idx);
                      setView('sectors');
                    }}
                    className={`group relative flex flex-col justify-between text-left rounded-xl p-3.5 border transition-all min-h-[146px] @md:min-h-[172px] cursor-pointer active:scale-[0.98] hover:-translate-y-0.5 ${
                      worldUnlocked
                        ? 'bg-gradient-to-br from-[#0e1a36] via-[#0a1328] to-[#111938] border-slate-600/80 hover:border-cyan-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_10px_24px_rgba(2,6,23,0.6)]'
                        : 'bg-[#090f1d]/90 border-slate-800/90 hover:border-slate-700 opacity-75'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className="inline-flex items-center gap-1.5 text-[11px] font-mono-num font-bold px-2 py-0.5 rounded-md border"
                          style={{
                            borderColor: `${world.accentHexCss}66`,
                            backgroundColor: `${world.accentHexCss}1c`,
                            color: world.accentHexCss,
                          }}
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: world.accentHexCss }}
                          />
                          W{String(world.number).padStart(2, '0')}
                        </span>

                        {!worldUnlocked ? (
                          <Lock className="w-4 h-4 text-slate-500" />
                        ) : worldCleared === 10 ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <span className="text-[10px] font-mono-num font-semibold text-cyan-300">
                            {String(startNum).padStart(2, '0')}–{String(endNum).padStart(2, '0')}
                          </span>
                        )}
                      </div>

                      <div className="font-display font-bold text-sm @md:text-base text-white mt-2 leading-tight">
                        {world.name}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                        {world.subtitle}
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-800/90 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono-num">
                        <span className="text-slate-300">
                          {worldCleared}/10 Sectors
                        </span>
                        <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {worldStars}/30
                        </span>
                      </div>

                      <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${worldPct}%`,
                            backgroundColor: world.accentHexCss,
                          }}
                        />
                      </div>

                      {worldBoss && (
                        <div className="flex items-center justify-between text-[10px] font-display">
                          <span className="inline-flex items-center gap-1 text-slate-400 truncate">
                            <Skull className="w-3 h-3 text-rose-400 shrink-0" />
                            <span className="truncate">{worldBoss.name}</span>
                          </span>
                          <span
                            className={`font-bold shrink-0 ${
                              bossDefeated ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {bossDefeated ? 'DEFEATED' : 'BOSS'}
                          </span>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : view === 'map' ? (
            <div className="space-y-3">
              {/* 100-Level Legend & Milestone Counters */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0b152b] border border-cyan-500/25 rounded-xl px-3 py-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-display">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-semibold">
                    <CheckCircle2 className="w-3 h-3" />
                    Completed: {completedCount}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 font-semibold">
                    <Play className="w-3 h-3 fill-current" />
                    Unlocked: {saveData.highestUnlocked}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700 text-slate-400 font-semibold">
                    <Lock className="w-3 h-3" />
                    Locked: {Math.max(0, LEVELS.length - saveData.highestUnlocked)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-display text-slate-300">
                  <span className="inline-flex items-center gap-1 text-amber-300">
                    <ShieldAlert className="w-3 h-3" /> Mini-Boss (x5)
                  </span>
                  <span className="inline-flex items-center gap-1 text-rose-300">
                    <Skull className="w-3 h-3" /> Boss (x10)
                  </span>
                  <span className="inline-flex items-center gap-1 text-yellow-300">
                    <Crown className="w-3 h-3" /> Final (100)
                  </span>
                </div>
              </div>

              {/* 10 Worlds x 10 Levels Complete Progress Matrix */}
              {WORLDS.map((world, wIdx) => {
                const [startNum, endNum] = world.levelRange;
                const worldLevels = LEVELS.slice(startNum - 1, endNum);
                const challengeLabel = getChallengeTierForLevel(startNum);
                let worldCleared = 0;
                let worldStars = 0;
                for (const wl of worldLevels) {
                  const st = getLevelStat(saveData, wl.id);
                  if (st.completed) worldCleared++;
                  worldStars += st.stars;
                }

                return (
                  <div
                    key={world.id}
                    className="rounded-xl bg-[#0a1428]/95 border border-slate-700/75 p-2.5 @md:p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPage(wIdx);
                          setView('sectors');
                        }}
                        className="flex items-center gap-2 text-left hover:opacity-90 cursor-pointer"
                      >
                        <span
                          className="text-[11px] font-mono-num font-bold px-2 py-0.5 rounded border"
                          style={{
                            borderColor: `${world.accentHexCss}66`,
                            backgroundColor: `${world.accentHexCss}22`,
                            color: world.accentHexCss,
                          }}
                        >
                          W{String(world.number).padStart(2, '0')}
                        </span>
                        <div>
                          <div className="font-display font-bold text-xs @md:text-sm text-white">
                            {world.name}{' '}
                            <span className="font-mono-num text-[11px] text-slate-400 font-normal">
                              ({String(startNum).padStart(2, '0')}–{String(endNum).padStart(2, '0')})
                            </span>
                          </div>
                          <div className="text-[10px] @md:text-[11px] text-cyan-300/90">
                            New Challenge: {challengeLabel}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-2.5 text-[11px] font-mono-num">
                        <span className="text-slate-300">{worldCleared}/10 Clear</span>
                        <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {worldStars}/30
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-5 @md:grid-cols-10 gap-1.5 @md:gap-2">
                      {worldLevels.map((lvl) => {
                        const unlocked = isLevelUnlocked(saveData, lvl.number);
                        const stat = getLevelStat(saveData, lvl.id);
                        const isMiniBoss = Boolean(lvl.boss?.isMiniBoss);
                        const isFinal100 = lvl.number === 100;
                        const isWorldBoss = Boolean(lvl.boss && !isMiniBoss && !isFinal100);
                        const isFrontier = unlocked && !stat.completed;

                        return (
                          <button
                            key={lvl.id}
                            type="button"
                            disabled={!unlocked}
                            title={`Sector ${String(lvl.number).padStart(2, '0')} · ${lvl.name}`}
                            onClick={() => unlocked && onSelectLevel(lvl.id)}
                            className={`relative flex flex-col items-center justify-between rounded-lg p-1.5 min-h-[54px] border transition-all touch-manipulation ${
                              !unlocked
                                ? 'bg-[#070d1b] border-slate-800/90 text-slate-600 opacity-65 cursor-not-allowed'
                                : isFinal100
                                  ? 'bg-gradient-to-b from-[#251b3d] to-[#151129] border-yellow-300/85 hover:border-yellow-200 text-yellow-200 cursor-pointer shadow-[0_0_16px_rgba(250,204,21,0.22)]'
                                  : isWorldBoss
                                    ? 'bg-[#1c1026] border-rose-400/75 hover:border-rose-300 text-rose-100 cursor-pointer'
                                    : isMiniBoss
                                      ? 'bg-[#1a1829] border-amber-400/70 hover:border-amber-300 text-amber-100 cursor-pointer'
                                      : stat.completed
                                        ? 'bg-[#0b2238] border-emerald-400/60 hover:border-emerald-300 text-emerald-100 cursor-pointer'
                                        : isFrontier
                                          ? 'bg-[#10264a] border-cyan-300/90 hover:border-cyan-200 text-white cursor-pointer shadow-[0_0_14px_rgba(34,211,238,0.22)]'
                                          : 'bg-[#0e1b35] border-cyan-500/45 text-slate-100 cursor-pointer'
                            }`}
                          >
                            <div className="w-full flex items-center justify-between gap-0.5 text-[10px] font-mono-num font-bold leading-none">
                              <span>{String(lvl.number).padStart(2, '0')}</span>
                              {!unlocked ? (
                                <Lock className="w-2.5 h-2.5 text-slate-600" />
                              ) : isFinal100 ? (
                                <Crown className="w-3 h-3 text-yellow-300" />
                              ) : isWorldBoss ? (
                                <Skull className="w-2.5 h-2.5 text-rose-300" />
                              ) : isMiniBoss ? (
                                <ShieldAlert className="w-2.5 h-2.5 text-amber-300" />
                              ) : stat.completed ? (
                                <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                              ) : (
                                <Play className="w-2.5 h-2.5 text-cyan-300 fill-current" />
                              )}
                            </div>

                            <div className="text-[8px] font-display font-bold tracking-wide uppercase truncate w-full text-center">
                              {isFinal100
                                ? 'FINAL'
                                : isWorldBoss
                                  ? 'BOSS'
                                  : isMiniBoss
                                    ? 'MINI'
                                    : stat.completed
                                      ? 'CLEAR'
                                      : unlocked
                                        ? 'PLAY'
                                        : 'LOCK'}
                            </div>

                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-2.5 h-2.5 ${
                                    s <= stat.stars
                                      ? 'text-amber-400 fill-amber-400'
                                      : 'text-slate-700'
                                  }`}
                                />
                              ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
          <div className="grid grid-cols-2 @sm:grid-cols-3 @lg:grid-cols-5 gap-2.5 @md:gap-3">
            {visibleLevels.map((lvl) => {
              const unlocked = isLevelUnlocked(saveData, lvl.number);
              const stat = getLevelStat(saveData, lvl.id);
              const numLabel = String(lvl.number).padStart(2, '0');
              const isMiniBoss = Boolean(lvl.boss?.isMiniBoss);
              const isFinalBoss = Boolean(lvl.boss && !isMiniBoss);
              const isLevel100 = lvl.number === 100;
              const isLegendary = lvl.atmosphere === 'legendary';
              const isDarkDim = lvl.atmosphere === 'dark-dimension';
              const enemyCount = lvl.enemies?.length ?? 0;

              return (
                <button
                  key={lvl.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onSelectLevel(lvl.id)}
                  className={`group relative flex flex-col justify-between text-left rounded-xl p-3 border transition-all min-h-[126px] @md:min-h-[144px] ${
                    unlocked
                      ? isLevel100
                        ? 'bg-gradient-to-br from-[#191433] via-[#131932] to-[#1e1526] border-amber-400/80 hover:border-amber-300 cursor-pointer shadow-[0_0_26px_rgba(251,191,36,0.22)]'
                        : isFinalBoss
                          ? 'bg-[#171129] border-rose-400/70 hover:border-rose-300 hover:bg-[#201638] cursor-pointer shadow-[0_0_22px_rgba(244,63,94,0.16)]'
                          : isMiniBoss
                            ? 'bg-[#15182d] border-amber-400/65 hover:border-amber-300 hover:bg-[#1c213d] cursor-pointer shadow-[0_0_20px_rgba(251,191,36,0.14)]'
                            : isLegendary
                              ? 'bg-[#12162e] border-amber-400/45 hover:border-amber-300 hover:bg-[#181f3d] cursor-pointer shadow-[0_0_18px_rgba(251,191,36,0.1)]'
                              : isDarkDim
                                ? 'bg-[#0e1129] border-violet-400/50 hover:border-violet-300 hover:bg-[#161b3d] cursor-pointer shadow-[0_0_18px_rgba(139,92,246,0.12)]'
                                : stat.completed
                                  ? 'bg-[#0c1a33] border-cyan-400/55 hover:border-cyan-300 hover:bg-[#102242] cursor-pointer shadow-[0_0_18px_rgba(34,211,238,0.1)]'
                                  : 'bg-[#0e1b35] border-sky-400/75 hover:border-cyan-300 hover:bg-[#13264a] cursor-pointer shadow-[0_0_22px_rgba(56,189,248,0.16)]'
                      : 'bg-[#0a101d]/85 border-slate-800/90 opacity-65 cursor-not-allowed'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-display font-bold text-base @md:text-lg leading-none ${
                            unlocked
                              ? isLevel100 || isMiniBoss || isLegendary
                                ? 'text-amber-300'
                                : isFinalBoss
                                  ? 'text-rose-300'
                                  : isDarkDim
                                    ? 'text-violet-300'
                                    : 'text-cyan-300'
                              : 'text-slate-500'
                          }`}
                        >
                          {numLabel}
                        </span>
                        {isLevel100 ? (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-display font-bold px-1.5 py-0.5 rounded bg-amber-400/25 border border-amber-300/70 text-amber-200">
                            <Crown className="w-2.5 h-2.5" />
                            FINAL
                          </span>
                        ) : isFinalBoss ? (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-display font-bold px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-400/60 text-rose-200">
                            <Skull className="w-2.5 h-2.5" />
                            BOSS
                          </span>
                        ) : isMiniBoss ? (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-display font-bold px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/55 text-amber-200">
                            <ShieldAlert className="w-2.5 h-2.5" />
                            MINI
                          </span>
                        ) : null}
                      </div>

                      {!unlocked ? (
                        <Lock className="w-4 h-4 text-slate-500" />
                      ) : stat.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <span className="w-6 h-6 rounded-md bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center group-hover:bg-cyan-400 group-hover:text-slate-950 text-cyan-300 transition-colors">
                          <Play className="w-3 h-3 fill-current" />
                        </span>
                      )}
                    </div>

                    <div
                      className={`font-display font-bold text-xs @md:text-sm mt-2 leading-tight line-clamp-2 ${
                        unlocked ? 'text-slate-100' : 'text-slate-500'
                      }`}
                    >
                      {lvl.name}
                    </div>

                    <div className="flex items-center justify-between gap-1 text-[10px] text-slate-400 mt-0.5">
                      <span>
                        {lvl.difficulty}
                        {isDarkDim ? ' · Void' : isLegendary ? ' · Astral' : ''}
                      </span>
                      {lvl.timeLimit ? (
                        <span className="inline-flex items-center gap-0.5 font-mono-num text-amber-300 font-semibold">
                          <Timer className="w-2.5 h-2.5" />
                          {lvl.timeLimit}s
                        </span>
                      ) : enemyCount > 0 ? (
                        <span className="inline-flex items-center gap-0.5 font-mono-num text-cyan-300 font-semibold">
                          <Bot className="w-2.5 h-2.5" />
                          {enemyCount}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Bottom Stats: Stars + Crystals + Best Score */}
                  <div className="mt-2.5 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= stat.stars
                                ? 'text-amber-400 fill-amber-400'
                                : unlocked
                                  ? 'text-slate-700'
                                  : 'text-slate-800'
                            }`}
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-1 text-[11px] font-mono-num text-sky-300">
                        <Gem className="w-3 h-3" />
                        <span>
                          {stat.bestCrystals}/{lvl.crystals.length}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono-num mt-1">
                      <span className="text-slate-500">BEST</span>
                      <span className={stat.bestScore > 0 ? 'text-cyan-200 font-semibold' : 'text-slate-600'}>
                        {stat.bestScore > 0 ? stat.bestScore.toLocaleString() : unlocked ? 'READY' : 'LOCKED'}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          )}
        </div>

        {/* Footer Pagination (10 groups of 10) & Campaign Progress */}
        <div className="flex flex-wrap items-center justify-between gap-2 @md:gap-3 pt-2.5 @md:pt-3 border-t border-cyan-500/20 shrink-0">
          {/* Progress Bar */}
          <div className="flex items-center gap-2.5 min-w-[150px]">
            <span className="font-mono-num text-xs font-bold text-cyan-300">
              {completionPct}%
            </span>
            <div className="w-20 @md:w-32 h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-sky-500 transition-all"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <span className="text-[11px] @md:text-xs text-slate-400 whitespace-nowrap">
              {completedCount}/{LEVELS.length} Cleared
            </span>
          </div>

          {/* Page Controls */}
          <div className="flex items-center gap-1.5 max-w-full min-w-0 flex-1 @lg:flex-initial justify-end">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              aria-label="Previous sectors page"
              className="flex items-center justify-center w-9 h-9 @md:w-10 @md:h-10 rounded-lg bg-[#0d1930] border border-cyan-500/35 text-cyan-200 disabled:opacity-35 disabled:cursor-not-allowed hover:border-cyan-300 active:scale-95 transition-all cursor-pointer shrink-0 touch-manipulation"
            >
              <ChevronLeft className="w-4 h-4 @md:w-5 @md:h-5" />
            </button>

            <div className="flex items-center gap-1 overflow-x-auto touch-pan-x max-w-full py-0.5">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const startNum = String(idx * PAGE_SIZE + 1).padStart(2, '0');
                const endNum = String(Math.min(LEVELS.length, (idx + 1) * PAGE_SIZE)).padStart(2, '0');
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-pressed={page === idx && view === 'sectors'}
                    onClick={() => {
                      setPage(idx);
                      setView('sectors');
                    }}
                    className={`px-2 @md:px-2.5 h-9 @md:h-10 rounded-lg font-display font-bold text-[11px] @md:text-xs active:scale-95 transition-all cursor-pointer shrink-0 whitespace-nowrap touch-manipulation ${
                      page === idx && view === 'sectors'
                        ? 'bg-cyan-500 text-slate-950'
                        : 'bg-[#0d1930] border border-slate-700 text-slate-300 hover:border-cyan-400/60'
                    }`}
                  >
                    {startNum}–{endNum}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              aria-label="Next sectors page"
              className="flex items-center justify-center w-9 h-9 @md:w-10 @md:h-10 rounded-lg bg-[#0d1930] border border-cyan-500/35 text-cyan-200 disabled:opacity-35 disabled:cursor-not-allowed hover:border-cyan-300 active:scale-95 transition-all cursor-pointer shrink-0 touch-manipulation"
            >
              <ChevronRight className="w-4 h-4 @md:w-5 @md:h-5" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
