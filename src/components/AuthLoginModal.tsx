import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Compass,
  LogOut,
  Mail,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  GoogleSignInResult,
  hasPendingGoogleRedirect,
  isInCrossOriginIframe,
  shouldPreferRedirectAuth,
} from '../game/firebase';
import { PlayerProfile, sanitizeAvatarUrl } from '../game/friendsService';
import { AvatarPresetId, ProfileAvatarMode } from '../game/types';
import { PlayerAvatar } from './PlayerAvatar';

interface AuthLoginModalProps {
  authReady: boolean;
  authUser: FirebaseUser | null;
  playerProfile: PlayerProfile | null;
  profileLoading: boolean;
  playerName: string;
  equippedSkinId: string;
  avatarMode: ProfileAvatarMode;
  avatarPresetId: AvatarPresetId;
  externalError?: string | null;
  onClearExternalError?: () => void;
  onSignIn: (options?: { preferRedirect?: boolean }) => Promise<GoogleSignInResult>;
  onSignOut: () => Promise<void>;
  onOpenProfile: () => void;
  onContinueAsGuest: () => void;
  onClose: () => void;
}

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={className}
  >
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.01h3.89c2.28-2.1 3.53-5.2 3.53-8.88Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.89-3.01c-1.08.72-2.46 1.15-4.05 1.15-3.12 0-5.77-2.11-6.72-4.95H1.26v3.1A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.38l4.02-3.1Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.26 6.62l4.02 3.1C6.23 6.88 8.88 4.77 12 4.77Z"
    />
  </svg>
);

