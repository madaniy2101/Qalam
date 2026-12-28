import { CefrLevel } from '../types';

export type SrsRating = 'hard' | 'good' | 'easy';

export interface SrsCardState {
  intervalDays: number;
  ease: number;
  reps: number;
  dueDateMs: number;
  lastReviewedIso: string;
}

export interface PlacementHistoryEntry {
  id: string;
  name: string;
  level: CefrLevel;
  score: number;
  total: number;
  dateIso: string;
}

export interface PracticeMeta {
  srsMap: Record<string, SrsCardState>;
  wrongWordIds: string[];
  dailyGoal: number;
  todayDate: string;
  todayCount: number;
  placementLevel: CefrLevel | null;
  placementScore: number | null;
  placementTotal: number | null;
  placementName: string | null;
  placementDateIso: string | null;
  placementRecentIds: string[];
  placementHistory: PlacementHistoryEntry[];
  quranMasteredIds: string[];
}

const STORAGE_KEY = 'qalam_practice_meta_v1';
const DAY_MS = 24 * 60 * 60 * 1000;

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultPracticeMeta(): PracticeMeta {
  return {
    srsMap: {},
    wrongWordIds: [],
    dailyGoal: 10,
    todayDate: getTodayKey(),
    todayCount: 0,
    placementLevel: null,
    placementScore: null,
    placementTotal: null,
    placementName: null,
    placementDateIso: null,
    placementRecentIds: [],
    placementHistory: [],
    quranMasteredIds: [],
  };
}

export function loadPracticeMeta(): PracticeMeta {
  const base = createDefaultPracticeMeta();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<PracticeMeta>;
    const today = getTodayKey();
    const isSameDay = parsed.todayDate === today;
    return {
      srsMap: parsed.srsMap && typeof parsed.srsMap === 'object' ? parsed.srsMap : {},
      wrongWordIds: Array.isArray(parsed.wrongWordIds)
        ? parsed.wrongWordIds.filter((v): v is string => typeof v === 'string')
        : [],
      dailyGoal:
        typeof parsed.dailyGoal === 'number' && parsed.dailyGoal >= 5 && parsed.dailyGoal <= 100
          ? parsed.dailyGoal
          : 10,
      todayDate: today,
      todayCount: isSameDay && typeof parsed.todayCount === 'number' ? parsed.todayCount : 0,
      placementLevel:
        parsed.placementLevel && ['A1', 'A2', 'B1', 'B2', 'C1'].includes(parsed.placementLevel)
          ? parsed.placementLevel
          : null,
      placementScore: typeof parsed.placementScore === 'number' ? parsed.placementScore : null,
      placementTotal: typeof parsed.placementTotal === 'number' ? parsed.placementTotal : null,
      placementName: typeof parsed.placementName === 'string' ? parsed.placementName : null,
      placementDateIso:
        typeof parsed.placementDateIso === 'string' ? parsed.placementDateIso : null,
      placementRecentIds: Array.isArray(parsed.placementRecentIds)
        ? parsed.placementRecentIds.filter((v): v is string => typeof v === 'string').slice(-60)
        : [],
      placementHistory: Array.isArray(parsed.placementHistory)
        ? parsed.placementHistory
            .filter(
              (item): item is PlacementHistoryEntry =>
                Boolean(item) &&
                typeof item.id === 'string' &&
                typeof item.name === 'string' &&
                typeof item.score === 'number' &&
                typeof item.total === 'number' &&
                ['A1', 'A2', 'B1', 'B2', 'C1'].includes(item.level)
            )
            .slice(0, 20)
        : [],
      quranMasteredIds: Array.isArray(parsed.quranMasteredIds)
        ? parsed.quranMasteredIds.filter((v): v is string => typeof v === 'string')
        : [],
    };
  } catch {
    return base;
  }
}

export function savePracticeMeta(meta: PracticeMeta): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota errors
  }
}

export function computeNextSrsState(
  prev: SrsCardState | undefined,
  rating: SrsRating
): SrsCardState {
  const now = Date.now();
  const baseEase = prev?.ease ?? 2.5;
  const baseReps = prev?.reps ?? 0;
  const baseInterval = prev?.intervalDays ?? 0;

  let intervalDays = 1;
  let ease = baseEase;
  let reps = baseReps;

  if (rating === 'hard') {
    intervalDays = 1;
    ease = Math.max(1.3, baseEase - 0.15);
    reps = Math.max(0, baseReps);
  } else if (rating === 'good') {
    if (baseReps === 0) intervalDays = 3;
    else if (baseReps === 1) intervalDays = 6;
    else intervalDays = Math.max(4, Math.round(baseInterval * baseEase));
    reps = baseReps + 1;
  } else {
    if (baseReps === 0) intervalDays = 7;
    else intervalDays = Math.max(7, Math.round(Math.max(4, baseInterval) * baseEase * 1.3));
    ease = Math.min(3.0, baseEase + 0.15);
    reps = baseReps + 1;
  }

  return {
    intervalDays,
    ease: Number(ease.toFixed(2)),
    reps,
    dueDateMs: now + intervalDays * DAY_MS,
    lastReviewedIso: new Date(now).toISOString(),
  };
}

export function formatIntervalLabel(days: number): string {
  if (days <= 1) return '1 kun';
  if (days < 30) return `${days} kun`;
  const months = Math.round(days / 30);
  return `${months} oy`;
}

export function recordWrongWord(wordId: string): void {
  const meta = loadPracticeMeta();
  if (!meta.wrongWordIds.includes(wordId)) {
    meta.wrongWordIds = [wordId, ...meta.wrongWordIds].slice(0, 200);
    savePracticeMeta(meta);
  }
}

export function recordDailyActivity(amount = 1): PracticeMeta {
  const meta = loadPracticeMeta();
  const today = getTodayKey();
  if (meta.todayDate !== today) {
    meta.todayDate = today;
    meta.todayCount = amount;
  } else {
    meta.todayCount += amount;
  }
  savePracticeMeta(meta);
  return meta;
}
