import { useMemo, useState } from 'react';
import { CheckCircle2, Search, Volume2 } from 'lucide-react';
import { QURANIC_CATEGORIES, QURANIC_WORDS } from '../../data/quranicWords';
import { formatArabicDisplay } from '../../utils/arabic';

interface QuranicWordsPanelProps {
  masteredIds: string[];
  showHarakat: boolean;
  onToggleMastered: (id: string) => void;
  onSpeak: (text: string) => void;
}

export function QuranicWordsPanel({
  masteredIds,
  showHarakat,
  onToggleMastered,
  onSpeak,
}: QuranicWordsPanelProps) {
  const [category, setCategory] = useState<string>('Barchasi');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QURANIC_WORDS.filter((w) => {
      if (category !== 'Barchasi' && w.category !== category) return false;
      if (!q) return true;
      return (
        w.arabic.includes(q) ||
        w.uzbek.toLowerCase().includes(q) ||
        w.translit.toLowerCase().includes(q) ||
        (w.root?.includes(q) ?? false)
      );
    });
  }, [category, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#475569] tabular-nums">
          Yodlangan:{' '}
          <strong className="text-[#0F6A5B]">
            {masteredIds.length} / {QURANIC_WORDS.length}
          </strong>{' '}
          eng ko‘p uchraydigan Qur’oniy so‘z
        </p>

        <label className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="So‘z yoki ma’no qidiring..."
            className="w-full rounded-lg border border-[#E2E6E5] bg-white py-2 pr-3 pl-9 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F6A5B] focus:outline-none"
          />
        </label>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {QURANIC_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              category === cat
                ? 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]'
                : 'border-[#E2E6E5] bg-white text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((w) => {
          const done = masteredIds.includes(w.id);
          return (
            <article
              key={w.id}
              className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                done
                  ? 'border-[#0F6A5B]/45 bg-[#F2F8F6]'
                  : 'border-[#E2E6E5] bg-white hover:border-[#0F6A5B]/40'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-3xl font-semibold text-[#0F172A]"
                    >
                      {formatArabicDisplay(w.arabic, showHarakat)}
                    </p>
                    <p className="text-xs text-[#64748B]">{w.translit}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSpeak(w.arabic)}
                    aria-label={`${w.uzbek} talaffuzi`}
                    className="cursor-pointer rounded-lg border border-[#E2E6E5] bg-white p-2 text-[#0F6A5B] hover:bg-[#EBF4F2]"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-2 text-sm font-bold text-[#0F172A]">{w.uzbek}</p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  {w.approxFreq}
                  {w.root ? ` · Ildiz: ${w.root}` : ''}
                </p>

                <div className="mt-3 rounded-lg border border-[#E2E6E5]/80 bg-[#F9FBFA] px-3 py-2">
                  <p dir="rtl" lang="ar" className="font-arabic text-lg text-[#0F172A]">
                    {w.phraseArabic}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#475569]">
                    {w.phraseUzbek}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleMastered(w.id)}
                className={`mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold transition-colors ${
                  done
                    ? 'border-[#0F6A5B] bg-[#0F6A5B] text-white'
                    : 'border-[#E2E6E5] bg-white text-[#475569] hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B]'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {done ? 'Yodlangan' : 'Yodladim deb belgilash'}
              </button>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="py-10 text-center text-sm text-[#64748B]">So‘z topilmadi.</p>
      )}
    </div>
  );
}
