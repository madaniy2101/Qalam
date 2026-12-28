import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookMarked,
  GitFork,
  PenTool,
  Repeat,
  Scale,
  Type,
} from 'lucide-react';
import { CefrLevel, DictionaryEntry, Lesson } from '../types';
import { PracticeMeta, SrsRating } from '../utils/practiceStorage';
import { SrsAndMistakesPanel } from './practice/SrsAndMistakesPanel';
import { RootAndSarfPanel } from './practice/RootAndSarfPanel';
import { ErobAndTashkilPanel } from './practice/ErobAndTashkilPanel';
import { PlacementTestPanel } from './practice/PlacementTestPanel';
import { QuranicWordsPanel } from './practice/QuranicWordsPanel';
import { LetterCanvasPanel } from './practice/LetterCanvasPanel';

export type PracticeToolId =
  | 'srs'
  | 'mistakes'
  | 'roots'
  | 'erob'
  | 'tashkil'
  | 'placement'
  | 'quran'
  | 'canvas';

interface PracticeHubViewProps {
  initialTool?: PracticeToolId;
  toolTrigger?: number;
  allLessons: Lesson[];
  wordDatabase: DictionaryEntry[];
  practiceMeta: PracticeMeta;
  showHarakat: boolean;
  onToggleHarakat: (value: boolean) => void;
  onRateSrs: (wordId: string, rating: SrsRating) => void;
  onResolveMistake: (wordId: string) => void;
  onClearMistakes: () => void;
  onUpdateDailyGoal: (goal: number) => void;
  onRecordPracticeActivity: () => void;
  onSavePlacement: (payload: {
    name: string;
    level: CefrLevel;
    score: number;
    total: number;
    usedCuratedIds: string[];
  }) => void;
  onToggleQuranMastered: (id: string) => void;
  onOpenCefrLevel: (level: CefrLevel) => void;
  onSpeak: (text: string) => void;
}

const TOOL_TABS: {
  id: PracticeToolId;
  label: string;
  desc: string;
  icon: typeof Repeat;
}[] = [
  {
    id: 'srs',
    label: 'Aqlli takror',
    desc: 'Anki usulida oraliqli takrorlash (SRS) va kunlik maqsad.',
    icon: Repeat,
  },
  {
    id: 'mistakes',
    label: 'Xato so‘zlar',
    desc: 'Testlarda xato qilingan so‘zlarni qayta mustahkamlash.',
    icon: AlertTriangle,
  },
  {
    id: 'roots',
    label: 'Ildiz va sarf',
    desc: 'Uch harfli ildiz xaritasi va asosiy fe’l tuslanish jadvali.',
    icon: GitFork,
  },
  {
    id: 'erob',
    label: 'E’rob mashqi',
    desc: 'Mabdaul-e’rob jumlalarida so‘zning tarkibdagi vazifasini toping.',
    icon: Scale,
  },
  {
    id: 'tashkil',
    label: 'Tashkil',
    desc: 'Harakatsiz arabcha so‘zning to‘g‘ri harakatli shaklini tanlang.',
    icon: Type,
  },
  {
    id: 'placement',
    label: 'Daraja testi',
    desc: 'Ism kiritib, A1–C1 bo‘yicha 20 ta har xil savolli daraja testi topshiring.',
    icon: Award,
  },
  {
    id: 'quran',
    label: 'Qur’oniy so‘zlar',
    desc: 'Qur’onda eng ko‘p uchraydigan 64 ta asosiy so‘z va iboralar.',
    icon: BookMarked,
  },
  {
    id: 'canvas',
    label: 'Yozish',
    desc: 'Barmoq yoki sichqoncha bilan 28 ta harfni chizib mashq qilish.',
    icon: PenTool,
  },
];

