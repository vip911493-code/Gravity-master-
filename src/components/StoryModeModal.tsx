import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Coins,
  Gem,
  Lock,
  Play,
  Radio,
  Star,
  X,
} from 'lucide-react';
import {
  getStoryClearedCount,
  isStoryChapterUnlocked,
  STORY_CHAPTERS,
} from '../game/storyMode';
import { SaveData, StoryChapterDef } from '../game/types';
import { getWorldByNumber } from '../game/worlds';

interface StoryModeModalProps {
  saveData: SaveData;
  onSelectChapter: (chapter: StoryChapterDef) => void;
  onClose: () => void;
}

export const StoryModeModal: React.FC<StoryModeModalProps> = ({
  saveData,
  onSelectChapter,
  onClose,
}) => {
  const defaultChapter = useMemo(() => {
    const nextIdx = STORY_CHAPTERS.findIndex(
      (ch) =>
        isStoryChapterUnlocked(saveData, ch.number) &&
        !saveData.storyStats?.[ch.id]?.completed,
    );
    return STORY_CHAPTERS[nextIdx >= 0 ? nextIdx : 0];
  }, [saveData]);

  const [selectedId, setSelectedId] = useState<string>(defaultChapter.id);
  const selectedChapter =
    STORY_CHAPTERS.find((c) => c.id === selectedId) ?? STORY_CHAPTERS[0];

  const clearedCount = getStoryClearedCount(saveData);
  const selectedUnlocked = isStoryChapterUnlocked(saveData, selectedChapter.number);
  const selectedStat = saveData.storyStats?.[selectedChapter.id];
  const selectedWorld = getWorldByNumber(selectedChapter.worldNumber);

  return (
    <div className="fixed inset-0 z-40 safe-area-screen flex items-center justify-center bg-[#04070e]/92">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-5xl max-h-[95%] flex flex-col bg-gradient-to-b from-[#11132b] via-[#090f22] to-[#060a18] border border-fuchsia-400/45 rounded-2xl p-4 sm:p-6 shadow-[0_0_65px_rgba(217,70,239,0.2)] overflow-hidden"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close story mode"
          className="absolute top-3.5 right-3.5 z-20 flex items-center justify-center w-10 h-10 rounded-full bg-[#131836] hover:bg-rose-500/25 border border-slate-600/80 hover:border-rose-400 text-slate-100 hover:text-white active:scale-90 transition-all cursor-pointer touch-manipulation"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="pr-12 pb-3 border-b border-fuchsia-500/25 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500/25 to-violet-500/25 border border-fuchsia-400/50 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-fuchsia-300" />
            </div>
            <div>
              <div className="text-[11px] font-display font-semibold tracking-wider text-fuchsia-300">
                OFFLINE NARRATIVE CAMPAIGN · 10 CHAPTERS
              </div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-100 leading-tight">
                STORY MODE — SHATTERED ORBIT
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0c1229] border border-fuchsia-400/40 text-xs font-mono-num font-bold text-fuchsia-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>
              {clearedCount}/{STORY_CHAPTERS.length} CHAPTERS CLEARED
            </span>
          </div>
        </div>

        {/* Two-Column Responsive Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3.5 mt-3.5 overflow-hidden">
          {/* Chapter List */}
          <div className="lg:col-span-5 min-h-0 scroll-area pr-1 space-y-2">
            {STORY_CHAPTERS.map((ch) => {
              const unlocked = isStoryChapterUnlocked(saveData, ch.number);
              const stat = saveData.storyStats?.[ch.id];
              const isSelected = ch.id === selectedChapter.id;
              const world = getWorldByNumber(ch.worldNumber);

              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedId(ch.id)}
                  className={`w-full text-left rounded-xl p-3 border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#171b3d] border-fuchsia-300 shadow-[0_0_20px_rgba(217,70,239,0.2)]'
                      : unlocked
                        ? 'bg-[#0b1228] border-slate-700/80 hover:border-fuchsia-400/50'
                        : 'bg-[#070b18] border-slate-800/80 opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`font-mono-num text-[11px] font-bold px-2 py-0.5 rounded border ${
                          unlocked
                            ? `bg-[#0d1633] border-fuchsia-400/45 ${world.uiTextClass}`
                            : 'bg-slate-800 border-slate-700 text-slate-400'
                        }`}
                      >
                        {ch.chapterCode}
                      </span>
                      <span className="font-display font-bold text-sm text-white truncate">
                        {ch.title}
                      </span>
                    </div>

                    {!unlocked ? (
                      <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                    ) : stat?.completed ? (
                      <div className="flex items-center gap-0.5 shrink-0">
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
                      <span className="text-[10px] font-display font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 shrink-0">
                        NEXT
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] text-slate-400 truncate mt-1">
                    World {ch.worldNumber}: {world.name} · {ch.level.difficulty}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Chapter Briefing & Intro Transmission */}
          <div className="lg:col-span-7 min-h-0 scroll-area pr-1 flex flex-col justify-between gap-3 rounded-2xl bg-[#091025] border border-fuchsia-400/35 p-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className={`text-xs font-display font-bold tracking-wider ${selectedWorld.uiTextClass}`}>
                    {selectedChapter.chapterCode} · WORLD {String(selectedChapter.worldNumber).padStart(2, '0')} ({selectedWorld.name.toUpperCase()})
                  </div>
                  <h3 className="font-display font-bold text-xl sm:text-2xl text-white mt-0.5">
                    {selectedChapter.title}
                  </h3>
                  <div className="text-xs text-slate-300 mt-0.5">
                    {selectedChapter.subtitle}
                  </div>
                </div>

                {selectedStat?.completed && (
                  <div className="flex flex-col items-end gap-0.5 px-3 py-1.5 rounded-xl bg-emerald-500/12 border border-emerald-400/40">
                    <span className="text-[10px] font-display font-bold text-emerald-300">
                      CLEARED
                    </span>
                    <span className="font-mono-num text-xs text-slate-100 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-emerald-300" />
                      {selectedStat.bestTime.toFixed(1)}s
                    </span>
                  </div>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {selectedChapter.summary}
              </p>

              {/* Objective & Rewards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-[#0c1633] border border-cyan-500/30 p-3">
                  <div className="text-[10px] font-display font-bold tracking-wider text-cyan-300">
                    MISSION OBJECTIVE
                  </div>
                  <div className="text-xs text-slate-200 mt-1">
                    {selectedChapter.objectiveText}
                  </div>
                </div>

                <div className="rounded-xl bg-[#0c1633] border border-amber-500/30 p-3">
                  <div className="text-[10px] font-display font-bold tracking-wider text-amber-300">
                    CHAPTER REWARDS
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs font-mono-num font-bold">
                    <span className="flex items-center gap-1 text-amber-300">
                      <Coins className="w-3.5 h-3.5" />
                      +{selectedChapter.rewardCoins}
                      {!selectedStat?.completed && ` (+${selectedChapter.firstClearBonusCoins} 1st)`}
                    </span>
                    <span className="flex items-center gap-1 text-sky-300">
                      <Gem className="w-3.5 h-3.5" />
                      +{selectedChapter.rewardCrystals}
                    </span>
                  </div>
                </div>
              </div>

              {/* Comms Transmission Dialogue */}
              <div className="rounded-xl bg-[#060b19] border border-fuchsia-400/30 p-3 space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-display font-bold tracking-wider text-fuchsia-300">
                  <Radio className="w-3.5 h-3.5" />
                  <span>ENCRYPTED BRIEFING LOG</span>
                </div>
                {selectedChapter.introDialogue.map((line, i) => (
                  <div
                    key={i}
                    className="rounded-lg bg-[#0b1329] border border-slate-800 px-3 py-2 text-xs leading-relaxed"
                  >
                    <div className="flex items-center gap-2 mb-0.5">
                      <span
                        className="font-display font-bold text-[11px]"
                        style={{ color: line.accentColor }}
                      >
                        {line.speaker}
                      </span>
                      <span className="text-[10px] text-slate-400">· {line.role}</span>
                    </div>
                    <p className="text-slate-200">&ldquo;{line.line}&rdquo;</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-3">
              {!selectedUnlocked ? (
                <div className="flex items-center gap-2 text-xs text-amber-200">
                  <Lock className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>
                    Clear Chapter {String(selectedChapter.number - 1).padStart(2, '0')} to unlock this chapter.
                  </span>
                </div>
              ) : (
                <div className="text-xs text-slate-400">
                  Par Time: <span className="font-mono-num text-cyan-300">{selectedChapter.level.parTime}s</span>
                </div>
              )}

              <button
                type="button"
                disabled={!selectedUnlocked}
                onClick={() => onSelectChapter(selectedChapter)}
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-400 to-violet-500 hover:from-fuchsia-300 hover:to-violet-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-display font-bold text-xs sm:text-sm tracking-wide cursor-pointer active:scale-95 transition-all shrink-0"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>{selectedStat?.completed ? 'REPLAY CHAPTER' : 'LAUNCH CHAPTER'}</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
