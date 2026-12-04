import { Capacitor } from '@capacitor/core';

import {
  SocialLogin,
  type GoogleLoginOptions,
  type GoogleLoginResponseOnline,
} from '@capgo/capacitor-social-login';

import { initializeApp, getApp, getApps } from 'firebase/app';

import {
  Auth,
  browserLocalPersistence,
  browserSessionPersistence,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  indexedDBLocalPersistence,
  setPersistence,
  signInWithCredential,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';

import {
  doc,
  Firestore,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';

import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const db: Firestore = getFirestore(
  app,
  firebaseConfig.firestoreDatabaseId
);

export const auth: Auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();

googleProvider.addScope('profile');
googleProvider.addScope('email');
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

// Google Web Client ID
const GOOGLE_WEB_CLIENT_ID =
  '999451294620-1u9002teivfuktkism40hk223s7koisj.apps.googleusercontent.com';

// Native Google Login Initialization
let nativeGoogleInit: Promise<void> | null = null;

function initializeNativeGoogle(): Promise<void> {
  if (!nativeGoogleInit) {
    nativeGoogleInit = SocialLogin.initialize({
      google: {
        webClientId: GOOGLE_WEB_CLIENT_ID,
        mode: 'online',
      },
    });
  }

  return nativeGoogleInit;
}

const REDIRECT_PENDING_STORAGE_KEY =
  'gravyx_google_auth_redirect_pending';

export type GoogleSignInResult =
  | { status: 'signed-in'; user: User }
  | { status: 'redirecting' }
  | { status: 'cancelled' };

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error:
      error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };

  console.error(
    'Firestore Error: ',
    JSON.stringify(errInfo)
  );

  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;

export async function testFirestoreConnection(): Promise<boolean> {
  if (connectionTested) return true;

  connectionTested = true;

  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error(
        'Please check your Firebase configuration.'
      );
    }

    return false;
  }
}

if (typeof window !== 'undefined') {
  void testFirestoreConnection();
}

let persistencePromise: Promise<void> | null = null;

export function ensureAuthPersistence(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }

  if (!persistencePromise) {
    persistencePromise = (async () => {
      try {
        await setPersistence(auth, browserLocalPersistence);
      } catch {
        try {
          await setPersistence(auth, indexedDBLocalPersistence);
        } catch {
          try {
            await setPersistence(auth, browserSessionPersistence);
          } catch {
            // Firebase memory persistence fallback
          }
        }
      }
    })();
  }

  return persistencePromise;
}

if (typeof window !== 'undefined') {
  void ensureAuthPersistence();
}

export function isInCrossOriginIframe(): boolean {
  if (typeof window === 'undefined') return false;

  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function isAndroidMobileBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;

  return /Android/i.test(navigator.userAgent);
}

export function isStandaloneDisplayMode(): boolean {
  if (typeof window === 'undefined') return false;

  const nav = navigator as Navigator & {
    standalone?: boolean;
  };

  return (
    Boolean(
      window.matchMedia?.(
        '(display-mode: standalone)'
      ).matches
    ) || nav.standalone === true
  );
}

export function shouldPreferRedirectAuth(): boolean {
  return false;
}

export function hasPendingGoogleRedirect(): boolean {
  if (typeof window === 'undefined') return false;

  try {
    return (
      window.sessionStorage.getItem(
        REDIRECT_PENDING_STORAGE_KEY
      ) === '1'
    );
  } catch {
    return false;
  }
}

function setPendingGoogleRedirect(
  pending: boolean
): void {
  if (typeof window === 'undefined') return;

  try {
    if (pending) {
      window.sessionStorage.setItem(
        REDIRECT_PENDING_STORAGE_KEY,
        '1'
      );
    } else {
      window.sessionStorage.removeItem(
        REDIRECT_PENDING_STORAGE_KEY
      );
    }
  } catch {
    // Ignore storage errors
  }
}

export function formatFirebaseAuthError(
  error: unknown
): string {
  if (!error || typeof error !== 'object') {
    return 'Google Sign-In failed. Please try again.';
  }

  const code =
    (error as { code?: string }).code ?? '';

  const message =
    (error as { message?: string }).message ?? '';

  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google Sign-In was cancelled before completion.';

    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser.';

    case 'auth/unauthorized-domain': {
      const host =
        typeof window !== 'undefined'
          ? window.location.hostname
          : 'this domain';

      return `Domain "${host}" is not authorized in Firebase Console → Authentication → Settings → Authorized domains.`;
    }

    case 'auth/operation-not-allowed':
      return 'Google Sign-In provider is not enabled in Firebase Authentication Console.';

    case 'auth/operation-not-supported-in-this-environment':
      return 'Popup sign-in is not supported in this browser environment.';

    case 'auth/network-request-failed':
      return 'Network error while connecting to Google Sign-In.';

    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with the same email under a different sign-in method.';

    case 'auth/user-disabled':
      return 'This Google account has been disabled in Firebase Authentication.';

    case 'auth/too-many-requests':
      return 'Too many sign-in attempts. Please wait and try again.';

    default:
      return message || 'Google Sign-In failed. Please try again.';
  }
}

let redirectResultPromise: Promise<{
  user: User | null;
  errorMessage: string | null;
}> | null = null;

