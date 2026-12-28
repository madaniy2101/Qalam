import { useEffect } from 'react';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

const VISITOR_ID_KEY = 'qalam_visitor_id_v1';
const LAST_PING_KEY = 'qalam_presence_last_ping_v1';
const SESSION_COUNTED_KEY = 'qalam_presence_session_v1';
const PRESENCE_COLLECTION = 'presence';

const HEARTBEAT_INTERVAL_MS = 3 * 60 * 1000; // 3 minutes (quota-friendly)
const MIN_RELOAD_PING_GAP_MS = 2 * 60 * 1000; // skip redundant writes on quick refreshes

export type PresencePlatform = 'web' | 'ios' | 'android';

function detectPlatform(): PresencePlatform {
  if (typeof navigator === 'undefined') return 'web';
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  if (
    /iPad|iPhone|iPod/i.test(ua) ||
    (platform === 'MacIntel' && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1)
  ) {
    return 'ios';
  }
  if (/Android/i.test(ua)) {
    return 'android';
  }
  return 'web';
}

function getTodayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

function generateVisitorId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = 'v_';
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(22);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length; i += 1) {
      result += chars[bytes[i] % chars.length];
    }
    return result;
  }
  for (let i = 0; i < 22; i += 1) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

export function getOrCreateVisitorId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const existing = window.localStorage.getItem(VISITOR_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{12,48}$/.test(existing)) {
      return existing;
    }
    const created = generateVisitorId();
    window.localStorage.setItem(VISITOR_ID_KEY, created);
    return created;
  } catch {
    return null;
  }
}

async function sendPresenceHeartbeat(force = false): Promise<void> {
  if (typeof window === 'undefined' || typeof navigator !== 'undefined' && !navigator.onLine) {
    return;
  }
  const visitorId = getOrCreateVisitorId();
  if (!visitorId) return;

  const now = Date.now();
  let lastPing = 0;
  try {
    lastPing = Number(window.localStorage.getItem(LAST_PING_KEY) || 0);
  } catch {
    // ignore storage errors
  }

  let isNewSession = false;
  try {
    isNewSession = !window.sessionStorage.getItem(SESSION_COUNTED_KEY);
  } catch {
    // ignore storage errors
  }

  if (!force && !isNewSession && now - lastPing < MIN_RELOAD_PING_GAP_MS) {
    return;
  }

  const ref = doc(db, PRESENCE_COLLECTION, visitorId);
  const day = getTodayUtc();
  const platform = detectPlatform();

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        day,
        platform,
        visits: 1,
        firstSeen: serverTimestamp(),
        lastSeen: serverTimestamp(),
      });
    } else {
      const existingData = snap.data();
      const currentVisits =
        typeof existingData.visits === 'number' && Number.isInteger(existingData.visits)
          ? Math.max(1, Math.min(99999, existingData.visits))
          : 1;

      if (isNewSession && currentVisits < 100000) {
        await updateDoc(ref, {
          day,
          platform,
          visits: currentVisits + 1,
          lastSeen: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, {
          day,
          platform,
          lastSeen: serverTimestamp(),
        });
      }
    }

    try {
      window.localStorage.setItem(LAST_PING_KEY, String(now));
      window.sessionStorage.setItem(SESSION_COUNTED_KEY, '1');
    } catch {
      // ignore storage errors
    }
  } catch (err) {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    try {
      handleFirestoreError(err, OperationType.WRITE, `${PRESENCE_COLLECTION}/${visitorId}`);
    } catch {
      // Already logged with structured context
    }
  }
}

/**
 * Tracks anonymous active presence in Firestore (zero PII, quota-friendly 3-min heartbeat).
 * Mount once at the root of App so users on any tab count toward live stats.
 */
export function usePresenceTracker(): void {
  useEffect(() => {
    void sendPresenceHeartbeat(false);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void sendPresenceHeartbeat(true);
      }
    }, HEARTBEAT_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void sendPresenceHeartbeat(false);
      }
    };

    const handleOnline = () => {
      void sendPresenceHeartbeat(false);
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('online', handleOnline);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('online', handleOnline);
    };
  }, []);
}
