import { initializeApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  User,
} from 'firebase/auth';
import {
  doc,
  Firestore,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const ADMIN_EMAIL = 'rafiqovasror3859@gmail.com';
const REDIRECT_PENDING_KEY = 'qalam_admin_auth_redirect_pending';

const app = initializeApp(firebaseConfig);

function createFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        experimentalAutoDetectLongPolling: true,
        ignoreUndefinedProperties: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function isAdminUser(user: User | null | undefined): boolean {
  return Boolean(user && user.emailVerified && user.email === ADMIN_EMAIL);
}

export function getAuthErrorCode(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === 'string') return code;
  }
  return '';
}

export function getAuthErrorMessageUz(error: unknown): string {
  const code = getAuthErrorCode(error);
  const host =
    typeof window !== 'undefined' && window.location.hostname
      ? window.location.hostname
      : 'joriy domen';

  switch (code) {
    case 'auth/unauthorized-domain':
      return `Bu domen (${host}) Firebase ruxsat etilgan domenlar ro‘yxatiga qo‘shilmagan. Firebase Console → Authentication → Settings → Authorized domains bo‘limiga "${host}" ni qo‘shing.`;
    case 'auth/popup-blocked':
      return 'Brauzer kirish oynasini (popup) blokladi. Qalqib chiquvchi oynalarga ruxsat bering yoki saytni Safari/Chrome ilovasida oching.';
    case 'auth/popup-closed-by-user':
      return 'Kirish oynasi yopildi. Qayta urinib ko‘ring.';
    case 'auth/cancelled-popup-request':
      return 'Kirish so‘rovi bekor qilindi. Qayta urinib ko‘ring.';
    case 'auth/network-request-failed':
      return 'Internet aloqasini tekshirib, qayta urinib ko‘ring.';
    case 'auth/operation-not-supported-in-this-environment':
      return 'Bu brauzer ichida Google orqali kirish qo‘llab-quvvatlanmaydi. Saytni Safari yoki Chrome ilovasida oching.';
    case 'auth/web-storage-unsupported':
      return 'Brauzer xotirasi/cookie bloklangan. Maxfiy rejimdan chiqib, sayt ma’lumotlariga ruxsat bering.';
    case 'auth/user-disabled':
      return 'Bu Google hisobi vaqtincha bloklangan.';
    case 'auth/internal-error':
      return 'Google kirish xizmatida vaqtinchalik xatolik yuz berdi. Birozdan so‘ng qayta urinib ko‘ring.';
    default:
      return code
        ? `Kirish amalga oshmadi (${code}). Qayta urinib ko‘ring.`
        : 'Kirish bekor qilindi yoki amalga oshmadi.';
  }
}

function canAttemptRedirectFallback(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.self !== window.top) return false;
  } catch {
    return false;
  }
  // AI Studio preview domains do not auto-configure redirect URLs.
  if (/\.run\.app$/i.test(window.location.hostname)) return false;
  return true;
}

export type AdminSignInResult =
  | { status: 'signed-in'; user: User }
  | { status: 'redirecting' }
  | { status: 'error'; message: string };

export async function signInAdminWithGoogle(): Promise<AdminSignInResult> {
  try {
    // Keep signInWithPopup as the very first await to preserve iOS Safari user gesture.
    const result = await signInWithPopup(auth, googleProvider);
    return { status: 'signed-in', user: result.user };
  } catch (error) {
    const code = getAuthErrorCode(error);
    console.warn(
      '[Qalam auth]',
      code || 'unknown',
      error instanceof Error ? error.message : String(error)
    );

    if (
      (code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment') &&
      canAttemptRedirectFallback()
    ) {
      try {
        window.sessionStorage.setItem(REDIRECT_PENDING_KEY, '1');
      } catch {
        // ignore storage errors
      }
      try {
        await signInWithRedirect(auth, googleProvider);
        return { status: 'redirecting' };
      } catch (redirectError) {
        try {
          window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
        } catch {
          // ignore storage errors
        }
        console.warn(
          '[Qalam auth redirect]',
          getAuthErrorCode(redirectError) || 'unknown',
          redirectError instanceof Error
            ? redirectError.message
            : String(redirectError)
        );
        return {
          status: 'error',
          message: getAuthErrorMessageUz(redirectError),
        };
      }
    }

    return { status: 'error', message: getAuthErrorMessageUz(error) };
  }
}

let pendingRedirectCheck: Promise<{
  user: User | null;
  errorMessage: string | null;
}> | null = null;

export function consumeAdminRedirectResult(): Promise<{
  user: User | null;
  errorMessage: string | null;
}> {
  if (typeof window === 'undefined') {
    return Promise.resolve({ user: null, errorMessage: null });
  }
  if (!pendingRedirectCheck) {
    let wasPending = false;
    try {
      wasPending = window.sessionStorage.getItem(REDIRECT_PENDING_KEY) === '1';
      if (wasPending) {
        window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
      }
    } catch {
      wasPending = false;
    }

    if (!wasPending) {
      return Promise.resolve({ user: null, errorMessage: null });
    }

    pendingRedirectCheck = getRedirectResult(auth)
      .then((result) => ({
        user: result?.user ?? null,
        errorMessage: null,
      }))
      .catch((error: unknown) => {
        console.warn(
          '[Qalam auth redirect result]',
          getAuthErrorCode(error) || 'unknown',
          error instanceof Error ? error.message : String(error)
        );
        return {
          user: null,
          errorMessage: getAuthErrorMessageUz(error),
        };
      });
  }
  return pendingRedirectCheck;
}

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
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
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
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn(
        'Firestore vaqtincha oflayn rejimda. Aloqa tiklangach avtomatik ulanadi.'
      );
    }
  }
}

void testConnection();
