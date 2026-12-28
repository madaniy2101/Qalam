import { ChangeEvent, FormEvent, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BookmarkCheck,
  BookmarkPlus,
  Camera,
  Clock,
  ImagePlus,
  Loader2,
  Search,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { DictionaryEntry, ExtractedWord, PartOfSpeech, TranslationResult } from '../types';
import { formatArabicDisplay, stripHarakat } from '../utils/arabic';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface TranslateViewProps {
  dictionaryEntries: DictionaryEntry[];
  history: TranslationResult[];
  showHarakat: boolean;
  onToggleHarakat: (value: boolean) => void;
  onSaveHistoryItem: (item: TranslationResult) => void;
  onDeleteHistoryItem: (id: string) => void;
  onSaveToWordBank: (entry: DictionaryEntry) => void;
  onSpeak: (text: string) => void;
}

const POS_LABELS: Record<PartOfSpeech, string> = {
  ism: 'Ism',
  "fe'l": "Fe'l",
  sifat: 'Sifat',
  ibora: 'Ibora',
  ravish: 'Ravish',
  olmosh: 'Olmosh',
  harf: 'Harf / Predlog',
  son: 'Son',
};

const QUICK_EXAMPLES: Record<'ar-to-uz' | 'uz-to-ar', string[]> = {
  'ar-to-uz': ['اِسْتِقْلَالٌ', 'مُعَلِّمَةٌ', 'تَفَاهُمٌ', 'بِالْقَلَمِ', 'الْحَمْدُ لِلَّهِ'],
  'uz-to-ar': ['kenglik', 'sabrsizlik', 'muvaffaqiyat', 'kutubxona', 'rahmat aytmoq'],
};

const MAX_QUERY_LENGTH = 280;

function normalizeArabicCompare(text: string): string {
  return stripHarakat(text).replace(/\s+/g, ' ').trim();
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

async function fetchWithGatewayRetry(
  url: string,
  init: RequestInit
): Promise<Response> {
  const response = await fetch(url, init);
  if (response.status === 502 || response.status === 504) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return fetch(url, init);
  }
  return response;
}

async function prepareImagePayload(
  file: File
): Promise<{ dataUrl: string; base64: string; mimeType: 'image/jpeg' | 'image/png' | 'image/webp' }> {
  const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
  const readAsDataUrl = () =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('read_failed'));
      reader.readAsDataURL(file);
    });

  const sourceDataUrl = await readAsDataUrl();
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('image_load_failed'));
    el.src = sourceDataUrl;
  });

  const maxEdge = 1600;
  let { width, height } = img;
  if (width > maxEdge || height > maxEdge) {
    const scale = maxEdge / Math.max(width, height);
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const fallbackMime = allowed.has(file.type)
      ? (file.type as 'image/jpeg' | 'image/png' | 'image/webp')
      : 'image/jpeg';
    return {
      dataUrl: sourceDataUrl,
      base64: sourceDataUrl.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, ''),
      mimeType: fallbackMime,
    };
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const outputUrl = canvas.toDataURL('image/jpeg', 0.85);
  return {
    dataUrl: outputUrl,
    base64: outputUrl.replace(/^data:image\/jpeg;base64,/, ''),
    mimeType: 'image/jpeg',
  };
}

