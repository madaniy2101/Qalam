import { CefrLevel, DictionaryEntry, Lesson, ReadingPassage } from '../types';
import { INITIAL_LESSONS, READING_PASSAGES } from './arabicData';
import { EXTRA_LESSONS } from './extraLessons';
import { EXTRA_READING_PASSAGES } from './extraReading';
import { EXTRA_DICTIONARY } from './extraDictionary';
import { MORE_DICTIONARY } from './moreDictionary';
import { MORE_LESSONS, MORE_READING_PASSAGES } from './offlineExpansion';
import { EXTRA_VOCAB_BATCH } from './extraVocabBatch';
import { ADVANCED_LESSONS } from './advancedLessons';
import { EXPANDED_BASE_LESSONS } from './expandedBaseLevels';
import { EXPANDED_UPPER_LESSONS } from './expandedUpperLevels';

const A1_ORDERS = new Set([1, 2, 3, 6, 7, 13]);
const CEFR_RANK: Record<CefrLevel, number> = {
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
};

function assignBaseCefr(lesson: Lesson): Lesson {
  if (lesson.cefr) return lesson;
  const cefr: CefrLevel = A1_ORDERS.has(lesson.order) ? 'A1' : 'A2';
  return { ...lesson, cefr };
}

export const ALL_LESSONS: Lesson[] = [
  ...[...INITIAL_LESSONS, ...EXTRA_LESSONS, ...MORE_LESSONS].map(assignBaseCefr),
  ...ADVANCED_LESSONS,
  ...EXPANDED_BASE_LESSONS,
  ...EXPANDED_UPPER_LESSONS,
]
  .sort((a, b) => {
    const rankDiff = CEFR_RANK[a.cefr ?? 'A1'] - CEFR_RANK[b.cefr ?? 'A1'];
    return rankDiff !== 0 ? rankDiff : a.order - b.order;
  })
  .map((lesson, index) => ({ ...lesson, order: index + 1 }));

export const ALL_READING_PASSAGES: ReadingPassage[] = [
  ...READING_PASSAGES,
  ...EXTRA_READING_PASSAGES,
  ...MORE_READING_PASSAGES,
];

/**
 * Builds the unified searchable Arabic-Uzbek word database by merging
 * every word from built-in lessons, custom lessons, both curated dictionary
 * collections, and user-added custom dictionary words.
 */
export function buildWordDatabase(
  lessons: Lesson[],
  customWords: DictionaryEntry[]
): DictionaryEntry[] {
  const fromLessons: DictionaryEntry[] = lessons.flatMap((lesson) =>
    lesson.words.map((word) => ({
      id: word.id,
      arabic: word.arabic,
      translit: word.translit,
      uzbek: word.uzbek,
      category: lesson.title,
      partOfSpeech: word.partOfSpeech,
      root: word.root,
      exampleArabic: word.exampleArabic,
      exampleUzbek: word.exampleUzbek,
      isCustom: lesson.isCustom,
    }))
  );

  // Deduplicate by id while preserving custom additions at the top
  const seen = new Set<string>();
  const merged: DictionaryEntry[] = [];

  for (const entry of [
    ...customWords,
    ...fromLessons,
    ...EXTRA_DICTIONARY,
    ...MORE_DICTIONARY,
    ...EXTRA_VOCAB_BATCH,
  ]) {
    if (seen.has(entry.id)) continue;
    seen.add(entry.id);
    merged.push(entry);
  }

  return merged;
}
