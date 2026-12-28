import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  Loader2,
  Plus,
  RotateCw,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { CefrLevel, Lesson, UserProgress, VocabWord } from '../types';
import {
  cacheTextsAudio,
  formatArabicDisplay,
  getCachedAudioCount,
} from '../utils/arabic';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { BookLessonsView } from './BookLessonsView';
import { MABDAUL_EROB_LESSONS } from '../data/mabdaulErob';

interface LessonsViewProps {
  lessons: Lesson[];
  progress: UserProgress;
  showHarakat: boolean;
  initialSectionMode?: 'main' | 'books';
  initialCefr?: 'all' | CefrLevel;
  modeTrigger?: number;
  onToggleHarakat: (value: boolean) => void;
  onToggleMastered: (wordId: string) => void;
  onToggleLessonComplete: (lessonId: string) => void;
  onAddCustomLesson: (lesson: Lesson) => void;
  onDeleteCustomLesson: (lessonId: string) => void;
  onStartLessonQuiz: (lessonId: string) => void;
  onSpeak: (text: string) => void;
}

const CEFR_META: Record<
  CefrLevel,
  { label: string; desc: string }
> = {
  A1: {
    label: "A1 · Boshlang'ich",
    desc: 'Salomlashish, oila, raqamlar, taom va eng asosiy kundalik so‘zlar.',
  },
  A2: {
    label: 'A2 · Asosiy',
    desc: 'Vaqt, uy, ranglar, shifokor, texnologiya va kundalik fe’llar.',
  },
  B1: {
    label: "B1 · O'rta",
    desc: 'Ish va muzokara, madaniyat, fikr asoslash hamda II–X yasama fe’l boblari.',
  },
  B2: {
    label: 'B2 · Yuqori',
    desc: 'Matbuot va axborot tili, iqtisodiyot, qonun-huquq hamda ilmiy tadqiqot lug‘ati.',
  },
  C1: {
    label: 'C1 · Mukammal',
    desc: 'Balog‘at ilmi, mumtoz va shariy matnlar, falsafa hamda yuksak idiomalar.',
  },
};

const CEFR_ORDER: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

