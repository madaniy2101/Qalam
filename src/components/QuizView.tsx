import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { ARABIC_LETTERS } from '../data/arabicData';
import { DictionaryEntry, Lesson, QuizAttempt, QuizMode, QuizQuestion } from '../types';
import { formatArabicDisplay, shuffleArray } from '../utils/arabic';

interface QuizViewProps {
  lessons: Lesson[];
  dictionaryEntries: DictionaryEntry[];
  initialLessonId: string | 'all' | 'dictionary';
  showHarakat: boolean;
  onToggleHarakat: (value: boolean) => void;
  quizHistory: QuizAttempt[];
  onSaveAttempt: (attempt: QuizAttempt) => void;
  onRecordActivity?: (wordId: string, isCorrect: boolean) => void;
  onSpeak: (text: string) => void;
}

const MODE_LABELS: { id: QuizMode; title: string; desc: string }[] = [
  {
    id: 'ar-to-uz',
    title: 'Arabchadan o‘zbekchaga',
    desc: 'So‘zni o‘qing va to‘g‘ri tarjimasini toping.',
  },
  {
    id: 'uz-to-ar',
    title: 'O‘zbekchadan arabchaga',
    desc: 'Berilgan ma’noga mos arabcha so‘zni tanlang.',
  },
  {
    id: 'letter-form',
    title: 'Harf shakli',
    desc: 'Bosh, o‘rta, oxir va yakka shakllarni aniqlang.',
  },
  {
    id: 'listening',
    title: 'Tinglab topish',
    desc: 'Talaffuzni tinglab to‘g‘ri so‘zni belgilang.',
  },
];

