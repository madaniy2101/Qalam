import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Download,
  Plus,
  Search,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { DictionaryEntry, PartOfSpeech } from '../types';
import {
  DIALECT_ENTRIES,
  DIALECT_REGION_LABELS,
  DialectRegion,
} from '../data/dialectDictionary';
import { formatArabicDisplay, stripHarakat } from '../utils/arabic';

interface DictionaryViewProps {
  entries: DictionaryEntry[];
  bookmarkedIds: string[];
  showHarakat: boolean;
  onToggleHarakat: (value: boolean) => void;
  onToggleBookmark: (entryId: string) => void;
  onAddCustomWord: (entry: DictionaryEntry) => void;
  onDeleteCustomWord: (entryId: string) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => Promise<{ ok: boolean; message: string }>;
  onStartDictionaryQuiz: () => void;
  onSpeak: (text: string) => void;
}

const POS_FILTERS: { id: 'all' | PartOfSpeech; label: string }[] = [
  { id: 'all', label: 'Barchasi' },
  { id: 'ism', label: 'Ism' },
  { id: "fe'l", label: "Fe'l" },
  { id: 'sifat', label: 'Sifat' },
  { id: 'ibora', label: 'Ibora' },
  { id: 'ravish', label: 'Ravish' },
  { id: 'olmosh', label: 'Olmosh' },
  { id: 'harf', label: 'Harf/Predlog' },
  { id: 'son', label: 'Son' },
];

const PAGE_SIZE = 36;

