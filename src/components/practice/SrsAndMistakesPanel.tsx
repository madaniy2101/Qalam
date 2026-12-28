import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  RotateCw,
  Target,
  Volume2,
} from 'lucide-react';
import { DictionaryEntry } from '../../types';
import { formatArabicDisplay, shuffleArray } from '../../utils/arabic';
import {
  computeNextSrsState,
  formatIntervalLabel,
  PracticeMeta,
  SrsRating,
} from '../../utils/practiceStorage';

interface SrsAndMistakesPanelProps {
  mode: 'srs' | 'mistakes';
  wordDatabase: DictionaryEntry[];
  practiceMeta: PracticeMeta;
  showHarakat: boolean;
  onRateSrs: (wordId: string, rating: SrsRating) => void;
  onResolveMistake: (wordId: string) => void;
  onClearMistakes: () => void;
  onUpdateDailyGoal: (goal: number) => void;
  onRecordPracticeActivity: () => void;
  onSpeak: (text: string) => void;
}

const DAILY_GOALS = [5, 10, 20, 30];

export function SrsAndMistakesPanel({
  mode,
  wordDatabase,
  practiceMeta,
  showHarakat,
  onRateSrs,
  onResolveMistake,
  onClearMistakes,
  onUpdateDailyGoal,
  onRecordPracticeActivity,
  onSpeak,
}: SrsAndMistakesPanelProps) {
  const [srsFlipped, setSrsFlipped] = useState(false);
  const [mistakeIdx, setMistakeIdx] = useState(0);
  const [mistakeChosen, setMistakeChosen] = useState<string | null>(null);
  const [sessionReviewed, setSessionReviewed] = useState(0);

  const wordMap = useMemo(() => {
    const map = new Map<string, DictionaryEntry>();
    for (const w of wordDatabase) map.set(w.id, w);
    return map;
  }, [wordDatabase]);

  const nowMs = Date.now();
  const srsDueQueue = useMemo(() => {
    const due: DictionaryEntry[] = [];
    const fresh: DictionaryEntry[] = [];
    for (const w of wordDatabase) {
      const state = practiceMeta.srsMap[w.id];
      if (!state) {
        fresh.push(w);
      } else if (state.dueDateMs <= nowMs) {
        due.push(w);
      }
    }
    due.sort(
      (a, b) =>
        (practiceMeta.srsMap[a.id]?.dueDateMs ?? 0) -
        (practiceMeta.srsMap[b.id]?.dueDateMs ?? 0)
    );
    return [...due, ...fresh];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordDatabase, practiceMeta.srsMap]);

  const totalDueOnly = useMemo(() => {
    const t = Date.now();
    return Object.values(practiceMeta.srsMap).filter((s) => s.dueDateMs <= t).length;
  }, [practiceMeta.srsMap]);

  const totalTracked = Object.keys(practiceMeta.srsMap).length;
  const activeSrsCard = srsDueQueue[0] ?? null;
  const activeSrsState = activeSrsCard ? practiceMeta.srsMap[activeSrsCard.id] : undefined;

  const hardPreview = formatIntervalLabel(computeNextSrsState(activeSrsState, 'hard').intervalDays);
  const goodPreview = formatIntervalLabel(computeNextSrsState(activeSrsState, 'good').intervalDays);
  const easyPreview = formatIntervalLabel(computeNextSrsState(activeSrsState, 'easy').intervalDays);

  const mistakeWords = useMemo(
    () =>
      practiceMeta.wrongWordIds
        .map((id) => wordMap.get(id))
        .filter((w): w is DictionaryEntry => Boolean(w)),
    [practiceMeta.wrongWordIds, wordMap]
  );

  const safeMistakeIdx = mistakeWords.length > 0 ? mistakeIdx % mistakeWords.length : 0;
  const currentMistake = mistakeWords[safeMistakeIdx] ?? null;

  const mistakeOptions = useMemo(() => {
    if (!currentMistake) return [];
    const distractors = shuffleArray(
      wordDatabase.filter((w) => w.id !== currentMistake.id)
    ).slice(0, 3);
    return shuffleArray([currentMistake, ...distractors]);
  }, [currentMistake, wordDatabase]);

  const dailyPct = Math.min(
    100,
    Math.round((practiceMeta.todayCount / Math.max(1, practiceMeta.dailyGoal)) * 100)
  );

  const handleRate = (rating: SrsRating) => {
    if (!activeSrsCard) return;
    onRateSrs(activeSrsCard.id, rating);
    onRecordPracticeActivity();
    setSrsFlipped(false);
    setSessionReviewed((prev) => prev + 1);
  };

  const handlePickMistakeOption = (optionId: string) => {
    if (!currentMistake || mistakeChosen !== null) return;
    setMistakeChosen(optionId);
    onRecordPracticeActivity();
    if (optionId === currentMistake.id) {
      window.setTimeout(() => {
        onResolveMistake(currentMistake.id);
        setMistakeChosen(null);
        setMistakeIdx(0);
      }, 900);
    }
  };

  const handleNextMistake = () => {
    setMistakeChosen(null);
    setMistakeIdx((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      {/* Daily Goal Strip */}
      <div className="rounded-2xl border border-[#E2E6E5] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF4F2] text-[#0F6A5B]">
              <Target className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">
                Kunlik maqsad:{' '}
                <span className="tabular-nums text-[#0F6A5B]">
                  {practiceMeta.todayCount} / {practiceMeta.dailyGoal}
                </span>{' '}
                mashq
              </p>
              <p className="text-xs text-[#64748B]">
                {practiceMeta.todayCount >= practiceMeta.dailyGoal
                  ? 'Bugungi maqsad bajarildi! Xohlasangiz davom etishingiz mumkin.'
                  : `Bugun yana ${practiceMeta.dailyGoal - practiceMeta.todayCount} ta mashq qoldi.`}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center rounded-lg bg-[#EAEFED] p-1">
            {DAILY_GOALS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onUpdateDailyGoal(g)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors ${
                  practiceMeta.dailyGoal === g
                    ? 'bg-white text-[#0F6A5B] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EAEFED]">
          <div
            className="h-full rounded-full bg-[#0F6A5B] transition-all duration-300"
            style={{ width: `${dailyPct}%` }}
          />
        </div>
      </div>

      {mode === 'srs' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] tabular-nums">
            <span>
              Bugun qaytarish kutilmoqda: <strong className="text-[#0F172A]">{totalDueOnly}</strong> ·
              Bazaga kiritilgan: <strong className="text-[#0F172A]">{totalTracked}</strong> /{' '}
              {wordDatabase.length}
            </span>
            <span>Shu sessiyada: {sessionReviewed} ta</span>
          </div>

          {activeSrsCard ? (
            <div className="mx-auto max-w-2xl space-y-4">
              <div
                className={`flip-card min-h-[270px] cursor-pointer rounded-2xl border border-[#E2E6E5] bg-white transition-colors hover:border-[#0F6A5B]/50 ${
                  srsFlipped ? 'is-flipped' : ''
                }`}
                onClick={() => setSrsFlipped((prev) => !prev)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSrsFlipped((prev) => !prev);
                  }
                }}
              >
                {/* Front */}
                <div className="flip-face flex flex-col items-center justify-between rounded-2xl bg-white p-6 sm:p-8">
                  <div className="flex w-full items-center justify-between text-xs text-[#64748B]">
                    <span>{activeSrsCard.category}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSpeak(activeSrsCard.arabic);
                      }}
                      aria-label="Talaffuzni tinglash"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E6E5] px-2.5 py-1.5 font-semibold text-[#0F6A5B] hover:bg-[#EBF4F2]"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Tinglash
                    </button>
                  </div>

                  <div className="my-6 text-center">
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-5xl font-semibold text-[#0F172A] sm:text-6xl"
                    >
                      {formatArabicDisplay(activeSrsCard.arabic, showHarakat)}
                    </p>
                    <p className="mt-3 text-sm font-medium text-[#64748B]">
                      {activeSrsCard.translit}
                    </p>
                  </div>

                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F6A5B]">
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Ma’nosini ko‘rish uchun kartochkani bosing
                  </p>
                </div>

                {/* Back */}
                <div className="flip-face flip-back flex flex-col items-center justify-between rounded-2xl bg-[#FBFDFC] p-6 sm:p-8">
                  <div className="flex w-full items-center justify-between text-xs text-[#64748B]">
                    <span>
                      {activeSrsCard.partOfSpeech}
                      {activeSrsCard.root ? ` · Ildizi: ${activeSrsCard.root}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSpeak(activeSrsCard.exampleArabic || activeSrsCard.arabic);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E6E5] bg-white px-2.5 py-1.5 font-semibold text-[#0F6A5B] hover:bg-[#EBF4F2]"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Misol
                    </button>
                  </div>

                  <div className="my-4 text-center">
                    <p className="text-2xl font-bold text-[#0F172A] sm:text-3xl">
                      {activeSrsCard.uzbek}
                    </p>
                    {activeSrsCard.exampleArabic && (
                      <div className="mt-4 rounded-xl border border-[#E2E6E5] bg-white px-4 py-3">
                        <p
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-xl font-medium text-[#0F172A]"
                        >
                          {formatArabicDisplay(activeSrsCard.exampleArabic, showHarakat)}
                        </p>
                        {activeSrsCard.exampleUzbek && (
                          <p className="mt-1 text-xs text-[#475569]">
                            {activeSrsCard.exampleUzbek}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-[#64748B]">
                    Quyidan eslab qolish darajangizni belgilang
                  </p>
                </div>
              </div>

              {srsFlipped ? (
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => handleRate('hard')}
                    className="cursor-pointer rounded-xl border border-[#B42318]/30 bg-[#FEF3F2] px-3 py-3 text-center transition-colors hover:bg-[#FEE4E2]"
                  >
                    <p className="text-sm font-bold text-[#B42318]">Qiyin</p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#B42318]/80">
                      {hardPreview}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('good')}
                    className="cursor-pointer rounded-xl border border-[#0F6A5B]/35 bg-[#EBF4F2] px-3 py-3 text-center transition-colors hover:bg-[#DCEBE8]"
                  >
                    <p className="text-sm font-bold text-[#0F6A5B]">O‘rtacha</p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#0F6A5B]/80">
                      {goodPreview}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('easy')}
                    className="cursor-pointer rounded-xl border border-[#0F6A5B] bg-[#0F6A5B] px-3 py-3 text-center text-white transition-colors hover:bg-[#0B5549]"
                  >
                    <p className="text-sm font-bold">Oson</p>
                    <p className="mt-0.5 text-[11px] font-medium text-white/85">
                      {easyPreview}
                    </p>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setSrsFlipped(true)}
                  className="w-full cursor-pointer rounded-xl bg-[#0F6A5B] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B5549]"
                >
                  Javobni ko‘rsatish
                </button>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E2E6E5] bg-white p-10 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#0F6A5B]" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-bold text-[#0F172A]">
                Barcha so‘zlar ko‘rib chiqildi!
              </h3>
              <p className="mt-1 text-sm text-[#64748B]">
                Navbatdagi takrorlash vaqti kelganida bu yerda yana paydo bo‘ladi.
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Mistakes Mode */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[#64748B]">
              Testlarda xato qilingan so‘zlar shu yerga avtomatik qo‘shiladi. To‘g‘ri
              javob bersangiz ro‘yxatdan chiqariladi.
            </p>
            {mistakeWords.length > 0 && (
              <button
                type="button"
                onClick={onClearMistakes}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#B42318] hover:underline whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Ro‘yxatni tozalash
              </button>
            )}
          </div>

          {currentMistake ? (
            <div className="mx-auto max-w-2xl rounded-2xl border border-[#E2E6E5] bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums">
                <span>
                  Xato so‘z {safeMistakeIdx + 1} / {mistakeWords.length}
                </span>
                <button
                  type="button"
                  onClick={() => onSpeak(currentMistake.arabic)}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#0F6A5B] hover:text-[#0B5549]"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Tinglash
                </button>
              </div>

              <div className="mt-5 rounded-xl bg-[#F6F8F7] px-4 py-6 text-center">
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-5xl font-semibold text-[#0F172A]"
                >
                  {formatArabicDisplay(currentMistake.arabic, showHarakat)}
                </p>
                <p className="mt-2 text-xs text-[#64748B]">{currentMistake.translit}</p>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {mistakeOptions.map((opt) => {
                  const isChosen = mistakeChosen === opt.id;
                  const isRight = opt.id === currentMistake.id;
                  let cls =
                    'border-[#E2E6E5] bg-white text-[#0F172A] hover:border-[#0F6A5B]/60';
                  if (mistakeChosen !== null) {
                    if (isRight) cls = 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]';
                    else if (isChosen) cls = 'border-[#B42318] bg-[#FEF3F2] text-[#B42318]';
                    else cls = 'border-[#E2E6E5] bg-[#F8FAFA] text-[#64748B]';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={mistakeChosen !== null}
                      onClick={() => handlePickMistakeOption(opt.id)}
                      className={`flex min-h-[54px] cursor-pointer items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-colors disabled:cursor-default ${cls}`}
                    >
                      <span>{opt.uzbek}</span>
                      {mistakeChosen !== null && isRight && (
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      {mistakeChosen !== null && isChosen && !isRight && (
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {mistakeChosen !== null && mistakeChosen !== currentMistake.id && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B42318]/25 bg-[#FEF3F2] px-4 py-3">
                  <p className="text-xs font-medium text-[#B42318]">
                    To‘g‘ri ma’nosi: <strong>{currentMistake.uzbek}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={handleNextMistake}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F6A5B] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0B5549]"
                  >
                    Keyingisi
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E2E6E5] bg-white p-10 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#0F6A5B]" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-bold text-[#0F172A]">
                Xato qilingan so‘zlar yo‘q
              </h3>
              <p className="mt-1 text-sm text-[#64748B]">
                «Test boshlash» bo‘limida mashq qilsangiz, noto‘g‘ri javob berilgan so‘zlar
                shu yerda yig‘ilib boradi.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
