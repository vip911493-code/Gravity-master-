import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Coins,
  Compass,
  Edit3,
  Gem,
  Layers,
  Skull,
  Sparkles,
  Star,
  Timer,
  User as UserIcon,
  X,
} from 'lucide-react';
import { BOSS_DEFS } from '../game/bosses';
import { ACHIEVEMENTS, SHOP_ITEMS } from '../game/economy';
import { LEVELS } from '../game/levels';
import { OFFLINE_MISSIONS } from '../game/offlineMissions';
import { STORY_CHAPTERS } from '../game/storyMode';
import {
  buildPublicStatsSnapshot,
  CALLSIGN_MAX_LEN,
  DEFAULT_PLAYER_NAME,
  DEFAULT_PROFILE_PREFS,
  formatPlayTime,
  sanitizeCallsignInput,
  VALID_AVATAR_PRESET_IDS,
} from '../game/storage';
import {
  AvatarPresetId,
  ProfileAvatarMode,
  RecentCompletedLevel,
  SaveData,
} from '../game/types';
import { CharacterPreviewCanvas } from './CharacterPreviewCanvas';
import { AVATAR_PRESET_META, PlayerAvatar } from './PlayerAvatar';

interface PlayerProfileModalProps {
  playerName: string;
  saveData: SaveData;
  onSaveProfileEdit: (payload: {
    nickname: string;
    avatarMode: ProfileAvatarMode;
    avatarPresetId: AvatarPresetId;
  }) => void;
  onClose: () => void;
}

function formatClearDuration(seconds: number): string {
  const s = Math.max(0, seconds);
  if (s >= 60) {
    const mins = Math.floor(s / 60);
    const rem = Math.floor(s % 60);
    return `${mins}:${String(rem).padStart(2, '0')}`;
  }
  return `${s.toFixed(1)}s`;
}

function formatCompletedAgo(ms: number): string {
  if (!ms || ms <= 0) return 'Recently';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(ms).toLocaleDateString();
}

