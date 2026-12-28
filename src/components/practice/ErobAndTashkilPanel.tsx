import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { MABDAUL_EROB_LESSONS } from '../../data/mabdaulErob';
import { DictionaryEntry } from '../../types';
import { shuffleArray, stripHarakat } from '../../utils/arabic';

interface ErobAndTashkilPanelProps {
  mode: 'erob' | 'tashkil';
  wordDatabase: DictionaryEntry[];
  onRecordPracticeActivity: () => void;
  onSpeak: (text: string) => void;
}

interface ErobQuizItem {
  id: string;
  lessonTitle: string;
  sentence: string;
  sentenceUz: string;
  targetArabic: string;
  correctLabel: string;
  correctArabicRole?: string;
  options: { label: string; arabicRole?: string }[];
  note?: string;
}

const FATHA = '\u064E';
const DAMMA = '\u064F';
const KASRA = '\u0650';
const VOWEL_MARKS = [FATHA, DAMMA, KASRA];

function mutateHarakatVariant(word: string, seed: number): string {
  const chars = Array.from(word);
  let mutated = 0;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (VOWEL_MARKS.includes(ch)) {
      const idx = VOWEL_MARKS.indexOf(ch);
      const shift = ((seed + i) % 2) + 1;
      chars[i] = VOWEL_MARKS[(idx + shift) % VOWEL_MARKS.length];
      mutated++;
      if (mutated >= 2 && seed % 2 === 0) break;
    }
  }
  return chars.join('');
}

function buildTashkilOptions(correctWord: string): string[] {
  const variants = new Set<string>([correctWord]);
  for (let seed = 1; seed <= 12 && variants.size < 4; seed++) {
    const candidate = mutateHarakatVariant(correctWord, seed);
    if (candidate !== correctWord) variants.add(candidate);
  }
  if (variants.size < 4) {
    const stripped = stripHarakat(correctWord);
    const fallbacks = [
      stripped.replace(/^./, (c) => `${c}${FATHA}`),
      stripped.replace(/^./, (c) => `${c}${KASRA}`),
      stripped.replace(/^./, (c) => `${c}${DAMMA}`),
    ];
    for (const fb of fallbacks) {
      if (variants.size >= 4) break;
      if (fb !== correctWord) variants.add(fb);
    }
  }
  return shuffleArray(Array.from(variants));
}