export const AuthLoginModal: React.FC<AuthLoginModalProps> = ({
  authReady,
  authUser,
  playerProfile,
  profileLoading,
  playerName,
  equippedSkinId,
  avatarMode,
  avatarPresetId,
  externalError = null,
  onClearExternalError,
  onSignIn,
  onSignOut,
  onOpenProfile,
  onContinueAsGuest,
  onClose,
}) => {
  const [logoError, setLogoError] = useState(false);
  const [busyMode, setBusyMode] = useState<'popup' | 'redirect' | 'signout' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(externalError);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (externalError) {
      setErrorMessage(externalError);
    }
  }, [externalError]);

  const inIframe = isInCrossOriginIframe();
  const redirectPreferred = shouldPreferRedirectAuth();
  const redirectResolving = !authReady && hasPendingGoogleRedirect();

  const googlePhotoUrl = sanitizeAvatarUrl(authUser?.photoURL ?? playerProfile?.avatarUrl);
  const displayTitle = authUser?.displayName?.trim() || playerName;

  const dismissError = () => {
    setErrorMessage(null);
    onClearExternalError?.();
  };

  const triggerGoogleLogin = async (preferRedirect: boolean) => {
    dismissError();
    setStatusMessage(null);
    setBusyMode(preferRedirect ? 'redirect' : 'popup');
    try {
      const result = await onSignIn({ preferRedirect });
      if (result.status === 'redirecting') {
        setStatusMessage('Redirecting to Google Authentication...');
      } else if (result.status === 'signed-in') {
        setStatusMessage('Google account connected! Syncing your GRAVYX dossier...');
      } else if (result.status === 'cancelled') {
        setStatusMessage(null);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to sign in with Google. Please try again.',
      );
    } finally {
      setBusyMode(null);
    }
  };

  const triggerSignOut = async () => {
    dismissError();
    setStatusMessage(null);
    setBusyMode('signout');
    try {
      await onSignOut();
      setStatusMessage('Signed out cleanly. Local save remains safe on this device.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to sign out right now. Please try again.',
      );
    } finally {
      setBusyMode(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 safe-area-screen flex items-center justify-center bg-[#03060f]/86 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-2xl max-h-[95%] flex flex-col rounded-2xl border border-cyan-400/50 bg-gradient-to-b from-[#0c1733]/96 via-[#081024]/96 to-[#050915]/98 shadow-[0_0_75px_rgba(34,211,238,0.24),inset_0_1px_0_rgba(255,255,255,0.16)] overflow-hidden"
      >
        {/* Ambient Orbital Top Edge Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[420px] h-[180px] rounded-full bg-cyan-400/18 blur-3xl"
        />

        {/* Top-Right Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pilot authentication"
          className="absolute top-3.5 right-3.5 z-20 flex items-center justify-center w-9 h-9 rounded-full bg-[#0e1c36] hover:bg-rose-500/25 border border-slate-600/80 hover:border-rose-400 text-slate-100 hover:text-white active:scale-90 transition-all cursor-pointer touch-manipulation"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Scrollable Inner Shell (Safe for Compact Landscape Viewports) */}
        <div className="relative z-10 flex-1 min-h-0 scroll-area p-4 sm:p-6 space-y-4">
          {/* Header Lockup */}
          <div className="pr-10 flex items-center gap-3.5">
            {!logoError ? (
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl overflow-hidden border border-cyan-300/60 shadow-[0_0_24px_rgba(34,211,238,0.34)] shrink-0">
                <img
                  src="/assets/aistudio/file_00000000fed8821193e7a868ed81ead1_bd244b88.png"
                  alt="GRAVYX — Beyond Gravity"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallbackTried) {
                      img.dataset.fallbackTried = '1';
                      img.src = '/gravyx-logo.png';
                    } else {
                      setLogoError(true);
                    }
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-cyan-500/20 border border-cyan-400/60 flex items-center justify-center shrink-0">
                <Compass className="w-7 h-7 text-cyan-300" />
              </div>
            )}

            <div className="min-w-0">
              <div className="text-[10px] sm:text-[11px] font-display font-bold tracking-[0.22em] text-cyan-300">
                GRAVITY MASTER · PILOT AUTHENTICATION
              </div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-white tracking-wide leading-tight">
                {authUser ? 'PILOT COMMAND ACCOUNT' : 'LINK YOUR GOOGLE ACCOUNT'}
              </h2>
            </div>
          </div>

          {/* Error & Status Alerts */}
          {errorMessage && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-400/60 px-3.5 py-2.5 flex items-start justify-between gap-2.5 text-xs sm:text-sm text-rose-100">
              <div className="flex items-start gap-2 min-w-0">
                <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                <span className="break-words">{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={dismissError}
                aria-label="Dismiss authentication error"
                className="text-rose-200 hover:text-white shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {statusMessage && !errorMessage && (
            <div className="rounded-xl bg-cyan-500/15 border border-cyan-400/55 px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-cyan-100">
              <Sparkles className="w-4 h-4 text-cyan-300 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {redirectResolving || !authReady ? (
            <div className="rounded-2xl bg-[#091328] border border-cyan-500/35 p-6 text-center space-y-2">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full border-2 border-cyan-400/30 border-t-cyan-300 animate-spin" />
              <div className="font-display font-bold text-sm text-white tracking-wider">
                {redirectResolving
                  ? 'COMPLETING GOOGLE SIGN-IN...'
                  : 'RESTORING PILOT SESSION...'}
              </div>
              <p className="text-xs text-slate-300">
                Verifying Firebase credentials and syncing orbital profile.
              </p>
            </div>
          ) : authUser ? (
            /* Authenticated Google Identity View */
            <div className="space-y-4">
              <div className="rounded-2xl bg-gradient-to-r from-[#0e1e40] via-[#0c1833] to-[#131a3d] border border-cyan-400/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                <div className="flex items-center gap-3.5 min-w-0">
                  {googlePhotoUrl ? (
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-cyan-300/80 bg-[#091326] shadow-[0_0_22px_rgba(34,211,238,0.32)] shrink-0">
                      <img
                        src={googlePhotoUrl}
                        alt={`${displayTitle} Google profile`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <PlayerAvatar
                      avatarUrl={googlePhotoUrl}
                      avatarMode={avatarMode}
                      avatarPresetId={avatarPresetId}
                      skinId={equippedSkinId}
                      displayName={displayTitle}
                      size="xl"
                    />
                  )}

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-bold text-lg sm:text-xl text-white truncate">
                        {displayTitle}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/18 border border-emerald-400/50 text-[11px] font-semibold text-emerald-200">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                        Google Verified
                      </span>
                    </div>

                    {authUser.email && (
                      <div className="flex items-center gap-1.5 text-xs sm:text-sm text-cyan-200 truncate">
                        <Mail className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                        <span className="truncate">{authUser.email}</span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                      <span className="text-slate-300">
                        Callsign:{' '}
                        <strong className="font-display text-white">{playerName}</strong>
                      </span>
                      {playerProfile?.playerId ? (
                        <span className="font-mono-num font-bold px-2 py-0.5 rounded bg-[#070f20] border border-cyan-400/45 text-cyan-300">
                          {playerProfile.playerId}
                        </span>
                      ) : profileLoading ? (
                        <span className="text-cyan-300">Syncing Pilot ID...</span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyMode !== null}
                    onClick={() => void triggerSignOut()}
                    className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0a1428] hover:bg-rose-500/20 border border-slate-600/80 hover:border-rose-400/65 text-slate-200 hover:text-rose-100 font-display font-bold text-xs tracking-wider transition-all cursor-pointer disabled:opacity-50"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{busyMode === 'signout' ? 'SIGNING OUT...' : 'SIGN OUT'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="inline-flex items-center gap-1.5 text-xs text-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Session persists automatically across browser refreshes.</span>
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={onOpenProfile}
                    className="px-4 py-2.5 rounded-xl bg-[#0e1b36] hover:bg-[#15284e] border border-cyan-400/45 text-cyan-200 font-display font-bold text-xs tracking-wider transition-all cursor-pointer"
                  >
                    OPEN PROFILE DOSSIER
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-yellow-300 via-amber-400 to-amber-500 hover:from-yellow-200 hover:to-amber-400 text-slate-950 font-display font-bold text-xs tracking-wider shadow-[0_4px_20px_rgba(245,158,11,0.35)] transition-all cursor-pointer"
                  >
                    ENTER LOBBY
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Sign-In Prompt View */
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#09142a]/90 border border-cyan-400/35 p-4 space-y-3">
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  Sign in with your Google account to link your GRAVYX pilot identity, sync campaign stars &amp; skins across devices, and play online co-op with friends.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="rounded-xl bg-[#0c1a34] border border-cyan-500/30 p-3 flex items-start gap-2.5">
                    <Cloud className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-display font-bold text-xs text-white">
                        Cloud Save Sync
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        Keep levels, coins, crystals &amp; suits across refreshes
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#0c1a34] border border-violet-500/30 p-3 flex items-start gap-2.5">
                    <UserCheck className="w-4 h-4 text-violet-300 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-display font-bold text-xs text-white">
                        Google Identity
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        Verified photo, pilot name &amp; unique GRV ID
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#0c1a34] border border-emerald-500/30 p-3 flex items-start gap-2.5">
                    <Users className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-display font-bold text-xs text-white">
                        Friends &amp; 2P Co-op
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        Add teammates and send live orbital invites
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1">
                  <button
                    type="button"
                    disabled={busyMode !== null}
                    onClick={() => void triggerGoogleLogin(redirectPreferred)}
                    className="flex items-center justify-center gap-2.5 min-h-[48px] px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-900 font-display font-bold text-sm tracking-wide shadow-[0_6px_26px_rgba(34,211,238,0.28)] transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <GoogleMark className="w-5 h-5 shrink-0" />
                    <span>
                      {busyMode === 'redirect'
                        ? 'REDIRECTING TO GOOGLE...'
                        : busyMode === 'popup'
                          ? 'SIGNING IN WITH GOOGLE...'
                          : 'CONTINUE WITH GOOGLE'}
                    </span>
                  </button>

                  {!inIframe && !redirectPreferred && (
                    <button
                      type="button"
                      disabled={busyMode !== null}
                      onClick={() => void triggerGoogleLogin(true)}
                      className="flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0c1933] hover:bg-[#132548] border border-cyan-400/40 text-cyan-200 font-display font-semibold text-xs tracking-wide transition-all cursor-pointer disabled:opacity-50"
                    >
                      <span>USE MOBILE REDIRECT</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={busyMode !== null}
                  onClick={onContinueAsGuest}
                  className="flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-[#0a1428] hover:bg-[#11203d] border border-slate-600/80 hover:border-slate-400 text-slate-200 font-display font-bold text-xs tracking-wider transition-all cursor-pointer disabled:opacity-50"
                >
                  PLAY AS GUEST
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
