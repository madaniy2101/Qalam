import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  getCountFromServer,
  limit,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
} from 'firebase/firestore';
import { CalendarDays, ShieldCheck, Users } from 'lucide-react';
import {
  ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

const PRESENCE_COLLECTION = 'presence';
const CACHE_KEY = 'qalam_usage_stats_cache_v1';
const ONLINE_WINDOW_MS = 5 * 60 * 1000; // active in last 5 minutes
const QUERY_LIMIT = 200;

interface PresenceEntry {
  day: string;
  lastSeenMs: number;
}

function getTodayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Admin-only live usage statistics card.
 * Completely hidden (returns null) and does not query Firestore unless signed in
 * via "Admin kirish" (from Comments or Placement Test) with the verified owner email.
 */
export function UsageStatsCard() {
  const [user, setUser] = useState<User | null>(null);
  const [entries, setEntries] = useState<PresenceEntry[]>([]);
  const [totalServerCount, setTotalServerCount] = useState<number>(0);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [loadedLive, setLoadedLive] = useState(false);

  const isAdmin = Boolean(user && user.emailVerified && user.email === ADMIN_EMAIL);

  useEffect(() => {
    try {
      window.localStorage.removeItem(CACHE_KEY);
    } catch {
      // ignore storage errors
    }
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      setEntries([]);
      setTotalServerCount(0);
      setLoadedLive(false);
      return;
    }

    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;

    const fetchTotal = async () => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      try {
        const snapshot = await getCountFromServer(collection(db, PRESENCE_COLLECTION));
        if (!cancelled) {
          setTotalServerCount(snapshot.data().count);
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.LIST, PRESENCE_COLLECTION);
        } catch {
          // Already logged
        }
      }
    };
    void fetchTotal();
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;

    const presenceQuery = query(
      collection(db, PRESENCE_COLLECTION),
      orderBy('lastSeen', 'desc'),
      limit(QUERY_LIMIT)
    );

    const unsubscribe = onSnapshot(
      presenceQuery,
      (snapshot) => {
        const list: PresenceEntry[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const lastSeen = data.lastSeen instanceof Timestamp ? data.lastSeen.toMillis() : 0;
          const day = typeof data.day === 'string' ? data.day : '';
          return { day, lastSeenMs: lastSeen };
        });
        setEntries(list);
        setLoadedLive(true);
        setTotalServerCount((prev) => Math.max(prev, list.length));
      },
      (snapshotError) => {
        try {
          handleFirestoreError(snapshotError, OperationType.LIST, PRESENCE_COLLECTION);
        } catch {
          // Already logged
        }
      }
    );

    return unsubscribe;
  }, [isAdmin]);

  if (!isAdmin) {
    return null;
  }

  const today = getTodayUtc();
  const onlineCount = loadedLive
    ? entries.filter((e) => e.lastSeenMs > 0 && nowMs - e.lastSeenMs <= ONLINE_WINDOW_MS).length
    : 0;
  const todayCount = loadedLive ? entries.filter((e) => e.day === today).length : 0;
  const totalCount = Math.max(totalServerCount, entries.length);

  return (
    <section
      aria-labelledby="usage-stats-heading"
      className="mt-10 rounded-2xl border border-[#0F6A5B]/25 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF4F2] text-[#0F6A5B]">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="usage-stats-heading"
                className="text-base font-bold text-[#0F172A]"
              >
                Foydalanuvchilar statistikasi
              </h2>
              <span className="inline-flex items-center gap-1 rounded-md bg-[#EBF4F2] px-2 py-0.5 text-[11px] font-semibold text-[#0F6A5B]">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Faqat admin
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Bu bo‘lim faqat siz admin sifatida kirganingizda ko‘rinadi.
            </p>
          </div>
        </div>

        <div className="grid w-full grid-cols-3 gap-2 sm:w-auto sm:gap-4">
          <div className="rounded-xl border border-[#E2E6E5] bg-[#F8FAFA] px-2.5 py-2.5 text-center sm:min-w-[124px] sm:px-4">
            <p className="flex items-center justify-center gap-1.5 text-xl font-bold text-[#0F6A5B] tabular-nums">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#16A34A]"
              />
              {onlineCount}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-[#64748B]">
              <span className="sm:hidden">Onlayn</span>
              <span className="hidden sm:inline whitespace-nowrap">Hozir onlayn</span>
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E6E5] bg-[#F8FAFA] px-2.5 py-2.5 text-center sm:min-w-[124px] sm:px-4">
            <p className="flex items-center justify-center gap-1.5 text-xl font-bold text-[#0F172A] tabular-nums">
              <CalendarDays className="h-4 w-4 text-[#0F6A5B]" aria-hidden="true" />
              {todayCount}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-[#64748B]">
              <span className="sm:hidden">Bugun</span>
              <span className="hidden sm:inline whitespace-nowrap">Bugun kirganlar</span>
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E6E5] bg-[#F8FAFA] px-2.5 py-2.5 text-center sm:min-w-[124px] sm:px-4">
            <p className="text-xl font-bold text-[#0F172A] tabular-nums">
              {totalCount}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-[#64748B]">
              <span className="sm:hidden">Jami</span>
              <span className="hidden sm:inline whitespace-nowrap">Jami foydalanuvchi</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
