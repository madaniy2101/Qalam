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

// Tiny valid 1-sample silent WAV used strictly to bless HTMLAudioElement inside an iOS user gesture
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const audioBufferCache = new Map<string, { data: ArrayBuffer; mimeType: string }>();
const audioUrlCache = new Map<string, string>();

let sharedAudioCtx: AudioContext | null = null;
let audioCtxUnlocked = false;
let sharedAudio: HTMLAudioElement | null = null;
let sharedAudioUnlocked = false;
let activeSourceNode: AudioBufferSourceNode | null = null;
let activeAbort: AbortController | null = null;
let activePlaybackCleanup: (() => void) | null = null;
let activeToken = 0;
let ttsCooldownMemoryUntil = 0;
let unlockListenersAttached = false;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return w.AudioContext || w.webkitAudioContext || null;
}

function enableIosPlaybackSession(): void {
  if (typeof navigator === 'undefined') return;
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    // Lets pronunciation play even when the iPhone hardware mute/silent switch is enabled (iOS 16.4+)
    if (nav.audioSession && nav.audioSession.type !== 'playback') {
      nav.audioSession.type = 'playback';
    }
  } catch {
    // Ignore unsupported browsers
  }
}

function setAudioPlaysInline(audio: HTMLAudioElement): void {
  (audio as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
  audio.setAttribute('playsinline', 'true');
  audio.setAttribute('webkit-playsinline', 'true');
}

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudio) {
    const audio = new Audio();
    audio.preload = 'auto';
    setAudioPlaysInline(audio);
    sharedAudio = audio;
  }
  return sharedAudio;
}

function getAudioContext(): AudioContext | null {
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;
  try {
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new Ctor();
      audioCtxUnlocked = false;
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Synchronously unlocks/resumes Web Audio and (optionally) primes the reusable playsInline
 * HTMLAudioElement inside a user gesture handler so iOS Safari allows async audio playback.
 */
export function unlockAudioForIOS(primeMediaElement = false): void {
  if (typeof window === 'undefined') return;

  enableIosPlaybackSession();

  const ctx = getAudioContext();
  if (ctx) {
    try {
      const state = ctx.state as string;
      if (state === 'suspended' || state === 'interrupted') {
        void ctx.resume().catch(() => {});
      }
      if (!audioCtxUnlocked) {
        const silentBuffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = silentBuffer;
        source.connect(ctx.destination);
        source.start(0);
        audioCtxUnlocked = true;
      }
    } catch {
      // Ignore unlock errors on restricted environments
    }
  }

  const audio = getSharedAudio();
  if (audio && primeMediaElement && !sharedAudioUnlocked && audio.paused) {
    try {
      audio.muted = true;
      audio.src = SILENT_WAV_DATA_URI;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          // Only reset if no real playback took over this element
          if (audio.src === SILENT_WAV_DATA_URI) {
            audio.pause();
            audio.currentTime = 0;
          }
          audio.muted = false;
          sharedAudioUnlocked = true;
        }).catch(() => {
          audio.muted = false;
        });
      } else {
        audio.muted = false;
        sharedAudioUnlocked = true;
      }
    } catch {
      audio.muted = false;
    }
  }

  if (audioCtxUnlocked && sharedAudioUnlocked && sharedAudioCtx?.state === 'running') {
    detachUnlockListeners();
  }
}

function handleFirstGestureUnlock(): void {
  unlockAudioForIOS(true);
}

function detachUnlockListeners(): void {
  if (!unlockListenersAttached || typeof window === 'undefined') return;
  unlockListenersAttached = false;
  window.removeEventListener('touchstart', handleFirstGestureUnlock, true);
  window.removeEventListener('touchend', handleFirstGestureUnlock, true);
  window.removeEventListener('pointerdown', handleFirstGestureUnlock, true);
  window.removeEventListener('click', handleFirstGestureUnlock, true);
}

function attachUnlockListeners(): void {
  if (unlockListenersAttached || typeof window === 'undefined') return;
  unlockListenersAttached = true;
  window.addEventListener('touchstart', handleFirstGestureUnlock, { capture: true, passive: true });
  window.addEventListener('touchend', handleFirstGestureUnlock, { capture: true, passive: true });
  window.addEventListener('pointerdown', handleFirstGestureUnlock, { capture: true, passive: true });
  window.addEventListener('click', handleFirstGestureUnlock, { capture: true, passive: true });
}