export function PracticeHubView({
  initialTool = 'srs',
  toolTrigger = 0,
  allLessons,
  wordDatabase,
  practiceMeta,
  showHarakat,
  onToggleHarakat,
  onRateSrs,
  onResolveMistake,
  onClearMistakes,
  onUpdateDailyGoal,
  onRecordPracticeActivity,
  onSavePlacement,
  onToggleQuranMastered,
  onOpenCefrLevel,
  onSpeak,
}: PracticeHubViewProps) {
  const [activeTool, setActiveTool] = useState<PracticeToolId>(initialTool);

  useEffect(() => {
    setActiveTool(initialTool);
  }, [initialTool, toolTrigger]);

  const currentMeta = TOOL_TABS.find((t) => t.id === activeTool) ?? TOOL_TABS[0];
  const dueCount = Object.values(practiceMeta.srsMap).filter(
    (s) => s.dueDateMs <= Date.now()
  ).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E6E5] pb-6">
        <div>
          <p className="text-xs font-semibold text-[#0F6A5B]">
            Amaliy mashg‘ulotlar markazi · 8 ta bo‘lim
          </p>
          <h1 className="headline-balance mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            {currentMeta.label}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#475569]">{currentMeta.desc}</p>
        </div>

        {(activeTool === 'srs' ||
          activeTool === 'mistakes' ||
          activeTool === 'roots' ||
          activeTool === 'quran') && (
          <div className="inline-flex items-center rounded-lg bg-[#EAEFED] p-1">
            <button
              type="button"
              onClick={() => onToggleHarakat(true)}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                showHarakat ? 'bg-white text-[#0F6A5B] shadow-xs' : 'text-[#475569]'
              }`}
            >
              Harakatli
            </button>
            <button
              type="button"
              onClick={() => onToggleHarakat(false)}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                !showHarakat ? 'bg-white text-[#0F6A5B] shadow-xs' : 'text-[#475569]'
              }`}
            >
              Harakatsiz
            </button>
          </div>
        )}
      </div>

      {/* Tool Selector Strip */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {TOOL_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTool === tab.id;
          const badge =
            tab.id === 'mistakes' && practiceMeta.wrongWordIds.length > 0
              ? practiceMeta.wrongWordIds.length
              : tab.id === 'srs' && dueCount > 0
              ? dueCount
              : null;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTool(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                isActive
                  ? 'border-[#0F6A5B] bg-[#0F6A5B] text-white'
                  : 'border-[#E2E6E5] bg-white text-[#475569] hover:border-[#0F6A5B]/50 hover:text-[#0F172A]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
              {badge !== null && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-[#EBF4F2] text-[#0F6A5B]'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {(activeTool === 'srs' || activeTool === 'mistakes') && (
          <SrsAndMistakesPanel
            mode={activeTool}
            wordDatabase={wordDatabase}
            practiceMeta={practiceMeta}
            showHarakat={showHarakat}
            onRateSrs={onRateSrs}
            onResolveMistake={onResolveMistake}
            onClearMistakes={onClearMistakes}
            onUpdateDailyGoal={onUpdateDailyGoal}
            onRecordPracticeActivity={onRecordPracticeActivity}
            onSpeak={onSpeak}
          />
        )}

        {activeTool === 'roots' && (
          <RootAndSarfPanel
            wordDatabase={wordDatabase}
            showHarakat={showHarakat}
            onSpeak={onSpeak}
          />
        )}

        {(activeTool === 'erob' || activeTool === 'tashkil') && (
          <ErobAndTashkilPanel
            mode={activeTool}
            wordDatabase={wordDatabase}
            onRecordPracticeActivity={onRecordPracticeActivity}
            onSpeak={onSpeak}
          />
        )}

        {activeTool === 'placement' && (
          <PlacementTestPanel
            allLessons={allLessons}
            practiceMeta={practiceMeta}
            onSaveResult={onSavePlacement}
            onOpenCefrLevel={onOpenCefrLevel}
            onSpeak={onSpeak}
          />
        )}

        {activeTool === 'quran' && (
          <QuranicWordsPanel
            masteredIds={practiceMeta.quranMasteredIds}
            showHarakat={showHarakat}
            onToggleMastered={onToggleQuranMastered}
            onSpeak={onSpeak}
          />
        )}

        {activeTool === 'canvas' && <LetterCanvasPanel onSpeak={onSpeak} />}
      </div>
    </div>
  );
}
