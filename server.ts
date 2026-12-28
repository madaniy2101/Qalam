import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Shared client for text & translation interactions
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Audio TTS requires v1beta endpoint
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsCache = new Map<string, { buffer: Buffer; contentType: string }>();
const translateCache = new Map<string, Record<string, unknown>>();
const MAX_CACHE_ENTRIES = 1000;
const MAX_TRANSLATE_CACHE_ENTRIES = 500;
const RATE_WINDOW_MS = 60_000;
const MAX_UNCACHED_PER_MIN = 60;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function getClientKey(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(clientKey);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (bucket.count >= MAX_UNCACHED_PER_MIN) {
    return false;
  }
  bucket.count += 1;
  return true;
}

function sanitizeText(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  // Remove ASCII control characters and trim whitespace
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, ' ').trim();
  if (!cleaned || cleaned.length > 280) return null;
  return cleaned;
}

function setCachedAudio(key: string, buffer: Buffer, contentType: string): void {
  if (ttsCache.has(key)) {
    ttsCache.delete(key);
  } else if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey !== undefined) {
      ttsCache.delete(oldestKey);
    }
  }
  ttsCache.set(key, { buffer, contentType });
}

function splitTextForTts(text: string, maxLen = 170): string[] {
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

const BACKUP_TTS_ENDPOINTS = [
  (q: string) => `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=ar&client=tw-ob&q=${q}`,
  (q: string) => `https://translate.google.com/translate_tts?ie=UTF-8&tl=ar&client=tw-ob&q=${q}`,
  (q: string) => `https://translate.google.com/translate_tts?ie=UTF-8&tl=ar&client=gtx&q=${q}`,
];

async function fetchChunkFromBackupTts(chunk: string): Promise<Buffer | null> {
  const q = encodeURIComponent(chunk);
  for (const buildUrl of BACKUP_TTS_ENDPOINTS) {
    try {
      const response = await fetch(buildUrl(q), {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
          Accept: 'audio/mpeg, audio/*;q=0.9',
          Referer: 'https://translate.google.com/',
        },
        signal: AbortSignal.timeout(6000),
      });
      if (!response.ok) continue;
      if (!(response.headers.get('content-type') || '').includes('audio')) continue;
      const arrayBuf = await response.arrayBuffer();
      if (arrayBuf.byteLength > 0) return Buffer.from(arrayBuf);
    } catch {
      // try next endpoint
    }
  }
  return null;
}

async function fetchBackupArabicTts(text: string): Promise<Buffer | null> {
  const chunks = splitTextForTts(text, 170);
  const buffers: Buffer[] = [];
  for (const chunk of chunks) {
    const buffer = await fetchChunkFromBackupTts(chunk);
    if (!buffer) return null;
    buffers.push(buffer);
  }
  return buffers.length > 0 ? Buffer.concat(buffers) : null;
}

function setCachedTranslation(key: string, value: Record<string, unknown>): void {
  if (translateCache.has(key)) {
    translateCache.delete(key);
  } else if (translateCache.size >= MAX_TRANSLATE_CACHE_ENTRIES) {
    const oldestKey = translateCache.keys().next().value;
    if (oldestKey !== undefined) {
      translateCache.delete(oldestKey);
    }
  }
  translateCache.set(key, value);
}

const VALID_POS = new Set([
  'ism',
  "fe'l",
  'sifat',
  'ibora',
  'ravish',
  'olmosh',
  'harf',
  'son',
]);

const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BASE64_LENGTH = 6 * 1024 * 1024;