if (typeof window !== 'undefined') {
  attachUnlockListeners();
}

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
  } else if (status === 404 || status === 405) {
    // Static host without /api/tts route: skip dead requests briefly and use fallback immediately
    setTtsCooldown(60_000);
  }
}

function isAudioContentType(contentType: string | null | undefined): boolean {
  if (!contentType) return false;
  const lower = contentType.toLowerCase();
  return lower.startsWith('audio/') || lower.includes('audio/mpeg') || lower.includes('audio/wav');
}

function audioCacheKey(text: string): string {
  return `https://qalam.local/tts?t=${encodeURIComponent(text.trim())}`;
}

function storeInMemoryAudio(text: string, data: ArrayBuffer, mimeType: string): void {
  audioBufferCache.set(text, { data, mimeType });
  if (!audioUrlCache.has(text)) {
    try {
      const blob = new Blob([data.slice(0)], { type: mimeType || 'audio/mpeg' });
      audioUrlCache.set(text, URL.createObjectURL(blob));
    } catch {
      // ignore blob URL errors
    }
  }
}

async function readFromPersistentAudioCache(
  text: string
): Promise<{ data: ArrayBuffer; mimeType: string } | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const cache = await window.caches.open(AUDIO_CACHE_NAME);
    const key = audioCacheKey(text);
    const match = await cache.match(key);
    if (!match) return null;
    const contentType = match.headers.get('Content-Type') || '';
    if (contentType && !isAudioContentType(contentType)) {
      await cache.delete(key);
      return null;
    }
    const data = await match.arrayBuffer();
    if (data.byteLength === 0) return null;
    return { data, mimeType: isAudioContentType(contentType) ? contentType : 'audio/mpeg' };
  } catch {
    return null;
  }
}