export function resolveGoogleRedirectResult(): Promise<{
  user: User | null;
  errorMessage: string | null;
}> {
  // Native APK does not use Firebase Web Redirect
  if (Capacitor.isNativePlatform()) {
    return Promise.resolve({
      user: auth.currentUser,
      errorMessage: null,
    });
  }

  if (!redirectResultPromise) {
    redirectResultPromise = (async () => {
      const hadPendingRedirect =
        hasPendingGoogleRedirect();

      await ensureAuthPersistence();

      try {
        const res = await getRedirectResult(auth);

        setPendingGoogleRedirect(false);

        const resolvedUser =
          res?.user ?? auth.currentUser ?? null;

        if (hadPendingRedirect && !resolvedUser) {
          return {
            user: null,
            errorMessage:
              'Redirect login did not complete. Please tap CONTINUE WITH GOOGLE instead.',
          };
        }

        return {
          user: resolvedUser,
          errorMessage: null,
        };
      } catch (error) {
        setPendingGoogleRedirect(false);

        const code =
          (error as { code?: string } | null)?.code ?? '';

        if (
          code === 'auth/cancelled-popup-request' ||
          code === 'auth/popup-closed-by-user'
        ) {
          return {
            user: null,
            errorMessage: null,
          };
        }

        return {
          user: null,
          errorMessage: formatFirebaseAuthError(error),
        };
      }
    })();
  }

  return redirectResultPromise;
}

function releaseFullscreenForAuth(): void {
  if (
    typeof document === 'undefined' ||
    typeof window === 'undefined'
  ) {
    return;
  }

  const fsDoc = document as Document & {
    webkitFullscreenElement?: Element | null;
    mozFullScreenElement?: Element | null;
    msFullscreenElement?: Element | null;
    webkitExitFullscreen?: () => Promise<void> | void;
    mozCancelFullScreen?: () => Promise<void> | void;
    msExitFullscreen?: () => Promise<void> | void;
  };

  const active = Boolean(
    fsDoc.fullscreenElement ||
      fsDoc.webkitFullscreenElement ||
      fsDoc.mozFullScreenElement ||
      fsDoc.msFullscreenElement
  );

  if (!active) return;

  (
    window as Window & {
      __manualFullscreenExit?: boolean;
    }
  ).__manualFullscreenExit = true;

  try {
    if (
      fsDoc.fullscreenElement &&
      fsDoc.exitFullscreen
    ) {
      void fsDoc.exitFullscreen().catch(() => {});
    } else if (
      fsDoc.webkitFullscreenElement &&
      fsDoc.webkitExitFullscreen
    ) {
      void fsDoc.webkitExitFullscreen();
    } else if (
      fsDoc.mozFullScreenElement &&
      fsDoc.mozCancelFullScreen
    ) {
      void fsDoc.mozCancelFullScreen();
    } else if (
      fsDoc.msFullscreenElement &&
      fsDoc.msExitFullscreen
    ) {
      void fsDoc.msExitFullscreen();
    }
  } catch {
    // Ignore fullscreen exit errors
  }
}

export async function signInWithGoogle(
  options?: {
    preferRedirect?: boolean;
  }
): Promise<GoogleSignInResult> {
  releaseFullscreenForAuth();

  // Android / iOS Native Google Login
  if (Capacitor.isNativePlatform()) {
    await initializeNativeGoogle();

    const response = await SocialLogin.login({
      provider: 'google',
      options: {
        scopes: ['email', 'profile'],
      } as GoogleLoginOptions,
    });

    if (response.result.responseType !== 'online') {
      throw new Error(
        'Google did not return an online ID token.'
      );
    }

    const googleResult =
      response.result as GoogleLoginResponseOnline;

    if (!googleResult.idToken) {
      throw new Error('Google ID token is missing.');
    }

    const credential =
      GoogleAuthProvider.credential(
        googleResult.idToken
      );

    const result = await signInWithCredential(
      auth,
      credential
    );

    return {
      status: 'signed-in',
      user: result.user,
    };
  }

  // Web Browser Google Login
  const inIframe = isInCrossOriginIframe();

  const useRedirect =
    !inIframe &&
    (
      Boolean(options?.preferRedirect) ||
      shouldPreferRedirectAuth()
    );

  if (useRedirect) {
    await ensureAuthPersistence();

    setPendingGoogleRedirect(true);

    try {
      await signInWithRedirect(auth, googleProvider);

      return {
        status: 'redirecting',
      };
    } catch (error) {
      setPendingGoogleRedirect(false);

      throw new Error(
        formatFirebaseAuthError(error)
      );
    }
  }

  void ensureAuthPersistence();

  try {
    const cred = await signInWithPopup(
      auth,
      googleProvider
    );

    setPendingGoogleRedirect(false);

    return {
      status: 'signed-in',
      user: cred.user,
    };
  } catch (error) {
    const code =
      (error as { code?: string } | null)?.code ?? '';

    if (
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request'
    ) {
      return {
        status: 'cancelled',
      };
    }

    if (
      !inIframe &&
      (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      )
    ) {
      setPendingGoogleRedirect(true);

      try {
        await signInWithRedirect(auth, googleProvider);

        return {
          status: 'redirecting',
        };
      } catch (redirectError) {
        setPendingGoogleRedirect(false);

        throw new Error(
          formatFirebaseAuthError(redirectError)
        );
      }
    }

    throw new Error(
      formatFirebaseAuthError(error)
    );
  }
}

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithGoogle({
    preferRedirect: false,
  });

  if (result.status === 'signed-in') {
    return result.user;
  }

  if (result.status === 'redirecting') {
    throw new Error(
      'Redirecting to Google Sign-In...'
    );
  }

  throw new Error(
    'Google Sign-In was cancelled before completion.'
  );
}

export async function signOutFirebase(): Promise<void> {
  setPendingGoogleRedirect(false);

  await signOut(auth);
}