export function ErobAndTashkilPanel({
  mode,
  wordDatabase,
  onRecordPracticeActivity,
  onSpeak,
}: ErobAndTashkilPanelProps) {
  const [roundSeed, setRoundSeed] = useState(1);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const erobPool = useMemo<ErobQuizItem[]>(() => {
    const items: ErobQuizItem[] = [];
    const roleMap = new Map<string, string | undefined>();
    for (const lesson of MABDAUL_EROB_LESSONS) {
      for (const ex of lesson.examples) {
        for (const part of ex.tarkib) {
          if (part.role && part.role.length > 2) {
            roleMap.set(part.role, part.arabicRole);
          }
        }
      }
    }
    const allRoles = Array.from(roleMap.entries()).map(([label, arabicRole]) => ({
      label,
      arabicRole,
    }));

    for (const lesson of MABDAUL_EROB_LESSONS) {
      for (const ex of lesson.examples) {
        for (const part of ex.tarkib) {
          if (!part.role || !part.arabic || allRoles.length < 4) continue;
          const distractors = shuffleArray(
            allRoles.filter((r) => r.label !== part.role)
          ).slice(0, 3);
          items.push({
            id: `${lesson.id}-${part.arabic}-${items.length}`,
            lessonTitle: `${lesson.number}-dars: ${lesson.title}`,
            sentence: ex.arabic,
            sentenceUz: ex.uzbek,
            targetArabic: part.arabic,
            correctLabel: part.role,
            correctArabicRole: part.arabicRole,
            options: shuffleArray([
              { label: part.role, arabicRole: part.arabicRole },
              ...distractors,
            ]),
            note: part.meaning || ex.note,
          });
        }
      }
    }
    return shuffleArray(items).slice(0, 12);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundSeed]);

  const tashkilPool = useMemo(() => {
    const eligible = wordDatabase.filter((w) => {
      const stripped = stripHarakat(w.arabic);
      return (
        stripped !== w.arabic &&
        stripped.length >= 2 &&
        stripped.length <= 14 &&
        !w.arabic.includes(' ')
      );
    });
    return shuffleArray(eligible)
      .slice(0, 12)
      .map((w) => ({
        word: w,
        plain: stripHarakat(w.arabic),
        options: buildTashkilOptions(w.arabic),
      }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordDatabase, roundSeed]);

  const total = mode === 'erob' ? erobPool.length : tashkilPool.length;
  const isFinished = total > 0 && qIndex >= total;

  const restart = () => {
    setRoundSeed((s) => s + 1);
    setQIndex(0);
    setSelected(null);
    setScore(0);
  };

  if (total === 0) {
    return (
      <div className="rounded-2xl border border-[#E2E6E5] bg-white p-10 text-center text-sm text-[#64748B]">
        Bu mashq uchun yetarli ma’lumot topilmadi.
      </div>
    );
  }

  if (isFinished) {
    const pct = Math.round((score / total) * 100);
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#E2E6E5] bg-white p-8 text-center">
        <p className="text-xs font-semibold text-[#0F6A5B]">
          {mode === 'erob' ? 'E’rob / tarkib mashqi' : 'Harakat qo‘yish (Tashkil)'}
        </p>
        <h3 className="mt-2 text-4xl font-bold text-[#0F172A] tabular-nums">
          {score} / {total}
        </h3>
        <p className="mt-1 text-sm font-semibold text-[#475569] tabular-nums">{pct}% aniqlik</p>
        <button
          type="button"
          onClick={restart}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F6A5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B5549]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Yangi bosqich boshlash
        </button>
      </div>
    );
  }

  if (mode === 'erob') {
    const item = erobPool[qIndex];
    const isAnswered = selected !== null;
    const isCorrect = selected === item.correctLabel;

    const handleChoose = (label: string) => {
      if (isAnswered) return;
      setSelected(label);
      onRecordPracticeActivity();
      if (label === item.correctLabel) setScore((s) => s + 1);
    };

    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums">
          <span>
            Savol {qIndex + 1} / {total} · To‘g‘ri: {score}
          </span>
          <span className="truncate">{item.lessonTitle}</span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAEFED]">
          <div
            className="h-full rounded-full bg-[#0F6A5B] transition-all duration-300"
            style={{ width: `${Math.round(((qIndex + (isAnswered ? 1 : 0)) / total) * 100)}%` }}
          />
        </div>

        <div className="rounded-2xl border border-[#E2E6E5] bg-white p-6 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-bold text-[#0F172A]">
              Ajratilgan so‘zning gapdagi e’rob / tarkibini toping:
            </h3>
            <button
              type="button"
              onClick={() => onSpeak(item.sentence)}
              aria-label="Jumlani tinglash"
              className="cursor-pointer rounded-lg border border-[#E2E6E5] p-2 text-[#0F6A5B] hover:bg-[#EBF4F2]"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 rounded-xl bg-[#F6F8F7] px-4 py-5 text-center">
            <p dir="rtl" lang="ar" className="font-arabic text-3xl font-semibold text-[#0F172A]">
              {item.sentence}
            </p>
            <p className="mt-2 text-xs text-[#64748B]">{item.sentenceUz}</p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#0F6A5B]/35 bg-[#EBF4F2] px-4 py-1.5">
              <span className="text-xs font-medium text-[#0F6A5B]">So‘z:</span>
              <span dir="rtl" lang="ar" className="font-arabic text-2xl font-bold text-[#0F6A5B]">
                {item.targetArabic}
              </span>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {item.options.map((opt) => {
              const isChosen = selected === opt.label;
              const isRight = opt.label === item.correctLabel;
              let cls =
                'border-[#E2E6E5] bg-white text-[#0F172A] hover:border-[#0F6A5B]/60';
              if (isAnswered) {
                if (isRight) cls = 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]';
                else if (isChosen) cls = 'border-[#B42318] bg-[#FEF3F2] text-[#B42318]';
                else cls = 'border-[#E2E6E5] bg-[#F8FAFA] text-[#64748B]';
              }
              return (
                <button
                  key={opt.label}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleChoose(opt.label)}
                  className={`flex min-h-[58px] cursor-pointer items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left transition-colors disabled:cursor-default ${cls}`}
                >
                  <div>
                    <p className="text-sm font-semibold">{opt.label}</p>
                    {opt.arabicRole && (
                      <p dir="rtl" lang="ar" className="font-arabic text-base opacity-85">
                        {opt.arabicRole}
                      </p>
                    )}
                  </div>
                  {isAnswered && isRight && (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  {isAnswered && isChosen && !isRight && (
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F6F8F7] px-4 py-3">
              <div className="text-xs text-[#0F172A]">
                <p className={`font-bold ${isCorrect ? 'text-[#0F6A5B]' : 'text-[#B42318]'}`}>
                  {isCorrect ? 'To‘g‘ri!' : `To‘g‘ri javob: ${item.correctLabel}`}
                </p>
                {item.note && <p className="mt-0.5 text-[#475569]">{item.note}</p>}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  setQIndex((i) => i + 1);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F6A5B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B5549]"
              >
                {qIndex + 1 >= total ? 'Natija' : 'Keyingi'}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* Tashkil mode */
  const tItem = tashkilPool[qIndex];
  const isAnswered = selected !== null;
  const isCorrect = selected === tItem.word.arabic;

  const handlePickTashkil = (opt: string) => {
    if (isAnswered) return;
    setSelected(opt);
    onRecordPracticeActivity();
    if (opt === tItem.word.arabic) setScore((s) => s + 1);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums">
        <span>
          Savol {qIndex + 1} / {total} · To‘g‘ri: {score}
        </span>
        <span>Harakatlarni to‘g‘ri aniqlang</span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAEFED]">
        <div
          className="h-full rounded-full bg-[#0F6A5B] transition-all duration-300"
          style={{ width: `${Math.round(((qIndex + (isAnswered ? 1 : 0)) / total) * 100)}%` }}
        />
      </div>

      <div className="rounded-2xl border border-[#E2E6E5] bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#0F172A]">
            Bu so‘zning to‘g‘ri harakatli shaklini tanlang:
          </h3>
          <button
            type="button"
            onClick={() => onSpeak(tItem.word.arabic)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E6E5] px-2.5 py-1.5 text-xs font-semibold text-[#0F6A5B] hover:bg-[#EBF4F2]"
          >
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            Tinglash
          </button>
        </div>

        <div className="mt-4 rounded-xl bg-[#F6F8F7] px-4 py-6 text-center">
          <p dir="rtl" lang="ar" className="font-arabic text-5xl font-semibold text-[#0F172A]">
            {tItem.plain}
          </p>
          <p className="mt-2 text-sm font-medium text-[#475569]">
            Ma’nosi: <strong>{tItem.word.uzbek}</strong>
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {tItem.options.map((opt) => {
            const isChosen = selected === opt;
            const isRight = opt === tItem.word.arabic;
            let cls =
              'border-[#E2E6E5] bg-white text-[#0F172A] hover:border-[#0F6A5B]/60';
            if (isAnswered) {
              if (isRight) cls = 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]';
              else if (isChosen) cls = 'border-[#B42318] bg-[#FEF3F2] text-[#B42318]';
              else cls = 'border-[#E2E6E5] bg-[#F8FAFA] text-[#64748B]';
            }
            return (
              <button
                key={opt}
                type="button"
                disabled={isAnswered}
                onClick={() => handlePickTashkil(opt)}
                dir="rtl"
                lang="ar"
                className={`font-arabic flex min-h-[70px] cursor-pointer items-center justify-center rounded-xl border px-3 py-3 text-3xl font-semibold transition-colors disabled:cursor-default ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F6F8F7] px-4 py-3">
            <div className="text-xs">
              <p className={`font-bold ${isCorrect ? 'text-[#0F6A5B]' : 'text-[#B42318]'}`}>
                {isCorrect ? 'To‘g‘ri topdingiz!' : 'To‘g‘ri shakl:'}
              </p>
              <p className="mt-0.5 text-[#475569]">
                <span dir="rtl" lang="ar" className="font-arabic text-lg text-[#0F172A]">
                  {tItem.word.arabic}
                </span>{' '}
                · {tItem.word.translit}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setQIndex((i) => i + 1);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F6A5B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B5549]"
            >
              {qIndex + 1 >= total ? 'Natija' : 'Keyingi'}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
