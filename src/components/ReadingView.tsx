import { useState } from 'react';
import { BookOpen, CheckCircle2, Eye, EyeOff, Volume2 } from 'lucide-react';
import { HARAKAT_GUIDE } from '../data/arabicData';
import { ALL_READING_PASSAGES as READING_PASSAGES } from '../data/curriculum';
import {
  OFFLINE_GRAMMAR_CARDS,
  OFFLINE_VERB_CONJUGATIONS,
} from '../data/offlineExpansion';
import { ReadingToken, UserProgress } from '../types';
import { formatArabicDisplay } from '../utils/arabic';

interface ReadingViewProps {
  showHarakat: boolean;
  onToggleHarakat: (value: boolean) => void;
  progress: UserProgress;
  onToggleReadPassage: (passageId: string) => void;
  onSpeak: (text: string) => void;
}

export function ReadingView({
  showHarakat,
  onToggleHarakat,
  progress,
  onToggleReadPassage,
  onSpeak,
}: ReadingViewProps) {
  const [viewMode, setViewMode] = useState<'passages' | 'grammar'>('passages');
  const [selectedPassageId, setSelectedPassageId] = useState(READING_PASSAGES[0].id);
  const [selectedVerbId, setSelectedVerbId] = useState(OFFLINE_VERB_CONJUGATIONS[0].id);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showTranslit, setShowTranslit] = useState(false);
  const [selectedToken, setSelectedToken] = useState<ReadingToken | null>(null);

  const selectedVerb =
    OFFLINE_VERB_CONJUGATIONS.find((v) => v.id === selectedVerbId) ??
    OFFLINE_VERB_CONJUGATIONS[0];

  const passage =
    READING_PASSAGES.find((p) => p.id === selectedPassageId) ?? READING_PASSAGES[0];
  const isRead = progress.readPassageIds.includes(passage.id);

  const handleSelectPassage = (id: string) => {
    setSelectedPassageId(id);
    setSelectedToken(null);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E6E5] pb-6">
        <div>
          <p className="text-xs font-semibold text-[#0F6A5B]">
            O‘qish mashqlari · Harakatli va harakatsiz rejim
          </p>
          <h1 className="headline-balance mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Harakatli va harakatsiz o‘qish studiyasi
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#475569]">
            Avval harakatlar bilan o‘qib oling, so‘ng «Harakatsiz» rejimiga o‘tib o‘zingizni
            sinang. Istalgan so‘zni bosib tarjimasi va talaffuzini ko‘ring.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg bg-[#EAEFED] p-1">
            <button
              type="button"
              onClick={() => setViewMode('passages')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                viewMode === 'passages' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569]'
              }`}
            >
              Matnlar ({READING_PASSAGES.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grammar')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'grammar' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569]'
              }`}
            >
              Grammatika va fe’llar
            </button>
          </div>

          <div className="inline-flex items-center rounded-lg bg-[#EAEFED] p-1">
            <button
              type="button"
              onClick={() => onToggleHarakat(true)}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                showHarakat ? 'bg-white text-[#0F6A5B] shadow-xs' : 'text-[#475569]'
              }`}
            >
              Harakatli
            </button>
            <button
              type="button"
              onClick={() => onToggleHarakat(false)}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                !showHarakat ? 'bg-white text-[#0F6A5B] shadow-xs' : 'text-[#475569]'
              }`}
            >
              Harakatsiz
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'grammar' ? (
        <div className="mt-6 space-y-8">
          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#0F6A5B]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Asosiy grammatika qoidalari
                </h2>
              </div>
              <p className="text-xs text-[#64748B] tabular-nums">
                {OFFLINE_GRAMMAR_CARDS.length} ta mavzu · Oflayn qo‘llanma
              </p>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {OFFLINE_GRAMMAR_CARDS.map((card) => (
                <article
                  key={card.id}
                  className="flex flex-col rounded-2xl border border-[#E2E6E5] bg-white p-5"
                >
                  <p className="text-xs font-medium text-[#0F6A5B]">{card.subtitleUz}</p>
                  <h3 className="mt-1 text-base font-bold text-[#0F172A]">{card.titleUz}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {card.explanationUz}
                  </p>

                  <div className="mt-4 divide-y divide-[#E2E6E5] rounded-xl border border-[#E2E6E5] bg-[#F6F8F7] px-3.5">
                    {card.examples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[#0F172A]">{ex.uzbek}</p>
                          <p className="text-[11px] text-[#64748B]">{ex.translit}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSpeak(ex.arabic.replace(/←|\//g, ' '))}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-right transition-colors hover:bg-white"
                        >
                          <span
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-lg font-medium text-[#0F172A]"
                          >
                            {formatArabicDisplay(ex.arabic, showHarakat)}
                          </span>
                          <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#0F6A5B]" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <p className="mt-3.5 text-xs text-[#64748B]">
                    <span className="font-semibold text-[#0F172A]">Maslahat: </span>
                    {card.tipUz}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#E2E6E5] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E6E5] pb-4">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Fe’l tuslanish jadvali
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  O‘tgan va hozirgi zamondagi eng asosiy fe’l qoliplari. Talaffuzni eshitish
                  uchun istalgan shaklga bosing.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {OFFLINE_VERB_CONJUGATIONS.map((verb) => {
                  const active = verb.id === selectedVerb.id;
                  return (
                    <button
                      key={verb.id}
                      type="button"
                      onClick={() => setSelectedVerbId(verb.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]'
                          : 'border-[#E2E6E5] bg-[#F6F8F7] text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      <span dir="rtl" lang="ar" className="font-arabic text-base">
                        {formatArabicDisplay(verb.pastBase, showHarakat)}
                      </span>
                      <span>· {verb.meaningUz}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E6E5] text-xs font-semibold text-[#64748B]">
                    <th className="py-2.5 pr-4">Olmosh</th>
                    <th className="py-2.5 px-4">O‘tgan zamon</th>
                    <th className="py-2.5 pl-4">Hozirgi zamon</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6E5]">
                  {selectedVerb.rows.map((row) => (
                    <tr key={row.pronounAr}>
                      <td className="py-3 pr-4">
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-xl font-medium text-[#0F172A]"
                        >
                          {formatArabicDisplay(row.pronounAr, showHarakat)}
                        </span>
                        <span className="ml-2 text-xs text-[#64748B]">{row.pronounUz}</span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => onSpeak(row.pastAr)}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 transition-colors hover:bg-[#F6F8F7]"
                        >
                          <span
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-xl font-medium text-[#0F172A]"
                          >
                            {formatArabicDisplay(row.pastAr, showHarakat)}
                          </span>
                          <span className="text-xs text-[#64748B]">{row.pastTranslit}</span>
                          <Volume2 className="h-3.5 w-3.5 text-[#0F6A5B]" aria-hidden="true" />
                        </button>
                      </td>
                      <td className="py-3 pl-4">
                        <button
                          type="button"
                          onClick={() => onSpeak(row.presentAr)}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 transition-colors hover:bg-[#F6F8F7]"
                        >
                          <span
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-xl font-medium text-[#0F6A5B]"
                          >
                            {formatArabicDisplay(row.presentAr, showHarakat)}
                          </span>
                          <span className="text-xs text-[#64748B]">{row.presentTranslit}</span>
                          <Volume2 className="h-3.5 w-3.5 text-[#0F6A5B]" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : (
        <>
          {/* Passage selector tabs */}
          <div className="mt-6 flex flex-wrap gap-2">
            {READING_PASSAGES.map((item) => {
          const active = item.id === passage.id;
          const completed = progress.readPassageIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectPassage(item.id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]'
                  : 'border-[#E2E6E5] bg-white text-[#475569] hover:border-[#0F6A5B]/50 hover:text-[#0F172A]'
              }`}
            >
              <span>
                {item.order}. {item.title}
              </span>
              {completed && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {/* Two-zone reading canvas */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-[#E2E6E5] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6E5] pb-4">
              <div>
                <p className="text-xs text-[#64748B]">
                  {passage.level} · {passage.lines.length} ta gap
                </p>
                <h2 className="mt-0.5 text-xl font-bold text-[#0F172A]">{passage.title}</h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowTranslit((prev) => !prev)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    showTranslit
                      ? 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]'
                      : 'border-[#E2E6E5] text-[#475569] hover:bg-[#F6F8F7]'
                  }`}
                >
                  {showTranslit ? (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  O‘qilishi
                </button>
                <button
                  type="button"
                  onClick={() => setShowTranslation((prev) => !prev)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    showTranslation
                      ? 'border-[#0F6A5B] bg-[#EBF4F2] text-[#0F6A5B]'
                      : 'border-[#E2E6E5] text-[#475569] hover:bg-[#F6F8F7]'
                  }`}
                >
                  {showTranslation ? (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  Tarjima
                </button>
              </div>
            </div>

            <p className="mt-4 text-sm text-[#475569]">{passage.contextUz}</p>

            <div className="mt-6 divide-y divide-[#E2E6E5]">
              {passage.lines.map((line, lineIdx) => {
                const fullArabic = line.tokens.map((t) => t.arabic).join(' ');
                const fullTranslit = line.tokens.map((t) => t.translit).join(' ');

                return (
                  <div key={lineIdx} className="py-5 first:pt-2 last:pb-2">
                    <div className="flex items-start justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => onSpeak(fullArabic)}
                        aria-label="Gapni tinglash"
                        className="mt-2 cursor-pointer rounded-lg border border-[#E2E6E5] p-2 text-[#475569] transition-colors hover:border-[#0F6A5B] hover:text-[#0F6A5B] shrink-0"
                      >
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <div className="flex-1 text-right">
                        {line.speaker && (
                          <p
                            dir="rtl"
                            lang="ar"
                            className="font-arabic mb-1 text-sm font-semibold text-[#0F6A5B]"
                          >
                            {formatArabicDisplay(line.speaker, showHarakat)}:
                          </p>
                        )}
                        <div
                          dir="rtl"
                          lang="ar"
                          className="font-arabic flex flex-wrap justify-start gap-x-2.5 gap-y-2 text-2xl leading-loose sm:text-3xl"
                        >
                          {line.tokens.map((token, tokIdx) => {
                            const isSelected =
                              selectedToken?.arabic === token.arabic &&
                              selectedToken?.uzbek === token.uzbek;
                            return (
                              <button
                                key={`${lineIdx}-${tokIdx}`}
                                type="button"
                                onClick={() => {
                                  setSelectedToken(token);
                                  onSpeak(token.arabic);
                                }}
                                className={`cursor-pointer rounded-lg px-1.5 py-0.5 transition-colors ${
                                  isSelected
                                    ? 'bg-[#EBF4F2] text-[#0F6A5B] underline decoration-[#0F6A5B] underline-offset-4'
                                    : 'text-[#0F172A] hover:bg-[#F1F5F4]'
                                }`}
                              >
                                {formatArabicDisplay(token.arabic, showHarakat)}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {(showTranslit || showTranslation) && (
                      <div className="mt-3 pl-12 space-y-1">
                        {showTranslit && (
                          <p className="text-xs text-[#64748B]">{fullTranslit}</p>
                        )}
                        {showTranslation && (
                          <p className="text-sm font-medium text-[#475569]">
                            {line.translationUz}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end border-t border-[#E2E6E5] pt-4">
              <button
                type="button"
                onClick={() => onToggleReadPassage(passage.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  isRead
                    ? 'bg-[#0F6A5B] text-white hover:bg-[#0B5549]'
                    : 'border border-[#0F6A5B] bg-white text-[#0F6A5B] hover:bg-[#EBF4F2]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {isRead ? 'O‘qilgan' : 'O‘qib bo‘ldim'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Zone: Selected Word Inspector + Quick Harakat Legend */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-[#E2E6E5] bg-white p-5">
            <h3 className="text-sm font-bold text-[#0F172A]">So‘z tahlili</h3>
            {selectedToken ? (
              <div className="mt-4">
                <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F6F8F7] px-4 py-5">
                  <button
                    type="button"
                    onClick={() => onSpeak(selectedToken.arabic)}
                    aria-label="So'zni tinglash"
                    className="cursor-pointer rounded-lg border border-[#E2E6E5] bg-white p-2 text-[#0F6A5B] hover:bg-[#EBF4F2]"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-4xl font-semibold text-[#0F172A]"
                  >
                    {selectedToken.arabic}
                  </p>
                </div>

                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between gap-4 border-b border-[#E2E6E5] pb-2">
                    <dt className="text-[#64748B]">O‘qilishi</dt>
                    <dd className="font-medium text-[#0F172A]">{selectedToken.translit}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#64748B]">Ma’nosi</dt>
                    <dd className="font-semibold text-[#0F6A5B] text-right">
                      {selectedToken.uzbek}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                Matndagi istalgan arabcha so‘zni bosing — uning harakatli shakli,
                o‘qilishi va o‘zbekcha ma’nosi shu yerda chiqadi.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[#E2E6E5] bg-white p-5">
            <h3 className="text-sm font-bold text-[#0F172A]">Harakatlar qo‘llanmasi</h3>
            <p className="mt-1 text-xs text-[#64748B]">
              Bosib ovozini eshitib ko‘ring.
            </p>
            <div className="mt-4 divide-y divide-[#E2E6E5]">
              {HARAKAT_GUIDE.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSpeak(item.sampleOnBa)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 py-2.5 text-left transition-colors hover:bg-[#F8FAFA]"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0F172A]">
                      {item.nameUz}{' '}
                      <span className="font-normal text-[#64748B]">({item.sound})</span>
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">{item.descriptionUz}</p>
                  </div>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-2xl font-semibold text-[#0F6A5B] shrink-0"
                  >
                    {item.sampleOnBa}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