function parseJsonObject(rawText: string): Record<string, unknown> {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as Record<string, unknown>;
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Upstream request timeout')), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const modelCooldownUntil = new Map<string, number>();

function isRateLimitError(err: unknown): boolean {
  const e = err as { status?: number; statusCode?: number; code?: number | string };
  if (e?.status === 429 || e?.statusCode === 429 || e?.code === 429 || e?.code === '429') {
    return true;
  }
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /\b429\b|rate limit|quota|resource_exhausted|too many requests|free tier/i.test(msg);
}

function isTimeoutError(err: unknown): boolean {
  const e = err as { name?: string };
  if (e?.name === 'AbortError' || e?.name === 'TimeoutError') return true;
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /timeout|timed out|aborted/i.test(msg);
}

function parseRetryDelayMs(err: unknown): number {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  const match = msg.match(/retry in\s+(?:(\d+)h)?(?:(\d+)m)?(?:(\d+(?:\.\d+)?)s)?/i);
  if (match && (match[1] || match[2] || match[3])) {
    const hours = Number(match[1] || 0);
    const mins = Number(match[2] || 0);
    const secs = Number(match[3] || 0);
    const ms = Math.round((hours * 3600 + mins * 60 + secs) * 1000);
    if (ms > 0) {
      // Cap in-memory cooldown at 1 hour so recovery is automatic if tier is upgraded
      return Math.min(ms, 60 * 60_000);
    }
  }
  if (/per day|free tier|daily/i.test(msg)) {
    return 30 * 60_000;
  }
  return 60_000;
}

function getModelCooldownRemainingSec(model: string): number {
  const until = modelCooldownUntil.get(model);
  if (!until) return 0;
  const remaining = until - Date.now();
  if (remaining <= 0) {
    modelCooldownUntil.delete(model);
    return 0;
  }
  return Math.ceil(remaining / 1000);
}

function markModelCooldown(model: string, err: unknown): number {
  const ms = parseRetryDelayMs(err);
  modelCooldownUntil.set(model, Date.now() + ms);
  return Math.ceil(ms / 1000);
}

async function withOneRetry<T>(fn: () => Promise<T>, timeoutMs = 18_000): Promise<T> {
  try {
    return await withTimeout(fn(), timeoutMs);
  } catch (err) {
    const status = (err as { status?: number })?.status;
    // Never retry client errors (4xx), rate limits, or timeouts
    if (
      isRateLimitError(err) ||
      isTimeoutError(err) ||
      (typeof status === 'number' && status >= 400 && status < 500)
    ) {
      throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
    return await withTimeout(fn(), timeoutMs);
  }
}

export function createApp() {
  const app = express();
  app.set('trust proxy', true);

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ ok: true });
  });

  // Serve PDF via /api/ so even older Service Workers bypass navigateFallback (index.html)
  // Prefers the crisp 9.5 MB 95-page grayscale PDF so downloads and builds stay fast and compact
  const serveMabdaulPdf = (req: express.Request, res: express.Response, defaultDownload: boolean) => {
    const candidates = [
      path.resolve(process.cwd(), 'public/assets/books/Mabdaul_erob_1.pdf'),
      path.resolve(process.cwd(), 'dist/assets/books/Mabdaul_erob_1.pdf'),
    ];
    const pdfPath = candidates.find((p) => fs.existsSync(p));
    if (!pdfPath) {
      res.status(404).json({ error: 'PDF kitob topilmadi.' });
      return;
    }
    const isDownload = req.query.view === '1' ? false : req.query.download === '1' || defaultDownload;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader(
      'Content-Disposition',
      isDownload
        ? `attachment; filename="Mabdaul_erob_1.pdf"; filename*=UTF-8''Mabdaul_erob_1.pdf`
        : 'inline; filename="Mabdaul_erob_1.pdf"'
    );
    res.setHeader('Cache-Control', isDownload ? 'no-store' : 'public, max-age=86400');
    res.sendFile(pdfPath);
  };

  app.get('/api/books/Mabdaul_erob_1.pdf', (req, res) => serveMabdaulPdf(req, res, true));
  app.get('/api/books/mabdaul-erob-1.pdf', (req, res) => serveMabdaulPdf(req, res, false));

  // Serve individual scanned book pages via /api/ so mobile & older SWs always display the exact page online
  app.get('/api/books/mabdaul-erob-1/page/:page', (req, res) => {
    const rawPage = req.params.page;
    if (!/^\d+$/.test(rawPage)) {
      res.status(400).json({ error: "Sahifa raqami noto'g'ri." });
      return;
    }
    const pageNum = Number(rawPage);
    if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > 95) {
      res.status(404).json({ error: 'Sahifa topilmadi.' });
      return;
    }
    const filename = `page-${pageNum}.jpg`;
    const candidates = [
      path.resolve(process.cwd(), 'public/assets/books/mabdaul-erob-1', filename),
      path.resolve(process.cwd(), 'dist/assets/books/mabdaul-erob-1', filename),
    ];
    const imgPath = candidates.find((p) => fs.existsSync(p));
    if (!imgPath) {
      res.status(404).json({ error: 'Sahifa tasviri topilmadi.' });
      return;
    }
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=604800');
    res.sendFile(imgPath);
  });

  app.post('/api/translate-image', express.json({ limit: '8mb' }), async (req, res) => {
    const rawMime = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim().toLowerCase() : '';
    const mimeType = ALLOWED_IMAGE_MIME_TYPES.has(rawMime) ? rawMime : '';
    if (!mimeType) {
      res.status(400).json({ error: "Faqat JPG, PNG yoki WEBP formatidagi rasm yuklang." });
      return;
    }

    const rawData = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64.trim() : '';
    const base64Data = rawData.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
    if (!base64Data || base64Data.length > MAX_IMAGE_BASE64_LENGTH || !/^[A-Za-z0-9+/=\s]+$/.test(base64Data)) {
      res.status(400).json({ error: "Rasm ma'lumoti noto'g'ri yoki juda katta." });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'Rasm tarjima xizmati kaliti sozlanmagan.' });
      return;
    }

    if (!checkRateLimit(getClientKey(req))) {
      res.status(429).json({
        error: "Juda ko'p so'rov yuborildi. Biroz kutib qayta urinib ko'ring.",
      });
      return;
    }

    const translateCooldown = getModelCooldownRemainingSec('gemini-3.5-flash-lite');
    if (translateCooldown > 0) {
      res.setHeader('Retry-After', String(translateCooldown));
      res.status(429).json({
        error: "Kunlik rasm tarjima limiti tugadi. Birozdan so'ng qayta urinib ko'ring.",
        code: 'QUOTA_EXHAUSTED',
      });
      return;
    }

    try {
      const interaction = await withOneRetry(
        () =>
          ai.interactions.create(
            {
              model: 'gemini-3.5-flash-lite',
          input: [
            {
              type: 'image',
              mime_type: mimeType,
              data: base64Data.replace(/\s+/g, ''),
            },
            {
              type: 'text',
              text: "Read all visible Arabic or Uzbek text in this image carefully (books, worksheets, signs, screenshots, handwritten notes). If Arabic text is found, add accurate harakat/tashkeel and translate it naturally into Uzbek (Latin script). If Uzbek text is found, translate it into accurate Modern Standard Arabic (Fusha) with full harakat. Also extract up to 12 useful individual words from the text with their Uzbek meaning, transliteration, part of speech, root letters, and plural/present tense when relevant. If no readable text is present in the image, set noTextFound to true.",
            },
          ],
          system_instruction:
            "You are an expert Arabic-Uzbek OCR reader, lexicographer, and teacher. Return accurate Modern Standard Arabic (Fusha) with harakat and clear natural Uzbek (Latin script) translations.",
          generation_config: { thinking_level: 'minimal' },
          store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              noTextFound: {
                type: 'boolean',
                description: 'True only when the image contains no readable Arabic or Uzbek text.',
              },
              arabicVowelized: {
                type: 'string',
                description: 'Extracted or translated Arabic text with accurate harakat/tashkeel.',
              },
              arabicPlain: {
                type: 'string',
                description: 'Same Arabic text without harakat.',
              },
              translit: {
                type: 'string',
                description: 'Clear Latin transliteration of the extracted text.',
              },
              uzbekMeaning: {
                type: 'string',
                description: 'Full natural Uzbek (Latin script) translation of the text.',
              },
              partOfSpeech: {
                type: 'string',
                description: "One of: ism, fe'l, sifat, ibora, ravish, olmosh, harf, son",
              },
              grammarNote: {
                type: 'string',
                description: 'Optional concise Uzbek tip or context about the text in the photo.',
              },
              words: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    arabicVowelized: { type: 'string' },
                    arabicPlain: { type: 'string' },
                    translit: { type: 'string' },
                    uzbek: { type: 'string' },
                    partOfSpeech: { type: 'string' },
                    root: { type: 'string' },
                    pluralOrPresent: { type: 'string' },
                  },
                  required: ['arabicVowelized', 'arabicPlain', 'translit', 'uzbek', 'partOfSpeech'],
                },
              },
            },
            required: ['noTextFound', 'arabicVowelized', 'arabicPlain', 'translit', 'uzbekMeaning', 'words'],
          },
        },
      },
      { retries: { strategy: 'none' }, timeout_ms: 18_000 }
    ));

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(503).json({ error: 'Rasmdan tarjima javobi qaytmadi.' });
        return;
      }

      const parsed = parseJsonObject(rawText);
      if (parsed.noTextFound === true) {
        res.status(200).json({ noTextFound: true });
        return;
      }

      const posCandidate = typeof parsed.partOfSpeech === 'string' ? parsed.partOfSpeech.trim() : 'ibora';
      const rawWords = Array.isArray(parsed.words) ? parsed.words.slice(0, 12) : [];
      const extractedWords = rawWords
        .map((w) => {
          const item = w as Record<string, unknown>;
          const wp = typeof item.partOfSpeech === 'string' ? item.partOfSpeech.trim() : 'ism';
          return {
            arabicVowelized: String(item.arabicVowelized ?? '').trim(),
            arabicPlain: String(item.arabicPlain ?? '').trim(),
            translit: String(item.translit ?? '').trim(),
            uzbek: String(item.uzbek ?? '').trim(),
            partOfSpeech: VALID_POS.has(wp) ? wp : 'ism',
            root: typeof item.root === 'string' && item.root.trim() ? item.root.trim() : undefined,
            pluralOrPresent:
              typeof item.pluralOrPresent === 'string' && item.pluralOrPresent.trim()
                ? item.pluralOrPresent.trim()
                : undefined,
          };
        })
        .filter((w) => w.arabicVowelized && w.uzbek);

      res.status(200).json({
        noTextFound: false,
        arabicVowelized: String(parsed.arabicVowelized ?? '').trim(),
        arabicPlain: String(parsed.arabicPlain ?? '').trim(),
        translit: String(parsed.translit ?? '').trim(),
        uzbekMeaning: String(parsed.uzbekMeaning ?? '').trim(),
        partOfSpeech: VALID_POS.has(posCandidate) ? posCandidate : 'ibora',
        grammarNote:
          typeof parsed.grammarNote === 'string' && parsed.grammarNote.trim()
            ? parsed.grammarNote.trim()
            : undefined,
        extractedWords,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Image translate error';
      console.error('Image translation failed:', message);
      if (isRateLimitError(error)) {
        const retrySec = markModelCooldown('gemini-3.5-flash-lite', error);
        res.setHeader('Retry-After', String(retrySec));
        res.status(429).json({
          error: "Kunlik rasm tarjima limiti tugadi. Birozdan so'ng qayta urinib ko'ring.",
          code: 'QUOTA_EXHAUSTED',
        });
        return;
      }
      if (isTimeoutError(error)) {
        res.status(504).json({ error: "Rasmdagi matnni o'qish vaqti tugadi. Qayta urinib ko'ring." });
        return;
      }
      res.status(503).json({ error: "Rasmdagi matnni o'qib bo'lmadi. Yana bir bor urinib ko'ring." });
    }
  });

  app.use(express.json({ limit: '16kb' }));

  app.post('/api/translate', async (req, res) => {
    const query = sanitizeText(req.body?.query);
    const direction = req.body?.direction === 'uz-to-ar' ? 'uz-to-ar' : 'ar-to-uz';
    if (!query) {
      res.status(400).json({ error: "Qidirilayotgan so'z yoki gapni kiriting." });
      return;
    }

    const cacheKey = `${direction}:${query.toLowerCase()}`;
    const cached = translateCache.get(cacheKey);
    if (cached) {
      res.status(200).json(cached);
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'Tarjima xizmati kaliti sozlanmagan.' });
      return;
    }

    if (!checkRateLimit(getClientKey(req))) {
      res.status(429).json({
        error: "Juda ko'p so'rov yuborildi. Biroz kutib qayta urinib ko'ring.",
      });
      return;
    }

    const directionPrompt =
      direction === 'ar-to-uz'
        ? `Translate this Arabic word, phrase, or sentence into clear, accurate Uzbek (Latin script): "${query}".`
        : `Translate this Uzbek word, phrase, or sentence into accurate Modern Standard Arabic (Fusha) with full harakat (tashkeel): "${query}".`;

    const translateCooldown = getModelCooldownRemainingSec('gemini-3.5-flash-lite');
    if (translateCooldown > 0) {
      res.setHeader('Retry-After', String(translateCooldown));
      res.status(429).json({
        error: "Kunlik tarjima limiti tugadi. Mahalliy lug'at oflayn ishlayveradi.",
        code: 'QUOTA_EXHAUSTED',
      });
      return;
    }

    try {
      const interaction = await withOneRetry(
        () =>
          ai.interactions.create(
            {
              model: 'gemini-3.5-flash-lite',
          input: directionPrompt,
          system_instruction:
            "You are an expert Arabic-Uzbek lexicographer and teacher. Always return accurate Modern Standard Arabic (Fusha) with complete harakat/tashkeel and natural Uzbek (Latin script) translations. Include root letters separated by spaces (e.g. 'ك ت ب') when applicable, and plural (for nouns) or present tense (for verbs) in pluralOrPresent. Keep grammarNote concise (1 short Uzbek sentence).",
          generation_config: { thinking_level: 'minimal' },
          store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              arabicVowelized: {
                type: 'string',
                description: 'Full Arabic word/phrase/sentence with accurate harakat/tashkeel.',
              },
              arabicPlain: {
                type: 'string',
                description: 'Same Arabic text without harakat.',
              },
              translit: {
                type: 'string',
                description: 'Clear Latin transliteration.',
              },
              uzbekMeaning: {
                type: 'string',
                description: 'Primary accurate Uzbek (Latin script) meaning or translation.',
              },
              otherMeanings: {
                type: 'array',
                items: { type: 'string' },
                description: 'Up to 3 additional contextual Uzbek meanings or synonyms.',
              },
              partOfSpeech: {
                type: 'string',
                description: "One of: ism, fe'l, sifat, ibora, ravish, olmosh, harf, son",
              },
              root: {
                type: 'string',
                description: "Arabic root letters separated by spaces (e.g. 'ك ت ب'), or empty string.",
              },
              pluralOrPresent: {
                type: 'string',
                description: 'Vowelized plural for nouns or present tense for verbs, or empty string.',
              },
              exampleArabic: {
                type: 'string',
                description: 'One short natural vowelized Arabic example sentence.',
              },
              exampleTranslit: {
                type: 'string',
                description: 'Transliteration of the example sentence.',
              },
              exampleUzbek: {
                type: 'string',
                description: 'Accurate Uzbek translation of the example sentence.',
              },
              grammarNote: {
                type: 'string',
                description: 'One concise Uzbek usage or grammar tip, or empty string.',
              },
            },
            required: [
              'arabicVowelized',
              'arabicPlain',
              'translit',
              'uzbekMeaning',
              'otherMeanings',
              'partOfSpeech',
              'exampleArabic',
              'exampleTranslit',
              'exampleUzbek',
            ],
          },
        },
      },
      { retries: { strategy: 'none' }, timeout_ms: 18_000 }
    ));

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(503).json({ error: 'Tarjima javobi qaytmadi.' });
        return;
      }

      const parsed = parseJsonObject(rawText);
      const posCandidate = typeof parsed.partOfSpeech === 'string' ? parsed.partOfSpeech.trim() : 'ism';
      const normalized = {
        query,
        direction,
        arabicVowelized: String(parsed.arabicVowelized ?? ''),
        arabicPlain: String(parsed.arabicPlain ?? ''),
        translit: String(parsed.translit ?? ''),
        uzbekMeaning: String(parsed.uzbekMeaning ?? ''),
        otherMeanings: Array.isArray(parsed.otherMeanings)
          ? parsed.otherMeanings.slice(0, 4).map((m) => String(m))
          : [],
        partOfSpeech: VALID_POS.has(posCandidate) ? posCandidate : 'ism',
        root: typeof parsed.root === 'string' && parsed.root.trim() ? parsed.root.trim() : undefined,
        pluralOrPresent:
          typeof parsed.pluralOrPresent === 'string' && parsed.pluralOrPresent.trim()
            ? parsed.pluralOrPresent.trim()
            : undefined,
        exampleArabic: String(parsed.exampleArabic ?? ''),
        exampleTranslit: String(parsed.exampleTranslit ?? ''),
        exampleUzbek: String(parsed.exampleUzbek ?? ''),
        grammarNote:
          typeof parsed.grammarNote === 'string' && parsed.grammarNote.trim()
            ? parsed.grammarNote.trim()
            : undefined,
      };

      setCachedTranslation(cacheKey, normalized);
      res.status(200).json(normalized);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Translate error';
      console.error('Translation failed:', message);
      if (isRateLimitError(error)) {
        const retrySec = markModelCooldown('gemini-3.5-flash-lite', error);
        res.setHeader('Retry-After', String(retrySec));
        res.status(429).json({
          error: "Kunlik tarjima limiti tugadi. Mahalliy lug'at oflayn ishlayveradi.",
          code: 'QUOTA_EXHAUSTED',
        });
        return;
      }
      if (isTimeoutError(error)) {
        res.status(504).json({ error: "Tarjima javobi kechikdi. Qayta urinib ko'ring." });
        return;
      }
      res.status(503).json({ error: "Tarjimani olib bo'lmadi. Qayta urinib ko'ring." });
    }
  });

  const handleTtsRequest = async (req: express.Request, res: express.Response) => {
    const rawText = req.method === 'GET' ? req.query.text ?? req.query.t : req.body?.text;
    const text = sanitizeText(rawText);
    if (!text) {
      res.status(400).json({ error: 'Matn kiritilmadi yoki juda uzun.' });
      return;
    }

    const sendAudio = (buffer: Buffer, contentType: string) => {
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Length', String(buffer.length));
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.status(200).send(buffer);
    };

    const cached = ttsCache.get(text);
    if (cached) {
      sendAudio(cached.buffer, cached.contentType);
      return;
    }

    if (!checkRateLimit(getClientKey(req))) {
      res.status(429).json({ error: "Juda ko'p so'rov yuborildi. Biroz kutib qayta urinib ko'ring." });
      return;
    }

    const ttsModels: Array<'gemini-3.8-flash-tts' | 'gemini-3.8-flash-lite-tts'> = [
      'gemini-3.8-flash-tts',
      'gemini-3.8-flash-lite-tts',
    ];
    const availableModels = process.env.GEMINI_API_KEY
      ? ttsModels.filter((m) => getModelCooldownRemainingSec(m) === 0)
      : [];

    const callTts = (model: 'gemini-3.8-flash-tts' | 'gemini-3.8-flash-lite-tts') =>
      withTimeout(
        audioAi.interactions.create(
          {
            model,
            input: [
              {
                type: 'text',
                text,
                annotations: [
                  {
                    type: 'speech_metadata',
                    style: 'Clear, slow, natural Modern Standard Arabic pronunciation for a language learner',
                  },
                ],
              },
            ],
            response_format: { type: 'audio' },
            generation_config: {
              speech_config: [
                {
                  language: 'ar-SA',
                  voice: 'Kore',
                },
              ],
            },
            store: false,
          },
          { retries: { strategy: 'none' }, timeout_ms: 10_000 }
        ),
        10_500
      );

    // 1. Primary: Gemini studio TTS when quota is available
    for (const model of availableModels) {
      try {
        const interaction = await callTts(model);
        const audio = interaction.output_audio;
        if (audio?.data) {
          const wavBuffer = Buffer.from(audio.data, 'base64');
          setCachedAudio(text, wavBuffer, 'audio/wav');
          sendAudio(wavBuffer, 'audio/wav');
          return;
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'TTS primary error';
        if (isRateLimitError(err)) {
          markModelCooldown(model, err);
          continue;
        }
        console.error(`Primary TTS (${model}) failed, falling back:`, message);
      }
    }

    // 2. Fallback: fast Arabic MP3 synthesis so audio always works smoothly
    try {
      const mp3Buffer = await fetchBackupArabicTts(text);
      if (mp3Buffer && mp3Buffer.length > 0) {
        setCachedAudio(text, mp3Buffer, 'audio/mpeg');
        sendAudio(mp3Buffer, 'audio/mpeg');
        return;
      }
    } catch (backupErr) {
      const message = backupErr instanceof Error ? backupErr.message : 'Backup TTS error';
      console.error('Backup TTS failed:', message);
    }

    res.status(503).json({ error: "Talaffuzni yaratib bo'lmadi. Birozdan so'ng qayta urinib ko'ring." });
  };

  app.post('/api/tts', handleTtsRequest);
  app.get('/api/tts', handleTtsRequest);

  app.use((err: { type?: string; status?: number }, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (!req.path.startsWith('/api/')) {
      next(err);
      return;
    }
    if (err?.type === 'entity.too.large' || err?.status === 413) {
      res.status(413).json({ error: "Yuborilgan ma'lumot juda katta. Kichikroq rasm tanlang." });
      return;
    }
    if (err instanceof SyntaxError) {
      res.status(400).json({ error: "Noto'g'ri so'rov formati." });
      return;
    }
    res.status(500).json({ error: 'Server xatosi yuz berdi. Qayta urinib ko‘ring.' });
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint topilmadi.' });
  });

  return app;
}

async function startServer() {
  const app = createApp();

  if (!IS_PROD) {
    app.get('/@vite-plugin-pwa/pwa-entry-point-loaded', (_req, res) => {
      res.type('application/javascript').send('export default function registerDevSW() {}\n');
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      plugins: [
        {
          name: 'disable-hmr-client-connect',
          transform(code, id) {
            if (id.includes('vite/dist/client/client.mjs')) {
              return code.replace(
                'transport.connect(createHMRHandler(handleMessage));',
                '/* HMR disabled in middleware mode */'
              );
            }
            return null;
          },
        },
      ],
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Qalam server listening on http://localhost:${PORT}`);
  });
}

// On Vercel the API runs as a serverless function (api/index.ts), so no listener is started there.
if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
