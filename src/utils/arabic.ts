import { UserProgress } from '../types';

const HARAKAT_REGEX = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;

/** Removes Arabic vowel marks (harakat / tashkeel) so learners can practice unvowelized reading. */
export function stripHarakat(text: string): string {
  return text.replace(HARAKAT_REGEX, '');
}

export function formatArabicDisplay(text: string, showHarakat: boolean): string {
  return showHarakat ? text : stripHarakat(text);
}

export type SpeakResult = 'spoken' | 'fallback-speech' | 'error';

export const AUDIO_CACHE_NAME = 'qalam-audio-cache-v1';
const TTS_COOLDOWN_KEY = 'qalam_tts_cooldown_until';

const audioUrlCache = new Map<string, string>();
let activeAudio: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
let ttsCooldownMemoryUntil = 0;

function isTtsCoolingDown(): boolean {
  const now = Date.now();
  if (ttsCooldownMemoryUntil > now) return true;
  if (typeof window !== 'undefined') {
    try {
      const saved = Number(window.sessionStorage.getItem(TTS_COOLDOWN_KEY) || 0);
      if (saved > now) {
        ttsCooldownMemoryUntil = saved;
        return true;
      }
    } catch {
      // ignore storage errors
    }
  }
  return false;
}

function setTtsCooldown(ms: number): void {
  const until = Date.now() + ms;
  if (until > ttsCooldownMemoryUntil) {
    ttsCooldownMemoryUntil = until;
  }
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(TTS_COOLDOWN_KEY, String(ttsCooldownMemoryUntil));
    } catch {
      // ignore storage errors
    }
  }
}

function recordTtsFailureCooldown(status: number): void {
  if (status === 429) {
    setTtsCooldown(15_000);
  } else if (status === 502 || status === 503 || status === 504) {
    setTtsCooldown(10_000);
  }
}

function audioCacheKey(text: string): string {
  return `https://qalam.local/tts?t=${encodeURIComponent(text.trim())}`;
}

async function readFromPersistentAudioCache(text: string): Promise<Blob | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const cache = await window.caches.open(AUDIO_CACHE_NAME);
    const match = await cache.match(audioCacheKey(text));
    if (!match) return null;
    const blob = await match.blob();
    return blob.size > 0 ? blob : null;
  } catch {
    return null;
  }
}

