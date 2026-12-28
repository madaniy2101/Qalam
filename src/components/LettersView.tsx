import { useState } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import { ARABIC_LETTERS, WORD_BUILDER_PRESETS } from '../data/arabicData';
import { formatArabicDisplay, joinArabicLetters } from '../utils/arabic';
import { MakhrajStudio } from './MakhrajStudio';
import { MakhrajDiagram } from './MakhrajDiagram';
import {
  LETTER_MAKHRAJ_MAP,
  MAKHRAJ_REGIONS,
  MakhrajPoint,
} from '../data/makharijData';

interface LettersViewProps {
  showHarakat: boolean;
  onToggleHarakat: (value: boolean) => void;
  onSpeak: (text: string) => void;
}

export function LettersView({ showHarakat, onToggleHarakat, onSpeak }: LettersViewProps) {
  const [subMode, setSubMode] = useState<'shapes' | 'makhraj'>('shapes');
  const [selectedId, setSelectedId] = useState<string>(ARABIC_LETTERS[1].id);
  const [builderLetters, setBuilderLetters] = useState<string[]>(['ك', 'ت', 'ب']);
  const [filterType, setFilterType] = useState<'all' | 'connecting' | 'non-connecting'>('all');

  const selectedLetter =
    ARABIC_LETTERS.find((l) => l.id === selectedId) ?? ARABIC_LETTERS[0];
  const selectedMakhraj = LETTER_MAKHRAJ_MAP[selectedLetter.id];
  const selectedMakhrajRegion = selectedMakhraj
    ? MAKHRAJ_REGIONS.find((r) => r.id === selectedMakhraj.regionId)
    : undefined;

  const handleSelectDiagramPoint = (point: MakhrajPoint) => {
    const nextId = point.letterIds[0];
    if (nextId) setSelectedId(nextId);
  };

  const filteredLetters = ARABIC_LETTERS.filter((letter) => {
    if (filterType === 'connecting') return letter.connectsLeft;
    if (filterType === 'non-connecting') return !letter.connectsLeft;
    return true;
  });

  const joinedWord = joinArabicLetters(builderLetters);

  const handleAddLetterToBuilder = (char: string) => {
    setBuilderLetters((prev) => (prev.length >= 6 ? prev : [...prev, char]));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E6E5] pb-6">
        <div>
          <p className="text-xs font-semibold text-[#0F6A5B]">
            28 ta arab harfi · Shakllari va mahrajlari
          </p>
          <h1 className="headline-balance mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            {subMode === 'makhraj'
              ? 'Harflar mahrajlari (مَخَارِجُ الْحُرُوفِ)'
              : 'Harflar shakli va ulanish laboratoriyasi'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#475569]">
            {subMode === 'makhraj'
              ? 'Har bir harf nutq a’zolarining qaysi nuqtasidan chiqishini jonli sxemada ko‘ring, sokin holda sinab tinglang va keng tarqalgan xatolarni bilib oling.'
              : 'Istalgan harfni tanlab, uning yakka, bosh, o‘rta va oxirgi shakllarini misol so‘zlar bilan ko‘ring.'}
          </p>
        </div>

        <div className="inline-flex items-center rounded-lg bg-[#EAEFED] p-1">
          <button
            type="button"
            onClick={() => onToggleHarakat(true)}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              showHarakat ? 'bg-white text-[#0F6A5B] shadow-xs' : 'text-[#475569]'
            }`}
          >
            Harakatli
          </button>
          <button
            type="button"
            onClick={() => onToggleHarakat(false)}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              !showHarakat ? 'bg-white text-[#0F6A5B] shadow-xs' : 'text-[#475569]'
            }`}
          >
            Harakatsiz
          </button>
        </div>
      </div>

      {/* Sub-mode switch: Letter Forms | Makharij al-Huruf */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-xl border border-[#E2E6E5] bg-white p-1">
          <button
            type="button"
            onClick={() => setSubMode('shapes')}
            className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
              subMode === 'shapes'
                ? 'bg-[#0F6A5B] text-white'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Harflar shakli (28)
          </button>
          <button
            type="button"
            onClick={() => setSubMode('makhraj')}
            className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
              subMode === 'makhraj'
                ? 'bg-[#0F6A5B] text-white'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Mahrajlar (5 bo‘lim)
          </button>
        </div>
      </div>

      {subMode === 'makhraj' ? (
        <MakhrajStudio
          selectedLetterId={selectedId}
          onSelectLetterId={setSelectedId}
          showHarakat={showHarakat}
          onSpeak={onSpeak}
        />
      ) : (
      /* Two-zone Educational Sandbox Layout */
      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left Zone: Letter Grid */}
        <div className="lg:col-span-5">
          <div className="mb-4 flex flex-wrap items-center gap-1 rounded-lg bg-[#EAEFED] p-1">
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filterType === 'all' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569]'
              }`}
            >
              Barchasi (28)
            </button>
            <button
              type="button"
              onClick={() => setFilterType('connecting')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filterType === 'connecting'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569]'
              }`}
            >
              Ulanuvchi (22)
            </button>
            <button
              type="button"
              onClick={() => setFilterType('non-connecting')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filterType === 'non-connecting'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569]'
              }`}
            >
              Uziluvchi (6)
            </button>
          </div>

          <div
            dir="rtl"
            className="grid grid-cols-4 gap-2.5 sm:grid-cols-5 lg:grid-cols-4"
          >
            {filteredLetters.map((item) => {
              const isSelected = item.id === selectedLetter.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`flex min-h-[68px] cursor-pointer flex-col items-center justify-center rounded-xl border p-2 transition-colors ${
                    isSelected
                      ? 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]'
                      : 'border-[#E2E6E5] bg-white text-[#0F172A] hover:border-[#0F6A5B]/50'
                  }`}
                >
                  <span lang="ar" className="font-arabic text-3xl leading-none">
                    {item.letter}
                  </span>
                  <span dir="ltr" className="mt-1 text-[11px] font-medium text-[#64748B]">
                    {item.nameUz.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[#64748B]">
            Eslatma: 6 ta uziluvchi harf (<span dir="rtl" lang="ar" className="font-arabic text-sm text-[#0F172A]">ا د ذ ر ز و</span>) o‘ng tomondan ulanadi, lekin chap tomondan keyingi harfga ulanmaydi.
          </p>
        </div>

        {/* Right Zone: Active Letter Inspector */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[#E2E6E5] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E6E5] pb-5">
              <div>
                <p className="text-xs font-medium text-[#64748B]">
                  {selectedLetter.connectsLeft
                    ? 'Ikki tomondan ulanuvchi harf'
                    : 'Uziluvchi harf (chapga ulanmaydi)'}
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#0F172A]">
                  {selectedLetter.nameUz}{' '}
                  <span dir="rtl" lang="ar" className="font-arabic font-semibold text-[#0F6A5B]">
                    ({selectedLetter.nameAr})
                  </span>
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  Tovushi: <span className="font-semibold text-[#0F172A]">{selectedLetter.soundUz}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSpeak(selectedLetter.nameAr)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E6E5] px-3 py-2 text-xs font-semibold text-[#0F6A5B] transition-colors hover:bg-[#EBF4F2] whitespace-nowrap shrink-0"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Tinglash
                </button>
                <button
                  type="button"
                  onClick={() => setSubMode('makhraj')}
                  className="cursor-pointer rounded-lg border border-[#0F6A5B]/35 bg-[#EBF4F2] px-3 py-2 text-xs font-semibold text-[#0F6A5B] transition-colors hover:bg-[#DCECE8] whitespace-nowrap shrink-0"
                >
                  Mahrajini ko‘rish
                </button>
                <button
                  type="button"
                  onClick={() => handleAddLetterToBuilder(selectedLetter.letter)}
                  className="cursor-pointer rounded-lg bg-[#0F6A5B] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B5549] whitespace-nowrap shrink-0"
                >
                  + Birlashtirgichga
                </button>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#475569]">
              {selectedLetter.tipUz}
            </p>

            {/* 4 Positional Forms */}
            <div dir="rtl" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { key: 'isolated', label: 'Yakka', value: selectedLetter.forms.isolated },
                { key: 'initial', label: 'Boshida', value: selectedLetter.forms.initial },
                { key: 'medial', label: 'O‘rtada', value: selectedLetter.forms.medial },
                { key: 'final', label: 'Oxirida', value: selectedLetter.forms.final },
              ].map((form) => (
                <div
                  key={form.key}
                  className="flex flex-col items-center justify-center rounded-xl border border-[#E2E6E5] bg-[#F8FAFA] px-3 py-5"
                >
                  <span lang="ar" className="font-arabic text-4xl font-semibold text-[#0F172A]">
                    {form.value}
                  </span>
                  <span dir="ltr" className="mt-2.5 text-xs font-medium text-[#64748B]">
                    {form.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Real Example Words */}
            <div className="mt-6 border-t border-[#E2E6E5] pt-5">
              <h3 className="text-sm font-semibold text-[#0F172A]">Misol so‘zlar</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {[
                  { pos: 'Boshida', item: selectedLetter.examples.initial },
                  { pos: 'O‘rtada', item: selectedLetter.examples.medial },
                  { pos: 'Oxirida', item: selectedLetter.examples.final },
                ].map((ex) => (
                  <button
                    key={ex.pos}
                    type="button"
                    onClick={() => onSpeak(ex.item.arabic)}
                    className="flex cursor-pointer flex-col items-start rounded-xl border border-[#E2E6E5] bg-white p-3.5 text-left transition-colors hover:border-[#0F6A5B]/50 hover:bg-[#FBFDFC]"
                  >
                    <div className="flex w-full items-center justify-between text-[11px] font-medium text-[#64748B]">
                      <span>{ex.pos}</span>
                      <Volume2 className="h-3.5 w-3.5 text-[#0F6A5B]" aria-hidden="true" />
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic mt-2 w-full text-right text-2xl font-semibold text-[#0F172A]"
                    >
                      {formatArabicDisplay(ex.item.arabic, showHarakat)}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#0F172A]">{ex.item.uzbek}</p>
                    <p className="text-[11px] text-[#64748B]">{ex.item.translit}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Inline Makhraj Panel for Selected Letter */}
            {selectedMakhraj && selectedMakhrajRegion && (
              <div className="mt-6 border-t border-[#E2E6E5] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      Mahraji{' '}
                      <span dir="rtl" lang="ar" className="font-arabic font-medium text-[#0F6A5B]">
                        (مَخْرَجُ الْحَرْفِ)
                      </span>
                    </h3>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {selectedMakhrajRegion.nameUz}{' '}
                      <span dir="rtl" lang="ar" className="font-arabic text-[#0F6A5B]">
                        ({selectedMakhrajRegion.nameAr})
                      </span>{' '}
                      · {selectedMakhraj.subZoneUz}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubMode('makhraj')}
                    className="cursor-pointer whitespace-nowrap shrink-0 text-xs font-semibold text-[#0F6A5B] underline decoration-[#0F6A5B]/35 underline-offset-4 hover:decoration-[#0F6A5B]"
                  >
                    Barcha mahrajlarni ochish
                  </button>
                </div>

                <div className="mt-4 grid items-start gap-5 md:grid-cols-12">
                  <div className="md:col-span-6">
                    <MakhrajDiagram
                      activePointId={selectedMakhraj.pointId}
                      secondaryPointId={selectedMakhraj.secondaryPointId}
                      activeRegionId={selectedMakhraj.regionId}
                      onSelectPoint={handleSelectDiagramPoint}
                    />
                  </div>
                  <div className="space-y-3 md:col-span-6">
                    <div className="rounded-xl border border-[#E2E6E5] bg-[#F8FAFA] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-medium text-[#64748B]">
                            Sokin holda sinash
                          </p>
                          <p
                            dir="rtl"
                            lang="ar"
                            className="font-arabic mt-1 text-2xl font-semibold text-[#0F172A]"
                          >
                            {formatArabicDisplay(selectedMakhraj.testSyllable, true)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSpeak(selectedMakhraj.testSyllable)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E6E5] bg-white px-3 py-2 text-xs font-semibold text-[#0F6A5B] transition-colors hover:bg-[#EBF4F2] whitespace-nowrap shrink-0"
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Sinab tinglash
                        </button>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                        {selectedMakhraj.testNoteUz}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#E2E6E5] bg-white p-4">
                      <p className="text-xs font-semibold text-[#0F172A]">
                        Chiqish nuqtasi{' '}
                        <span dir="rtl" lang="ar" className="font-arabic font-medium text-[#0F6A5B]">
                          ({selectedMakhraj.subZoneAr})
                        </span>
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                        {selectedMakhraj.howToUz}
                      </p>
                      {selectedMakhraj.secondaryNoteUz && (
                        <p className="mt-2 text-xs leading-relaxed text-[#0F6A5B]">
                          {selectedMakhraj.secondaryNoteUz}
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl border border-[#E2E6E5] bg-[#FDF8F6] p-4">
                      <p className="text-xs font-semibold text-[#9A3412]">
                        Keng tarqalgan xato
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                        {selectedMakhraj.mistakeUz}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Word Builder */}
          <div className="mt-6 rounded-2xl border border-[#E2E6E5] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  Harflarni ulash mashqi
                </h3>
                <p className="text-xs text-[#64748B]">
                  Alohida harflar o‘ngdan chapga birlashganda qanday yozilishini ko‘ring.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBuilderLetters([])}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E6E5] px-3 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F6F8F7] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Tozalash
              </button>
            </div>

            <div className="mt-4 flex flex-col items-center justify-between gap-4 rounded-xl bg-[#F6F8F7] p-5 sm:flex-row">
              <div className="flex flex-wrap items-center gap-2" dir="rtl">
                {builderLetters.length === 0 ? (
                  <span dir="ltr" className="text-sm text-[#64748B]">
                    Yuqoridagi harfdan «+ Birlashtirgichga» tugmasini bosing
                  </span>
                ) : (
                  builderLetters.map((char, idx) => (
                    <span
                      key={`${char}-${idx}`}
                      className="inline-flex items-center gap-1.5"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setBuilderLetters((prev) => prev.filter((_, i) => i !== idx))
                        }
                        title="Olib tashlash"
                        className="font-arabic cursor-pointer rounded-lg border border-[#E2E6E5] bg-white px-3 py-1 text-2xl text-[#0F172A] hover:border-[#B42318] hover:text-[#B42318]"
                      >
                        {char}
                      </button>
                      {idx < builderLetters.length - 1 && (
                        <span className="text-sm text-[#64748B]">+</span>
                      )}
                    </span>
                  ))
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-[#64748B]">=</span>
                <button
                  type="button"
                  disabled={!joinedWord}
                  onClick={() => joinedWord && onSpeak(joinedWord)}
                  dir="rtl"
                  lang="ar"
                  className="font-arabic min-w-[100px] cursor-pointer rounded-lg bg-white px-4 py-2 text-center text-4xl font-semibold text-[#0F6A5B] border border-[#0F6A5B]/25 disabled:cursor-default disabled:opacity-40"
                >
                  {joinedWord || '—'}
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#64748B]">Tayyor misollar:</span>
              {WORD_BUILDER_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setBuilderLetters(preset.letters)}
                  className="cursor-pointer rounded-md border border-[#E2E6E5] bg-white px-2.5 py-1 text-xs font-medium text-[#475569] transition-colors hover:border-[#0F6A5B] hover:text-[#0F6A5B] whitespace-nowrap shrink-0"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