export function LessonsView({
  lessons,
  progress,
  showHarakat,
  initialSectionMode = 'main',
  initialCefr = 'all',
  modeTrigger = 0,
  onToggleHarakat,
  onToggleMastered,
  onToggleLessonComplete,
  onAddCustomLesson,
  onDeleteCustomLesson,
  onStartLessonQuiz,
  onSpeak,
}: LessonsViewProps) {
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [sectionMode, setSectionMode] = useState<'main' | 'books'>(initialSectionMode);
  const [selectedCefr, setSelectedCefr] = useState<'all' | CefrLevel>(initialCefr);
  const [studyMode, setStudyMode] = useState<'cards' | 'list'>('cards');
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [cachedAudioCount, setCachedAudioCount] = useState(0);
  const [audioDownloadState, setAudioDownloadState] = useState<{
    active: boolean;
    done: number;
    total: number;
  }>({ active: false, done: 0, total: 0 });
  const isOnline = useOnlineStatus();

  useEffect(() => {
    setSectionMode(initialSectionMode);
    setSelectedCefr(initialCefr);
    setSelectedLessonId(null);
  }, [initialSectionMode, initialCefr, modeTrigger]);

  const selectedLesson = lessons.find((l) => l.id === selectedLessonId) ?? null;

  useEffect(() => {
    if (!selectedLesson) {
      setCachedAudioCount(0);
      return;
    }
    let cancelled = false;
    const words = selectedLesson.words.map((w) => w.arabic);
    void getCachedAudioCount(words).then((count) => {
      if (!cancelled) {
        setCachedAudioCount(count);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selectedLesson]);

  const handleDownloadLessonAudio = async () => {
    if (!selectedLesson || audioDownloadState.active || !isOnline) return;
    const words = selectedLesson.words.map((w) => w.arabic);
    setAudioDownloadState({ active: true, done: 0, total: words.length });
    const result = await cacheTextsAudio(words, (done, total) => {
      setAudioDownloadState({ active: true, done, total });
    });
    setCachedAudioCount(result.saved);
    setAudioDownloadState({ active: false, done: result.saved, total: result.total });
  };

  const totalWords = lessons.reduce((sum, l) => sum + l.words.length, 0);
  const masteredCount = progress.masteredWordIds.length;
  const completedCount = lessons.filter((l) =>
    progress.completedLessonIds.includes(l.id)
  ).length;

  const handleOpenLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setCardIndex(0);
    setIsFlipped(false);
    setStudyMode('cards');
  };

  const handleNextCard = useCallback(() => {
    if (!selectedLesson) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % selectedLesson.words.length);
  }, [selectedLesson]);

  const handlePrevCard = useCallback(() => {
    if (!selectedLesson) return;
    setIsFlipped(false);
    setCardIndex((prev) =>
      prev === 0 ? selectedLesson.words.length - 1 : prev - 1
    );
  }, [selectedLesson]);

  useEffect(() => {
    if (!selectedLesson || studyMode !== 'cards') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (event.key === 'ArrowRight') {
        handleNextCard();
      } else if (event.key === 'ArrowLeft') {
        handlePrevCard();
      } else if (event.key === ' ') {
        event.preventDefault();
        setIsFlipped((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedLesson, studyMode, handleNextCard, handlePrevCard]);

  if (selectedLesson) {
    const activeWord = selectedLesson.words[cardIndex] ?? selectedLesson.words[0];
    const lessonMasteredCount = selectedLesson.words.filter((w) =>
      progress.masteredWordIds.includes(w.id)
    ).length;
    const isLessonCompleted = progress.completedLessonIds.includes(selectedLesson.id);
    const isCurrentMastered = activeWord
      ? progress.masteredWordIds.includes(activeWord.id)
      : false;

    return (
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setSelectedLessonId(null)}
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#475569] transition-colors hover:text-[#0F172A] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Barcha darslarga qaytish
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleDownloadLessonAudio()}
              disabled={
                audioDownloadState.active ||
                !isOnline ||
                cachedAudioCount >= selectedLesson.words.length
              }
              title={
                !isOnline
                  ? "Internetga ulanganda dars ovozlarini saqlashingiz mumkin"
                  : "Darsdagi barcha so'zlar talaffuzini oflayn saqlash"
              }
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums disabled:cursor-default ${
                cachedAudioCount >= selectedLesson.words.length
                  ? 'border-[#0F6A5B]/30 bg-[#ECFDF5] text-[#0F6A5B]'
                  : 'border-[#E2E6E5] bg-white text-[#0F172A] hover:border-[#0F6A5B]/40 hover:text-[#0F6A5B] disabled:opacity-60'
              }`}
            >
              {audioDownloadState.active ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saqlanmoqda {audioDownloadState.done}/{audioDownloadState.total}
                </>
              ) : cachedAudioCount >= selectedLesson.words.length ? (
                <>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Oflayn audio tayyor
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Ovozni saqlash ({cachedAudioCount}/{selectedLesson.words.length})
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onStartLessonQuiz(selectedLesson.id)}
              className="cursor-pointer rounded-lg bg-[#0F6A5B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0B5549] whitespace-nowrap shrink-0"
            >
              Shu darsdan test
            </button>
            <button
              type="button"
              onClick={() => onToggleLessonComplete(selectedLesson.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isLessonCompleted
                  ? 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]'
                  : 'border-[#E2E6E5] bg-white text-[#0F172A] hover:bg-[#F6F8F7]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {isLessonCompleted ? 'Yakunlangan' : 'Yakunlandi deb belgilash'}
            </button>
          </div>
        </div>

        <div className="border-b border-[#E2E6E5] pb-6">
          <p className="text-xs font-medium text-[#64748B]">
            {selectedLesson.order}-dars · {selectedLesson.cefr ? `${selectedLesson.cefr} · ` : ''}
            {selectedLesson.level} · {lessonMasteredCount}/
            {selectedLesson.words.length} so‘z o‘zlashtirildi
          </p>
          <h1 className="headline-balance mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            {selectedLesson.order}. {selectedLesson.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#475569] sm:text-base">
            {selectedLesson.subtitle}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center rounded-lg bg-[#EAEFED] p-1">
              <button
                type="button"
                onClick={() => setStudyMode('cards')}
                className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  studyMode === 'cards'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Kartochkalar
              </button>
              <button
                type="button"
                onClick={() => setStudyMode('list')}
                className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  studyMode === 'list'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Lug‘at ro‘yxati
              </button>
            </div>

            <div className="inline-flex items-center rounded-lg bg-[#EAEFED] p-1">
              <button
                type="button"
                onClick={() => onToggleHarakat(true)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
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
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  !showHarakat
                    ? 'bg-white text-[#0F6A5B] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Harakatsiz
              </button>
            </div>
          </div>
        </div>

        {studyMode === 'cards' && activeWord ? (
          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between text-xs font-medium text-[#64748B] tabular-nums">
              <span>
                Kartochka {cardIndex + 1} / {selectedLesson.words.length}
              </span>
              <span>Aylantirish uchun bosing yoki Bo‘sh joy tugmasidan foydalaning</span>
            </div>

            <div className="flip-stage mx-auto max-w-2xl">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setIsFlipped((prev) => !prev)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setIsFlipped((prev) => !prev);
                }}
                aria-label="Kartochkani aylantirish"
                className={`flip-card w-full cursor-pointer ${
                  isFlipped ? 'is-flipped' : ''
                }`}
              >
                {/* Front face */}
                <div className="flip-face flip-front flex min-h-[300px] flex-col justify-between gap-4 rounded-2xl border border-[#E2E6E5] bg-white p-5 sm:min-h-[330px] sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#64748B]">
                      {activeWord.partOfSpeech}
                      {activeWord.root ? ` · Ildiz: ${activeWord.root}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSpeak(activeWord.arabic);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E6E5] px-3 py-1.5 text-xs font-semibold text-[#0F6A5B] transition-colors hover:bg-[#EBF4F2] whitespace-nowrap shrink-0"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Tinglash
                    </button>
                  </div>

                  <div className="my-4 min-w-0 text-center">
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic break-words text-4xl font-semibold leading-relaxed text-[#0F172A] sm:text-5xl"
                    >
                      {formatArabicDisplay(activeWord.arabic, showHarakat)}
                    </p>
                    {showHarakat && (
                      <p className="mt-3 break-words text-sm text-[#64748B]">
                        {activeWord.translit}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#64748B]">
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Tarjima va misol gapni ko‘rish
                  </div>
                </div>

                {/* Back face */}
                <div className="flip-face flip-back flex min-h-[300px] flex-col justify-between gap-4 rounded-2xl border border-[#0F6A5B]/30 bg-[#FBFDFC] p-5 sm:min-h-[330px] sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0F6A5B]">
                      O‘zbekcha ma’nosi
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSpeak(activeWord.exampleArabic);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E6E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F6A5B] transition-colors hover:bg-[#EBF4F2] whitespace-nowrap shrink-0"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Misolni tinglash
                    </button>
                  </div>

                  <div className="my-2 min-w-0 text-center">
                    <p className="break-words text-xl font-bold leading-snug text-[#0F172A] sm:text-3xl">
                      {activeWord.uzbek}
                    </p>
                    <p className="mt-1.5 break-words text-sm text-[#475569]">
                      {activeWord.translit}
                    </p>

                    <div className="mt-5 border-t border-[#E2E6E5] pt-4">
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic break-words text-xl leading-[2.0] text-[#0F172A] sm:text-2xl sm:leading-[2.0]"
                      >
                        {formatArabicDisplay(activeWord.exampleArabic, showHarakat)}
                      </p>
                      <p className="mt-2 break-words text-xs leading-relaxed text-[#64748B]">
                        {activeWord.exampleTranslit}
                      </p>
                      <p className="mt-1.5 break-words text-sm font-medium leading-relaxed text-[#475569]">
                        {activeWord.exampleUzbek}
                      </p>
                    </div>
                  </div>

                  <div className="text-center text-xs font-medium text-[#64748B]">
                    Old tomoniga qaytish uchun bosing
                  </div>
                </div>
              </div>
            </div>

            <div className="mx-auto mt-6 grid max-w-2xl grid-cols-2 gap-3 sm:flex sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handlePrevCard}
                className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E2E6E5] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F6F8F7] whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Oldingi
              </button>

              <button
                type="button"
                onClick={() => onToggleMastered(activeWord.id)}
                className={`order-last col-span-2 inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap sm:order-none sm:w-auto sm:shrink-0 ${
                  isCurrentMastered
                    ? 'bg-[#0F6A5B] text-white hover:bg-[#0B5549]'
                    : 'border border-[#0F6A5B] bg-white text-[#0F6A5B] hover:bg-[#EBF4F2]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {isCurrentMastered ? 'O‘rgandim (bekor qilish)' : 'O‘rgandim deb belgilash'}
              </button>

              <button
                type="button"
                onClick={handleNextCard}
                className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E2E6E5] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F6F8F7] whitespace-nowrap shrink-0"
              >
                Keyingi
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-xl border border-[#E2E6E5] bg-white">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E2E6E5] bg-[#F8FAFA] text-xs font-semibold text-[#475569]">
                  <th className="px-4 py-3">Arabcha</th>
                  <th className="px-4 py-3">O‘qilishi</th>
                  <th className="px-4 py-3">O‘zbekcha</th>
                  <th className="px-4 py-3">Ildiz</th>
                  <th className="px-4 py-3 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6E5]">
                {selectedLesson.words.map((word) => {
                  const mastered = progress.masteredWordIds.includes(word.id);
                  return (
                    <tr key={word.id} className="hover:bg-[#F8FAFA]">
                      <td className="px-4 py-3.5">
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-arabic inline-block text-2xl font-semibold text-[#0F172A]"
                        >
                          {formatArabicDisplay(word.arabic, showHarakat)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-[#475569]">{word.translit}</td>
                      <td className="px-4 py-3.5 text-sm font-medium text-[#0F172A]">
                        {word.uzbek}
                      </td>
                      <td className="px-4 py-3.5">
                        <span dir="rtl" lang="ar" className="font-arabic text-base text-[#475569]">
                          {word.root || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSpeak(word.arabic)}
                            aria-label={`${word.uzbek} talaffuzini tinglash`}
                            className="cursor-pointer rounded-md p-2 text-[#475569] transition-colors hover:bg-[#EBF4F2] hover:text-[#0F6A5B]"
                          >
                            <Volume2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleMastered(word.id)}
                            className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                              mastered
                                ? 'bg-[#EBF4F2] text-[#0F6A5B]'
                                : 'text-[#64748B] hover:bg-[#F1F5F4] hover:text-[#0F172A]'
                            }`}
                          >
                            {mastered ? 'O‘rganilgan' : 'Belgilash'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Segmented switch: Main lessons | Books (Mabdaul-e’rob 1) */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Dars turlari"
          className="inline-flex rounded-xl border border-[#E2E6E5] bg-white p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={sectionMode === 'main'}
            onClick={() => setSectionMode('main')}
            className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              sectionMode === 'main'
                ? 'bg-[#0F6A5B] text-white'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Asosiy darslar ({lessons.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sectionMode === 'books'}
            onClick={() => setSectionMode('books')}
            className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              sectionMode === 'books'
                ? 'bg-[#0F6A5B] text-white'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Kitoblar (Mabdaul-e’rob · {MABDAUL_EROB_LESSONS.length})
          </button>
        </div>
      </div>

      {sectionMode === 'books' ? (
        <BookLessonsView
          completedLessonIds={progress.completedLessonIds}
          showHarakat={showHarakat}
          onToggleHarakat={onToggleHarakat}
          onToggleLessonComplete={onToggleLessonComplete}
          onSpeak={onSpeak}
        />
      ) : (
        <>
          {/* Clean Curriculum Section (non-lesson items moved to Asosiy) */}
          <section>
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E6E5] pb-5">
              <div>
                <p className="text-xs font-semibold text-[#0F6A5B]">
                  A1–C1 bosqichli darslar · {completedCount}/{lessons.length} yakunlandi · {masteredCount}/{totalWords} so‘z
                </p>
                <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                  Darslar to‘plami
                </h1>
                <p className="mt-1 text-sm text-[#475569]">
                  A1 dan C1 gacha o‘zingizga mos darajani tanlab, kartochka va test bilan mashq qiling.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E6E5] bg-white px-3.5 py-2 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B] hover:text-[#0F6A5B] whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Dars qo‘shish
              </button>
            </div>

        {/* CEFR Level Filter (A1 – C1) */}
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCefr('all')}
              className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedCefr === 'all'
                  ? 'border-[#0F6A5B] bg-[#0F6A5B] text-white'
                  : 'border-[#E2E6E5] bg-white text-[#475569] hover:border-[#0F6A5B]/40 hover:text-[#0F172A]'
              }`}
            >
              Barchasi ({lessons.length})
            </button>
            {CEFR_ORDER.map((lvl) => {
              const count = lessons.filter((l) => (l.cefr ?? 'A1') === lvl).length;
              const active = selectedCefr === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedCefr(lvl)}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#0F6A5B] bg-[#0F6A5B] text-white'
                      : 'border-[#E2E6E5] bg-white text-[#475569] hover:border-[#0F6A5B]/40 hover:text-[#0F172A]'
                  }`}
                >
                  {lvl} ({count})
                </button>
              );
            })}
          </div>

          {selectedCefr !== 'all' && (
            <div className="rounded-xl border border-[#0F6A5B]/20 bg-[#0F6A5B]/[0.04] px-4 py-2.5 text-xs leading-relaxed text-[#334155]">
              <span className="font-semibold text-[#0F6A5B]">
                {CEFR_META[selectedCefr].label}:
              </span>{' '}
              {CEFR_META[selectedCefr].desc}
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {lessons
            .filter((lesson) => selectedCefr === 'all' || (lesson.cefr ?? 'A1') === selectedCefr)
            .map((lesson) => {
            const mastered = lesson.words.filter((w) =>
              progress.masteredWordIds.includes(w.id)
            ).length;
            const isCompleted = progress.completedLessonIds.includes(lesson.id);
            const pct =
              lesson.words.length > 0
                ? Math.round((mastered / lesson.words.length) * 100)
                : 0;
            const isStrong = lesson.cefr === 'B2' || lesson.cefr === 'C1';

            return (
              <div
                key={lesson.id}
                className="group flex flex-col justify-between rounded-xl border border-[#E2E6E5] bg-white p-5 transition-colors hover:border-[#0F6A5B]/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                    <span className="flex items-center gap-1.5">
                      {lesson.cefr && (
                        <strong
                          className={`font-bold ${
                            isStrong ? 'text-[#0F6A5B]' : 'text-[#334155]'
                          }`}
                        >
                          {lesson.cefr}
                        </strong>
                      )}
                      {lesson.cefr && <span aria-hidden="true">·</span>}
                      <span>
                        {lesson.level} · {lesson.words.length} so‘z
                      </span>
                    </span>
                    {lesson.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomLesson(lesson.id)}
                        aria-label={`${lesson.title} darsini o'chirish`}
                        className="cursor-pointer rounded p-1 text-[#64748B] hover:bg-[#FEF3F2] hover:text-[#B42318]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <h3 className="mt-2.5 text-lg font-semibold text-[#0F172A]">
                    {lesson.order}. {lesson.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                    {lesson.subtitle}
                  </p>

                  {/* Preview sample Arabic words */}
                  <div
                    dir="rtl"
                    lang="ar"
                    className="font-arabic mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xl text-[#0F172A]/85"
                  >
                    {lesson.words.slice(0, 3).map((w) => (
                      <span key={w.id}>{formatArabicDisplay(w.arabic, showHarakat)}</span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 border-t border-[#E2E6E5] pt-4">
                  <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums">
                    <span>
                      {isCompleted ? '✓ Yakunlangan' : `${mastered}/${lesson.words.length} o‘rganildi`}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EAEFED]">
                    <div
                      className="h-full rounded-full bg-[#0F6A5B] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenLesson(lesson.id)}
                      className="cursor-pointer text-sm font-semibold text-[#0F6A5B] hover:text-[#0B5549] whitespace-nowrap shrink-0"
                    >
                      Darsni ochish
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartLessonQuiz(lesson.id)}
                      className="cursor-pointer text-xs font-medium text-[#475569] hover:text-[#0F172A] whitespace-nowrap shrink-0"
                    >
                      Test yechish
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
        </>
      )}

      {showAddModal && (
        <AddLessonModal
          nextOrder={lessons.length + 1}
          onClose={() => setShowAddModal(false)}
          onSave={(lesson) => {
            onAddCustomLesson(lesson);
            setShowAddModal(false);
          }}
        />
      )}
    </div>
  );
}

interface AddLessonModalProps {
  nextOrder: number;
  onClose: () => void;
  onSave: (lesson: Lesson) => void;
}

function AddLessonModal({ nextOrder, onClose, onSave }: AddLessonModalProps) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [rows, setRows] = useState<
    { arabic: string; translit: string; uzbek: string; root: string }[]
  >([
    { arabic: '', translit: '', uzbek: '', root: '' },
    { arabic: '', translit: '', uzbek: '', root: '' },
  ]);
  const [error, setError] = useState('');

  const handleRowChange = (
    idx: number,
    field: 'arabic' | 'translit' | 'uzbek' | 'root',
    value: string
  ) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validWords: VocabWord[] = rows
      .filter((r) => r.arabic.trim() && r.uzbek.trim())
      .map((r, idx) => ({
        id: `custom-w-${Date.now()}-${idx}`,
        arabic: r.arabic.trim(),
        translit: r.translit.trim() || r.arabic.trim(),
        uzbek: r.uzbek.trim(),
        root: r.root.trim() || undefined,
        partOfSpeech: 'ism',
        exampleArabic: r.arabic.trim(),
        exampleTranslit: r.translit.trim() || '',
        exampleUzbek: r.uzbek.trim(),
      }));

    if (!title.trim()) {
      setError('Dars nomini kiriting.');
      return;
    }
    if (validWords.length === 0) {
      setError("Kamida bitta arabcha so'z va o'zbekcha tarjima kiriting.");
      return;
    }

    onSave({
      id: `custom-lesson-${Date.now()}`,
      order: nextOrder,
      title: title.trim(),
      subtitle: subtitle.trim() || "Shaxsiy mashq uchun qo'shilgan so'zlar.",
      level: "Boshlang'ich",
      durationLabel: `${Math.max(2, validWords.length)} daqiqa`,
      words: validWords,
      isCustom: true,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-lesson-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E2E6E5] bg-white p-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E6E5] pb-4">
          <div>
            <h2 id="add-lesson-title" className="text-lg font-bold text-[#0F172A]">
              Yangi dars qo‘shish
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Yangi dars uchun so‘zlarni kiriting — ular brauzeringizda saqlanadi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Oynani yopish"
            className="cursor-pointer rounded-lg p-1.5 text-[#475569] hover:bg-[#F6F8F7]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#475569]">
              Dars nomi
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Masalan: Ranglar va sifatlar"
              className="mt-1 w-full rounded-lg border border-[#E2E6E5] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569]">
              Qisqa izoh
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Obunachilar uchun qisqa tavsif"
              className="mt-1 w-full rounded-lg border border-[#E2E6E5] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
            />
          </div>

          <div className="space-y-3 border-t border-[#E2E6E5] pt-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#475569]">So‘zlar</p>
              <button
                type="button"
                onClick={() =>
                  setRows((prev) => [
                    ...prev,
                    { arabic: '', translit: '', uzbek: '', root: '' },
                  ])
                }
                className="cursor-pointer text-xs font-semibold text-[#0F6A5B] hover:text-[#0B5549]"
              >
                + Qator qo‘shish
              </button>
            </div>

            {rows.map((row, idx) => (
              <div key={idx} className="grid gap-2 sm:grid-cols-4">
                <input
                  dir="rtl"
                  lang="ar"
                  type="text"
                  value={row.arabic}
                  onChange={(e) => handleRowChange(idx, 'arabic', e.target.value)}
                  placeholder="عَرَبِيّ"
                  className="font-arabic rounded-lg border border-[#E2E6E5] px-3 py-2 text-base text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
                />
                <input
                  type="text"
                  value={row.translit}
                  onChange={(e) => handleRowChange(idx, 'translit', e.target.value)}
                  placeholder="O‘qilishi"
                  className="rounded-lg border border-[#E2E6E5] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
                />
                <input
                  type="text"
                  value={row.uzbek}
                  onChange={(e) => handleRowChange(idx, 'uzbek', e.target.value)}
                  placeholder="O‘zbekcha ma’no"
                  className="rounded-lg border border-[#E2E6E5] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
                />
                <input
                  dir="rtl"
                  lang="ar"
                  type="text"
                  value={row.root}
                  onChange={(e) => handleRowChange(idx, 'root', e.target.value)}
                  placeholder="Ildiz (ك ت ب)"
                  className="font-arabic rounded-lg border border-[#E2E6E5] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
                />
              </div>
            ))}
          </div>

          {error && <p className="text-xs font-semibold text-[#B42318]">{error}</p>}

          <div className="flex items-center justify-end gap-3 border-t border-[#E2E6E5] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-[#E2E6E5] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#F6F8F7]"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-[#0F6A5B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B5549]"
            >
              Saqlash
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