export function TranslateView({
  dictionaryEntries,
  history,
  showHarakat,
  onToggleHarakat,
  onSaveHistoryItem,
  onDeleteHistoryItem,
  onSaveToWordBank,
  onSpeak,
}: TranslateViewProps) {
  const [direction, setDirection] = useState<'ar-to-uz' | 'uz-to-ar'>('ar-to-uz');
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<TranslationResult | null>(
    () => history[0] ?? null
  );
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const isOnline = useOnlineStatus();

  const localMatches = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];

    const hasArabic = /[\u0600-\u06FF]/.test(trimmed);
    if (!hasArabic && trimmed.length < 2) return [];

    const lowered = trimmed.toLowerCase();
    const arNeedle = normalizeArabicCompare(trimmed);

    const seenKeys = new Set<string>();
    const combinedEntries: { entry: DictionaryEntry; fromHistory?: boolean }[] = [];

    for (const entry of dictionaryEntries) {
      const key = `${normalizeArabicCompare(entry.arabic)}|${entry.uzbek.trim().toLowerCase()}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      combinedEntries.push({ entry });
    }

    for (const item of history) {
      const arText = item.arabicVowelized || item.arabicPlain;
      const key = `${normalizeArabicCompare(arText)}|${item.uzbekMeaning.trim().toLowerCase()}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      combinedEntries.push({
        fromHistory: true,
        entry: {
          id: item.id,
          arabic: arText,
          translit: item.translit,
          uzbek: item.uzbekMeaning,
          category: 'Tarjima tarixi',
          partOfSpeech: item.partOfSpeech,
          root: item.root,
          pluralOrPresent: item.pluralOrPresent,
          exampleArabic: item.exampleArabic || undefined,
          exampleUzbek: item.exampleUzbek || undefined,
        },
      });
    }

    const scored: { entry: DictionaryEntry; rank: number; fromHistory?: boolean }[] = [];

    for (const { entry, fromHistory } of combinedEntries) {
      const arPlain = normalizeArabicCompare(entry.arabic);
      const rootPlain = entry.root ? normalizeArabicCompare(entry.root) : '';
      const uzLower = entry.uzbek.toLowerCase();
      const translitLower = entry.translit.toLowerCase();

      if (hasArabic) {
        if (arPlain === arNeedle) {
          scored.push({ entry, rank: 0, fromHistory });
        } else if (arPlain.startsWith(arNeedle)) {
          scored.push({ entry, rank: 1, fromHistory });
        } else if (arPlain.includes(arNeedle) || rootPlain.includes(arNeedle)) {
          scored.push({ entry, rank: 2, fromHistory });
        }
      } else if (uzLower === lowered || translitLower === lowered) {
        scored.push({ entry, rank: 0, fromHistory });
      } else if (uzLower.startsWith(lowered) || translitLower.startsWith(lowered)) {
        scored.push({ entry, rank: 1, fromHistory });
      } else if (uzLower.includes(lowered) || translitLower.includes(lowered)) {
        scored.push({ entry, rank: 2, fromHistory });
      }
    }

    return scored
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 8)
      .map((item) => item.entry);
  }, [dictionaryEntries, history, query]);

  const isActiveResultSaved = useMemo(() => {
    if (!activeResult) return false;
    const targetAr = normalizeArabicCompare(
      activeResult.arabicPlain || activeResult.arabicVowelized
    );
    const targetUz = activeResult.uzbekMeaning.trim().toLowerCase();

    return dictionaryEntries.some((entry) => {
      const entryAr = normalizeArabicCompare(entry.arabic);
      const entryUz = entry.uzbek.trim().toLowerCase();
      return entryAr === targetAr && entryUz === targetUz;
    });
  }, [activeResult, dictionaryEntries]);

  const runTranslation = async (
    rawQuery: string,
    targetDirection: 'ar-to-uz' | 'uz-to-ar'
  ) => {
    const cleaned = rawQuery.trim();
    if (!cleaned) {
      setErrorMessage("Qidirilayotgan so'z yoki gapni kiriting.");
      return;
    }

    if (cleaned.length > MAX_QUERY_LENGTH) {
      setErrorMessage(`Matn ${MAX_QUERY_LENGTH} ta belgidan oshmasligi kerak.`);
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);

    try {
      const response = await fetchWithGatewayRetry('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: cleaned,
          direction: targetDirection,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | (Omit<TranslationResult, 'id' | 'createdAtIso'> & { error?: string })
        | null;

      if (!response.ok || !payload || !payload.uzbekMeaning) {
        const message =
          payload?.error ||
          (response.status === 502 || response.status === 504
            ? "Server vaqtincha band yoki qayta ishga tushmoqda. Bir necha soniyadan so'ng qayta urinib ko'ring."
            : "Tarjimani olib bo'lmadi. Internet aloqasini tekshirib qayta urinib ko'ring.");
        setErrorMessage(message);
        return;
      }

      const result: TranslationResult = {
        id: createId('tr'),
        query: payload.query || cleaned,
        direction: payload.direction === 'uz-to-ar' ? 'uz-to-ar' : 'ar-to-uz',
        arabicVowelized: payload.arabicVowelized || '',
        arabicPlain: payload.arabicPlain || stripHarakat(payload.arabicVowelized || ''),
        translit: payload.translit || '',
        uzbekMeaning: payload.uzbekMeaning,
        otherMeanings: Array.isArray(payload.otherMeanings) ? payload.otherMeanings : [],
        partOfSpeech: payload.partOfSpeech || 'ism',
        root: payload.root,
        pluralOrPresent: payload.pluralOrPresent,
        exampleArabic: payload.exampleArabic || '',
        exampleTranslit: payload.exampleTranslit || '',
        exampleUzbek: payload.exampleUzbek || '',
        grammarNote: payload.grammarNote,
        createdAtIso: new Date().toISOString(),
      };

      setActiveResult(result);
      onSaveHistoryItem(result);
    } catch {
      setErrorMessage(
        "Server bilan bog'lanib bo'lmadi. Internet aloqasini tekshiring yoki mahalliy lug'atdan foydalaning."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runTranslation(query, direction);
  };

  const isWordInDictionary = (arabic: string, uzbek: string): boolean => {
    const targetAr = normalizeArabicCompare(arabic);
    const targetUz = uzbek.trim().toLowerCase();
    return dictionaryEntries.some(
      (entry) =>
        normalizeArabicCompare(entry.arabic) === targetAr &&
        entry.uzbek.trim().toLowerCase() === targetUz
    );
  };

  const handleSaveExtractedWord = (word: ExtractedWord) => {
    const arabicText = word.arabicVowelized || word.arabicPlain;
    if (isWordInDictionary(arabicText, word.uzbek)) return;
    onSaveToWordBank({
      id: createId('imgw'),
      arabic: arabicText,
      translit: word.translit,
      uzbek: word.uzbek,
      category: 'Rasmdan saqlangan',
      partOfSpeech: word.partOfSpeech,
      root: word.root,
      pluralOrPresent: word.pluralOrPresent,
      isCustom: true,
    });
  };

  const handleImageFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!isOnline) {
      setErrorMessage("Rasmdan tarjima qilish uchun internet aloqasi kerak.");
      return;
    }

    if (!file.type.startsWith('image/')) {
      setErrorMessage("Iltimos, JPG, PNG yoki WEBP formatidagi rasm tanlang.");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage("Rasm hajmi juda katta (15 MB dan kichik rasm tanlang).");
      return;
    }

    setErrorMessage(null);
    setImageLoading(true);

    try {
      const prepared = await prepareImagePayload(file);
      setImagePreviewUrl(prepared.dataUrl);

      const response = await fetchWithGatewayRetry('/api/translate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mimeType: prepared.mimeType,
          imageBase64: prepared.base64,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | {
            error?: string;
            noTextFound?: boolean;
            arabicVowelized?: string;
            arabicPlain?: string;
            translit?: string;
            uzbekMeaning?: string;
            partOfSpeech?: PartOfSpeech;
            grammarNote?: string;
            extractedWords?: ExtractedWord[];
          }
        | null;

      if (!response.ok || !payload) {
        setErrorMessage(
          payload?.error ||
            (response.status === 502 || response.status === 504
              ? "Server vaqtincha band yoki qayta ishga tushmoqda. Bir necha soniyadan so'ng qayta urinib ko'ring."
              : "Rasmdagi matnni o'qib bo'lmadi. Yana bir bor urinib ko'ring.")
        );
        return;
      }

      if (payload.noTextFound || !payload.uzbekMeaning) {
        setErrorMessage(
          "Rasmdan o'qiladigan arabcha yoki o'zbekcha matn topilmadi. Yorug'roq va aniqroq rasm yuklang."
        );
        return;
      }

      const result: TranslationResult = {
        id: createId('img'),
        query: (payload.arabicPlain || payload.uzbekMeaning).slice(0, 60),
        direction: 'ar-to-uz',
        arabicVowelized: payload.arabicVowelized || '',
        arabicPlain: payload.arabicPlain || stripHarakat(payload.arabicVowelized || ''),
        translit: payload.translit || '',
        uzbekMeaning: payload.uzbekMeaning,
        otherMeanings: [],
        partOfSpeech: payload.partOfSpeech || 'ibora',
        exampleArabic: '',
        exampleTranslit: '',
        exampleUzbek: '',
        grammarNote: payload.grammarNote,
        isFromImage: true,
        extractedWords: Array.isArray(payload.extractedWords)
          ? payload.extractedWords
          : [],
        createdAtIso: new Date().toISOString(),
      };

      setActiveResult(result);
      onSaveHistoryItem(result);
    } catch {
      setErrorMessage(
        "Rasmni qayta ishlab bo'lmadi. Boshqa rasm tanlab qayta urinib ko'ring."
      );
    } finally {
      setImageLoading(false);
    }
  };

  const handleSwapDirection = () => {
    const nextDirection = direction === 'ar-to-uz' ? 'uz-to-ar' : 'ar-to-uz';
    setDirection(nextDirection);
    setErrorMessage(null);
    if (activeResult) {
      const nextSeed =
        nextDirection === 'ar-to-uz'
          ? showHarakat
            ? activeResult.arabicVowelized
            : activeResult.arabicPlain
          : activeResult.uzbekMeaning;
      setQuery(nextSeed);
    }
  };

  const handleSelectExample = (sample: string) => {
    setQuery(sample);
    setErrorMessage(null);
    void runTranslation(sample, direction);
  };

  const handleInspectLocalMatch = (entry: DictionaryEntry) => {
    const result: TranslationResult = {
      id: createId('local'),
      query: direction === 'ar-to-uz' ? entry.arabic : entry.uzbek,
      direction,
      arabicVowelized: entry.arabic,
      arabicPlain: stripHarakat(entry.arabic),
      translit: entry.translit,
      uzbekMeaning: entry.uzbek,
      otherMeanings: [],
      partOfSpeech: entry.partOfSpeech,
      root: entry.root,
      pluralOrPresent: entry.pluralOrPresent,
      exampleArabic: entry.exampleArabic || '',
      exampleTranslit: '',
      exampleUzbek: entry.exampleUzbek || '',
      createdAtIso: new Date().toISOString(),
    };
    setActiveResult(result);
    setErrorMessage(null);
  };

  const handleSaveResult = () => {
    if (!activeResult || isActiveResultSaved) return;
    const arabicText = activeResult.arabicVowelized || activeResult.arabicPlain;
    const entry: DictionaryEntry = {
      id: createId('custom'),
      arabic: arabicText,
      translit: activeResult.translit,
      uzbek: activeResult.uzbekMeaning,
      category: 'Tarjimadan saqlangan',
      partOfSpeech: activeResult.partOfSpeech,
      root: activeResult.root,
      pluralOrPresent: activeResult.pluralOrPresent,
      exampleArabic: activeResult.exampleArabic || undefined,
      exampleUzbek: activeResult.exampleUzbek || undefined,
      isCustom: true,
    };
    onSaveToWordBank(entry);
    setSavedNoticeId(activeResult.id);
    window.setTimeout(() => {
      setSavedNoticeId((curr) => (curr === activeResult.id ? null : curr));
    }, 2500);
  };

  const handleSelectHistory = (item: TranslationResult) => {
    setDirection(item.direction);
    setQuery(item.query);
    setActiveResult(item);
    setErrorMessage(null);
  };

  const displayedArabic = activeResult
    ? formatArabicDisplay(activeResult.arabicVowelized || activeResult.arabicPlain, showHarakat)
    : '';
  const displayedExampleArabic = activeResult
    ? formatArabicDisplay(activeResult.exampleArabic, showHarakat)
    : '';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E6E5] pb-6">
        <div>
          <p className="text-xs font-semibold text-[#0F6A5B] tabular-nums">
            Jonli tarjimon · {dictionaryEntries.length} ta oflayn so‘z bazasi bilan
          </p>
          <h1 className="headline-balance mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Arabcha–o‘zbekcha tarjimon
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#475569]">
            Istalgan arabcha yoki o‘zbekcha so‘z, ibora va gapni kiriting. Harakatli
            yozilishi, ildizi, ko‘pligi, misol gap va talaffuzini olib, lug‘atga saqlab
            qo‘yishingiz mumkin.
          </p>
        </div>

        <div className="inline-flex items-center rounded-lg bg-[#EAEFED] p-1">
          <button
            type="button"
            onClick={() => onToggleHarakat(true)}
            className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              showHarakat
                ? 'bg-white text-[#0F6A5B] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Harakatli
          </button>
          <button
            type="button"
            onClick={() => onToggleHarakat(false)}
            className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              !showHarakat
                ? 'bg-white text-[#0F6A5B] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Harakatsiz
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Main search & result area */}
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-2xl border border-[#E2E6E5] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center rounded-lg bg-[#F6F8F7] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setDirection('ar-to-uz');
                    setErrorMessage(null);
                  }}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    direction === 'ar-to-uz'
                      ? 'bg-white text-[#0F6A5B] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Arabcha → O‘zbekcha
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDirection('uz-to-ar');
                    setErrorMessage(null);
                  }}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    direction === 'uz-to-ar'
                      ? 'bg-white text-[#0F6A5B] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  O‘zbekcha → Arabcha
                </button>
              </div>

              <button
                type="button"
                onClick={handleSwapDirection}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] px-3 py-1.5 text-xs font-medium text-[#475569] transition-colors hover:border-[#0F6A5B]/40 hover:text-[#0F6A5B]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                Almashtirish
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4">
              <label htmlFor="translate-input" className="sr-only">
                {direction === 'ar-to-uz'
                  ? 'Arabcha so‘z yoki gap kiriting'
                  : 'O‘zbekcha so‘z yoki gap kiriting'}
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B] ${
                      direction === 'ar-to-uz' ? 'right-3.5' : 'left-3.5'
                    }`}
                    aria-hidden="true"
                  />
                  <input
                    id="translate-input"
                    type="text"
                    value={query}
                    maxLength={MAX_QUERY_LENGTH}
                    dir={direction === 'ar-to-uz' ? 'rtl' : 'ltr'}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder={
                      direction === 'ar-to-uz'
                        ? 'اكتب كلمة أو جملة عربية...'
                        : 'O‘zbekcha so‘z yoki gap yozing...'
                    }
                    className={`w-full rounded-xl border border-[#E2E6E5] bg-[#F6F8F7] py-3 text-base text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0F6A5B] focus:bg-white focus:outline-none ${
                      direction === 'ar-to-uz'
                        ? 'font-arabic pr-10 pl-10 text-xl'
                        : 'pr-10 pl-10'
                    }`}
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setErrorMessage(null);
                      }}
                      aria-label="Matnni tozalash"
                      className={`absolute top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#64748B] hover:bg-[#EAEFED] hover:text-[#0F172A] ${
                        direction === 'ar-to-uz' ? 'left-2.5' : 'right-2.5'
                      }`}
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !query.trim() || !isOnline}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#0F6A5B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B5549] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Qidirilmoqda...
                    </>
                  ) : isOnline ? (
                    'Tarjima qilish'
                  ) : (
                    'Oflayn rejim'
                  )}
                </button>
              </div>

              {!isOnline && (
                <p className="mt-2.5 text-xs font-medium text-[#A16207]">
                  Internet yo‘q — hozircha {dictionaryEntries.length} ta mahalliy so‘z va{' '}
                  {history.length} ta avval tarjima qilingan so‘zdan oflayn qidirishingiz
                  mumkin.
                </p>
              )}

              {query.length > 220 && (
                <p className="mt-2 text-right text-xs text-[#64748B] tabular-nums">
                  {query.length} / {MAX_QUERY_LENGTH}
                </p>
              )}
            </form>

            {/* Camera & Gallery image translation */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E6E5] pt-4">
              <p className="text-xs font-medium text-[#64748B]">
                Kitob, daftar yoki skrinshotdan tarjima:
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!isOnline || imageLoading}
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] px-3 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/40 hover:bg-white hover:text-[#0F6A5B] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  <Camera className="h-4 w-4 text-[#0F6A5B]" aria-hidden="true" />
                  Kamera
                </button>
                <button
                  type="button"
                  disabled={!isOnline || imageLoading}
                  onClick={() => galleryInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] px-3 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/40 hover:bg-white hover:text-[#0F6A5B] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  <ImagePlus className="h-4 w-4 text-[#0F6A5B]" aria-hidden="true" />
                  Galereya
                </button>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => void handleImageFileChange(e)}
                  className="hidden"
                />
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/*"
                  onChange={(e) => void handleImageFileChange(e)}
                  className="hidden"
                />
              </div>
            </div>

            {imagePreviewUrl && (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#E2E6E5] bg-[#F6F8F7] p-3">
                <img
                  src={imagePreviewUrl}
                  alt="Yuklangan rasm"
                  className="h-16 w-16 shrink-0 rounded-lg border border-[#E2E6E5] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#0F172A]">
                    {imageLoading ? 'Rasmdagi matn o‘qilmoqda...' : 'Rasm tahlil qilindi'}
                  </p>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    {imageLoading
                      ? 'Arabcha yozuv va o‘zbekcha tarjima tayyorlanmoqda'
                      : 'Yangi rasm uchun Kamera yoki Galereya tugmasini bosing'}
                  </p>
                </div>
                {imageLoading ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#0F6A5B]" aria-hidden="true" />
                ) : (
                  <button
                    type="button"
                    onClick={() => setImagePreviewUrl(null)}
                    aria-label="Rasmni olib tashlash"
                    className="cursor-pointer rounded-md p-1.5 text-[#64748B] hover:bg-[#EAEFED] hover:text-[#0F172A]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#64748B]">Masalan:</span>
              {QUICK_EXAMPLES[direction].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => handleSelectExample(sample)}
                  dir={direction === 'ar-to-uz' ? 'rtl' : 'ltr'}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] px-2.5 py-1 text-[#0F172A] transition-colors hover:border-[#0F6A5B]/40 hover:bg-white hover:text-[#0F6A5B] ${
                    direction === 'ar-to-uz' ? 'font-arabic text-base leading-snug' : 'text-xs font-medium'
                  }`}
                >
                  {sample}
                </button>
              ))}
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-[#B91C1C]/25 bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
              >
                {errorMessage}
              </div>
            )}
          </section>

          {/* Instant offline matches while typing */}
          {localMatches.length > 0 && (
            <section className="rounded-2xl border border-[#E2E6E5] bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                <p className="text-xs font-semibold text-[#0F6A5B]">
                  Oflayn bazadan tezkor natijalar · {localMatches.length} ta
                </p>
                <p className="text-xs text-[#64748B]">
                  To‘liq tahlil uchun «Tarjima qilish» tugmasini bosing
                </p>
              </div>
              <ul className="divide-y divide-[#E2E6E5]">
                {localMatches.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1"
                  >
                    <button
                      type="button"
                      onClick={() => handleInspectLocalMatch(entry)}
                      className="flex flex-1 cursor-pointer items-center justify-between gap-4 text-left transition-colors hover:text-[#0F6A5B]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0F172A]">
                          {entry.uzbek}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {entry.translit} · {POS_LABELS[entry.partOfSpeech]}
                        </p>
                      </div>
                      <span
                        dir="rtl"
                        className="font-arabic shrink-0 text-xl font-medium text-[#0F172A]"
                      >
                        {formatArabicDisplay(entry.arabic, showHarakat)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSpeak(entry.arabic)}
                      aria-label={`${entry.uzbek} talaffuzini tinglash`}
                      className="cursor-pointer rounded-lg p-2 text-[#64748B] transition-colors hover:bg-[#EAEFED] hover:text-[#0F6A5B]"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Active translation result card */}
          {activeResult ? (
            <section className="rounded-2xl border border-[#E2E6E5] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E6E5] pb-5">
                <div className="min-w-0 flex-1">
                  <p
                    dir="rtl"
                    className="font-arabic text-3xl leading-relaxed font-medium text-[#0F172A] sm:text-4xl"
                  >
                    {displayedArabic}
                  </p>
                  {activeResult.translit && (
                    <p className="mt-1 text-sm font-medium text-[#64748B]">
                      {activeResult.translit}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {displayedArabic && (
                    <button
                      type="button"
                      onClick={() =>
                        onSpeak(activeResult.arabicVowelized || activeResult.arabicPlain)
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] px-3 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/40 hover:text-[#0F6A5B]"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      Tinglash
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSaveResult}
                    disabled={isActiveResultSaved}
                    className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                      isActiveResultSaved
                        ? 'cursor-default border border-[#0F6A5B]/25 bg-[#ECFDF5] text-[#0F6A5B]'
                        : 'bg-[#0F6A5B] text-white hover:bg-[#0B5549]'
                    }`}
                  >
                    {isActiveResultSaved ? (
                      <>
                        <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                        {savedNoticeId === activeResult.id ? 'Lug‘atga saqlandi' : 'Lug‘atda bor'}
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                        Lug‘atga saqlash
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs font-medium text-[#64748B]">O‘zbekcha ma’nosi</p>
                <p className="mt-1 text-xl font-bold text-[#0F172A] sm:text-2xl">
                  {activeResult.uzbekMeaning}
                </p>

                {activeResult.otherMeanings.length > 0 && (
                  <p className="mt-2 text-sm text-[#475569]">
                    Boshqa ma’nolari: {activeResult.otherMeanings.join(' · ')}
                  </p>
                )}

                <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#475569]">
                  <span className="font-semibold text-[#0F6A5B]">
                    {POS_LABELS[activeResult.partOfSpeech]}
                  </span>
                  {activeResult.root && (
                    <>
                      <span aria-hidden="true" className="text-[#CBD5E1]">
                        ·
                      </span>
                      <span>
                        Ildiz:{' '}
                        <span
                          dir="rtl"
                          className="font-arabic inline-block text-base font-medium text-[#0F172A]"
                        >
                          {activeResult.root}
                        </span>
                      </span>
                    </>
                  )}
                  {activeResult.pluralOrPresent && (
                    <>
                      <span aria-hidden="true" className="text-[#CBD5E1]">
                        ·
                      </span>
                      <span>
                        {activeResult.partOfSpeech === "fe'l" ? 'Hozirgi zamon:' : 'Ko‘plik:'}{' '}
                        <span
                          dir="rtl"
                          className="font-arabic inline-block text-base font-medium text-[#0F172A]"
                        >
                          {formatArabicDisplay(activeResult.pluralOrPresent, showHarakat)}
                        </span>
                      </span>
                    </>
                  )}
                </p>
              </div>

              {displayedExampleArabic && (
                <div className="mt-6 rounded-xl border border-[#E2E6E5] bg-[#F6F8F7] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-[#64748B]">Misol gap</p>
                      <p
                        dir="rtl"
                        className="font-arabic mt-1.5 text-xl leading-relaxed text-[#0F172A]"
                      >
                        {displayedExampleArabic}
                      </p>
                      {activeResult.exampleTranslit && (
                        <p className="mt-1 text-xs text-[#64748B]">
                          {activeResult.exampleTranslit}
                        </p>
                      )}
                      {activeResult.exampleUzbek && (
                        <p className="mt-1.5 text-sm font-medium text-[#0F172A]">
                          {activeResult.exampleUzbek}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSpeak(activeResult.exampleArabic)}
                      aria-label="Misol gapni tinglash"
                      className="cursor-pointer rounded-lg border border-[#E2E6E5] bg-white p-2 text-[#475569] transition-colors hover:border-[#0F6A5B]/40 hover:text-[#0F6A5B]"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {activeResult.grammarNote && (
                <p className="mt-4 border-t border-[#E2E6E5] pt-4 text-sm text-[#475569]">
                  <span className="font-semibold text-[#0F172A]">Eslatma: </span>
                  {activeResult.grammarNote}
                </p>
              )}

              {activeResult.extractedWords && activeResult.extractedWords.length > 0 && (
                <div className="mt-5 border-t border-[#E2E6E5] pt-5">
                  <div className="flex items-center justify-between gap-2 pb-3">
                    <p className="text-xs font-semibold text-[#0F6A5B]">
                      Rasmdan ajratilgan so‘zlar · {activeResult.extractedWords.length} ta
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Kerakli so‘zni lug‘atingizga saqlang
                    </p>
                  </div>
                  <ul className="divide-y divide-[#E2E6E5] rounded-xl border border-[#E2E6E5] bg-[#F6F8F7] px-3.5">
                    {activeResult.extractedWords.map((word, idx) => {
                      const arText = word.arabicVowelized || word.arabicPlain;
                      const alreadySaved = isWordInDictionary(arText, word.uzbek);
                      return (
                        <li
                          key={`${arText}-${idx}`}
                          className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-2">
                              <span
                                dir="rtl"
                                lang="ar"
                                className="font-arabic text-xl font-medium text-[#0F172A]"
                              >
                                {formatArabicDisplay(arText, showHarakat)}
                              </span>
                              <span className="text-xs text-[#64748B]">{word.translit}</span>
                            </div>
                            <p className="text-sm font-semibold text-[#0F172A]">
                              {word.uzbek}
                              <span className="ml-2 text-xs font-normal text-[#64748B]">
                                {POS_LABELS[word.partOfSpeech]}
                                {word.root ? ` · ${word.root}` : ''}
                              </span>
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onSpeak(arText)}
                              aria-label={`${word.uzbek} talaffuzini tinglash`}
                              className="cursor-pointer rounded-lg border border-[#E2E6E5] bg-white p-1.5 text-[#475569] transition-colors hover:border-[#0F6A5B]/40 hover:text-[#0F6A5B]"
                            >
                              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveExtractedWord(word)}
                              disabled={alreadySaved}
                              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                                alreadySaved
                                  ? 'cursor-default border border-[#0F6A5B]/25 bg-[#ECFDF5] text-[#0F6A5B]'
                                  : 'border border-[#E2E6E5] bg-white text-[#0F172A] hover:border-[#0F6A5B]/40 hover:text-[#0F6A5B]'
                              }`}
                            >
                              {alreadySaved ? (
                                <>
                                  <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                  Bor
                                </>
                              ) : (
                                <>
                                  <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                                  Saqlash
                                </>
                              )}
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </section>
          ) : (
            <section className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-10 text-center">
              <p className="text-base font-semibold text-[#0F172A]">
                So‘z yoki gapni qidirishni boshlang
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-[#64748B]">
                Yozishni boshlaganingizda mahalliy {dictionaryEntries.length} ta so‘zlik
                bazadan tezkor javob chiqadi. Istalgan boshqa so‘z uchun «Tarjima qilish»
                tugmasini bosing.
              </p>
            </section>
          )}
        </div>

        {/* Translation history sidebar */}
        <aside className="lg:col-span-4">
          <section className="rounded-2xl border border-[#E2E6E5] bg-white p-5">
            <div className="flex items-center justify-between gap-2 border-b border-[#E2E6E5] pb-3.5">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#0F6A5B]" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-[#0F172A]">Tarjima tarixi</h2>
              </div>
              <span className="text-xs font-medium text-[#64748B] tabular-nums">
                {history.length} ta
              </span>
            </div>

            {history.length === 0 ? (
              <p className="py-6 text-center text-xs leading-relaxed text-[#64748B]">
                Qidirgan so‘zlaringiz shu yerda saqlanadi va istalgan payt qayta ko‘rishingiz
                mumkin.
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-[#E2E6E5]">
                {history.map((item) => {
                  const isSelected = activeResult?.id === item.id;
                  return (
                    <li key={item.id} className="flex items-start justify-between gap-2 py-2.5">
                      <button
                        type="button"
                        onClick={() => handleSelectHistory(item)}
                        className={`min-w-0 flex-1 cursor-pointer rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-[#F6F8F7] ${
                          isSelected ? 'bg-[#F6F8F7]' : ''
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-[#0F172A]">
                            {item.uzbekMeaning}
                          </span>
                          <span
                            dir="rtl"
                            className="font-arabic shrink-0 text-base text-[#0F6A5B]"
                          >
                            {formatArabicDisplay(
                              item.arabicVowelized || item.arabicPlain,
                              showHarakat
                            )}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[#64748B]">
                          {item.direction === 'ar-to-uz' ? 'AR → UZ' : 'UZ → AR'} ·{' '}
                          {item.translit || item.query}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteHistoryItem(item.id)}
                        aria-label={`${item.uzbekMeaning} tarixdan o‘chirish`}
                        className="mt-1 cursor-pointer rounded-md p-1.5 text-[#94A3B8] transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
