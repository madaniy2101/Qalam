import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BookText,
  GraduationCap,
  Instagram,
  Languages,
  Library,
  Repeat,
  Sparkles,
  Target,
} from 'lucide-react';
import { MABDAUL_EROB_LESSONS } from '../data/mabdaulErob';
import { AppTab, Lesson, UserProgress } from '../types';
import { PracticeMeta } from '../utils/practiceStorage';
import { PracticeToolId } from './PracticeHubView';
import { PWAInstallButton } from './PWAInstallButton';
import { FeedbackSection } from './FeedbackSection';
import { UsageStatsCard } from './UsageStatsCard';

interface HomeViewProps {
  lessons: Lesson[];
  dictionaryCount: number;
  progress: UserProgress;
  practiceMeta: PracticeMeta;
  onOpenLessons: (mode: 'main' | 'books') => void;
  onOpenPractice: (tool: PracticeToolId) => void;
  onSelectTab: (tab: AppTab) => void;
  onStartQuickQuiz: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/arabic_books_hero_1798034660194.jpg';

export function HomeView({
  lessons,
  dictionaryCount,
  progress,
  practiceMeta,
  onOpenLessons,
  onOpenPractice,
  onSelectTab,
  onStartQuickQuiz,
}: HomeViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const totalWords = lessons.reduce((sum, l) => sum + l.words.length, 0);
  const masteredCount = progress.masteredWordIds.length;
  const completedCount = lessons.filter((l) =>
    progress.completedLessonIds.includes(l.id)
  ).length;

  const dueSrsCount = Object.values(practiceMeta.srsMap).filter(
    (s) => s.dueDateMs <= Date.now()
  ).length;
  const dailyPct = Math.min(
    100,
    Math.round((practiceMeta.todayCount / Math.max(1, practiceMeta.dailyGoal)) * 100)
  );

  const quickLinks = [
    {
      id: 'lessons-main',
      title: `Darslar (${lessons.length})`,
      desc: 'A1 dan C1 gacha bosqichli darslar, kartochkalar va misol gaplar.',
      icon: GraduationCap,
      action: () => onOpenLessons('main'),
    },
    {
      id: 'practice-hub',
      title: 'Mashqlar (8 bo‘lim)',
      desc: 'Aqlli takror (SRS), ildiz va sarf, e’rob, tashkil, daraja testi, Qur’oniy so‘zlar va yozish.',
      icon: Repeat,
      action: () => onOpenPractice('srs'),
    },
    {
      id: 'lessons-books',
      title: `Mabdaul-e’rob (${MABDAUL_EROB_LESSONS.length})`,
      desc: 'Kitob sahifalari, arabcha tarkib (e’rob) va PDF yuklab olish.',
      icon: BookOpen,
      action: () => onOpenLessons('books'),
    },
    {
      id: 'letters',
      title: 'Harflar va mahrajlar (28)',
      desc: 'Harflarning 4 shakli, ulanish mashqi va mahraj chizmalari.',
      icon: Sparkles,
      action: () => onSelectTab('letters'),
    },
    {
      id: 'reading',
      title: "O‘qish matnlari",
      desc: 'Harakatli va harakatsiz qisqa matnlar hamda so‘zma-so‘z tarjima.',
      icon: BookText,
      action: () => onSelectTab('reading'),
    },
    {
      id: 'dictionary',
      title: `Lug‘at (${dictionaryCount})`,
      desc: 'Qidiruv, xatcho‘plar va shaxsiy so‘zlar zaxirasi.',
      icon: Library,
      action: () => onSelectTab('dictionary'),
    },
    {
      id: 'translate',
      title: 'Tarjima',
      desc: 'Arabcha–o‘zbekcha va o‘zbekcha–arabcha tezkor tarjima.',
      icon: Languages,
      action: () => onSelectTab('translate'),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Editorial Hero Split */}
      <section className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-xs font-semibold text-[#0F6A5B]">
            Arab tili amaliyot platformasi · A1–C1 bosqichli darslar
          </p>
          <h1 className="headline-balance mt-3 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-5xl sm:leading-[1.12]">
            Arab tilini tizimli mashq qiling va so‘z boyligingizni oshiring
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#475569]">
            Boshlang‘ich A1 dan mukammal C1 gacha bo‘lgan darslar, Mabdaul-e’rob
            kitobi, harflar mahraji, o‘qish matnlari va testlar bitta qulay
            ilova ichida.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenLessons('main')}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#0F6A5B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B5549] whitespace-nowrap shrink-0"
            >
              Darslarni boshlash
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onOpenLessons('books')}
              className="cursor-pointer py-2 text-sm font-semibold text-[#0F6A5B] underline decoration-[#0F6A5B]/35 underline-offset-4 transition-colors hover:decoration-[#0F6A5B] whitespace-nowrap shrink-0"
            >
              Mabdaul-e’rob ({MABDAUL_EROB_LESSONS.length} dars)
            </button>
            <button
              type="button"
              onClick={onStartQuickQuiz}
              className="cursor-pointer py-2 text-sm font-semibold text-[#0F172A] underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:decoration-[#0F6A5B] whitespace-nowrap shrink-0"
            >
              Tezkor test
            </button>
            <button
              type="button"
              onClick={() => onOpenPractice('placement')}
              className="cursor-pointer rounded-lg border border-[#0F6A5B]/35 bg-[#EBF4F2] px-4 py-2 text-sm font-semibold text-[#0F6A5B] transition-colors hover:bg-[#DCECE9] whitespace-nowrap shrink-0"
            >
              Darajani aniqlash
            </button>
            <PWAInstallButton variant="inline" />
          </div>

          <div className="mt-8 grid grid-cols-3 gap-6 border-t border-[#E2E6E5] pt-6 sm:max-w-lg">
            <div>
              <p className="text-2xl font-bold text-[#0F172A] tabular-nums">
                {completedCount}/{lessons.length}
              </p>
              <p className="mt-0.5 text-xs text-[#64748B]">Dars yakunlandi</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0F172A] tabular-nums">
                {masteredCount}/{totalWords}
              </p>
              <p className="mt-0.5 text-xs text-[#64748B]">So‘z yodlandi</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0F172A] tabular-nums">
                {progress.streakCount} kun
              </p>
              <p className="mt-0.5 text-xs text-[#64748B]">Ketma-ket mashq</p>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E2E6E5] bg-[#EAEFED] lg:col-span-5">
          {!heroImgFailed ? (
            <img
              src={HERO_IMAGE_PATH}
              alt="Lavh ustida ochilgan arabcha mumtoz kitob, qamish qalam va naqshli shariy kitoblar"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-64 w-full object-cover sm:h-80 lg:h-full"
            />
          ) : (
            <div className="flex h-64 flex-col items-center justify-center bg-gradient-to-br from-[#EBF4F2] to-[#DCE7E4] p-8 text-center lg:h-full">
              <BookOpen className="h-10 w-10 text-[#0F6A5B]" aria-hidden="true" />
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic mt-4 text-4xl font-semibold text-[#0F172A]"
              >
                الْعِلْمُ نُورٌ
              </p>
              <p className="mt-2 text-sm text-[#475569]">Ilm — nurdir</p>
            </div>
          )}
        </div>
      </section>

      {/* Daily Goal & Quick Practice Strip */}
      <section className="mt-10 rounded-2xl border border-[#E2E6E5] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF4F2] text-[#0F6A5B]">
              <Target className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Kunlik maqsad:{' '}
                <span className="tabular-nums text-[#0F6A5B]">
                  {practiceMeta.todayCount} / {practiceMeta.dailyGoal}
                </span>
              </h2>
              <p className="text-xs text-[#64748B]">
                {dueSrsCount > 0
                  ? `Bugun ${dueSrsCount} ta takrorlash kutilmoqda`
                  : 'Aqlli takror (SRS) bilan har kuni mustahkamlang'}
                {practiceMeta.wrongWordIds.length > 0
                  ? ` · ${practiceMeta.wrongWordIds.length} ta xato so‘z`
                  : ''}
                {practiceMeta.placementLevel
                  ? ` · Darajangiz: ${practiceMeta.placementLevel}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenPractice('srs')}
              className="cursor-pointer rounded-lg bg-[#0F6A5B] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B5549] whitespace-nowrap shrink-0"
            >
              Aqlli takror
            </button>
            <button
              type="button"
              onClick={() => onOpenPractice('roots')}
              className="cursor-pointer rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B] whitespace-nowrap shrink-0"
            >
              Ildiz xaritasi
            </button>
            <button
              type="button"
              onClick={() => onOpenPractice('quran')}
              className="cursor-pointer rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B] whitespace-nowrap shrink-0"
            >
              Qur’oniy so‘zlar
            </button>
            <button
              type="button"
              onClick={() => onOpenPractice('canvas')}
              className="cursor-pointer rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B] whitespace-nowrap shrink-0"
            >
              Yozish
            </button>
          </div>
        </div>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#EAEFED]">
          <div
            className="h-full rounded-full bg-[#0F6A5B] transition-all duration-300"
            style={{ width: `${dailyPct}%` }}
          />
        </div>
      </section>

      {/* Quick Section Directory */}
      <section className="mt-10 border-t border-[#E2E6E5] pt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
              Bo‘limlar
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Kerakli bo‘limni tanlab to‘g‘ridan-to‘g‘ri mashqni boshlang.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="group flex cursor-pointer flex-col items-start rounded-xl border border-[#E2E6E5] bg-white p-5 text-left transition-colors hover:border-[#0F6A5B]/60"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EBF4F2] text-[#0F6A5B]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-base font-semibold text-[#0F172A] group-hover:text-[#0F6A5B]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                  {item.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Community Links */}
      <section className="mt-10 rounded-2xl border border-[#E2E6E5] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Instagram sahifalarimiz
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Foydali arab tili darslari, yangi iboralar va yangiliklarni kuzatib boring.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://www.instagram.com/uluvmun/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B]"
            >
              <Instagram className="h-4 w-4 text-[#0F6A5B]" aria-hidden="true" />
              <span>@uluvmun</span>
            </a>
            <a
              href="https://www.instagram.com/attarjamat/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B]"
            >
              <Instagram className="h-4 w-4 text-[#0F6A5B]" aria-hidden="true" />
              <span>@attarjamat</span>
            </a>
          </div>
        </div>
      </section>

      {/* Live Anonymous Usage Stats (Firebase Firestore) */}
      <UsageStatsCard />

      {/* Public Feedback & Comments (Firebase Firestore) */}
      <FeedbackSection embedded />
    </div>
  );
}