export function DictionaryView({
  entries,
  bookmarkedIds,
  showHarakat,
  onToggleHarakat,
  onToggleBookmark,
  onAddCustomWord,
  onDeleteCustomWord,
  onExportBackup,
  onImportBackup,
  onStartDictionaryQuiz,
  onSpeak,
}: DictionaryViewProps) {
  const [dictionaryMode, setDictionaryMode] = useState<'fusha' | 'lahja'>('fusha');
  const [dialectRegion, setDialectRegion] = useState<'all' | DialectRegion>('all');
  const [dialectQuery, setDialectQuery] = useState('');
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPos, setSelectedPos] = useState<'all' | PartOfSpeech>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showAddModal, setShowAddModal] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const res = await onImportBackup(file);
    setBackupMessage({ ok: res.ok, text: res.message });
    window.setTimeout(() => setBackupMessage(null), 4000);
  };

  const categories = useMemo(() => {
    const unique = Array.from(new Set(entries.map((e) => e.category)));
    return unique;
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const normalizedQueryAr = stripHarakat(query.trim());

    return entries.filter((entry) => {
      if (onlyBookmarked && !bookmarkedIds.includes(entry.id)) return false;
      if (selectedCategory !== 'all' && entry.category !== selectedCategory) return false;
      if (selectedPos !== 'all' && entry.partOfSpeech !== selectedPos) return false;

      if (!trimmed) return true;

      const arPlain = stripHarakat(entry.arabic);
      const rootPlain = entry.root ? stripHarakat(entry.root) : '';
      const pluralPlain = entry.pluralOrPresent ? stripHarakat(entry.pluralOrPresent) : '';

      return (
        entry.uzbek.toLowerCase().includes(trimmed) ||
        entry.translit.toLowerCase().includes(trimmed) ||
        entry.category.toLowerCase().includes(trimmed) ||
        arPlain.includes(normalizedQueryAr) ||
        rootPlain.includes(normalizedQueryAr) ||
        pluralPlain.includes(normalizedQueryAr)
      );
    });
  }, [entries, query, selectedCategory, selectedPos, onlyBookmarked, bookmarkedIds]);

  const filteredDialects = useMemo(() => {
    const trimmed = dialectQuery.trim().toLowerCase();
    const arNeedle = stripHarakat(dialectQuery.trim());

    return DIALECT_ENTRIES.filter((item) => {
      if (dialectRegion !== 'all' && item.region !== dialectRegion) return false;
      if (!trimmed) return true;

      return (
        item.uzbek.toLowerCase().includes(trimmed) ||
        item.dialectTranslit.toLowerCase().includes(trimmed) ||
        item.fushaTranslit.toLowerCase().includes(trimmed) ||
        item.category.toLowerCase().includes(trimmed) ||
        item.dialectLabel.toLowerCase().includes(trimmed) ||
        stripHarakat(item.dialectArabic).includes(arNeedle) ||
        stripHarakat(item.fushaArabic).includes(arNeedle)
      );
    });
  }, [dialectQuery, dialectRegion]);

  const dialectCounts = useMemo(
    () => ({
      all: DIALECT_ENTRIES.length,
      misr: DIALECT_ENTRIES.filter((d) => d.region === 'misr').length,
      shom: DIALECT_ENTRIES.filter((d) => d.region === 'shom').length,
      xalij: DIALECT_ENTRIES.filter((d) => d.region === 'xalij').length,
    }),
    []
  );

  const visibleEntries = filteredEntries.slice(0, visibleCount);
  const hasMore = filteredEntries.length > visibleCount;

  const handleResetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setSelectedPos('all');
    setOnlyBookmarked(false);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E6E5] pb-6">
        <div>
          <p className="text-xs font-semibold text-[#0F6A5B] tabular-nums">
            {dictionaryMode === 'fusha'
              ? `So‘z bazasi · ${entries.length} ta arabcha–o‘zbekcha so‘z`
              : `So‘zlashuv bazasi · ${DIALECT_ENTRIES.length} ta lahja va fusha juftligi`}
          </p>
          <h1 className="headline-balance mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            {dictionaryMode === 'fusha'
              ? 'Arabcha–o‘zbekcha lug‘at'
              : 'Lahja va fusha lug‘ati'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#475569]">
            {dictionaryMode === 'fusha'
              ? 'O‘zbekcha, arabcha (harakatli yoki harakatsiz), transliteratsiya yoki ildiz harflari bo‘yicha darhol qidiring.'
              : 'Misr, Shom va Xalij lahjalaridagi eng ko‘p ishlatiladigan so‘zlarni ularning to‘g‘ri adabiy (fusha) shakli bilan solishtirib o‘rganing.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg bg-[#EAEFED] p-1">
            <button
              type="button"
              onClick={() => setDictionaryMode('fusha')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                dictionaryMode === 'fusha'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569]'
              }`}
            >
              Lug‘at ({entries.length})
            </button>
            <button
              type="button"
              onClick={() => setDictionaryMode('lahja')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                dictionaryMode === 'lahja'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569]'
              }`}
            >
              Lahja ({DIALECT_ENTRIES.length})
            </button>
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

          <button
            type="button"
            onClick={onExportBackup}
            title="Saqlangan so‘zlar va natijalarni faylga yuklab olish"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E6E5] bg-white px-3 py-2 text-xs font-semibold text-[#475569] transition-colors hover:border-[#0F6A5B]/40 hover:text-[#0F6A5B] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Zaxiralash
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Zaxira faylidan so‘zlar va natijalarni tiklash"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E6E5] bg-white px-3 py-2 text-xs font-semibold text-[#475569] transition-colors hover:border-[#0F6A5B]/40 hover:text-[#0F6A5B] whitespace-nowrap shrink-0"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Tiklash
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F6A5B] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B5549] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            So‘z qo‘shish
          </button>
        </div>
      </div>

      {backupMessage && (
        <div
          role="status"
          className={`mt-4 rounded-lg border px-4 py-2.5 text-xs font-medium ${
            backupMessage.ok
              ? 'border-[#0F6A5B]/30 bg-[#ECFDF5] text-[#0F6A5B]'
              : 'border-[#B91C1C]/25 bg-[#FEF2F2] text-[#991B1B]'
          }`}
        >
          {backupMessage.text}
        </div>
      )}

      {dictionaryMode === 'lahja' ? (
        <div className="mt-6 space-y-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-lg">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={dialectQuery}
                onChange={(e) => setDialectQuery(e.target.value)}
                placeholder="Lahja yoki fusha qidirish: qalaysiz, إزيّك, كيف حالك..."
                className="w-full rounded-lg border border-[#E2E6E5] bg-white py-2.5 pr-4 pl-10 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0F6A5B] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `Barchasi (${dialectCounts.all})` },
                  { id: 'misr', label: `${DIALECT_REGION_LABELS.misr} (${dialectCounts.misr})` },
                  { id: 'shom', label: `${DIALECT_REGION_LABELS.shom} (${dialectCounts.shom})` },
                  { id: 'xalij', label: `${DIALECT_REGION_LABELS.xalij} (${dialectCounts.xalij})` },
                ] as const
              ).map((item) => {
                const active = dialectRegion === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDialectRegion(item.id)}
                    className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      active
                        ? 'bg-[#0F6A5B] text-white'
                        : 'bg-[#EAEFED] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums">
            <span>
              Topildi: <strong className="text-[#0F172A]">{filteredDialects.length}</strong> ta
              lahja so‘zi
            </span>
            {(dialectQuery || dialectRegion !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setDialectQuery('');
                  setDialectRegion('all');
                }}
                className="cursor-pointer font-semibold text-[#0F6A5B] hover:text-[#0B5549]"
              >
                Filtrlarni tozalash
              </button>
            )}
          </div>

          {filteredDialects.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E6E5] bg-white p-10 text-center">
              <p className="text-base font-semibold text-[#0F172A]">Lahja so‘zi topilmadi</p>
              <p className="mt-1 text-sm text-[#64748B]">
                Qidiruv so‘zini o‘zgartiring yoki boshqa lahjani tanlang.
              </p>
            </div>
          ) : (
            <div className="grid gap-3.5 md:grid-cols-2">
              {filteredDialects.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-[#E2E6E5] bg-white p-4 sm:p-5"
                >
                  <p className="text-xs font-medium text-[#64748B]">
                    <span className="font-semibold text-[#0F6A5B]">{item.dialectLabel}</span>
                    {' · '}
                    {item.category}
                  </p>

                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#E2E6E5] bg-[#FFFFFF] p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-[#64748B]">
                          Lahja (so‘zlashuv)
                        </span>
                        <button
                          type="button"
                          onClick={() => onSpeak(item.dialectArabic.replace(/\//g, '، '))}
                          aria-label={`${item.uzbek} lahja talaffuzini tinglash`}
                          className="cursor-pointer rounded-md p-1 text-[#64748B] transition-colors hover:bg-[#EAEFED] hover:text-[#0F6A5B]"
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic mt-1 text-right text-2xl leading-snug font-medium text-[#0F172A]"
                      >
                        {formatArabicDisplay(item.dialectArabic, showHarakat)}
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">{item.dialectTranslit}</p>
                    </div>

                    <div className="rounded-xl border border-[#0F6A5B]/20 bg-[#F6F8F7] p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#0F6A5B]">
                          Fusha (to‘g‘ri shakli)
                        </span>
                        <button
                          type="button"
                          onClick={() => onSpeak(item.fushaArabic.replace(/\//g, '، '))}
                          aria-label={`${item.uzbek} fusha talaffuzini tinglash`}
                          className="cursor-pointer rounded-md p-1 text-[#0F6A5B] transition-colors hover:bg-white"
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic mt-1 text-right text-2xl leading-snug font-semibold text-[#0F6A5B]"
                      >
                        {formatArabicDisplay(item.fushaArabic, showHarakat)}
                      </p>
                      <p className="mt-1 text-xs text-[#475569]">{item.fushaTranslit}</p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm font-bold text-[#0F172A]">{item.uzbek}</p>
                  {item.noteUz && (
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                      {item.noteUz}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
      {/* Search & Filter Toolbar */}
      <div className="mt-6 space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Qidirish: kitob, كتاب, kataba yoki ك ت ب..."
              className="w-full rounded-lg border border-[#E2E6E5] bg-white py-2.5 pr-4 pl-10 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0F6A5B] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Mavzu bo'yicha saralash"
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="w-full rounded-lg border border-[#E2E6E5] bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
            >
              <option value="all">Barcha mavzular ({categories.length})</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 md:col-span-3">
            <button
              type="button"
              onClick={() => {
                setOnlyBookmarked((prev) => !prev);
                setVisibleCount(PAGE_SIZE);
              }}
              className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                onlyBookmarked
                  ? 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]'
                  : 'border-[#E2E6E5] bg-white text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Bookmark
                className="h-3.5 w-3.5"
                fill={onlyBookmarked ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              Saqlangan ({bookmarkedIds.length})
            </button>

            <button
              type="button"
              onClick={onStartDictionaryQuiz}
              className="cursor-pointer rounded-lg border border-[#E2E6E5] bg-white px-3 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B] hover:text-[#0F6A5B] whitespace-nowrap shrink-0"
            >
              Test
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {POS_FILTERS.map((pos) => {
            const active = selectedPos === pos.id;
            return (
              <button
                key={pos.id}
                type="button"
                onClick={() => {
                  setSelectedPos(pos.id);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0F6A5B] text-white'
                    : 'bg-[#EAEFED] text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {pos.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums">
          <span>
            Topildi: <strong className="text-[#0F172A]">{filteredEntries.length}</strong> ta
            so‘z
          </span>
          {(query || selectedCategory !== 'all' || selectedPos !== 'all' || onlyBookmarked) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="cursor-pointer font-semibold text-[#0F6A5B] hover:text-[#0B5549]"
            >
              Filtrlarni tozalash
            </button>
          )}
        </div>
      </div>

      {/* Dictionary Entries Grid */}
      {visibleEntries.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#E2E6E5] bg-white p-10 text-center">
          <p className="text-base font-semibold text-[#0F172A]">Hech qanday so‘z topilmadi</p>
          <p className="mt-1 text-sm text-[#64748B]">
            Qidiruv so‘zini o‘zgartiring yoki «So‘z qo‘shish» tugmasi orqali bazaga yangi
            so‘z kiriting.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 cursor-pointer rounded-lg border border-[#E2E6E5] px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F6F8F7]"
          >
            Barcha so‘zlarni ko‘rsatish
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleEntries.map((entry) => {
              const isBookmarked = bookmarkedIds.includes(entry.id);
              return (
                <article
                  key={entry.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E2E6E5] bg-white p-4 transition-colors hover:border-[#0F6A5B]/45"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[11px] font-medium text-[#64748B]">
                        {entry.partOfSpeech} · {entry.category}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSpeak(entry.arabic)}
                          aria-label={`${entry.uzbek} talaffuzini tinglash`}
                          className="cursor-pointer rounded-md p-1.5 text-[#475569] hover:bg-[#EBF4F2] hover:text-[#0F6A5B]"
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(entry.id)}
                          aria-label={
                            isBookmarked ? 'Saqlangandan olib tashlash' : 'So‘zni saqlash'
                          }
                          className={`cursor-pointer rounded-md p-1.5 transition-colors ${
                            isBookmarked
                              ? 'text-[#0F6A5B] hover:bg-[#EBF4F2]'
                              : 'text-[#64748B] hover:bg-[#F1F5F4] hover:text-[#0F172A]'
                          }`}
                        >
                          <Bookmark
                            className="h-3.5 w-3.5"
                            fill={isBookmarked ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </button>
                        {entry.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomWord(entry.id)}
                            aria-label={`${entry.uzbek} so‘zini o‘chirish`}
                            className="cursor-pointer rounded-md p-1.5 text-[#64748B] hover:bg-[#FEF3F2] hover:text-[#B42318]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-base font-bold text-[#0F172A]">{entry.uzbek}</p>
                        <p className="text-xs text-[#64748B]">{entry.translit}</p>
                      </div>
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-3xl font-semibold text-[#0F6A5B] shrink-0"
                      >
                        {formatArabicDisplay(entry.arabic, showHarakat)}
                      </p>
                    </div>
                  </div>

                  {(entry.root || entry.pluralOrPresent || entry.exampleArabic) && (
                    <div className="mt-3 border-t border-[#E2E6E5] pt-2.5 text-xs text-[#475569] space-y-1">
                      {(entry.root || entry.pluralOrPresent) && (
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
                          {entry.root && (
                            <span>
                              Ildiz:{' '}
                              <span dir="rtl" lang="ar" className="font-arabic text-sm text-[#0F172A]">
                                {entry.root}
                              </span>
                            </span>
                          )}
                          {entry.pluralOrPresent && (
                            <span>
                              {entry.partOfSpeech === "fe'l" ? 'Hozirgi:' : 'Ko‘plik:'}{' '}
                              <span dir="rtl" lang="ar" className="font-arabic text-sm text-[#0F172A]">
                                {formatArabicDisplay(entry.pluralOrPresent, showHarakat)}
                              </span>
                            </span>
                          )}
                        </div>
                      )}
                      {entry.exampleArabic && (
                        <p
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-right text-base leading-relaxed text-[#0F172A]"
                        >
                          {formatArabicDisplay(entry.exampleArabic, showHarakat)}
                        </p>
                      )}
                      {entry.exampleUzbek && (
                        <p className="text-[11px] text-[#64748B]">{entry.exampleUzbek}</p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {hasMore && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="cursor-pointer rounded-lg border border-[#E2E6E5] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B] hover:text-[#0F6A5B] tabular-nums"
              >
                Ko‘proq ko‘rsatish ({filteredEntries.length - visibleCount} ta qoldi)
              </button>
            </div>
          )}
        </>
      )}
        </>
      )}

      {showAddModal && (
        <AddWordModal
          categories={categories}
          onClose={() => setShowAddModal(false)}
          onSave={(entry) => {
            onAddCustomWord(entry);
            setShowAddModal(false);
          }}
        />
      )}
    </div>
  );
}

interface AddWordModalProps {
  categories: string[];
  onClose: () => void;
  onSave: (entry: DictionaryEntry) => void;
}

function AddWordModal({ categories, onClose, onSave }: AddWordModalProps) {
  const [arabic, setArabic] = useState('');
  const [translit, setTranslit] = useState('');
  const [uzbek, setUzbek] = useState('');
  const [category, setCategory] = useState(categories[0] || 'Shaxsiy lug‘at');
  const [partOfSpeech, setPartOfSpeech] = useState<PartOfSpeech>('ism');
  const [root, setRoot] = useState('');
  const [pluralOrPresent, setPluralOrPresent] = useState('');
  const [exampleArabic, setExampleArabic] = useState('');
  const [exampleUzbek, setExampleUzbek] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!arabic.trim() || !uzbek.trim()) {
      setError("Arabcha so'z va o'zbekcha ma'noni kiriting.");
      return;
    }
    onSave({
      id: `custom-dict-${Date.now()}`,
      arabic: arabic.trim(),
      translit: translit.trim() || arabic.trim(),
      uzbek: uzbek.trim(),
      category: category.trim() || 'Shaxsiy lug‘at',
      partOfSpeech,
      root: root.trim() || undefined,
      pluralOrPresent: pluralOrPresent.trim() || undefined,
      exampleArabic: exampleArabic.trim() || undefined,
      exampleUzbek: exampleUzbek.trim() || undefined,
      isCustom: true,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-word-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E2E6E5] bg-white p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E6E5] pb-4">
          <div>
            <h2 id="add-word-title" className="text-lg font-bold text-[#0F172A]">
              So‘z bazasiga qo‘shish
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Yangi so‘z ushbu qurilmadagi lug‘atga va testlarga qo‘shiladi.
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

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#475569]">
                Arabcha so‘z *
              </label>
              <input
                dir="rtl"
                lang="ar"
                type="text"
                value={arabic}
                onChange={(e) => setArabic(e.target.value)}
                placeholder="مِفْتَاحٌ"
                className="font-arabic mt-1 w-full rounded-lg border border-[#E2E6E5] px-3 py-2 text-lg text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569]">
                O‘zbekcha ma’no *
              </label>
              <input
                type="text"
                value={uzbek}
                onChange={(e) => setUzbek(e.target.value)}
                placeholder="Kalit"
                className="mt-1 w-full rounded-lg border border-[#E2E6E5] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#475569]">O‘qilishi</label>
              <input
                type="text"
                value={translit}
                onChange={(e) => setTranslit(e.target.value)}
                placeholder="miftāḥun"
                className="mt-1 w-full rounded-lg border border-[#E2E6E5] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569]">So‘z turkumi</label>
              <select
                value={partOfSpeech}
                onChange={(e) => setPartOfSpeech(e.target.value as PartOfSpeech)}
                className="mt-1 w-full rounded-lg border border-[#E2E6E5] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
              >
                {POS_FILTERS.filter((p) => p.id !== 'all').map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#475569]">Mavzu</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Shaxsiy lug‘at"
                className="mt-1 w-full rounded-lg border border-[#E2E6E5] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569]">Ildiz</label>
              <input
                dir="rtl"
                lang="ar"
                type="text"
                value={root}
                onChange={(e) => setRoot(e.target.value)}
                placeholder="ف ت ح"
                className="font-arabic mt-1 w-full rounded-lg border border-[#E2E6E5] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569]">
                Ko‘plik / Hozirgi
              </label>
              <input
                dir="rtl"
                lang="ar"
                type="text"
                value={pluralOrPresent}
                onChange={(e) => setPluralOrPresent(e.target.value)}
                placeholder="مَفَاتِيحُ"
                className="font-arabic mt-1 w-full rounded-lg border border-[#E2E6E5] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569]">
              Misol gap (arabcha)
            </label>
            <input
              dir="rtl"
              lang="ar"
              type="text"
              value={exampleArabic}
              onChange={(e) => setExampleArabic(e.target.value)}
              placeholder="أَيْنَ مِفْتَاحُ الْبَيْتِ؟"
              className="font-arabic mt-1 w-full rounded-lg border border-[#E2E6E5] px-3 py-2 text-base text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569]">
              Misol gap tarjimasi
            </label>
            <input
              type="text"
              value={exampleUzbek}
              onChange={(e) => setExampleUzbek(e.target.value)}
              placeholder="Uyning kaliti qayerda?"
              className="mt-1 w-full rounded-lg border border-[#E2E6E5] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
            />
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
