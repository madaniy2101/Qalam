import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Loader2,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Trash2,
  User,
  Users,
  Volume2,
} from 'lucide-react';
import {
  onAuthStateChanged,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  evaluatePlacementLevel,
  generateUniquePlacementTest,
  PlacementQuestion,
} from '../../data/placementQuestions';
import {
  auth,
  consumeAdminRedirectResult,
  db,
  handleFirestoreError,
  isAdminUser,
  OperationType,
  signInAdminWithGoogle,
} from '../../lib/firebase';
import { CefrLevel, Lesson } from '../../types';
import { PracticeMeta } from '../../utils/practiceStorage';

interface PlacementTestPanelProps {
  allLessons: Lesson[];
  practiceMeta: PracticeMeta;
  onSaveResult: (payload: {
    name: string;
    level: CefrLevel;
    score: number;
    total: number;
    usedCuratedIds: string[];
  }) => void;
  onOpenCefrLevel: (level: CefrLevel) => void;
  onSpeak: (text: string) => void;
  embedded?: boolean;
}

interface PublicPlacementRecord {
  id: string;
  name: string;
  level: CefrLevel;
  score: number;
  total: number;
  createdAt: Timestamp | null;
}

const COLLECTION_NAME = 'placementResults';
const RESULTS_CACHE_KEY = 'qalam_placement_public_cache_v1';
const MAX_VISIBLE_RESULTS = 50;
const MIN_NAME_LEN = 2;
const MAX_NAME_LEN = 40;
const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

function loadCachedPublicResults(): PublicPlacementRecord[] {
  try {
    const raw = localStorage.getItem(RESULTS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as {
      id: string;
      name: string;
      level: CefrLevel;
      score: number;
      total: number;
      createdAtMs: number | null;
    }[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item) =>
          item &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          LEVELS.includes(item.level)
      )
      .map((item) => ({
        id: item.id,
        name: item.name,
        level: item.level,
        score: typeof item.score === 'number' ? item.score : 0,
        total: typeof item.total === 'number' ? item.total : 20,
        createdAt:
          typeof item.createdAtMs === 'number'
            ? Timestamp.fromMillis(item.createdAtMs)
            : null,
      }));
  } catch {
    return [];
  }
}

function saveCachedPublicResults(items: PublicPlacementRecord[]): void {
  try {
    const serialized = items.map((item) => ({
      id: item.id,
      name: item.name,
      level: item.level,
      score: item.score,
      total: item.total,
      createdAtMs: item.createdAt ? item.createdAt.toMillis() : null,
    }));
    localStorage.setItem(RESULTS_CACHE_KEY, JSON.stringify(serialized));
  } catch {
    // Ignore storage errors
  }
}

const LEVEL_ADVICE: Record<CefrLevel, string> = {
  A1: 'Boshlang‘ich A1 darslaridan va Harflar bo‘limidan boshlash tavsiya etiladi.',
  A2: 'Asosiy A2 kundalik suhbat va fe’llar bo‘limidan davom etishingiz ma’qul.',
  B1: 'O‘rta B1 bo‘limi — yasama fe’l boblari va murakkabroq gap tuzish sizga mos.',
  B2: 'Yuqori B2 — matbuot, iqtisodiyot va ilmiy uslub darslarini tavsiya qilamiz.',
  C1: 'Mukammal C1 — mumtoz matnlar, balog‘at va Mabdaul-e’rob tahlili sizga juda mos.',
};

