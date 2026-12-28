import { useEffect, useMemo, useState } from 'react';
import { Instagram } from 'lucide-react';
import { ALL_LESSONS, buildWordDatabase } from './data/curriculum';
import { TopBar } from './components/TopBar';
import { HomeView } from './components/HomeView';
import { LessonsView } from './components/LessonsView';
import { LettersView } from './components/LettersView';
import { ReadingView } from './components/ReadingView';
import { DictionaryView } from './components/DictionaryView';
import { TranslateView } from './components/TranslateView';
import { QuizView } from './components/QuizView';
import { PracticeHubView, PracticeToolId } from './components/PracticeHubView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineBanner } from './components/OfflineBanner';
import { usePresenceTracker } from './hooks/usePresenceTracker';
import {
  AppTab,
  CefrLevel,
  DictionaryEntry,
  Lesson,
  QuizAttempt,
  TranslationResult,
  UserProgress,
} from './types';
import {
  bumpStreak,
  loadProgress,
  saveProgress,
  speakArabic,
  stripHarakat,
} from './utils/arabic';
import {
  computeNextSrsState,
  getTodayKey,
  loadPracticeMeta,
  PracticeMeta,
  savePracticeMeta,
  SrsRating,
} from './utils/practiceStorage';

export default function App() {
  usePresenceTracker();
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [lessonsMode, setLessonsMode] = useState<'main' | 'books'>('main');
  const [lessonsInitialCefr, setLessonsInitialCefr] = useState<'all' | CefrLevel>('all');
  const [lessonsModeTrigger, setLessonsModeTrigger] = useState(0);
  const [practiceTool, setPracticeTool] = useState<PracticeToolId>('srs');
  const [practiceToolTrigger, setPracticeToolTrigger] = useState(0);
  const [showHarakat, setShowHarakat] = useState(true);
  const [quizLessonId, setQuizLessonId] = useState<string | 'all' | 'dictionary'>('all');
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [practiceMeta, setPracticeMeta] = useState<PracticeMeta>(() => loadPracticeMeta());
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    savePracticeMeta(practiceMeta);
  }, [practiceMeta]);

  const allLessons = useMemo(
    () => [...ALL_LESSONS, ...progress.customLessons],
    [progress.customLessons]
  );

  const wordDatabase = useMemo(
    () => buildWordDatabase(allLessons, progress.customWords),
    [allLessons, progress.customWords]
  );

  const handleSpeak = async (text: string) => {
    const result = await speakArabic(text);
    if (result === 'error') {
      setAudioNotice(
        "Ovozni ijro etib bo'lmadi. Internet aloqasini yoki ovoz sozlamasini tekshiring."
      );
      window.setTimeout(() => setAudioNotice(null), 4500);
    }
  };

  const handleToggleMastered = (wordId: string) => {
    setProgress((prev) => {
      const exists = prev.masteredWordIds.includes(wordId);
      const nextWords = exists
        ? prev.masteredWordIds.filter((id) => id !== wordId)
        : [...prev.masteredWordIds, wordId];
      return bumpStreak({ ...prev, masteredWordIds: nextWords });
    });
  };

  const handleToggleBookmark = (entryId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedWordIds.includes(entryId);
      const nextBookmarks = exists
        ? prev.bookmarkedWordIds.filter((id) => id !== entryId)
        : [...prev.bookmarkedWordIds, entryId];
      return bumpStreak({ ...prev, bookmarkedWordIds: nextBookmarks });
    });
  };

  const handleAddCustomWord = (entry: DictionaryEntry) => {
    setProgress((prev) => {
      const targetAr = stripHarakat(entry.arabic).replace(/\s+/g, ' ').trim();
      const targetUz = entry.uzbek.trim().toLowerCase();
      const alreadyExists = prev.customWords.some(
        (w) =>
          w.id === entry.id ||
          (stripHarakat(w.arabic).replace(/\s+/g, ' ').trim() === targetAr &&
            w.uzbek.trim().toLowerCase() === targetUz)
      );
      if (alreadyExists) return prev;
      return {
        ...prev,
        customWords: [entry, ...prev.customWords],
      };
    });
  };

  const handleDeleteCustomWord = (entryId: string) => {
    setProgress((prev) => ({
      ...prev,
      customWords: prev.customWords.filter((w) => w.id !== entryId),
      bookmarkedWordIds: prev.bookmarkedWordIds.filter((id) => id !== entryId),
    }));
  };

  const handleToggleLessonComplete = (lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      const nextLessons = exists
        ? prev.completedLessonIds.filter((id) => id !== lessonId)
        : [...prev.completedLessonIds, lessonId];
      return bumpStreak({ ...prev, completedLessonIds: nextLessons });
    });
  };

  const handleToggleReadPassage = (passageId: string) => {
    setProgress((prev) => {
      const exists = prev.readPassageIds.includes(passageId);
      const nextRead = exists
        ? prev.readPassageIds.filter((id) => id !== passageId)
        : [...prev.readPassageIds, passageId];
      return bumpStreak({ ...prev, readPassageIds: nextRead });
    });
  };

  const handleAddCustomLesson = (lesson: Lesson) => {
    setProgress((prev) => ({
      ...prev,
      customLessons: [...prev.customLessons, lesson],
    }));
  };

  const handleDeleteCustomLesson = (lessonId: string) => {
    setProgress((prev) => ({
      ...prev,
      customLessons: prev.customLessons.filter((l) => l.id !== lessonId),
      completedLessonIds: prev.completedLessonIds.filter((id) => id !== lessonId),
    }));
  };

  const handleSaveAttempt = (attempt: QuizAttempt) => {
    setProgress((prev) =>
      bumpStreak({
        ...prev,
        quizHistory: [attempt, ...prev.quizHistory].slice(0, 20),
      })
    );
  };

  const handleSaveTranslationHistory = (item: TranslationResult) => {
    setProgress((prev) => {
      const normalizedQuery = item.query.trim().toLowerCase();
      const filtered = prev.translationHistory.filter(
        (existing) =>
          !(
            existing.direction === item.direction &&
            existing.query.trim().toLowerCase() === normalizedQuery
          )
      );
      return bumpStreak({
        ...prev,
        translationHistory: [item, ...filtered].slice(0, 40),
      });
    });
  };

  const handleDeleteTranslationHistory = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      translationHistory: prev.translationHistory.filter((item) => item.id !== id),
    }));
  };

  const handleExportBackup = () => {
    try {
      const payload = JSON.stringify(
        {
          version: 1,
          exportedAt: new Date().toISOString(),
          progress,
        },
        null,
        2
      );
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qalam-zaxira-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setAudioNotice("Zaxira faylini yaratib bo'lmadi.");
      window.setTimeout(() => setAudioNotice(null), 4000);
    }
  };

  const handleImportBackup = async (
    file: File
  ): Promise<{ ok: boolean; message: string }> => {
    try {
      const text = await file.text();
      if (text.length > 5_000_000) {
        return { ok: false, message: 'Fayl hajmi juda katta.' };
      }
      const parsed = JSON.parse(text) as { progress?: Partial<UserProgress> };
      const incoming = parsed?.progress ?? (parsed as Partial<UserProgress>);
      if (!incoming || typeof incoming !== 'object') {
        return { ok: false, message: "Noto'g'ri zaxira fayli formati." };
      }

      setProgress((prev) => {
        const mergeStrings = (a: string[], b: unknown) =>
          Array.from(
            new Set([
              ...a,
              ...(Array.isArray(b)
                ? b.filter((v): v is string => typeof v === 'string')
                : []),
            ])
          );

        const existingWordIds = new Set(prev.customWords.map((w) => w.id));
        const incomingWords = Array.isArray(incoming.customWords)
          ? incoming.customWords.filter(
              (w): w is DictionaryEntry =>
                Boolean(w) &&
                typeof w.id === 'string' &&
                typeof w.arabic === 'string' &&
                typeof w.uzbek === 'string' &&
                !existingWordIds.has(w.id)
            )
          : [];

        const existingLessonIds = new Set(prev.customLessons.map((l) => l.id));
        const incomingLessons = Array.isArray(incoming.customLessons)
          ? incoming.customLessons.filter(
              (l): l is Lesson =>
                Boolean(l) &&
                typeof l.id === 'string' &&
                typeof l.title === 'string' &&
                Array.isArray(l.words) &&
                !existingLessonIds.has(l.id)
            )
          : [];

        const existingHistoryIds = new Set(prev.translationHistory.map((t) => t.id));
        const incomingHistory = Array.isArray(incoming.translationHistory)
          ? incoming.translationHistory.filter(
              (t): t is TranslationResult =>
                Boolean(t) &&
                typeof t.id === 'string' &&
                typeof t.uzbekMeaning === 'string' &&
                !existingHistoryIds.has(t.id)
            )
          : [];

        return {
          ...prev,
          masteredWordIds: mergeStrings(prev.masteredWordIds, incoming.masteredWordIds),
          bookmarkedWordIds: mergeStrings(
            prev.bookmarkedWordIds,
            incoming.bookmarkedWordIds
          ),
          completedLessonIds: mergeStrings(
            prev.completedLessonIds,
            incoming.completedLessonIds
          ),
          readPassageIds: mergeStrings(prev.readPassageIds, incoming.readPassageIds),
          customWords: [...incomingWords, ...prev.customWords],
          customLessons: [...prev.customLessons, ...incomingLessons],
          translationHistory: [...incomingHistory, ...prev.translationHistory].slice(
            0,
            60
          ),
        };
      });

      return { ok: true, message: "Zaxira fayli muvaffaqiyatli tiklandi!" };
    } catch {
      return {
        ok: false,
        message: "Faylni o'qib bo'lmadi. Yaroqli JSON zaxira faylini tanlang.",
      };
    }
  };

  const handleStartLessonQuiz = (lessonId: string | 'all' | 'dictionary') => {
    setQuizLessonId(lessonId);
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLessonsMode = (mode: 'main' | 'books', cefr: 'all' | CefrLevel = 'all') => {
    setLessonsMode(mode);
    setLessonsInitialCefr(cefr);
    setLessonsModeTrigger((prev) => prev + 1);
    setActiveTab('lessons');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPractice = (tool: PracticeToolId) => {
    setPracticeTool(tool);
    setPracticeToolTrigger((prev) => prev + 1);
    setActiveTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecordPracticeActivity = () => {
    setPracticeMeta((prev) => {
      const today = getTodayKey();
      return {
        ...prev,
        todayDate: today,
        todayCount: prev.todayDate === today ? prev.todayCount + 1 : 1,
      };
    });
    setProgress((prev) => bumpStreak(prev));
  };

  const handleRateSrs = (wordId: string, rating: SrsRating) => {
    setPracticeMeta((prev) => ({
      ...prev,
      srsMap: {
        ...prev.srsMap,
        [wordId]: computeNextSrsState(prev.srsMap[wordId], rating),
      },
    }));
  };

  const handleResolveMistake = (wordId: string) => {
    setPracticeMeta((prev) => ({
      ...prev,
      wrongWordIds: prev.wrongWordIds.filter((id) => id !== wordId),
    }));
  };

  const handleClearMistakes = () => {
    setPracticeMeta((prev) => ({ ...prev, wrongWordIds: [] }));
  };

  const handleUpdateDailyGoal = (goal: number) => {
    setPracticeMeta((prev) => ({ ...prev, dailyGoal: goal }));
  };

  const handleSavePlacement = (payload: {
    name: string;
    level: CefrLevel;
    score: number;
    total: number;
    usedCuratedIds: string[];
  }) => {
    const nowIso = new Date().toISOString();
    setPracticeMeta((prev) => {
      const mergedRecent = Array.from(
        new Set([...prev.placementRecentIds, ...payload.usedCuratedIds])
      ).slice(-60);
      const entry = {
        id: `pl-${Date.now()}`,
        name: payload.name,
        level: payload.level,
        score: payload.score,
        total: payload.total,
        dateIso: nowIso,
      };
      return {
        ...prev,
        placementLevel: payload.level,
        placementScore: payload.score,
        placementTotal: payload.total,
        placementName: payload.name,
        placementDateIso: nowIso,
        placementRecentIds: mergedRecent,
        placementHistory: [entry, ...prev.placementHistory].slice(0, 20),
      };
    });
  };

  const handleToggleQuranMastered = (id: string) => {
    setPracticeMeta((prev) => {
      const exists = prev.quranMasteredIds.includes(id);
      const next = exists
        ? prev.quranMasteredIds.filter((item) => item !== id)
        : [...prev.quranMasteredIds, id];
      const today = getTodayKey();
      return {
        ...prev,
        quranMasteredIds: next,
        todayDate: today,
        todayCount: exists
          ? prev.todayCount
          : prev.todayDate === today
          ? prev.todayCount + 1
          : 1,
      };
    });
  };

  const handleQuizRecordActivity = (wordId: string, isCorrect: boolean) => {
    setPracticeMeta((prev) => {
      const today = getTodayKey();
      const nextWrong = isCorrect
        ? prev.wrongWordIds
        : prev.wrongWordIds.includes(wordId)
        ? prev.wrongWordIds
        : [wordId, ...prev.wrongWordIds].slice(0, 200);
      return {
        ...prev,
        wrongWordIds: nextWrong,
        todayDate: today,
        todayCount: prev.todayDate === today ? prev.todayCount + 1 : 1,
      };
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F8F7] text-[#0F172A]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onStartQuickQuiz={() => handleStartLessonQuiz('all')}
      />

      {audioNotice && (
        <div
          role="status"
          className="mx-auto mt-4 max-w-4xl rounded-lg border border-[#A16207]/30 bg-[#FEFCE8] px-4 py-2.5 text-center text-xs font-medium text-[#A16207]"
        >
          {audioNotice}
        </div>
      )}

      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeView
            lessons={allLessons}
            dictionaryCount={wordDatabase.length}
            progress={progress}
            practiceMeta={practiceMeta}
            onOpenLessons={(mode) => handleOpenLessonsMode(mode)}
            onOpenPractice={handleOpenPractice}
            onSelectTab={handleSelectTab}
            onStartQuickQuiz={() => handleStartLessonQuiz('all')}
          />
        )}

        {activeTab === 'lessons' && (
          <LessonsView
            lessons={allLessons}
            progress={progress}
            showHarakat={showHarakat}
            initialSectionMode={lessonsMode}
            initialCefr={lessonsInitialCefr}
            modeTrigger={lessonsModeTrigger}
            onToggleHarakat={setShowHarakat}
            onToggleMastered={handleToggleMastered}
            onToggleLessonComplete={handleToggleLessonComplete}
            onAddCustomLesson={handleAddCustomLesson}
            onDeleteCustomLesson={handleDeleteCustomLesson}
            onStartLessonQuiz={(id) => handleStartLessonQuiz(id)}
            onSpeak={handleSpeak}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeHubView
            initialTool={practiceTool}
            toolTrigger={practiceToolTrigger}
            allLessons={allLessons}
            wordDatabase={wordDatabase}
            practiceMeta={practiceMeta}
            showHarakat={showHarakat}
            onToggleHarakat={setShowHarakat}
            onRateSrs={handleRateSrs}
            onResolveMistake={handleResolveMistake}
            onClearMistakes={handleClearMistakes}
            onUpdateDailyGoal={handleUpdateDailyGoal}
            onRecordPracticeActivity={handleRecordPracticeActivity}
            onSavePlacement={handleSavePlacement}
            onToggleQuranMastered={handleToggleQuranMastered}
            onOpenCefrLevel={(level) => handleOpenLessonsMode('main', level)}
            onSpeak={handleSpeak}
          />
        )}

        {activeTab === 'letters' && (
          <LettersView
            showHarakat={showHarakat}
            onToggleHarakat={setShowHarakat}
            onSpeak={handleSpeak}
          />
        )}

        {activeTab === 'reading' && (
          <ReadingView
            showHarakat={showHarakat}
            onToggleHarakat={setShowHarakat}
            progress={progress}
            onToggleReadPassage={handleToggleReadPassage}
            onSpeak={handleSpeak}
          />
        )}

        {activeTab === 'dictionary' && (
          <DictionaryView
            entries={wordDatabase}
            bookmarkedIds={progress.bookmarkedWordIds}
            showHarakat={showHarakat}
            onToggleHarakat={setShowHarakat}
            onToggleBookmark={handleToggleBookmark}
            onAddCustomWord={handleAddCustomWord}
            onDeleteCustomWord={handleDeleteCustomWord}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onStartDictionaryQuiz={() => handleStartLessonQuiz('dictionary')}
            onSpeak={handleSpeak}
          />
        )}

        {activeTab === 'translate' && (
          <TranslateView
            dictionaryEntries={wordDatabase}
            history={progress.translationHistory}
            showHarakat={showHarakat}
            onToggleHarakat={setShowHarakat}
            onSaveHistoryItem={handleSaveTranslationHistory}
            onDeleteHistoryItem={handleDeleteTranslationHistory}
            onSaveToWordBank={handleAddCustomWord}
            onSpeak={handleSpeak}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizView
            lessons={allLessons}
            dictionaryEntries={wordDatabase}
            initialLessonId={quizLessonId}
            showHarakat={showHarakat}
            onToggleHarakat={setShowHarakat}
            quizHistory={progress.quizHistory}
            onSaveAttempt={handleSaveAttempt}
            onRecordActivity={handleQuizRecordActivity}
            onSpeak={handleSpeak}
          />
        )}
      </main>

      <footer className="mt-12 border-t border-[#E2E6E5] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 text-xs text-[#64748B] sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p>
              Qalam — {allLessons.length} ta dars · {wordDatabase.length} ta so‘z bazasi
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="https://www.instagram.com/uluvmun/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] px-2.5 py-1.5 font-medium text-[#0F172A] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B]"
              >
                <Instagram className="h-3.5 w-3.5 text-[#0F6A5B]" />
                <span>@uluvmun</span>
              </a>
              <a
                href="https://www.instagram.com/attarjamat/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] px-2.5 py-1.5 font-medium text-[#0F172A] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B]"
              >
                <Instagram className="h-3.5 w-3.5 text-[#0F6A5B]" />
                <span>@attarjamat</span>
              </a>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E6E5]/70 pt-3">
            <p>Natijalaringiz ushbu qurilmada saqlanadi</p>
            <PWAInstallButton variant="footer" />
          </div>
        </div>
      </footer>

      <OfflineBanner />
    </div>
  );
}