export const PlayerProfileModal: React.FC<PlayerProfileModalProps> = ({
  playerName,
  saveData,
  onSaveProfileEdit,
  onClose,
}) => {
  const [editing, setEditing] = useState(false);
  const [editNickname, setEditNickname] = useState(playerName);
  const [editAvatarMode, setEditAvatarMode] = useState<ProfileAvatarMode>(
    saveData.profilePrefs?.avatarMode ?? DEFAULT_PROFILE_PREFS.avatarMode,
  );
  const [editPresetId, setEditPresetId] = useState<AvatarPresetId>(
    saveData.profilePrefs?.avatarPresetId ?? DEFAULT_PROFILE_PREFS.avatarPresetId,
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setEditNickname(playerName);
  }, [playerName]);

  useEffect(() => {
    setEditAvatarMode(saveData.profilePrefs?.avatarMode ?? DEFAULT_PROFILE_PREFS.avatarMode);
    setEditPresetId(
      saveData.profilePrefs?.avatarPresetId ?? DEFAULT_PROFILE_PREFS.avatarPresetId,
    );
  }, [saveData.profilePrefs?.avatarMode, saveData.profilePrefs?.avatarPresetId]);

  const stats = useMemo(() => buildPublicStatsSnapshot(saveData), [saveData]);
  const recentLevels = (saveData.recentCompletedLevels ?? []).slice(0, 8);

  const activeAvatarMode = editing
    ? editAvatarMode
    : saveData.profilePrefs?.avatarMode ?? DEFAULT_PROFILE_PREFS.avatarMode;
  const activePresetId = editing
    ? editPresetId
    : saveData.profilePrefs?.avatarPresetId ?? DEFAULT_PROFILE_PREFS.avatarPresetId;

  const completionPct = Math.round(
    (Math.min(LEVELS.length, stats.levelsCompleted) / LEVELS.length) * 100,
  );
  const equippedSkinName =
    SHOP_ITEMS.find((i) => i.skinId === saveData.equipped.skinId)?.name ??
    'Aegis Vanguard';

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeCallsignInput(editNickname) || DEFAULT_PLAYER_NAME;
    onSaveProfileEdit({
      nickname: cleaned,
      avatarMode: editAvatarMode,
      avatarPresetId: editPresetId,
    });
    setEditing(false);
    setFeedback('Pilot profile saved locally on your device!');
  };

  return (
    <div className="fixed inset-0 z-40 safe-area-screen flex items-center justify-center bg-[#04070e]/92">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-5xl max-h-[95%] flex flex-col bg-gradient-to-b from-[#0b152b] via-[#081020] to-[#060b18] border border-cyan-400/45 rounded-2xl p-4 sm:p-6 shadow-[0_0_65px_rgba(34,211,238,0.22)] overflow-hidden"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pilot profile"
          className="absolute top-3.5 right-3.5 z-20 flex items-center justify-center w-10 h-10 rounded-full bg-[#0e1c36] hover:bg-rose-500/25 border border-slate-600/80 hover:border-rose-400 text-slate-100 hover:text-white active:scale-90 transition-all cursor-pointer touch-manipulation"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="pr-12 pb-3 border-b border-cyan-500/20 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/25 to-violet-500/25 border border-cyan-400/50 flex items-center justify-center shrink-0">
              <UserIcon className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <div className="text-[11px] font-display font-semibold tracking-wider text-cyan-400">
                PILOT DOSSIER · DEVICE STORAGE
              </div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-100 leading-tight">
                PILOT PROFILE
              </h2>
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-lg bg-emerald-500/12 border border-emerald-400/45 text-emerald-200 text-xs font-display font-semibold">
            OFFLINE AUTO-SAVE ACTIVE
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 scroll-area pr-1 mt-3.5 space-y-4">
          {feedback && (
            <div className="flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm border bg-emerald-500/15 border-emerald-400/55 text-emerald-100">
              <span>{feedback}</span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                aria-label="Dismiss notification"
                className="opacity-80 hover:opacity-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Top Grid: 3D Pilot Showcase + Identity & Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 rounded-2xl bg-gradient-to-b from-[#0d1c38] via-[#091326] to-[#060c1a] border border-cyan-400/35 p-3 flex flex-col justify-between min-h-[220px] sm:min-h-[260px] relative overflow-hidden">
              <div className="flex items-center justify-between gap-2 z-10">
                <span className="text-[10px] font-display font-bold tracking-widest text-cyan-300">
                  3D PILOT LOADOUT
                </span>
                <span className="text-[11px] font-display font-semibold text-violet-200 px-2 py-0.5 rounded bg-violet-500/20 border border-violet-400/40 truncate max-w-[155px]">
                  {equippedSkinName}
                </span>
              </div>

              <div className="flex-1 min-h-[165px] relative">
                <CharacterPreviewCanvas appearance={saveData.equipped} />
              </div>

              <div className="text-[10px] text-center text-slate-400 pointer-events-none">
                Drag pilot suit to inspect 360°
              </div>
            </div>

            <div className="lg:col-span-8 flex flex-col gap-3.5">
              {/* Identity Banner */}
              <div className="rounded-2xl bg-gradient-to-r from-[#0e1d3b] via-[#0d1733] to-[#12193a] border border-cyan-400/45 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <PlayerAvatar
                    avatarMode={activeAvatarMode}
                    avatarPresetId={activePresetId}
                    skinId={saveData.equipped.skinId}
                    size="xl"
                  />

                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-xl sm:text-2xl text-white truncate">
                      {playerName}
                    </h3>
                    <div className="text-xs text-slate-300 mt-1">
                      Equipped Suit: <span className="text-cyan-300 font-semibold">{equippedSkinName}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Sector {String(stats.highestUnlocked).padStart(2, '0')} Unlocked ·{' '}
                      {stats.totalStars}/{LEVELS.length * 3} Campaign Stars
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setEditing((v) => !v)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-display font-bold text-xs tracking-wide cursor-pointer transition-all ${
                    editing
                      ? 'bg-violet-500/25 border-violet-400 text-violet-100'
                      : 'bg-[#091326] hover:bg-[#122242] border-cyan-400/50 text-cyan-200'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{editing ? 'CLOSE EDITOR' : 'EDIT PILOT'}</span>
                </button>
              </div>

              {/* Inline Profile Editor */}
              {editing && (
                <form
                  onSubmit={handleSaveEdit}
                  className="rounded-2xl bg-[#0c1832] border border-violet-400/55 p-4 space-y-3"
                >
                  <div className="text-xs font-display font-bold tracking-wider text-violet-300">
                    CUSTOMIZE PILOT CALLSIGN &amp; EMBLEM
                  </div>

                  <div>
                    <label
                      htmlFor="profile-edit-nickname"
                      className="block text-[11px] font-semibold text-slate-300 mb-1"
                    >
                      Pilot Callsign (1–{CALLSIGN_MAX_LEN} characters)
                    </label>
                    <input
                      id="profile-edit-nickname"
                      type="text"
                      maxLength={CALLSIGN_MAX_LEN}
                      value={editNickname}
                      onChange={(e) => setEditNickname(e.target.value)}
                      placeholder="Enter pilot callsign"
                      className="w-full px-3 py-2 rounded-xl bg-[#060d1c] border border-violet-400/45 focus:border-cyan-300 focus:outline-none font-display font-semibold text-sm text-white"
                    />
                  </div>

                  <div>
                    <div className="text-[11px] font-semibold text-slate-300 mb-1.5">
                      Avatar Selection
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <button
                        type="button"
                        onClick={() => setEditAvatarMode('suit')}
                        className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                          editAvatarMode === 'suit'
                            ? 'bg-cyan-500/20 border-cyan-300 text-white'
                            : 'bg-[#081224] border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        <PlayerAvatar
                          avatarMode="suit"
                          skinId={saveData.equipped.skinId}
                          size="xs"
                        />
                        <div className="min-w-0">
                          <div className="font-display font-bold text-[11px] truncate">
                            Equipped Suit
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {equippedSkinName}
                          </div>
                        </div>
                      </button>

                      {VALID_AVATAR_PRESET_IDS.map((presetId) => {
                        const meta = AVATAR_PRESET_META[presetId];
                        const selected =
                          editAvatarMode === 'preset' && editPresetId === presetId;
                        return (
                          <button
                            key={presetId}
                            type="button"
                            onClick={() => {
                              setEditAvatarMode('preset');
                              setEditPresetId(presetId);
                            }}
                            className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                              selected
                                ? 'bg-violet-500/25 border-violet-300 text-white'
                                : 'bg-[#081224] border-slate-700 text-slate-300 hover:border-slate-500'
                            }`}
                          >
                            <PlayerAvatar
                              avatarMode="preset"
                              avatarPresetId={presetId}
                              size="xs"
                            />
                            <div className="font-display font-bold text-[11px] truncate">
                              {meta.label}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-display font-semibold text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950 font-display font-bold text-xs cursor-pointer"
                    >
                      SAVE PILOT
                    </button>
                  </div>
                </form>
              )}

              {/* Campaign Completion Bar */}
              <div className="rounded-2xl bg-[#091429] border border-cyan-500/35 p-3.5">
                <div className="flex items-center justify-between gap-2 text-xs mb-2">
                  <span className="font-display font-bold tracking-wider text-cyan-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    CAMPAIGN COMPLETION PROGRESS
                  </span>
                  <span className="font-mono-num font-bold text-white">
                    {stats.levelsCompleted}/{LEVELS.length} SECTORS ·{' '}
                    <span className="text-cyan-300">{completionPct}%</span>
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-[#050a16] border border-slate-700/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 transition-all duration-500 shadow-[0_0_12px_rgba(34,211,238,0.65)]"
                    style={{ width: `${Math.max(2, completionPct)}%` }}
                  />
                </div>
              </div>

              {/* Career Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-xl bg-[#0b162d] border border-cyan-500/35 p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-display font-semibold tracking-wider text-cyan-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>SECTORS CLEARED</span>
                  </div>
                  <div className="font-mono-num text-lg sm:text-xl font-bold text-white mt-1">
                    {stats.levelsCompleted}
                    <span className="text-xs text-slate-400">/{LEVELS.length}</span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0b162d] border border-fuchsia-500/35 p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-display font-semibold tracking-wider text-fuchsia-300">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>STORY CHAPTERS</span>
                  </div>
                  <div className="font-mono-num text-lg sm:text-xl font-bold text-white mt-1">
                    {stats.storyChaptersCleared}
                    <span className="text-xs text-slate-400">/{STORY_CHAPTERS.length}</span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0b162d] border border-emerald-400/35 p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-display font-semibold tracking-wider text-emerald-300">
                    <Compass className="w-3.5 h-3.5" />
                    <span>MISSIONS CLEARED</span>
                  </div>
                  <div className="font-mono-num text-lg sm:text-xl font-bold text-white mt-1">
                    {stats.missionsCompleted}
                    <span className="text-xs text-slate-400">/{OFFLINE_MISSIONS.length}</span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0b162d] border border-rose-400/35 p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-display font-semibold tracking-wider text-rose-300">
                    <Skull className="w-3.5 h-3.5" />
                    <span>BOSSES DEFEATED</span>
                  </div>
                  <div className="font-mono-num text-lg sm:text-xl font-bold text-white mt-1">
                    {stats.bossesDefeated}
                    <span className="text-xs text-slate-400">/{BOSS_DEFS.length}</span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0b162d] border border-amber-400/35 p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-display font-semibold tracking-wider text-amber-300">
                    <Coins className="w-3.5 h-3.5" />
                    <span>TOTAL COINS</span>
                  </div>
                  <div className="font-mono-num text-lg sm:text-xl font-bold text-amber-200 mt-1">
                    {stats.coins.toLocaleString()}
                  </div>
                </div>

                <div className="rounded-xl bg-[#0b162d] border border-sky-400/35 p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-display font-semibold tracking-wider text-sky-300">
                    <Gem className="w-3.5 h-3.5" />
                    <span>TOTAL CRYSTALS</span>
                  </div>
                  <div className="font-mono-num text-lg sm:text-xl font-bold text-sky-200 mt-1">
                    {stats.crystals.toLocaleString()}
                  </div>
                </div>

                <div className="rounded-xl bg-[#0b162d] border border-violet-400/35 p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-display font-semibold tracking-wider text-violet-300">
                    <Award className="w-3.5 h-3.5" />
                    <span>ACHIEVEMENTS</span>
                  </div>
                  <div className="font-mono-num text-lg sm:text-xl font-bold text-white mt-1">
                    {stats.achievementsUnlocked}
                    <span className="text-xs text-slate-400">/{ACHIEVEMENTS.length}</span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0b162d] border border-teal-400/35 p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-display font-semibold tracking-wider text-teal-300">
                    <Timer className="w-3.5 h-3.5" />
                    <span>PLAY TIME</span>
                  </div>
                  <div className="font-mono-num text-lg sm:text-xl font-bold text-teal-200 mt-1">
                    {formatPlayTime(stats.totalPlayTimeSec)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recently Completed Levels Section */}
          <div className="rounded-2xl bg-[#091326] border border-slate-700/80 p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-300" />
                <h4 className="font-display font-bold text-xs sm:text-sm tracking-wider text-slate-100">
                  RECENTLY COMPLETED MISSIONS &amp; SECTORS
                </h4>
              </div>
              <span className="font-mono-num text-[11px] text-slate-400">
                {recentLevels.length} recorded
              </span>
            </div>

            {recentLevels.length === 0 ? (
              <div className="rounded-xl bg-[#060d1c] border border-slate-800 p-4 text-center text-xs text-slate-400">
                Complete any Sector, Story Chapter, Offline Mission, or World Boss to log your recent victories here!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {recentLevels.map((entry: RecentCompletedLevel) => (
                  <div
                    key={`${entry.levelId}-${entry.completedAtMs}`}
                    className="rounded-xl bg-[#0c1831] border border-cyan-500/25 px-3 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-num text-[11px] font-bold text-cyan-300">
                          {entry.isBoss
                            ? `BOSS ${String(entry.levelNumber).padStart(2, '0')}`
                            : entry.isStory
                              ? `CH ${String(entry.levelNumber).padStart(2, '0')}`
                              : entry.isMission
                                ? `M${String(entry.levelNumber).padStart(2, '0')}`
                                : `SECTOR ${String(entry.levelNumber).padStart(2, '0')}`}
                        </span>
                        {entry.isBoss && (
                          <span className="text-[9px] font-display font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-200">
                            BOSS
                          </span>
                        )}
                        {entry.isStory && (
                          <span className="text-[9px] font-display font-bold px-1.5 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-200">
                            STORY
                          </span>
                        )}
                        {entry.isMission && (
                          <span className="text-[9px] font-display font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200">
                            MISSION
                          </span>
                        )}
                      </div>
                      <div className="font-display font-semibold text-xs text-white truncate mt-0.5">
                        {entry.levelName}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                        <span className="inline-flex items-center gap-1 font-mono-num">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {formatClearDuration(entry.clearTime)}
                        </span>
                        <span>·</span>
                        <span>{formatCompletedAgo(entry.completedAtMs)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      {[1, 2, 3].map((idx) => (
                        <Star
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx <= entry.stars
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