function formatDateUz(ts: Timestamp | null): string {
  if (!ts) return 'Hozirgina';
  try {
    const d = ts.toDate();
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('uz-UZ', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return '';
  }
}

export function PlacementTestPanel({
  allLessons,
  practiceMeta,
  onSaveResult,
  onOpenCefrLevel,
  onSpeak,
  embedded = false,
}: PlacementTestPanelProps) {
  const containerClass = embedded ? 'w-full space-y-6' : 'mx-auto max-w-2xl space-y-6';
  const activeContainerClass = embedded
    ? 'w-full space-y-4'
    : 'mx-auto max-w-2xl space-y-4';
  const [phase, setPhase] = useState<'intro' | 'active' | 'done'>('intro');
  const [takerName, setTakerName] = useState('');
  const [activeName, setActiveName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<PlacementQuestion[]>([]);
  const [usedCuratedIds, setUsedCuratedIds] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [correctByLevel, setCorrectByLevel] = useState<Record<CefrLevel, number>>({
    A1: 0,
    A2: 0,
    B1: 0,
    B2: 0,
    C1: 0,
  });

  // Public Firestore leaderboard state (hydrated from cache for instant render)
  const [publicResults, setPublicResults] = useState<PublicPlacementRecord[]>(() =>
    loadCachedPublicResults()
  );
  const [loadingResults, setLoadingResults] = useState(
    () => loadCachedPublicResults().length === 0
  );
  const [resultsError, setResultsError] = useState<string | null>(null);
  const [publishState, setPublishState] = useState<'idle' | 'saving' | 'saved' | 'error'>(
    'idle'
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Admin Google Auth state (delete-only)
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const isAdmin = isAdminUser(user);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    let cancelled = false;
    void consumeAdminRedirectResult().then((res) => {
      if (cancelled) return;
      if (res.errorMessage) {
        setAuthMessage(res.errorMessage);
      } else if (res.user && !isAdminUser(res.user)) {
        setAuthMessage(
          'Bu hisobda natijalarni o‘chirish huquqi yo‘q (faqat egasi o‘chira oladi).'
        );
      }
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  useEffect(() => {
    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('createdAt', 'desc'),
      limit(MAX_VISIBLE_RESULTS)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: PublicPlacementRecord[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          const lvl = LEVELS.includes(d.level as CefrLevel)
            ? (d.level as CefrLevel)
            : 'A1';
          return {
            id: docSnap.id,
            name: typeof d.name === 'string' ? d.name : 'Ismsiz',
            level: lvl,
            score: typeof d.score === 'number' ? d.score : 0,
            total: typeof d.total === 'number' ? d.total : 20,
            createdAt: d.createdAt instanceof Timestamp ? d.createdAt : null,
          };
        });
        setPublicResults(items);
        saveCachedPublicResults(items);
        setLoadingResults(false);
        setResultsError(null);
      },
      (err) => {
        setLoadingResults(false);
        const msg = err instanceof Error ? err.message : '';
        if (msg.toLowerCase().includes('quota')) {
          setResultsError('Kunlik bepul limit tugadi. Ertaga qayta urinib ko‘ring.');
        } else {
          setResultsError('Natijalar ro‘yxatini yuklab bo‘lmadi.');
        }
        try {
          handleFirestoreError(err, OperationType.LIST, COLLECTION_NAME);
        } catch {
          // Structured error already logged
        }
      }
    );

    return unsubscribe;
  }, []);

  const beginTestWithName = (rawName: string) => {
    const cleaned = rawName.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LEN);
    if (cleaned.length < MIN_NAME_LEN) {
      setNameError('Iltimos, testni boshlashdan oldin ismingizni yozing (kamida 2 ta harf).');
      return;
    }
    setNameError(null);
    setPublishState('idle');
    const generated = generateUniquePlacementTest(
      practiceMeta.placementRecentIds,
      allLessons
    );
    setActiveName(cleaned);
    setQuestions(generated.questions);
    setUsedCuratedIds(generated.usedCuratedIds);
    setCorrectByLevel({ A1: 0, A2: 0, B1: 0, B2: 0, C1: 0 });
    setIndex(0);
    setChosen(null);
    setPhase('active');
  };

  const handleResetToIntro = () => {
    setTakerName('');
    setNameError(null);
    setPublishState('idle');
    setPhase('intro');
  };

  const handleAdminSignIn = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    setAuthMessage(null);
    const result = await signInAdminWithGoogle();
    if (result.status === 'redirecting') {
      return;
    }
    if (result.status === 'error') {
      setAuthMessage(result.message);
    } else if (!isAdminUser(result.user)) {
      setAuthMessage(
        'Bu hisobda natijalarni o‘chirish huquqi yo‘q (faqat egasi o‘chira oladi).'
      );
    }
    setAuthBusy(false);
  };

  const handleAdminSignOut = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      await signOut(auth);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDeleteResult = async (id: string) => {
    if (!isAdmin || deletingId) return;
    setDeletingId(id);
    setResultsError(null);
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id));
    } catch (err) {
      setResultsError('Natijani o‘chirib bo‘lmadi.');
      try {
        handleFirestoreError(err, OperationType.DELETE, `${COLLECTION_NAME}/${id}`);
      } catch {
        // Logged
      }
    } finally {
      setDeletingId(null);
    }
  };

  const renderPublicLeaderboard = () => (
    <div className="rounded-2xl border border-[#E2E6E5] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6E5] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EBF4F2] text-[#0F6A5B]">
            <Users className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#0F172A]">
              Barcha topshirganlar ro‘yxati
            </h4>
            <p className="text-[11px] text-[#64748B]">
              Hammaga jonli ko‘rinadi · oxirgi {publicResults.length} ta natija
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {authReady && !user && (
            <button
              type="button"
              onClick={handleAdminSignIn}
              disabled={authBusy}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-white px-2.5 py-1 text-xs font-medium text-[#64748B] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B] disabled:opacity-60"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {authBusy ? 'Kutilmoqda...' : 'Admin kirish'}
            </button>
          )}
          {authReady && user && (
            <div className="flex items-center gap-2">
              {isAdmin && (
                <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg bg-[#EBF4F2] px-2.5 py-1 text-xs font-semibold text-[#0F6A5B]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Admin
                </span>
              )}
              <button
                type="button"
                onClick={handleAdminSignOut}
                disabled={authBusy}
                className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-white px-2.5 py-1 text-xs font-medium text-[#64748B] hover:text-[#0F172A] disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Chiqish
              </button>
            </div>
          )}
        </div>
      </div>

      {authMessage && (
        <p className="mt-3 rounded-lg bg-[#FEF3F2] px-3 py-2 text-xs font-medium text-[#B42318]">
          {authMessage}
        </p>
      )}

      {loadingResults ? (
        <div className="flex items-center justify-center gap-2 py-8 text-xs text-[#64748B]">
          <Loader2 className="h-4 w-4 animate-spin text-[#0F6A5B]" aria-hidden="true" />
          Natijalar yuklanmoqda...
        </div>
      ) : resultsError ? (
        <p className="mt-3 rounded-xl bg-[#FEF3F2] px-4 py-4 text-center text-xs font-medium text-[#B42318]">
          {resultsError}
        </p>
      ) : publicResults.length === 0 ? (
        <p className="mt-3 rounded-xl bg-[#F8FAFA] px-4 py-6 text-center text-xs text-[#64748B]">
          Hozircha natijalar yo‘q. Birinchi bo‘lib darajangizni aniqlang!
        </p>
      ) : (
        <div className="mt-2 divide-y divide-[#E2E6E5]">
          {publicResults.map((entry) => (
            <div
              key={entry.id}
              className="flex items-center justify-between gap-3 py-3 text-sm"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-[#0F172A]">{entry.name}</p>
                <p className="text-[11px] text-[#64748B]">
                  {formatDateUz(entry.createdAt)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2 tabular-nums">
                <span className="rounded-md bg-[#EBF4F2] px-2.5 py-1 text-xs font-bold text-[#0F6A5B]">
                  {entry.level} · {entry.score}/{entry.total}
                </span>
                {isAdmin && (
                  <button
                    type="button"
                    disabled={deletingId === entry.id}
                    onClick={() => handleDeleteResult(entry.id)}
                    aria-label={`${entry.name} natijasini o‘chirish`}
                    title="O‘chirish"
                    className="cursor-pointer rounded-lg p-1.5 text-[#94A3B8] transition-colors hover:bg-[#FEF3F2] hover:text-[#B42318] disabled:opacity-50"
                  >
                    {deletingId === entry.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (phase === 'intro') {
    return (
      <div className={containerClass}>
        <div className="rounded-2xl border border-[#E2E6E5] bg-white p-6 sm:p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EBF4F2] text-[#0F6A5B]">
            <Award className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-xl font-bold text-[#0F172A]">
            Darajani aniqlash testi (A1 → C1)
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
            Har bir foydalanuvchi uchun <strong>20 ta har xil savol</strong> (har bir
            CEFR darajasidan 4 tadan) tuziladi. Ismingizni kiritib testni tugatgach,
            darajangiz barcha foydalanuvchilarga ko‘rinadigan umumiy ro‘yxatga qo‘shiladi.
          </p>

          <form
            className="mt-6 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              beginTestWithName(takerName);
            }}
          >
            <label className="block">
              <span className="text-xs font-bold text-[#0F172A]">Ismingizni yozing *</span>
              <div className="relative mt-1.5">
                <User
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={takerName}
                  maxLength={MAX_NAME_LEN}
                  onChange={(e) => {
                    setTakerName(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  placeholder="Masalan: Asror"
                  className="w-full rounded-xl border border-[#E2E6E5] bg-[#F9FBFA] py-3 pr-4 pl-10 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F6A5B] focus:bg-white focus:outline-none"
                />
              </div>
            </label>

            {nameError && (
              <p role="alert" className="text-xs font-medium text-[#B42318]">
                {nameError}
              </p>
            )}

            <div className="pt-1">
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F6A5B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B5549]"
              >
                Testni boshlash (20 savol)
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>

          {practiceMeta.placementLevel && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0F6A5B]/25 bg-[#EBF4F2] px-4 py-3">
              <div className="text-sm">
                <p className="font-bold text-[#0F6A5B]">
                  {practiceMeta.placementName ? `${practiceMeta.placementName} — ` : ''}
                  So‘nggi natijangiz: {practiceMeta.placementLevel} ({practiceMeta.placementScore}/
                  {practiceMeta.placementTotal ?? 20})
                </p>
                <p className="text-xs text-[#475569]">
                  {LEVEL_ADVICE[practiceMeta.placementLevel]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenCefrLevel(practiceMeta.placementLevel!)}
                className="cursor-pointer rounded-lg bg-[#0F6A5B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B5549] whitespace-nowrap shrink-0"
              >
                {practiceMeta.placementLevel} darslariga o‘tish
              </button>
            </div>
          )}
        </div>

        {renderPublicLeaderboard()}
      </div>
    );
  }

  if (phase === 'done') {
    const level = evaluatePlacementLevel(correctByLevel);
    const totalCount = questions.length;
    const totalScore = Object.values(correctByLevel).reduce((s, v) => s + v, 0);

    return (
      <div className={containerClass}>
        <div className="rounded-2xl border border-[#E2E6E5] bg-white p-6 sm:p-8">
          <div className="text-center">
            <p className="text-xs font-semibold text-[#0F6A5B]">
              {activeName}, sizning aniqlangan darajangiz
            </p>
            <h3 className="mt-1 text-5xl font-bold text-[#0F172A]">{level}</h3>
            <p className="mt-2 text-sm font-semibold text-[#475569] tabular-nums">
              Umumiy natija: {totalScore} / {totalCount}
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm text-[#475569]">
              {LEVEL_ADVICE[level]}
            </p>

            {publishState === 'saving' && (
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0F6A5B]" aria-hidden="true" />
                Umumiy ro‘yxatga saqlanmoqda...
              </p>
            )}
            {publishState === 'saved' && (
              <p className="mt-3 text-xs font-semibold text-[#0F6A5B]">
                Natijangiz umumiy ro‘yxatga qo‘shildi — hammaga ko‘rinadi!
              </p>
            )}
            {publishState === 'error' && (
              <p className="mt-3 text-xs font-medium text-[#B42318]">
                Umumiy ro‘yxatga yuborib bo‘lmadi (internetni tekshiring), ammo shu qurilmada saqlandi.
              </p>
            )}
          </div>

          <div className="mt-6 grid grid-cols-5 gap-2">
            {LEVELS.map((lvl) => (
              <div
                key={lvl}
                className={`rounded-xl border px-2 py-3 text-center tabular-nums ${
                  lvl === level
                    ? 'border-[#0F6A5B] bg-[#EBF4F2]'
                    : 'border-[#E2E6E5] bg-[#F6F8F7]'
                }`}
              >
                <p className="text-xs font-bold text-[#0F172A]">{lvl}</p>
                <p className="mt-1 text-sm font-bold text-[#0F6A5B]">
                  {correctByLevel[lvl]}/4
                </p>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenCefrLevel(level)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F6A5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B5549]"
            >
              {level} darslariga o‘tish
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => beginTestWithName(activeName)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E2E6E5] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-[#F6F8F7]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Yangi savollar bilan qayta yechish
            </button>
            <button
              type="button"
              onClick={handleResetToIntro}
              className="cursor-pointer px-3 py-2 text-xs font-semibold text-[#64748B] hover:text-[#0F172A]"
            >
              Boshqa ism kiritish
            </button>
          </div>
        </div>

        {renderPublicLeaderboard()}
      </div>
    );
  }

  const q = questions[index];
  if (!q) return null;
  const isAnswered = chosen !== null;
  const isRight = chosen === q.correctIndex;

  const handleChoose = (optIdx: number) => {
    if (isAnswered) return;
    setChosen(optIdx);
    if (optIdx === q.correctIndex) {
      setCorrectByLevel((prev) => ({ ...prev, [q.level]: prev[q.level] + 1 }));
    }
  };

  const handleNext = async () => {
    if (index + 1 >= questions.length) {
      const level = evaluatePlacementLevel(correctByLevel);
      const totalScore = Object.values(correctByLevel).reduce((s, v) => s + v, 0);
      const totalCount = questions.length;
      const cleanName = activeName.trim().slice(0, MAX_NAME_LEN);

      onSaveResult({
        name: cleanName,
        level,
        score: totalScore,
        total: totalCount,
        usedCuratedIds,
      });
      setPhase('done');
      setPublishState('saving');

      try {
        await addDoc(collection(db, COLLECTION_NAME), {
          name: cleanName,
          level,
          score: totalScore,
          total: totalCount,
          createdAt: serverTimestamp(),
        });
        setPublishState('saved');
      } catch (err) {
        setPublishState('error');
        try {
          handleFirestoreError(err, OperationType.CREATE, COLLECTION_NAME);
        } catch {
          // Structured error logged
        }
      }
      return;
    }
    setIndex((i) => i + 1);
    setChosen(null);
  };

  return (
    <div className={activeContainerClass}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] tabular-nums">
        <span>
          <strong className="text-[#0F172A]">{activeName}</strong> · Savol {index + 1} /{' '}
          {questions.length}
        </span>
        <div className="flex items-center gap-3">
          <span className="font-semibold text-[#0F6A5B]">Daraja: {q.level}</span>
          <button
            type="button"
            onClick={handleResetToIntro}
            className="cursor-pointer font-semibold text-[#64748B] hover:text-[#0F172A]"
          >
            Bekor qilish
          </button>
        </div>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAEFED]">
        <div
          className="h-full rounded-full bg-[#0F6A5B] transition-all duration-300"
          style={{
            width: `${Math.round(((index + (isAnswered ? 1 : 0)) / questions.length) * 100)}%`,
          }}
        />
      </div>

      <div className="rounded-2xl border border-[#E2E6E5] bg-white p-6 sm:p-8">
        <h3 className="text-base font-bold text-[#0F172A]">{q.prompt}</h3>

        {q.arabic && (
          <div className="mt-4 flex items-center justify-center gap-3 rounded-xl bg-[#F6F8F7] px-4 py-5">
            <p dir="rtl" lang="ar" className="font-arabic text-3xl font-semibold text-[#0F172A]">
              {q.arabic}
            </p>
            <button
              type="button"
              onClick={() => onSpeak(q.arabic!)}
              aria-label="Talaffuzni tinglash"
              className="cursor-pointer rounded-lg border border-[#E2E6E5] bg-white p-2 text-[#0F6A5B] hover:bg-[#EBF4F2]"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {q.options.map((opt, i) => {
            const isSelected = chosen === i;
            const correct = i === q.correctIndex;
            let cls =
              'border-[#E2E6E5] bg-white text-[#0F172A] hover:border-[#0F6A5B]/60';
            if (isAnswered) {
              if (correct) cls = 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]';
              else if (isSelected) cls = 'border-[#B42318] bg-[#FEF3F2] text-[#B42318]';
              else cls = 'border-[#E2E6E5] bg-[#F8FAFA] text-[#64748B]';
            }
            const looksArabic = /[\u0600-\u06FF]/.test(opt);
            return (
              <button
                key={`${q.id}-${i}`}
                type="button"
                disabled={isAnswered}
                onClick={() => handleChoose(i)}
                className={`flex min-h-[54px] cursor-pointer items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left transition-colors disabled:cursor-default ${cls}`}
              >
                <span
                  dir={looksArabic ? 'rtl' : 'ltr'}
                  lang={looksArabic ? 'ar' : undefined}
                  className={
                    looksArabic
                      ? 'font-arabic text-xl font-semibold'
                      : 'text-sm font-semibold'
                  }
                >
                  {opt}
                </span>
                {isAnswered && correct && (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                {isAnswered && isSelected && !correct && (
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F6F8F7] px-4 py-3">
            <div className="text-xs">
              <p className={`font-bold ${isRight ? 'text-[#0F6A5B]' : 'text-[#B42318]'}`}>
                {isRight ? 'To‘g‘ri!' : 'Izoh:'}
              </p>
              <p className="mt-0.5 text-[#475569]">{q.explanationUz}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleNext()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F6A5B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B5549]"
            >
              {index + 1 >= questions.length ? 'Natijani ko‘rish' : 'Keyingi'}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
