import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import {
  LETTER_MAKHRAJ_LIST,
  LETTER_MAKHRAJ_MAP,
  MAKHRAJ_REGIONS,
  MakhrajPoint,
  MakhrajRegionId,
} from '../data/makharijData';
import { formatArabicDisplay } from '../utils/arabic';
import { MakhrajDiagram } from './MakhrajDiagram';

interface MakhrajStudioProps {
  selectedLetterId: string;
  onSelectLetterId: (id: string) => void;
  showHarakat: boolean;
  onSpeak: (text: string) => void;
}

export function MakhrajStudio({
  selectedLetterId,
  onSelectLetterId,
  showHarakat,
  onSpeak,
}: MakhrajStudioProps) {
  const [regionFilter, setRegionFilter] = useState<'all' | MakhrajRegionId>('all');

  const currentInfo =
    LETTER_MAKHRAJ_MAP[selectedLetterId] ?? LETTER_MAKHRAJ_LIST[0];

  const currentRegion =
    MAKHRAJ_REGIONS.find((r) => r.id === currentInfo.regionId) ?? MAKHRAJ_REGIONS[0];

  const activeRegionOverview =
    regionFilter === 'all'
      ? null
      : MAKHRAJ_REGIONS.find((r) => r.id === regionFilter) ?? null;

  const filteredLetters = useMemo(() => {
    if (regionFilter === 'all') return LETTER_MAKHRAJ_LIST;
    const region = MAKHRAJ_REGIONS.find((r) => r.id === regionFilter);
    if (!region) return LETTER_MAKHRAJ_LIST;
    return LETTER_MAKHRAJ_LIST.filter((item) => region.letterIds.includes(item.letterId));
  }, [regionFilter]);

  const currentIndex = LETTER_MAKHRAJ_LIST.findIndex(
    (item) => item.letterId === currentInfo.letterId
  );
  const prevInfo =
    currentIndex > 0 ? LETTER_MAKHRAJ_LIST[currentIndex - 1] : null;
  const nextInfo =
    currentIndex < LETTER_MAKHRAJ_LIST.length - 1
      ? LETTER_MAKHRAJ_LIST[currentIndex + 1]
      : null;

  const handleSelectPoint = (point: MakhrajPoint) => {
    if (point.letterIds.length > 0) {
      // Cycle to the next letter sharing this point if current is already in it
      const idx = point.letterIds.indexOf(currentInfo.letterId);
      const nextId =
        idx >= 0 ? point.letterIds[(idx + 1) % point.letterIds.length] : point.letterIds[0];
      onSelectLetterId(nextId);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      {/* 5 Main Regions Filter */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRegionFilter('all')}
            className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              regionFilter === 'all'
                ? 'border-[#0F6A5B] bg-[#0F6A5B] text-white'
                : 'border-[#E2E6E5] bg-white text-[#475569] hover:border-[#0F6A5B]/40 hover:text-[#0F172A]'
            }`}
          >
            Barchasi (28)
          </button>
          {MAKHRAJ_REGIONS.map((region) => {
            const active = regionFilter === region.id;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => {
                  setRegionFilter(region.id);
                  if (!region.letterIds.includes(currentInfo.letterId)) {
                    onSelectLetterId(region.letterIds[0]);
                  }
                }}
                className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#0F6A5B] bg-[#0F6A5B] text-white'
                    : 'border-[#E2E6E5] bg-white text-[#475569] hover:border-[#0F6A5B]/40 hover:text-[#0F172A]'
                }`}
              >
                <span>{region.nameUz}</span>
                <span
                  dir="rtl"
                  lang="ar"
                  className={`font-arabic text-sm leading-none ${
                    active ? 'text-white/95' : 'text-[#0F6A5B]'
                  }`}
                >
                  {region.nameAr}
                </span>
              </button>
            );
          })}
        </div>

        {activeRegionOverview && (
          <div className="rounded-xl border border-[#0F6A5B]/20 bg-[#0F6A5B]/[0.04] px-4 py-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-semibold text-[#0F172A]">
                {activeRegionOverview.nameUz}{' '}
                <span dir="rtl" lang="ar" className="font-arabic text-base text-[#0F6A5B]">
                  ({activeRegionOverview.nameAr})
                </span>
              </p>
              <span className="text-xs font-medium text-[#0F6A5B]">
                {activeRegionOverview.subCountLabel}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#334155]">
              {activeRegionOverview.descriptionUz}
            </p>
          </div>
        )}
      </div>

      {/* Main Two-Column Studio */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Compact RTL Letter Selector + Interactive Diagram */}
        <div className="space-y-5 lg:col-span-5">
          <MakhrajDiagram
            activePointId={currentInfo.pointId}
            secondaryPointId={currentInfo.secondaryPointId}
            activeRegionId={currentInfo.regionId}
            onSelectPoint={handleSelectPoint}
          />

          <div className="rounded-2xl border border-[#E2E6E5] bg-white p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#0F172A]">
                Harfni tanlang ({filteredLetters.length})
              </p>
              <span className="text-[11px] text-[#64748B]">
                Sxemadagi nuqtalarni ham bosish mumkin
              </span>
            </div>
            <div dir="rtl" className="grid grid-cols-5 gap-2 sm:grid-cols-7 lg:grid-cols-5">
              {filteredLetters.map((item) => {
                const isSelected = item.letterId === currentInfo.letterId;
                return (
                  <button
                    key={item.letterId}
                    type="button"
                    onClick={() => onSelectLetterId(item.letterId)}
                    className={`flex min-h-[54px] cursor-pointer flex-col items-center justify-center rounded-xl border p-1.5 transition-colors ${
                      isSelected
                        ? 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]'
                        : 'border-[#E2E6E5] bg-white text-[#0F172A] hover:border-[#0F6A5B]/50'
                    }`}
                  >
                    <span lang="ar" className="font-arabic text-2xl leading-none">
                      {item.letter}
                    </span>
                    <span dir="ltr" className="mt-1 text-[10px] font-medium text-[#64748B]">
                      {item.nameUz.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Detailed Makhraj Card */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[#E2E6E5] bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E6E5] pb-5">
              <div className="flex items-center gap-4">
                <div
                  dir="rtl"
                  lang="ar"
                  className="font-arabic flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#0F6A5B]/25 bg-[#EBF4F2] text-4xl font-semibold text-[#0F6A5B]"
                >
                  {currentInfo.letter}
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#0F6A5B]">
                    {currentRegion.nameUz}{' '}
                    <span dir="rtl" lang="ar" className="font-arabic text-sm">
                      ({currentRegion.nameAr})
                    </span>
                  </p>
                  <h2 className="mt-0.5 text-2xl font-bold text-[#0F172A]">
                    {currentInfo.nameUz}{' '}
                    <span dir="rtl" lang="ar" className="font-arabic font-semibold text-[#475569]">
                      ({currentInfo.nameAr})
                    </span>
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#475569]">
                    {currentInfo.subZoneUz}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSpeak(currentInfo.nameAr)}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] px-3 py-2 text-xs font-semibold text-[#0F6A5B] transition-colors hover:bg-[#EBF4F2]"
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                Harf nomi
              </button>
            </div>

            {/* Classical Arabic Makhraj Name + Tajweed Sifat */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E6E5] bg-[#F8FAFA] px-4 py-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  Aniq mahraji (arabcha)
                </p>
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic mt-1 text-lg font-semibold text-[#0F172A]"
                >
                  {formatArabicDisplay(currentInfo.subZoneAr, showHarakat)}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {currentInfo.traits.map((trait) => (
                  <span
                    key={trait}
                    className="rounded-md border border-[#E2E6E5] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#334155]"
                  >
                    {trait}
                  </span>
                ))}
              </div>
            </div>

            {/* Tajweed Test Syllable + Example Word */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onSpeak(currentInfo.testSyllable)}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#0F6A5B]/25 bg-[#0F6A5B]/[0.04] p-4 text-left transition-colors hover:border-[#0F6A5B]/60"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#0F6A5B]">
                    Mahrajni sinash (sokin)
                  </p>
                  <p className="mt-1 text-xs text-[#475569]">{currentInfo.testNoteUz}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-3xl font-semibold text-[#0F172A]"
                  >
                    {currentInfo.testSyllable}
                  </span>
                  <Volume2 className="h-4 w-4 text-[#0F6A5B]" aria-hidden="true" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSpeak(currentInfo.exampleWord)}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E2E6E5] bg-white p-4 text-left transition-colors hover:border-[#0F6A5B]/50"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#64748B]">Misol so‘z</p>
                  <p className="mt-1 text-xs font-semibold text-[#0F172A]">
                    {currentInfo.exampleMeaning}
                  </p>
                  <p className="text-[11px] text-[#64748B]">{currentInfo.exampleTranslit}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-3xl font-semibold text-[#0F172A]"
                  >
                    {formatArabicDisplay(currentInfo.exampleWord, showHarakat)}
                  </span>
                  <Volume2 className="h-4 w-4 text-[#0F6A5B]" aria-hidden="true" />
                </div>
              </button>
            </div>

            {/* Step-by-step guide */}
            <div className="mt-6 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  Qanday talaffuz qilinadi?
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                  {currentInfo.howToUz}
                </p>
              </div>

              {currentInfo.secondaryNoteUz && (
                <div className="rounded-xl border border-[#0F6A5B]/20 bg-[#0F6A5B]/[0.03] px-4 py-3 text-xs leading-relaxed text-[#0F172A]">
                  <span className="font-semibold text-[#0F6A5B]">Qo‘shimcha mahraj: </span>
                  {currentInfo.secondaryNoteUz}
                </div>
              )}

              <div className="rounded-xl border border-[#E2E6E5] bg-[#F6F8F7] px-4 py-3 text-xs leading-relaxed text-[#334155]">
                <span className="font-semibold text-[#B42318]">Ko‘p uchraydigan xato: </span>
                {currentInfo.mistakeUz}
              </div>
            </div>

            {/* Sibling letters sharing same exact makhraj */}
            {currentInfo.sameMakhrajLetterIds.length > 0 && (
              <div className="mt-6 border-t border-[#E2E6E5] pt-4">
                <p className="text-xs font-semibold text-[#475569]">
                  Shu mahrajdan chiqadigan boshqa harflar (solishtiring):
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {currentInfo.sameMakhrajLetterIds.map((sibId) => {
                    const sib = LETTER_MAKHRAJ_MAP[sibId];
                    if (!sib) return null;
                    return (
                      <button
                        key={sibId}
                        type="button"
                        onClick={() => onSelectLetterId(sibId)}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E2E6E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/60 hover:text-[#0F6A5B]"
                      >
                        <span lang="ar" className="font-arabic text-xl leading-none text-[#0F6A5B]">
                          {sib.letter}
                        </span>
                        <span>{sib.nameUz}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Prev / Next letter */}
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#E2E6E5] pt-4">
              {prevInfo ? (
                <button
                  type="button"
                  onClick={() => onSelectLetterId(prevInfo.letterId)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E6E5] bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B]"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>
                    {prevInfo.nameUz.split(' ')[0]}{' '}
                    <span lang="ar" className="font-arabic text-base">
                      {prevInfo.letter}
                    </span>
                  </span>
                </button>
              ) : (
                <div />
              )}

              <span className="text-xs font-medium tabular-nums text-[#64748B]">
                {currentIndex + 1} / {LETTER_MAKHRAJ_LIST.length}
              </span>

              {nextInfo ? (
                <button
                  type="button"
                  onClick={() => onSelectLetterId(nextInfo.letterId)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F6A5B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0B5549]"
                >
                  <span>
                    {nextInfo.nameUz.split(' ')[0]}{' '}
                    <span lang="ar" className="font-arabic text-base">
                      {nextInfo.letter}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <div />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