function buildQuestions(
  mode: QuizMode,
  lessons: Lesson[],
  dictionaryEntries: DictionaryEntry[],
  lessonId: string | 'all' | 'dictionary',
  questionCount = 8
): QuizQuestion[] {
  if (mode === 'letter-form') {
    const formTypes: {
      key: 'initial' | 'medial' | 'final';
      label: string;
    }[] = [
      { key: 'initial', label: 'boshida' },
      { key: 'medial', label: 'o‘rtada' },
      { key: 'final', label: 'oxirida' },
    ];

    const pickedLetters = shuffleArray(ARABIC_LETTERS).slice(0, questionCount);
    return pickedLetters.map((letter, idx) => {
      const formChoice = formTypes[idx % formTypes.length];
      const distractors = shuffleArray(
        ARABIC_LETTERS.filter((l) => l.id !== letter.id)
      ).slice(0, 3);
      const options = shuffleArray([letter, ...distractors]).map((item) => ({
        id: item.id,
        label: item.forms[formChoice.key],
        isArabic: true,
      }));
      return {
        id: `q-lf-${letter.id}-${idx}`,
        mode,
        prompt: `«${letter.nameUz}» harfining so‘z ${formChoice.label} keladigan shakli qaysi?`,
        helperText: letter.connectsLeft
          ? 'Bu harf ikki tomondan ulanadi'
          : 'Eslatma: bu uziluvchi harf (chapga ulanmaydi)',
        options,
        correctOptionId: letter.id,
        explanationUz: `${letter.nameUz} (${letter.nameAr}) harfining ${formChoice.label} shakli: ${letter.forms[formChoice.key]}. Misol: ${letter.examples[formChoice.key].arabic} (${letter.examples[formChoice.key].uzbek}).`,
        explanationArabic: letter.examples[formChoice.key].arabic,
        explanationTranslit: letter.examples[formChoice.key].translit,
      };
    });
  }

  const lessonPool = lessons.flatMap((l) =>
    l.words.map((w) => ({
      id: w.id,
      arabic: w.arabic,
      translit: w.translit,
      uzbek: w.uzbek,
      root: w.root,
      partOfSpeech: w.partOfSpeech,
    }))
  );
  const fullDictionaryPool = dictionaryEntries.map((entry) => ({
    id: entry.id,
    arabic: entry.arabic,
    translit: entry.translit,
    uzbek: entry.uzbek,
    root: entry.root,
    partOfSpeech: entry.partOfSpeech,
  }));

  const allPool = lessonId === 'dictionary' ? fullDictionaryPool : lessonPool;
  const selectedPool =
    lessonId === 'dictionary'
      ? fullDictionaryPool
      : lessonId === 'all'
      ? lessonPool
      : (lessons.find((l) => l.id === lessonId)?.words ?? []).map((w) => ({
          id: w.id,
          arabic: w.arabic,
          translit: w.translit,
          uzbek: w.uzbek,
          root: w.root,
          partOfSpeech: w.partOfSpeech,
        }));

  const usableSource = selectedPool.length >= 4 ? selectedPool : allPool;
  const targets = shuffleArray(usableSource).slice(
    0,
    Math.min(questionCount, usableSource.length)
  );

  return targets.map((target, idx) => {
    const distractorPool = allPool.filter((w) => w.id !== target.id);
    const distractors = shuffleArray(distractorPool).slice(0, 3);
    const choices = shuffleArray([target, ...distractors]);

    if (mode === 'uz-to-ar') {
      return {
        id: `q-ua-${target.id}-${idx}`,
        mode,
        prompt: `«${target.uzbek}» so‘zining arabcha shakli qaysi?`,
        helperText: `So‘z turkumi: ${target.partOfSpeech}`,
        options: choices.map((c) => ({
          id: c.id,
          label: c.arabic,
          isArabic: true,
        })),
        correctOptionId: target.id,
        explanationUz: `${target.uzbek} — ${target.translit}`,
        explanationArabic: target.arabic,
        explanationTranslit: target.translit,
      };
    }

    if (mode === 'listening') {
      return {
        id: `q-ls-${target.id}-${idx}`,
        mode,
        prompt: 'Talaffuzni tinglang va to‘g‘ri tarjimani tanlang.',
        speakText: target.arabic,
        helperText: 'Ovoz tugmasini bosib qayta eshitishingiz mumkin',
        options: choices.map((c) => ({
          id: c.id,
          label: c.uzbek,
          isArabic: false,
        })),
        correctOptionId: target.id,
        explanationUz: `To‘g‘ri javob: ${target.uzbek} (${target.translit})`,
        explanationArabic: target.arabic,
        explanationTranslit: target.translit,
      };
    }

    return {
      id: `q-au-${target.id}-${idx}`,
      mode,
      prompt: 'Bu arabcha so‘zning ma’nosi nima?',
      promptArabic: target.arabic,
      speakText: target.arabic,
      helperText: target.root ? `Ildiz harflari: ${target.root}` : undefined,
      options: choices.map((c) => ({
        id: c.id,
        label: c.uzbek,
        isArabic: false,
      })),
      correctOptionId: target.id,
      explanationUz: `To‘g‘ri tarjima: ${target.uzbek}`,
      explanationArabic: target.arabic,
      explanationTranslit: target.translit,
    };
  });
}