async function writeToPersistentAudioCache(
  text: string,
  data: ArrayBuffer,
  mimeType: string
): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await window.caches.open(AUDIO_CACHE_NAME);
    await cache.put(
      audioCacheKey(text),
      new Response(data.slice(0), {
        headers: { 'Content-Type': mimeType || 'audio/mpeg' },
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
      if (
        audioBufferCache.has(cleaned) ||
        audioUrlCache.has(cleaned) ||
        (await cache.match(audioCacheKey(cleaned)))
      ) {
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
      audioBufferCache.has(text) ||
      audioUrlCache.has(text) ||
      Boolean(await readFromPersistentAudioCache(text));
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
      const contentType = response.headers.get('Content-Type') || '';
      if (response.ok && isAudioContentType(contentType)) {
        const data = await response.arrayBuffer();
        if (data.byteLength > 0) {
          await writeToPersistentAudioCache(text, data, contentType);
          storeInMemoryAudio(text, data, contentType);
          saved += 1;
        } else {
          failed += 1;
        }
      } else {
        recordTtsFailureCooldown(response.ok ? 404 : response.status);
        failed += 1;
        if (
          response.status === 404 ||
          response.status === 405 ||
          response.status === 429 ||
          response.status === 502 ||
          response.status === 503 ||
          response.status === 504 ||
          (response.ok && !isAudioContentType(contentType))
        ) {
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

function stopCurrentPlayback(): number {
  const nextToken = ++activeToken;

  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activePlaybackCleanup) {
    const cleanup = activePlaybackCleanup;
    activePlaybackCleanup = null;
    try {
      cleanup();
    } catch {
      // ignore
    }
  }
  if (activeSourceNode) {
    try {
      activeSourceNode.onended = null;
      activeSourceNode.stop();
      activeSourceNode.disconnect();
    } catch {
      // ignore
    }
    activeSourceNode = null;
  }
  if (sharedAudio) {
    try {
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  return nextToken;
}

function decodeAudioBuffer(ctx: AudioContext, data: ArrayBuffer): Promise<AudioBuffer> {
  // Always clone before decode because decodeAudioData detaches the passed ArrayBuffer
  const copy = data.slice(0);
  return new Promise<AudioBuffer>((resolve, reject) => {
    try {
      const maybePromise = ctx.decodeAudioData(
        copy,
        (decoded) => resolve(decoded),
        (err) => reject(err ?? new Error('decodeAudioData failed'))
      );
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise.then(resolve).catch(reject);
      }
    } catch (err) {
      reject(err);
    }
  });
}

async function playViaWebAudio(data: ArrayBuffer, token: number): Promise<boolean> {
  const ctx = getAudioContext();
  if (!ctx) return false;
  try {
    const state = ctx.state as string;
    if (state === 'suspended' || state === 'interrupted') {
      await ctx.resume();
    }
    if (token !== activeToken) return true;

    const decoded = await decodeAudioBuffer(ctx, data);
    if (token !== activeToken) return true;

    const source = ctx.createBufferSource();
    source.buffer = decoded;
    source.connect(ctx.destination);
    activeSourceNode = source;
    source.onended = () => {
      if (activeSourceNode === source) {
        activeSourceNode = null;
      }
      try {
        source.disconnect();
      } catch {
        // ignore
      }
    };
    source.start(0);
    return true;
  } catch {
    return false;
  }
}

async function playUrlOnSharedAudio(
  url: string,
  token: number,
  options?: { referrerPolicy?: string; timeoutMs?: number }
): Promise<boolean> {
  const audio = getSharedAudio();
  if (!audio || token !== activeToken) return token !== activeToken;

  const timeoutMs = options?.timeoutMs ?? 6000;

  return new Promise<boolean>((resolve) => {
    let settled = false;
    let timer: number | undefined;

    const cleanup = () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
      }
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      if (activePlaybackCleanup === abortAndSettle) {
        activePlaybackCleanup = null;
      }
    };

    const settle = (ok: boolean) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(ok);
    };

    const abortAndSettle = () => {
      settle(true);
    };

    const onPlaying = () => settle(true);
    const onEnded = () => settle(true);
    const onError = () => settle(false);

    activePlaybackCleanup = abortAndSettle;
    audio.addEventListener('playing', onPlaying, { once: true });
    audio.addEventListener('ended', onEnded, { once: true });
    audio.addEventListener('error', onError, { once: true });

    timer = window.setTimeout(() => {
      settle(false);
    }, timeoutMs);

    try {
      audio.muted = false;
      setAudioPlaysInline(audio);
      // Never set crossOrigin here so cross-origin TTS MP3 streams work cleanly
      audio.removeAttribute('crossorigin');
      if (options?.referrerPolicy) {
        audio.setAttribute('referrerpolicy', options.referrerPolicy);
      } else {
        audio.removeAttribute('referrerpolicy');
      }
      audio.src = url;
      audio.load();
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.then(() => {
          sharedAudioUnlocked = true;
        }).catch(() => {
          settle(false);
        });
      }
    } catch {
      settle(false);
    }
  });
}

async function playAudioBytes(
  text: string,
  data: ArrayBuffer,
  mimeType: string,
  token: number
): Promise<boolean> {
  if (token !== activeToken) return true;

  // 1. Prefer Web Audio API (most reliable on iOS Safari after async fetch)
  if (await playViaWebAudio(data, token)) {
    return true;
  }
  if (token !== activeToken) return true;

  // 2. Fallback to the blessed reusable playsInline HTMLAudioElement
  let url = audioUrlCache.get(text);
  if (!url) {
    try {
      url = URL.createObjectURL(new Blob([data.slice(0)], { type: mimeType || 'audio/mpeg' }));
      audioUrlCache.set(text, url);
    } catch {
      return false;
    }
  }
  const ok = await playUrlOnSharedAudio(url, token, { timeoutMs: 4000 });
  if (!ok) {
    audioUrlCache.delete(text);
  }
  return ok;
}

function splitTextForDirectTts(text: string, maxLen = 170): string[] {
  if (text.length <= maxLen) return [text];
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxLen) {
      current = candidate;
    } else {
      if (current) chunks.push(current);
      current = word.length <= maxLen ? word : word.slice(0, maxLen);
    }
  }
  if (current) chunks.push(current);
  return chunks.length > 0 ? chunks : [text.slice(0, maxLen)];
}