async function writeToPersistentAudioCache(text: string, blob: Blob): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await window.caches.open(AUDIO_CACHE_NAME);
    await cache.put(
      audioCacheKey(text),
      new Response(blob, {
        headers: { 'Content-Type': blob.type || 'audio/mpeg' },
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export async function getCachedAudioCount(texts: string[]): Promise<number> {
  if (typeof window === 'undefined' || !('caches' in window) || texts.length === 0) {
    return 0;
  }
  try {
    const cache = await window.caches.open(AUDIO_CACHE_NAME);
    let count = 0;
    for (const raw of texts) {
      const cleaned = raw.trim();
      if (!cleaned) continue;
      if (audioUrlCache.has(cleaned) || (await cache.match(audioCacheKey(cleaned)))) {
        count += 1;
      }
    }
    return count;
  } catch {
    return 0;
  }
}

export async function cacheTextsAudio(
  texts: string[],
  onProgress?: (done: number, total: number) => void
): Promise<{ saved: number; failed: number; total: number }> {
  const unique = Array.from(new Set(texts.map((t) => t.trim()).filter(Boolean)));
  let saved = 0;
  let failed = 0;

  for (let i = 0; i < unique.length; i += 1) {
    const text = unique[i];
    const existing =
      audioUrlCache.has(text) || Boolean(await readFromPersistentAudioCache(text));
    if (existing) {
      saved += 1;
      onProgress?.(i + 1, unique.length);
      continue;
    }

    if (isTtsCoolingDown()) {
      failed += unique.length - i;
      onProgress?.(unique.length, unique.length);
      break;
    }

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (response.ok) {
        const blob = await response.blob();
        if (blob.size > 0) {
          await writeToPersistentAudioCache(text, blob);
          audioUrlCache.set(text, URL.createObjectURL(blob));
          saved += 1;
        } else {
          failed += 1;
        }
      } else {
        recordTtsFailureCooldown(response.status);
        failed += 1;
        if (response.status === 429 || response.status === 502 || response.status === 503 || response.status === 504) {
          failed += unique.length - i - 1;
          onProgress?.(unique.length, unique.length);
          break;
        }
      }
    } catch {
      failed += 1;
      break;
    }

    onProgress?.(i + 1, unique.length);
  }

  return { saved, failed, total: unique.length };
}

function stopCurrentPlayback() {
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function tryBrowserArabicSpeech(text: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    const synth = window.speechSynthesis;
    const voices = synth.getVoices();
    const arabicVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('ar-sa')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = arabicVoice?.lang || 'ar-SA';
    if (arabicVoice) {
      utterance.voice = arabicVoice;
    }
    utterance.rate = 0.85;
    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

/**
 * Plays real native Arabic pronunciation via the server-side Gemini TTS route (/api/tts),
 * caches WAV blobs both in memory and in browser Cache Storage for persistent offline replay,
 * and falls back to device Arabic speech only if available offline.
 */
export async function speakArabic(text: string): Promise<SpeakResult> {
  const cleaned = text.trim();
  if (!cleaned) return 'error';

  stopCurrentPlayback();

  // 1. Instant replay from in-memory audio cache
  const cachedUrl = audioUrlCache.get(cleaned);
  if (cachedUrl) {
    try {
      const audio = new Audio(cachedUrl);
      activeAudio = audio;
      await audio.play();
      return 'spoken';
    } catch {
      audioUrlCache.delete(cleaned);
    }
  }

  // 2. Replay from persistent browser Cache Storage (works offline across reloads)
  const storedBlob = await readFromPersistentAudioCache(cleaned);
  if (storedBlob) {
    try {
      const url = URL.createObjectURL(storedBlob);
      audioUrlCache.set(cleaned, url);
      const audio = new Audio(url);
      activeAudio = audio;
      await audio.play();
      return 'spoken';
    } catch {
      // Proceed to fetch or fallback
    }
  }

  // 3. Fetch high-quality WAV audio from server (skip while quota cooldown is active)
  if (!isTtsCoolingDown()) {
    const controller = new AbortController();
    activeAbort = controller;

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleaned }),
        signal: controller.signal,
      });

      if (response.ok) {
        const blob = await response.blob();
        if (blob.size > 0) {
          const url = URL.createObjectURL(blob);
          audioUrlCache.set(cleaned, url);
          void writeToPersistentAudioCache(cleaned, blob);

          if (activeAbort !== controller) {
            return 'spoken';
          }
          const audio = new Audio(url);
          activeAudio = audio;
          await audio.play();
          return 'spoken';
        }
      } else {
        recordTtsFailureCooldown(response.status);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'spoken';
      }
    } finally {
      if (activeAbort === controller) {
        activeAbort = null;
      }
    }
  }

  // 4. Offline / fallback ONLY if a real Arabic voice is installed
  if (tryBrowserArabicSpeech(cleaned)) {
    return 'fallback-speech';
  }

  return 'error';
}

export const STORAGE_KEY = 'qalam_arabic_progress_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  masteredWordIds: [],
  bookmarkedWordIds: [],
  completedLessonIds: [],
  readPassageIds: [],
  quizHistory: [],
  translationHistory: [],
  streakCount: 1,
  lastStudyDate: null,
  customLessons: [],
  customWords: [],
};

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      masteredWordIds: Array.isArray(parsed.masteredWordIds) ? parsed.masteredWordIds : [],
      bookmarkedWordIds: Array.isArray(parsed.bookmarkedWordIds) ? parsed.bookmarkedWordIds : [],
      completedLessonIds: Array.isArray(parsed.completedLessonIds) ? parsed.completedLessonIds : [],
      readPassageIds: Array.isArray(parsed.readPassageIds) ? parsed.readPassageIds : [],
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      translationHistory: Array.isArray(parsed.translationHistory)
        ? parsed.translationHistory
        : [],
      streakCount: typeof parsed.streakCount === 'number' ? parsed.streakCount : 1,
      lastStudyDate: typeof parsed.lastStudyDate === 'string' ? parsed.lastStudyDate : null,
      customLessons: Array.isArray(parsed.customLessons) ? parsed.customLessons : [],
      customWords: Array.isArray(parsed.customWords) ? parsed.customWords : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function bumpStreak(progress: UserProgress): UserProgress {
  const today = new Date().toISOString().slice(0, 10);
  if (progress.lastStudyDate === today) {
    return progress;
  }
  const yesterdayDate = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const nextStreak = progress.lastStudyDate === yesterdayDate ? progress.streakCount + 1 : 1;
  return {
    ...progress,
    streakCount: nextStreak,
    lastStudyDate: today,
  };
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function joinArabicLetters(letters: string[]): string {
  return letters.join('');
}