export function QuizView({
  lessons,
  dictionaryEntries,
  initialLessonId,
  showHarakat,
  onToggleHarakat,
  quizHistory,
  onSaveAttempt,
  onRecordActivity,
  onSpeak,
}: QuizViewProps) {
  const [phase, setPhase] = useState<'setup' | 'active' | 'result'>('setup');
  const [mode, setMode] = useState<QuizMode>('ar-to-uz');
  const [selectedLessonId, setSelectedLessonId] = useState<string | 'all' | 'dictionary'>(
    initialLessonId
  );
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [chosenOptionId, setChosenOptionId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [sessionStreak, setSessionStreak] = useState(0);

  const activeLessonLabel = useMemo(() => {
    if (mode === 'letter-form') return 'Harflar shakli';
    if (selectedLessonId === 'dictionary') {
      return `To‘liq so‘z bazasi (${dictionaryEntries.length})`;
    }
    if (selectedLessonId === 'all') return 'Barcha darslar';
    return lessons.find((l) => l.id === selectedLessonId)?.title ?? 'Barcha darslar';
  }, [mode, selectedLessonId, lessons, dictionaryEntries.length]);

  const startQuiz = () => {
    const built = buildQuestions(
      mode,
      lessons,
      dictionaryEntries,
      selectedLessonId,
      questionCount
    );
    setQuestions(built);
    setCurrentIndex(0);
    setChosenOptionId(null);
    setScore(0);
    setSessionStreak(0);
    setPhase('active');
    if (mode === 'listening' && built[0]?.speakText) {
      onSpeak(built[0].speakText);
    }
  };

  const handleChoose = (optionId: string) => {
    if (chosenOptionId !== null) return;
    const current = questions[currentIndex];
    if (!current) return;

    setChosenOptionId(optionId);
    const isRight = optionId === current.correctOptionId;
    if (isRight) {
      setScore((prev) => prev + 1);
      setSessionStreak((prev) => prev + 1);
    } else {
      setSessionStreak(0);
    }
    if (mode !== 'letter-form') {
      onRecordActivity?.(current.correctOptionId, isRight);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      onSaveAttempt({
        id: `attempt-${Date.now()}`,
        dateIso: new Date().toISOString(),
        mode,
        lessonTitle: activeLessonLabel,
        score,
        total: questions.length,
      });
      setPhase('result');
      return;
    }

    const nextIdx = currentIndex + 1;
    setCurrentIndex(nextIdx);
    setChosenOptionId(null);
    const nextQ = questions[nextIdx];
    if (mode === 'listening' && nextQ?.speakText) {
      onSpeak(nextQ.speakText);
    }
  };

  if (phase === 'active') {
    const current = questions[currentIndex];
    const isAnswered = chosenOptionId !== null;
    const isCorrect = chosenOptionId === current.correctOptionId;
    const progressPct = Math.round(((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100);

    return (
      <section className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-4 flex items-center justify-between text-xs font-medium text-[#64748B] tabular-nums">
          <span>
            Savol {currentIndex + 1} / {questions.length} · To‘g‘ri: {score}
          </span>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="cursor-pointer font-semibold text-[#475569] hover:text-[#0F172A]"
          >
            Testni to‘xtatish
          </button>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAEFED]">
          <div
            className="h-full rounded-full bg-[#0F6A5B] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="mt-6 rounded-2xl border border-[#E2E6E5] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
            <span>
              {activeLessonLabel}
              {sessionStreak >= 2 ? ` · ${sessionStreak} ta ketma-ket to‘g‘ri` : ''}
            </span>
            {mode !== 'letter-form' && mode !== 'listening' && (
              <button
                type="button"
                onClick={() => onToggleHarakat(!showHarakat)}
                className="cursor-pointer font-semibold text-[#0F6A5B] hover:text-[#0B5549]"
              >
                {showHarakat ? 'Harakatsiz sinash' : 'Harakatlarni ko‘rsatish'}
              </button>
            )}
          </div>

          <h2 className="headline-balance mt-4 text-xl font-bold text-[#0F172A]">
            {current.prompt}
          </h2>

          {current.promptArabic && (
            <div className="mt-6 flex items-center justify-center gap-4 rounded-xl bg-[#F6F8F7] px-4 py-7">
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic text-5xl font-semibold text-[#0F172A]"
              >
                {formatArabicDisplay(current.promptArabic, showHarakat)}
              </p>
              {current.speakText && (
                <button
                  type="button"
                  onClick={() => onSpeak(current.speakText!)}
                  aria-label="Talaffuzni tinglash"
                  className="cursor-pointer rounded-lg border border-[#E2E6E5] bg-white p-2.5 text-[#0F6A5B] hover:bg-[#EBF4F2]"
                >
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {mode === 'listening' && current.speakText && (
            <div className="mt-6 flex justify-center rounded-xl bg-[#F6F8F7] py-7">
              <button
                type="button"
                onClick={() => onSpeak(current.speakText!)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F6A5B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B5549]"
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
                Ovozni qayta tinglash
              </button>
            </div>
          )}

          {current.helperText && (
            <p className="mt-3 text-xs text-[#64748B]">{current.helperText}</p>
          )}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {current.options.map((opt) => {
              const isSelected = chosenOptionId === opt.id;
              const isRight = opt.id === current.correctOptionId;

              let cardClass =
                'border-[#E2E6E5] bg-white text-[#0F172A] hover:border-[#0F6A5B]/60 hover:bg-[#FBFDFC]';
              if (isAnswered) {
                if (isRight) {
                  cardClass = 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]';
                } else if (isSelected && !isRight) {
                  cardClass = 'border-[#B42318] bg-[#FEF3F2] text-[#B42318]';
                } else {
                  cardClass = 'border-[#E2E6E5] bg-[#F8FAFA] text-[#64748B]';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleChoose(opt.id)}
                  className={`flex min-h-[60px] cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors disabled:cursor-default ${cardClass}`}
                >
                  <span
                    dir={opt.isArabic ? 'rtl' : 'ltr'}
                    lang={opt.isArabic ? 'ar' : undefined}
                    className={
                      opt.isArabic
                        ? 'font-arabic w-full text-center text-3xl font-semibold'
                        : 'text-sm font-semibold'
                    }
                  >
                    {opt.isArabic
                      ? formatArabicDisplay(opt.label, mode === 'letter-form' ? true : showHarakat)
                      : opt.label}
                  </span>
                  {isAnswered && isRight && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F6A5B]" aria-hidden="true" />
                  )}
                  {isAnswered && isSelected && !isRight && (
                    <AlertCircle className="h-4 w-4 shrink-0 text-[#B42318]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div
              className={`mt-6 rounded-xl border p-4 ${
                isCorrect
                  ? 'border-[#0F6A5B]/30 bg-[#EBF4F2]'
                  : 'border-[#B42318]/30 bg-[#FEF3F2]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                    isCorrect ? 'text-[#0F6A5B]' : 'text-[#B42318]'
                  }`}
                >
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      To‘g‘ri javob
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4" aria-hidden="true" />
                      Noto‘g‘ri javob
                    </>
                  )}
                </p>
                {current.explanationArabic && (
                  <button
                    type="button"
                    onClick={() => onSpeak(current.explanationArabic!)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#0F172A] hover:text-[#0F6A5B]"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Tinglash
                  </button>
                )}
              </div>

              <p className="mt-1.5 text-sm text-[#0F172A]">{current.explanationUz}</p>
              {current.explanationArabic && (
                <p className="mt-1 text-xs text-[#475569]">
                  <span dir="rtl" lang="ar" className="font-arabic text-base text-[#0F172A]">
                    {current.explanationArabic}
                  </span>{' '}
                  {current.explanationTranslit ? `· ${current.explanationTranslit}` : ''}
                </p>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F6A5B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0B5549]"
                >
                  {currentIndex + 1 >= questions.length ? 'Natijani ko‘rish' : 'Keyingi savol'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  if (phase === 'result') {
    const percent = Math.round((score / questions.length) * 100);
    const verdict =
      percent >= 85
        ? 'Ajoyib natija! Bu mavzuni juda yaxshi o‘zlashtiribsiz.'
        : percent >= 60
        ? 'Yaxshi natija! Yana bir marta takrorlasangiz yanada mustahkamlanadi.'
        : 'Boshlanishi yaxshi! Kartochkalarni bir qator ko‘rib chiqib qayta urinib ko‘ring.';

    return (
      <section className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-[#E2E6E5] bg-white p-8 text-center">
          <p className="text-xs font-semibold text-[#0F6A5B]">{activeLessonLabel}</p>
          <h2 className="mt-2 text-4xl font-bold text-[#0F172A] tabular-nums">
            {score} / {questions.length}
          </h2>
          <p className="mt-1 text-sm font-semibold text-[#475569] tabular-nums">
            {percent}% aniqlik
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[#475569]">{verdict}</p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={startQuiz}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F6A5B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B5549]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Qayta yechish
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="cursor-pointer rounded-lg border border-[#E2E6E5] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#F6F8F7]"
            >
              Boshqa test tanlash
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="border-b border-[#E2E6E5] pb-6">
        <p className="text-xs font-semibold text-[#0F6A5B] tabular-nums">
          Bilimni tekshirish · {questionCount} ta savol · {dictionaryEntries.length} ta so‘z bazasi
        </p>
        <h1 className="headline-balance mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          Interaktiv test maydoni
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#475569]">
          Mashq turini va darsni tanlab, darhol bilimingizni sinab ko‘ring. Barcha natijalar
          shu qurilmada saqlanadi.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div>
            <h2 className="text-sm font-bold text-[#0F172A]">1. Test turini tanlang</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {MODE_LABELS.map((item) => {
                const active = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? 'border-[#0F6A5B] bg-[#EBF4F2]'
                        : 'border-[#E2E6E5] bg-white hover:border-[#0F6A5B]/50'
                    }`}
                  >
                    <p
                      className={`text-sm font-bold ${
                        active ? 'text-[#0F6A5B]' : 'text-[#0F172A]'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">{item.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {mode !== 'letter-form' && (
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">2. Darsni tanlang</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedLessonId('dictionary')}
                  className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    selectedLessonId === 'dictionary'
                      ? 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]'
                      : 'border-[#E2E6E5] bg-white text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  To‘liq lug‘at ({dictionaryEntries.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedLessonId('all')}
                  className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedLessonId === 'all'
                      ? 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]'
                      : 'border-[#E2E6E5] bg-white text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Barcha darslar
                </button>
                {lessons.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setSelectedLessonId(l.id)}
                    className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      selectedLessonId === l.id
                        ? 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]'
                        : 'border-[#E2E6E5] bg-white text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {l.order}. {l.title}
                    {l.cefr && (
                      <span className="ml-1.5 opacity-75">{l.cefr}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E6E5] bg-white px-4 py-3.5">
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">Savollar soni</p>
              <p className="text-xs text-[#64748B]">Qisqa yoki chuqurroq test tanlang.</p>
            </div>
            <div className="inline-flex items-center rounded-lg bg-[#EAEFED] p-1">
              {[8, 10, 15, 20].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setQuestionCount(num)}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors tabular-nums ${
                    questionCount === num
                      ? 'bg-white text-[#0F6A5B] shadow-xs'
                      : 'text-[#475569]'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {mode !== 'letter-form' && mode !== 'listening' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E6E5] bg-white px-4 py-3.5">
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">Harakatlar holati</p>
                <p className="text-xs text-[#64748B]">
                  Qiyinroq mashq uchun harakatlarni o‘chirishingiz mumkin.
                </p>
              </div>
              <div className="inline-flex items-center rounded-lg bg-[#EAEFED] p-1">
                <button
                  type="button"
                  onClick={() => onToggleHarakat(true)}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    showHarakat ? 'bg-white text-[#0F6A5B] shadow-xs' : 'text-[#475569]'
                  }`}
                >
                  Harakatli
                </button>
                <button
                  type="button"
                  onClick={() => onToggleHarakat(false)}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    !showHarakat ? 'bg-white text-[#0F6A5B] shadow-xs' : 'text-[#475569]'
                  }`}
                >
                  Harakatsiz
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={startQuiz}
            className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-lg bg-[#0F6A5B] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B5549]"
          >
            Testni boshlash
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Recent Attempts History */}
        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-[#E2E6E5] bg-white p-6">
            <h2 className="text-sm font-bold text-[#0F172A]">So‘nggi natijalar</h2>
            {quizHistory.length === 0 ? (
              <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                Hali birorta test yechilmagan. Ilk testni yakunlaganingizda natijangiz shu
                yerda saqlanadi.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[#E2E6E5]">
                {quizHistory.slice(0, 6).map((item) => {
                  const pct = Math.round((item.score / item.total) * 100);
                  const modeTitle =
                    MODE_LABELS.find((m) => m.id === item.mode)?.title ?? item.mode;
                  const formattedDate = new Date(item.dateIso).toLocaleDateString('uz-UZ', {
                    day: '2-digit',
                    month: 'short',
                  });

                  return (
                    <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0F172A]">
                          {item.lessonTitle}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {modeTitle} · {formattedDate}
                        </p>
                      </div>
                      <div className="text-right tabular-nums shrink-0">
                        <p className="text-sm font-bold text-[#0F6A5B]">
                          {item.score}/{item.total}
                        </p>
                        <p className="text-[11px] text-[#64748B]">{pct}%</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