async function tryDirectTranslateTtsFallback(text: string, token: number): Promise<boolean> {
  if (token !== activeToken) return true;
  const chunks = splitTextForDirectTts(text, 170);
  if (chunks.length === 0) return false;

  // Play the first chunk immediately to confirm reachability on this device
  const firstUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=ar&client=tw-ob&q=${encodeURIComponent(
    chunks[0]
  )}`;
  const started = await playUrlOnSharedAudio(firstUrl, token, {
    referrerPolicy: 'no-referrer',
    timeoutMs: 5500,
  });
  if (!started || token !== activeToken) return started;

  // Queue any remaining chunks sequentially if text was longer than 170 chars
  if (chunks.length > 1) {
    const audio = getSharedAudio();
    if (audio) {
      for (let i = 1; i < chunks.length; i += 1) {
        if (token !== activeToken) break;
        await new Promise<void>((resolve) => {
          const onDone = () => {
            audio.removeEventListener('ended', onDone);
            audio.removeEventListener('error', onDone);
            resolve();
          };
          audio.addEventListener('ended', onDone, { once: true });
          audio.addEventListener('error', onDone, { once: true });
          if (audio.ended || audio.paused) {
            onDone();
          }
        });
        if (token !== activeToken) break;
        const nextUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=ar&client=tw-ob&q=${encodeURIComponent(
          chunks[i]
        )}`;
        const ok = await playUrlOnSharedAudio(nextUrl, token, {
          referrerPolicy: 'no-referrer',
          timeoutMs: 5500,
        });
        if (!ok) break;
      }
    }
  }
  return true;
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
    // Avoid silent/English gibberish fallback on iPhones without an Arabic voice installed
    if (!arabicVoice) {
      return false;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = arabicVoice.lang;
    utterance.voice = arabicVoice;
    utterance.rate = 0.85;
    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

/**
 * Plays native Arabic pronunciation reliably on iOS Safari, Android, and desktop browsers:
 * 1. Synchronously unlocks/resumes AudioContext inside the tap handler before any await
 * 2. Plays cached/fetched audio via Web Audio decodeAudioData (with playsInline HTMLAudioElement fallback)
 * 3. Falls back to direct Arabic MP3 stream & installed Arabic speechSynthesis when /api/tts is unavailable
 */
export async function speakArabic(text: string): Promise<SpeakResult> {
  const cleaned = text.trim();
  if (!cleaned) return 'error';

  // Must happen synchronously inside the user tap/click handler BEFORE any await
  const myToken = stopCurrentPlayback();
  unlockAudioForIOS(false);

  // 1. Instant replay from in-memory ArrayBuffer cache
  const cachedEntry = audioBufferCache.get(cleaned);
  if (cachedEntry) {
    const ok = await playAudioBytes(cleaned, cachedEntry.data, cachedEntry.mimeType, myToken);
    if (ok) return 'spoken';
    audioBufferCache.delete(cleaned);
    audioUrlCache.delete(cleaned);
  }
  if (myToken !== activeToken) return 'spoken';

  // 2. Replay from persistent browser Cache Storage (works offline across reloads)
  const storedEntry = await readFromPersistentAudioCache(cleaned);
  if (myToken !== activeToken) return 'spoken';
  if (storedEntry) {
    storeInMemoryAudio(cleaned, storedEntry.data, storedEntry.mimeType);
    const ok = await playAudioBytes(cleaned, storedEntry.data, storedEntry.mimeType, myToken);
    if (ok) return 'spoken';
  }
  if (myToken !== activeToken) return 'spoken';

  // 3. Fetch high-quality audio from server (/api/tts)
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

      const contentType = response.headers.get('Content-Type') || '';
      if (response.ok && isAudioContentType(contentType)) {
        const data = await response.arrayBuffer();
        if (data.byteLength > 0) {
          storeInMemoryAudio(cleaned, data, contentType);
          void writeToPersistentAudioCache(cleaned, data, contentType);

          if (myToken !== activeToken) {
            return 'spoken';
          }
          const ok = await playAudioBytes(cleaned, data, contentType, myToken);
          if (ok) return 'spoken';
        }
      } else {
        recordTtsFailureCooldown(response.ok ? 404 : response.status);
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
  if (myToken !== activeToken) return 'spoken';

  // 4. Clean fallback for static deployments (e.g., Vercel without Express /api/tts) or every iPhone
  //    without requiring extra voice packs
  const directOk = await tryDirectTranslateTtsFallback(cleaned, myToken);
  if (directOk) {
    return 'spoken';
  }
  if (myToken !== activeToken) return 'spoken';

  // 5. Final offline fallback ONLY if a real Arabic voice is installed on the device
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
