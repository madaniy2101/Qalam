export type AppTab =
  | 'home'
  | 'lessons'
  | 'practice'
  | 'letters'
  | 'reading'
  | 'dictionary'
  | 'translate'
  | 'quiz';

export type PartOfSpeech =
  | 'ism'
  | "fe'l"
  | 'ibora'
  | 'sifat'
  | 'ravish'
  | 'olmosh'
  | 'harf'
  | 'son';

export interface VocabWord {
  id: string;
  arabic: string;
  translit: string;
  uzbek: string;
  root?: string;
  partOfSpeech: PartOfSpeech;
  exampleArabic: string;
  exampleTranslit: string;
  exampleUzbek: string;
}

export interface DictionaryEntry {
  id: string;
  arabic: string;
  translit: string;
  uzbek: string;
  category: string;
  partOfSpeech: PartOfSpeech;
  root?: string;
  pluralOrPresent?: string;
  exampleArabic?: string;
  exampleUzbek?: string;
  isCustom?: boolean;
}

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export interface Lesson {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  level: "Boshlang'ich" | "O'rta" | 'Yuqori' | 'Mukammal';
  cefr?: CefrLevel;
  durationLabel: string;
  reelLabel?: string;
  words: VocabWord[];
  isCustom?: boolean;
}

export interface ArabicLetter {
  id: string;
  letter: string;
  nameUz: string;
  nameAr: string;
  soundUz: string;
  translit: string;
  connectsLeft: boolean;
  tipUz: string;
  forms: {
    isolated: string;
    initial: string;
    medial: string;
    final: string;
  };
  examples: {
    initial: { arabic: string; translit: string; uzbek: string };
    medial: { arabic: string; translit: string; uzbek: string };
    final: { arabic: string; translit: string; uzbek: string };
  };
}

export interface HarakatInfo {
  id: string;
  mark: string;
  sampleOnBa: string;
  nameUz: string;
  nameAr: string;
  sound: string;
  descriptionUz: string;
}

export interface ReadingToken {
  arabic: string;
  translit: string;
  uzbek: string;
  note?: string;
}

export interface ReadingLine {
  speaker?: string;
  tokens: ReadingToken[];
  translationUz: string;
}

export interface ReadingPassage {
  id: string;
  order: number;
  title: string;
  level: "Boshlang'ich" | "O'rta";
  contextUz: string;
  lines: ReadingLine[];
}

export type QuizMode = 'ar-to-uz' | 'uz-to-ar' | 'letter-form' | 'listening';

export interface QuizQuestion {
  id: string;
  mode: QuizMode;
  prompt: string;
  promptArabic?: string;
  speakText?: string;
  helperText?: string;
  options: { id: string; label: string; isArabic?: boolean; sublabel?: string }[];
  correctOptionId: string;
  explanationUz: string;
  explanationArabic?: string;
  explanationTranslit?: string;
}

export interface QuizAttempt {
  id: string;
  dateIso: string;
  mode: QuizMode;
  lessonTitle: string;
  score: number;
  total: number;
}

export interface ExtractedWord {
  arabicVowelized: string;
  arabicPlain: string;
  translit: string;
  uzbek: string;
  partOfSpeech: PartOfSpeech;
  root?: string;
  pluralOrPresent?: string;
}

export interface TranslationResult {
  id: string;
  query: string;
  direction: 'ar-to-uz' | 'uz-to-ar';
  arabicVowelized: string;
  arabicPlain: string;
  translit: string;
  uzbekMeaning: string;
  otherMeanings: string[];
  partOfSpeech: PartOfSpeech;
  root?: string;
  pluralOrPresent?: string;
  exampleArabic: string;
  exampleTranslit: string;
  exampleUzbek: string;
  grammarNote?: string;
  isFromImage?: boolean;
  extractedWords?: ExtractedWord[];
  createdAtIso: string;
}

export interface UserProgress {
  masteredWordIds: string[];
  bookmarkedWordIds: string[];
  completedLessonIds: string[];
  readPassageIds: string[];
  quizHistory: QuizAttempt[];
  translationHistory: TranslationResult[];
  streakCount: number;
  lastStudyDate: string | null;
  customLessons: Lesson[];
  customWords: DictionaryEntry[];
}
