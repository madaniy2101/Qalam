import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search, Volume2 } from 'lucide-react';
import { CORE_SARF_VERBS } from '../../data/sarfRoots';
import { DictionaryEntry } from '../../types';
import { formatArabicDisplay } from '../../utils/arabic';

interface RootAndSarfPanelProps {
  wordDatabase: DictionaryEntry[];
  showHarakat: boolean;
  onSpeak: (text: string) => void;
}

function normalizeRootKey(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

export function RootAndSarfPanel({
  wordDatabase,
  showHarakat,
  onSpeak,
}: RootAndSarfPanelProps) {
  const [subView, setSubView] = useState<'roots' | 'sarf'>('roots');
  const [search, setSearch] = useState('');
  const [expandedRoot, setExpandedRoot] = useState<string | null>(null);

  const rootGroups = useMemo(() => {
    const map = new Map<string, DictionaryEntry[]>();
    for (const w of wordDatabase) {
      if (!w.root) continue;
      const key = normalizeRootKey(w.root);
      if (key.length < 3) continue;
      const list = map.get(key) ?? [];
      list.push(w);
      map.set(key, list);
    }
    return Array.from(map.entries())
      .map(([root, words]) => ({ root, words }))
      .sort((a, b) => b.words.length - a.words.length || a.root.localeCompare(b.root));
  }, [wordDatabase]);

  const filteredRoots = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rootGroups;
    return rootGroups.filter(
      (g) =>
        g.root.includes(q) ||
        g.root.replace(/\s+/g, '').includes(q.replace(/\s+/g, '')) ||
        g.words.some(
          (w) =>
            w.uzbek.toLowerCase().includes(q) ||
            w.translit.toLowerCase().includes(q) ||
            w.arabic.includes(q)
        )
    );
  }, [rootGroups, search]);

  const filteredVerbs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return CORE_SARF_VERBS;
    return CORE_SARF_VERBS.filter(
      (v) =>
        v.root.includes(q) ||
        v.meaningUz.toLowerCase().includes(q) ||
        v.bob.toLowerCase().includes(q) ||
        v.past.includes(q) ||
        v.present.includes(q)
    );
  }, [search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-lg bg-[#EAEFED] p-1">
          <button
            type="button"
            onClick={() => setSubView('roots')}
            className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              subView === 'roots'
                ? 'bg-white text-[#0F6A5B] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Ildiz xaritasi ({rootGroups.length})
          </button>
          <button
            type="button"
            onClick={() => setSubView('sarf')}
            className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              subView === 'sarf'
                ? 'bg-white text-[#0F6A5B] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Sarf jadvali ({CORE_SARF_VERBS.length})
          </button>
        </div>

        <label className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              subView === 'roots'
                ? 'Ildiz yoki so‘z qidiring (masalan: علم)...'
                : 'Fe’l yoki ma’no qidiring...'
            }
            className="w-full rounded-lg border border-[#E2E6E5] bg-white py-2 pr-3 pl-9 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F6A5B] focus:outline-none"
          />
        </label>
      </div>

      {subView === 'roots' ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRoots.slice(0, 90).map((group) => {
            const isOpen = expandedRoot === group.root;
            return (
              <div
                key={group.root}
                className="overflow-hidden rounded-xl border border-[#E2E6E5] bg-white transition-colors hover:border-[#0F6A5B]/50"
              >
                <button
                  type="button"
                  onClick={() => setExpandedRoot(isOpen ? null : group.root)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left"
                >
                  <div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-2xl font-semibold text-[#0F6A5B]"
                    >
                      {group.root}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B] tabular-nums">
                      {group.words.length} ta bog‘liq so‘z
                    </p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
                  )}
                </button>

                {!isOpen && (
                  <div className="border-t border-[#E2E6E5]/70 bg-[#F9FBFA] px-4 py-2 text-xs text-[#475569]">
                    {group.words
                      .slice(0, 2)
                      .map((w) => `${w.arabic} (${w.uzbek})`)
                      .join(' · ')}
                  </div>
                )}

                {isOpen && (
                  <div className="divide-y divide-[#E2E6E5]/70 border-t border-[#E2E6E5] bg-[#F9FBFA]">
                    {group.words.map((w) => (
                      <div
                        key={w.id}
                        className="flex items-center justify-between gap-2 px-4 py-2.5"
                      >
                        <div className="min-w-0">
                          <p
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-xl font-semibold text-[#0F172A]"
                          >
                            {formatArabicDisplay(w.arabic, showHarakat)}
                          </p>
                          <p className="truncate text-xs text-[#475569]">
                            {w.uzbek} <span className="text-[#94A3B8]">· {w.partOfSpeech}</span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSpeak(w.arabic)}
                          aria-label={`${w.uzbek} talaffuzi`}
                          className="cursor-pointer rounded-lg p-1.5 text-[#0F6A5B] hover:bg-[#EBF4F2]"
                        >
                          <Volume2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          {filteredRoots.length === 0 && (
            <p className="col-span-full py-8 text-center text-sm text-[#64748B]">
              Mos keladigan ildiz topilmadi.
            </p>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E2E6E5] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[#E2E6E5] bg-[#F6F8F7] text-xs font-semibold text-[#475569]">
                <tr>
                  <th className="px-4 py-3">Ildiz va ma’no</th>
                  <th className="px-3 py-3 text-center">Moziy (o‘tgan)</th>
                  <th className="px-3 py-3 text-center">Muzori’ (hozirgi)</th>
                  <th className="px-3 py-3 text-center">Amr (buyruq)</th>
                  <th className="px-3 py-3 text-center">Masdar</th>
                  <th className="px-3 py-3 text-center">Ismi fo‘il</th>
                  <th className="px-3 py-3 text-center">Ismi maf’ul</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6E5]">
                {filteredVerbs.map((v) => {
                  const forms = [
                    v.past,
                    v.present,
                    v.imperative,
                    v.masdar,
                    v.activeParticiple,
                    v.passiveParticiple,
                  ];
                  return (
                    <tr key={`${v.root}-${v.bob}`} className="hover:bg-[#F9FBFA]">
                      <td className="px-4 py-3">
                        <p
                          dir="rtl"
                          lang="ar"
                          className="font-arabic inline-block text-lg font-semibold text-[#0F6A5B]"
                        >
                          {v.root}
                        </p>
                        <p className="text-xs font-semibold text-[#0F172A]">{v.meaningUz}</p>
                        <p className="text-[11px] text-[#64748B]">{v.bob}</p>
                      </td>
                      {forms.map((form, i) => (
                        <td key={`${v.root}-${i}`} className="px-3 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => onSpeak(form)}
                            dir="rtl"
                            lang="ar"
                            title="Talaffuzni tinglash"
                            className="font-arabic cursor-pointer rounded-lg px-2 py-1 text-xl font-semibold text-[#0F172A] transition-colors hover:bg-[#EBF4F2] hover:text-[#0F6A5B]"
                          >
                            {formatArabicDisplay(form, showHarakat)}
                          </button>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredVerbs.length === 0 && (
            <p className="py-8 text-center text-sm text-[#64748B]">
              Mos keladigan fe’l topilmadi.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
