import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  Coins,
  Compass,
  Gem,
  Lock,
  Play,
  Star,
  Timer,
  X,
} from 'lucide-react';
import {
  getMissionsCompletedCount,
  isMissionUnlocked,
  OFFLINE_MISSIONS,
} from '../game/offlineMissions';
import { OfflineMissionCategory, OfflineMissionDef, SaveData } from '../game/types';
import { getWorldByNumber } from '../game/worlds';

interface OfflineMissionsModalProps {
  saveData: SaveData;
  onSelectMission: (mission: OfflineMissionDef) => void;
  onClose: () => void;
}

const CATEGORIES: Array<'All' | OfflineMissionCategory> = [
  'All',
  'Speedrun',
  'Puzzle',
  'Survival',
  'Extraction',
];

const CATEGORY_COLORS: Record<OfflineMissionCategory, string> = {
  Speedrun: 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200',
  Puzzle: 'bg-violet-500/20 border-violet-400/45 text-violet-200',
  Survival: 'bg-rose-500/20 border-rose-400/45 text-rose-200',
  Extraction: 'bg-amber-500/20 border-amber-400/45 text-amber-200',
};

export const OfflineMissionsModal: React.FC<OfflineMissionsModalProps> = ({
  saveData,
  onSelectMission,
  onClose,
}) => {
  const [filter, setFilter] = useState<'All' | OfflineMissionCategory>('All');
  const completedCount = getMissionsCompletedCount(saveData);

  const visibleMissions = useMemo(
    () =>
      filter === 'All'
        ? OFFLINE_MISSIONS
        : OFFLINE_MISSIONS.filter((m) => m.category === filter),
    [filter],
  );

  return (
    <div className="fixed inset-0 z-40 safe-area-screen flex items-center justify-center bg-[#04070e]/92">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-5xl max-h-[95%] flex flex-col bg-gradient-to-b from-[#0b1b2b] via-[#081221] to-[#060b18] border border-emerald-400/45 rounded-2xl p-4 sm:p-6 shadow-[0_0_65px_rgba(16,185,129,0.2)] overflow-hidden"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close offline missions"
          className="absolute top-3.5 right-3.5 z-20 flex items-center justify-center w-10 h-10 rounded-full bg-[#0e1c36] hover:bg-rose-500/25 border border-slate-600/80 hover:border-rose-400 text-slate-100 hover:text-white active:scale-90 transition-all cursor-pointer touch-manipulation"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="pr-12 pb-3 border-b border-emerald-500/25 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/25 to-cyan-500/25 border border-emerald-400/50 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="text-[11px] font-display font-semibold tracking-wider text-emerald-300">
                SOLO TACTICAL CHALLENGES · NO INTERNET REQUIRED
              </div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-100 leading-tight">
                OFFLINE MISSIONS
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#091826] border border-emerald-400/40 text-xs font-mono-num font-bold text-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>
              {completedCount}/{OFFLINE_MISSIONS.length} COMPLETED
            </span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 mt-3 shrink-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-xl border font-display font-bold text-xs transition-all cursor-pointer ${
                filter === cat
                  ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                  : 'bg-[#0b162a] border-slate-700 text-slate-300 hover:border-emerald-400/50'
              }`}
            >
              {cat.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Mission Grid */}
        <div className="flex-1 min-h-0 scroll-area pr-1 mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 content-start">
          {visibleMissions.map((mission) => {
            const unlocked = isMissionUnlocked(saveData, mission.number);
            const stat = saveData.missionStats?.[mission.id];
            const world = getWorldByNumber(mission.worldNumber);

            return (
              <div
                key={mission.id}
                className={`rounded-2xl p-3.5 border flex flex-col justify-between gap-3 transition-all ${
                  unlocked
                    ? 'bg-[#0a1529] border-emerald-500/35 hover:border-emerald-300/70'
                    : 'bg-[#070c18] border-slate-800 opacity-65'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-500/18 border border-emerald-400/45 text-emerald-200">
                        M{String(mission.number).padStart(2, '0')}
                      </span>
                      <span
                        className={`text-[10px] font-display font-bold px-2 py-0.5 rounded border ${CATEGORY_COLORS[mission.category]}`}
                      >
                        {mission.category.toUpperCase()}
                      </span>
                    </div>

                    {!unlocked ? (
                      <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                    ) : stat?.completed ? (
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= (stat.stars ?? 0)
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    ) : (
                      <span className="text-[10px] font-display font-semibold text-slate-400">
                        {mission.difficulty}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display font-bold text-base text-white mt-2">
                    {mission.title}
                  </h3>
                  <div className={`text-[11px] font-medium ${world.uiTextClass}`}>
                    World {mission.worldNumber}: {world.name}
                  </div>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    {mission.briefing}
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2 font-mono-num font-bold">
                      <span className="flex items-center gap-1 text-amber-300">
                        <Coins className="w-3.5 h-3.5" />+{mission.rewardCoins}
                      </span>
                      <span className="flex items-center gap-1 text-sky-300">
                        <Gem className="w-3.5 h-3.5" />+{mission.rewardCrystals}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 font-mono-num text-slate-300">
                      {mission.level.timeLimit ? (
                        <span className="flex items-center gap-1 text-rose-300">
                          <Timer className="w-3 h-3" />
                          {mission.level.timeLimit}s limit
                        </span>
                      ) : stat?.bestTime ? (
                        <span className="flex items-center gap-1 text-emerald-300">
                          <Clock className="w-3 h-3" />
                          {stat.bestTime.toFixed(1)}s
                        </span>
                      ) : (
                        <span>Par {mission.parTime}s</span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onSelectMission(mission)}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-display font-bold text-xs tracking-wide cursor-pointer active:scale-95 transition-all"
                  >
                    {unlocked ? (
                      <>
                        <Play className="w-3.5 h-3.5 fill-slate-950" />
                        <span>{stat?.completed ? 'REPLAY MISSION' : 'DEPLOY'}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>CLEAR MISSION {String(mission.number - 1).padStart(2, '0')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};
