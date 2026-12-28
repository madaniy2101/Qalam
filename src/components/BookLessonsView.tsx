import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  RotateCcw,
  Search,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BOOK_GROUP_LABELS,
  BOOK_QUICK_PAGES,
  BookGroupId,
  BookLesson,
  MABDAUL_EROB_BOOK,
  MABDAUL_EROB_LESSONS,
} from '../data/mabdaulErob';
import { MABDAUL_EROB_ENRICHMENTS } from '../data/mabdaulErobExplanations';
import { formatArabicDisplay, stripHarakat } from '../utils/arabic';

interface BookLessonsViewProps {
  completedLessonIds: string[];
  showHarakat: boolean;
  onToggleHarakat: (value: boolean) => void;
  onToggleLessonComplete: (lessonId: string) => void;
  onSpeak: (text: string) => void;
}

const GROUPS: Array<{ id: 'all' | BookGroupId; label: string }> = [
  { id: 'all', label: 'Barchasi (52)' },
  { id: 'basics', label: BOOK_GROUP_LABELS.basics },
  { id: 'verbs', label: BOOK_GROUP_LABELS.verbs },
  { id: 'numbers', label: BOOK_GROUP_LABELS.numbers },
  { id: 'particles', label: BOOK_GROUP_LABELS.particles },
  { id: 'advanced', label: BOOK_GROUP_LABELS.advanced },
];

export function BookLessonsView({
  completedLessonIds,
  showHarakat,
  onToggleHarakat,
  onToggleLessonComplete,
  onSpeak,
}: BookLessonsViewProps) {
  const [subMode, setSubMode] = useState<'lessons' | 'pdf'>('lessons');
  const [selectedGroup, setSelectedGroup] = useState<'all' | BookGroupId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [pdfPage, setPdfPage] = useState<number>(1);
  const [pageInput, setPageInput] = useState<string>('1');
  const [pageLoading, setPageLoading] = useState<boolean>(true);
  const [pageError, setPageError] = useState<boolean>(false);
  const [pageRetryKey, setPageRetryKey] = useState<number>(0);
  const [pageZoomed, setPageZoomed] = useState<boolean>(false);
  const [downloadingPdf, setDownloadingPdf] = useState<boolean>(false);
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [downloadDone, setDownloadDone] = useState<boolean>(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    setDownloadProgress(0);
    setDownloadDone(false);
    setDownloadError(null);

    try {
      const response = await fetch(MABDAUL_EROB_BOOK.pdfDownloadUrl, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'same-origin',
        headers: {
          Accept: 'application/pdf',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      if (contentType.includes('text/html') || contentType.includes('application/json')) {
        throw new Error('Server PDF o‘rniga boshqa javob qaytardi');
      }

      const totalBytes = Number(response.headers.get('content-length') || 0);
      const chunks: BlobPart[] = [];
      let receivedBytes = 0;

      if (response.body) {
        const reader = response.body.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            receivedBytes += value.byteLength;
            if (totalBytes > 0) {
              setDownloadProgress(Math.min(99, Math.round((receivedBytes / totalBytes) * 100)));
            }
          }
        }
      } else {
        const buf = await response.arrayBuffer();
        chunks.push(new Uint8Array(buf));
        receivedBytes = buf.byteLength;
      }

      const blob = new Blob(chunks, { type: 'application/pdf' });
      const headerBytes = new Uint8Array(await blob.slice(0, 5).arrayBuffer());
      const isPdfMagic =
        headerBytes[0] === 0x25 && // %
        headerBytes[1] === 0x50 && // P
        headerBytes[2] === 0x44 && // D
        headerBytes[3] === 0x46 && // F
        headerBytes[4] === 0x2d;   // -

      if (!isPdfMagic || blob.size < 1024) {
        throw new Error('Yuklangan fayl haqiqiy PDF emas');
      }

      setDownloadProgress(100);
      const blobUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = MABDAUL_EROB_BOOK.pdfFileName;
      anchor.rel = 'noopener';
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      // Keep object URL alive long enough for mobile Safari / Chrome to finish saving
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);

      setDownloadDone(true);
      window.setTimeout(() => setDownloadDone(false), 6000);
    } catch {
      setDownloadError(
        "PDF yuklab bo‘lmadi. Internet aloqasini tekshiring yoki quyidagi to‘g‘ridan-to‘g‘ri havola orqali urinib ko‘ring."
      );
    } finally {
      setDownloadingPdf(false);
    }
  };

  useEffect(() => {
    if (subMode !== 'pdf') return;
    setPageLoading(true);
    setPageError(false);

    const neighbors = [pdfPage + 1, pdfPage - 1].filter(
      (p) => p >= 1 && p <= MABDAUL_EROB_BOOK.totalPages
    );
    neighbors.forEach((p) => {
      const img = new Image();
      img.src = `${MABDAUL_EROB_BOOK.pageImageBaseUrl}/${p}`;
    });
  }, [subMode, pdfPage, pageRetryKey]);

  const completedCount = useMemo(
    () => MABDAUL_EROB_LESSONS.filter((l) => completedLessonIds.includes(l.id)).length,
    [completedLessonIds]
  );

  const progressPercent = Math.round((completedCount / MABDAUL_EROB_LESSONS.length) * 100);

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const qPlain = stripHarakat(searchQuery.trim());
    return MABDAUL_EROB_LESSONS.filter((lesson) => {
      if (selectedGroup !== 'all' && lesson.group !== selectedGroup) {
        return false;
      }
      if (!q) return true;
      const numMatch = String(lesson.number) === q;
      const enrichment = MABDAUL_EROB_ENRICHMENTS[lesson.id];
      const textMatch =
        lesson.title.toLowerCase().includes(q) ||
        lesson.summary.toLowerCase().includes(q) ||
        lesson.rules.some((r) => r.toLowerCase().includes(q)) ||
        Boolean(enrichment?.explanation.some((p) => p.toLowerCase().includes(q)));
      const allExamples = enrichment?.extraExamples
        ? [...lesson.examples, ...enrichment.extraExamples]
        : lesson.examples;
      const arabicMatch = allExamples.some(
        (ex) => stripHarakat(ex.arabic).includes(qPlain) || ex.uzbek.toLowerCase().includes(q)
      );
      return numMatch || textMatch || arabicMatch;
    });
  }, [selectedGroup, searchQuery]);

  const selectedLesson: BookLesson | null = useMemo(
    () => MABDAUL_EROB_LESSONS.find((l) => l.id === selectedLessonId) ?? null,
    [selectedLessonId]
  );

  const openPdfAtPage = (page: number) => {
    const clamped = Math.max(1, Math.min(MABDAUL_EROB_BOOK.totalPages, Math.round(page) || 1));
    setPdfPage(clamped);
    setPageInput(String(clamped));
    setSelectedLessonId(null);
    setSubMode('pdf');
  };

  const handleOpenLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setQuizAnswers({});
    setSubMode('lessons');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePageJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    openPdfAtPage(Number(pageInput));
  };

  // ==================== LESSON DETAIL VIEW ====================
  if (selectedLesson) {
    const currentIndex = MABDAUL_EROB_LESSONS.findIndex((l) => l.id === selectedLesson.id);
    const prevLesson = currentIndex > 0 ? MABDAUL_EROB_LESSONS[currentIndex - 1] : null;
    const nextLesson =
      currentIndex < MABDAUL_EROB_LESSONS.length - 1
        ? MABDAUL_EROB_LESSONS[currentIndex + 1]
        : null;
    const isCompleted = completedLessonIds.includes(selectedLesson.id);
    const enrichment = MABDAUL_EROB_ENRICHMENTS[selectedLesson.id];
    const lessonExamples = enrichment?.extraExamples
      ? [...selectedLesson.examples, ...enrichment.extraExamples]
      : selectedLesson.examples;

    const pageRangeLabel =
      selectedLesson.pageStart === selectedLesson.pageEnd
        ? `${selectedLesson.pageStart}-bet`
        : `${selectedLesson.pageStart}–${selectedLesson.pageEnd}-bet`;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedLessonId(null)}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 text-sm font-medium text-[#475569] transition-colors hover:text-[#0F6A5B]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Mabdaul-e’rob darslari</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleHarakat(!showHarakat)}
              className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                showHarakat
                  ? 'border-[#0F6A5B] bg-[#0F6A5B]/10 text-[#0F6A5B]'
                  : 'border-[#E2E6E5] bg-white text-[#475569] hover:border-[#0F6A5B]/40'
              }`}
            >
              {showHarakat ? 'Harakat: yoqilgan' : 'Harakat: o‘chirilgan'}
            </button>
            <button
              type="button"
              onClick={() => openPdfAtPage(selectedLesson.pageStart)}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B]"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Asl kitobda ko‘rish ({selectedLesson.pageStart}-bet)</span>
            </button>
          </div>
        </div>

        <article className="rounded-2xl border border-[#E2E6E5] bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E6E5] pb-5">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#0F6A5B]">
                {MABDAUL_EROB_BOOK.title} · {selectedLesson.number}-dars · {pageRangeLabel}
                {selectedLesson.isIndependent ? ' · Mustaqil dars' : ''}
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                {selectedLesson.title}
              </h2>
              <p className="max-w-3xl text-sm leading-relaxed text-[#475569]">
                {selectedLesson.summary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onToggleLessonComplete(selectedLesson.id)}
              className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                isCompleted
                  ? 'border-[#0F6A5B] bg-[#0F6A5B] text-white'
                  : 'border-[#E2E6E5] bg-white text-[#0F172A] hover:border-[#0F6A5B] hover:text-[#0F6A5B]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isCompleted ? 'O‘rganildi' : 'Tugalladim'}</span>
            </button>
          </div>

          {enrichment && enrichment.explanation.length > 0 && (
            <section className="mt-6 space-y-3">
              <h3 className="text-base font-semibold text-[#0F172A]">Mavzu tushuntirishi</h3>
              <div className="max-w-3xl space-y-3 text-[15px] leading-relaxed text-[#334155]">
                {enrichment.explanation.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </section>
          )}

          <section className="mt-7 space-y-3">
            <h3 className="text-base font-semibold text-[#0F172A]">Asosiy qoidalar</h3>
            <ul className="space-y-2.5">
              {selectedLesson.rules.map((rule, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-[#E2E6E5] bg-[#F6F8F7]/60 px-4 py-3 text-sm leading-relaxed text-[#1E293B]"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#0F6A5B]/10 text-xs font-bold text-[#0F6A5B]">
                    {idx + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
            {enrichment?.tip && (
              <div className="rounded-xl border border-[#0F6A5B]/25 bg-[#0F6A5B]/[0.04] px-4 py-3 text-sm leading-relaxed text-[#0F172A]">
                <span className="font-semibold text-[#0F6A5B]">Esda tuting: </span>
                {enrichment.tip}
              </div>
            )}
          </section>

          {lessonExamples.length > 0 && (
            <section className="mt-8 space-y-4">
              <h3 className="text-base font-semibold text-[#0F172A]">
                Misollar va tarkib tahlili (o‘zbekcha va arabcha e’rob)
              </h3>
              <div className="space-y-4">
                {lessonExamples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#E2E6E5] bg-white p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <p
                          dir="rtl"
                          className="font-arabic text-2xl font-semibold leading-loose text-[#0F172A] sm:text-3xl"
                        >
                          {formatArabicDisplay(ex.arabic, showHarakat)}
                        </p>
                        <p className="text-sm font-medium text-[#334155]">{ex.uzbek}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSpeak(ex.arabic)}
                        aria-label="Talaffuzni tinglash"
                        className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] px-3 py-2 text-xs font-semibold text-[#0F6A5B] transition-colors hover:border-[#0F6A5B]/50 hover:bg-[#0F6A5B]/5"
                      >
                        <Volume2 className="h-4 w-4" />
                        <span>Tinglash</span>
                      </button>
                    </div>

                    {ex.tarkib.length > 0 && (
                      <>
                        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                          {ex.tarkib.map((part, pIdx) => (
                            <div
                              key={pIdx}
                              className="flex flex-col rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] px-3.5 py-2.5"
                            >
                              <p
                                dir="rtl"
                                lang="ar"
                                className="font-arabic text-lg font-semibold text-[#0F172A]"
                              >
                                {formatArabicDisplay(part.arabic, showHarakat)}
                              </p>
                              <p className="mt-1 text-xs font-semibold text-[#0F6A5B]">
                                {part.role}
                              </p>
                              {part.arabicRole && (
                                <p
                                  dir="rtl"
                                  lang="ar"
                                  className="font-arabic mt-1.5 border-t border-[#E2E6E5] pt-1.5 text-sm leading-relaxed text-[#0F172A]"
                                >
                                  {formatArabicDisplay(part.arabicRole, showHarakat)}
                                </p>
                              )}
                              {part.meaning && (
                                <p className="mt-1 text-xs text-[#475569]">{part.meaning}</p>
                              )}
                            </div>
                          ))}
                        </div>

                        {ex.tarkib.some((part) => Boolean(part.arabicRole)) && (
                          <div className="mt-3 rounded-lg border border-[#0F6A5B]/20 bg-[#0F6A5B]/[0.03] px-3.5 py-2.5">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0F6A5B]">
                              Arabcha e’rob · التَّرْكِيبُ
                            </p>
                            <div
                              dir="rtl"
                              lang="ar"
                              className="font-arabic mt-1 space-y-1 text-sm leading-loose text-[#0F172A]"
                            >
                              {ex.tarkib
                                .filter((part) => Boolean(part.arabicRole))
                                .map((part, pIdx) => (
                                  <p key={pIdx}>
                                    <span className="font-semibold text-[#0F6A5B]">
                                      {formatArabicDisplay(part.arabic, showHarakat)}:
                                    </span>{' '}
                                    {formatArabicDisplay(part.arabicRole!, showHarakat)}
                                  </p>
                                ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {ex.note && (
                      <p className="mt-3 text-xs leading-relaxed text-[#475569]">
                        <span className="font-semibold text-[#0F172A]">Eslatma:</span> {ex.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {selectedLesson.tables && selectedLesson.tables.length > 0 && (
            <section className="mt-8 space-y-4">
              {selectedLesson.tables.map((table, tIdx) => (
                <div
                  key={tIdx}
                  className="overflow-hidden rounded-xl border border-[#E2E6E5]"
                >
                  <div className="border-b border-[#E2E6E5] bg-[#F6F8F7] px-4 py-3">
                    <h3 className="text-sm font-semibold text-[#0F172A]">{table.title}</h3>
                  </div>
                  <div className="divide-y divide-[#E2E6E5]">
                    {table.rows.map((row, rIdx) => (
                      <div
                        key={rIdx}
                        className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#0F6A5B]">{row.label}</p>
                          <p className="text-xs text-[#475569]">{row.meaning}</p>
                        </div>
                        <div className="flex items-center gap-2 sm:justify-end">
                          <p
                            dir="rtl"
                            className="font-arabic text-lg font-semibold text-[#0F172A]"
                          >
                            {formatArabicDisplay(row.arabic, showHarakat)}
                          </p>
                          <button
                            type="button"
                            onClick={() => onSpeak(row.arabic.replace(/[—/]/g, '،'))}
                            aria-label="Jadval qatorini tinglash"
                            className="cursor-pointer rounded-md p-1.5 text-[#475569] transition-colors hover:bg-[#0F6A5B]/10 hover:text-[#0F6A5B]"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}

          {selectedLesson.quiz.length > 0 && (
            <section className="mt-8 space-y-4">
              <h3 className="text-base font-semibold text-[#0F172A]">Qisqa tekshiruv testi</h3>
              <div className="space-y-4">
                {selectedLesson.quiz.map((q, qIdx) => {
                  const key = `${selectedLesson.id}-${qIdx}`;
                  const chosen = quizAnswers[key];
                  const answered = chosen !== undefined;
                  const isCorrect = chosen === q.correctIndex;

                  return (
                    <div
                      key={key}
                      className="rounded-xl border border-[#E2E6E5] bg-[#F6F8F7]/50 p-4"
                    >
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-3">
                        {q.options.map((opt, oIdx) => {
                          let cls =
                            'border-[#E2E6E5] bg-white text-[#0F172A] hover:border-[#0F6A5B]/50';
                          if (answered) {
                            if (oIdx === q.correctIndex) {
                              cls = 'border-[#0F6A5B] bg-[#0F6A5B]/10 text-[#0F6A5B] font-semibold';
                            } else if (oIdx === chosen) {
                              cls = 'border-[#B42318] bg-[#FEF3F2] text-[#B42318]';
                            } else {
                              cls = 'border-[#E2E6E5] bg-white text-[#64748B]';
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [key]: oIdx }))
                              }
                              className={`cursor-pointer rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <p
                          className={`mt-3 text-xs leading-relaxed ${
                            isCorrect ? 'text-[#0F6A5B]' : 'text-[#B42318]'
                          }`}
                        >
                          <span className="font-semibold">
                            {isCorrect ? 'To‘g‘ri!' : 'Noto‘g‘ri.'}
                          </span>{' '}
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </article>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {prevLesson ? (
            <button
              type="button"
              onClick={() => handleOpenLesson(prevLesson.id)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E2E6E5] bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{prevLesson.number}-dars</span>
            </button>
          ) : (
            <div />
          )}

          {nextLesson && (
            <button
              type="button"
              onClick={() => handleOpenLesson(nextLesson.id)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F6A5B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B5549]"
            >
              <span>Keyingi: {nextLesson.number}-dars</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // ==================== BOOK OVERVIEW (LESSONS LIST OR PDF READER) ====================
  return (
    <div className="space-y-6">
      {/* Book summary banner */}
      <div className="rounded-2xl border border-[#E2E6E5] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#0F6A5B]">
              {MABDAUL_EROB_BOOK.author} · {MABDAUL_EROB_BOOK.totalLessons} dars ·{' '}
              {MABDAUL_EROB_BOOK.totalPages} sahifa
            </p>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                {MABDAUL_EROB_BOOK.title}
              </h2>
              <span dir="rtl" className="font-arabic text-xl font-semibold text-[#0F6A5B]">
                {MABDAUL_EROB_BOOK.arabicTitle}
              </span>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-[#475569]">
              {MABDAUL_EROB_BOOK.subtitle}. {MABDAUL_EROB_BOOK.introNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => openPdfAtPage(1)}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#0F6A5B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0B5549]"
            >
              <FileText className="h-4 w-4" />
              <span>Asl PDF kitobni o‘qish</span>
            </button>
            <button
              type="button"
              disabled={downloadingPdf}
              onClick={handleDownloadPdf}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B] disabled:cursor-wait disabled:opacity-80"
            >
              {downloadingPdf ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#0F6A5B]" />
                  <span className="tabular-nums">
                    Yuklanmoqda{downloadProgress !== null && downloadProgress > 0 ? ` ${downloadProgress}%` : '...'}
                  </span>
                </>
              ) : downloadDone ? (
                <>
                  <Check className="h-4 w-4 text-[#0F6A5B]" />
                  <span className="text-[#0F6A5B]">Yuklandi</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Yuklab olish (PDF · {MABDAUL_EROB_BOOK.pdfSizeLabel})</span>
                </>
              )}
            </button>
          </div>
        </div>

        {(downloadingPdf || downloadError || downloadDone) && (
          <div className="mt-4 rounded-xl border border-[#E2E6E5] bg-[#F6F8F7] px-4 py-3 text-xs">
            {downloadingPdf && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 font-medium text-[#334155]">
                  <span>Asl PDF kitob yuklanmoqda (onlayn)...</span>
                  <span className="tabular-nums font-semibold text-[#0F6A5B]">
                    {downloadProgress ?? 0}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E6E5]">
                  <div
                    className="h-full rounded-full bg-[#0F6A5B] transition-all duration-200"
                    style={{ width: `${Math.max(4, downloadProgress ?? 0)}%` }}
                  />
                </div>
              </div>
            )}
            {!downloadingPdf && downloadDone && (
              <p className="font-medium text-[#0F6A5B]">
                «{MABDAUL_EROB_BOOK.pdfFileName}» yuklab olindi. Agar fayl ochilmasa, brauzerning «Yuklamalar» bo‘limidan tekshiring.
              </p>
            )}
            {!downloadingPdf && downloadError && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[#B42318]">
                <span>{downloadError}</span>
                <a
                  href={MABDAUL_EROB_BOOK.pdfDownloadUrl}
                  download={MABDAUL_EROB_BOOK.pdfFileName}
                  className="whitespace-nowrap shrink-0 font-semibold text-[#0F6A5B] underline hover:text-[#0B5549]"
                >
                  To‘g‘ridan-to‘g‘ri yuklash
                </a>
              </div>
            )}
          </div>
        )}

        {/* Reading progress */}
        <div className="mt-5 flex items-center gap-4 border-t border-[#E2E6E5] pt-4">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E2E6E5]">
            <div
              className="h-full rounded-full bg-[#0F6A5B] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="whitespace-nowrap shrink-0 text-xs font-semibold tabular-nums text-[#334155]">
            {completedCount} / {MABDAUL_EROB_LESSONS.length} dars ({progressPercent}%)
          </span>
        </div>
      </div>

      {/* Sub-mode switch: Lessons | Original PDF */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-[#E2E6E5] bg-white p-1">
          <button
            type="button"
            onClick={() => setSubMode('lessons')}
            className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              subMode === 'lessons'
                ? 'bg-[#0F6A5B] text-white'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Darslar ({MABDAUL_EROB_LESSONS.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubMode('pdf')}
            className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              subMode === 'pdf'
                ? 'bg-[#0F6A5B] text-white'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Asl PDF kitob ({MABDAUL_EROB_BOOK.totalPages} bet)</span>
          </button>
        </div>

        {subMode === 'lessons' && (
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Dars yoki mavzu qidirish..."
              className="w-full rounded-lg border border-[#E2E6E5] bg-white py-2 pr-8 pl-9 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0F6A5B] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Qidiruvni tozalash"
                className="cursor-pointer absolute top-1/2 right-2.5 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {subMode === 'pdf' ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E6E5] bg-white p-3.5">
            <form onSubmit={handlePageJumpSubmit} className="flex items-center gap-2">
              <label htmlFor="pdf-page-input" className="text-xs font-semibold text-[#475569]">
                Sahifa:
              </label>
              <input
                id="pdf-page-input"
                type="number"
                min={1}
                max={MABDAUL_EROB_BOOK.totalPages}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                className="w-20 rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] px-2.5 py-1.5 text-sm font-semibold tabular-nums text-[#0F172A] focus:border-[#0F6A5B] focus:outline-none"
              />
              <span className="text-xs text-[#64748B]">/ {MABDAUL_EROB_BOOK.totalPages}</span>
              <button
                type="submit"
                className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-[#0F6A5B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0B5549]"
              >
                O‘tish
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPageZoomed((z) => !z)}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B]"
              >
                {pageZoomed ? (
                  <>
                    <ZoomOut className="h-3.5 w-3.5" />
                    <span>Kichraytirish</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-3.5 w-3.5" />
                    <span>Kattalashtirish</span>
                  </>
                )}
              </button>
              <a
                href={`${MABDAUL_EROB_BOOK.pdfUrl}#page=${pdfPage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>PDF’ni ochish</span>
              </a>
              <button
                type="button"
                disabled={downloadingPdf}
                onClick={handleDownloadPdf}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#0F6A5B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0B5549] disabled:cursor-wait disabled:opacity-80"
              >
                {downloadingPdf ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span className="tabular-nums">
                      Yuklanmoqda{downloadProgress !== null && downloadProgress > 0 ? ` ${downloadProgress}%` : '...'}
                    </span>
                  </>
                ) : downloadDone ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Yuklandi</span>
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5" />
                    <span>Yuklab olish (PDF · {MABDAUL_EROB_BOOK.pdfSizeLabel})</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick section jump buttons */}
          <div className="flex flex-wrap gap-2">
            {BOOK_QUICK_PAGES.map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => openPdfAtPage(item.page)}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  pdfPage === item.page
                    ? 'border-[#0F6A5B] bg-[#0F6A5B]/10 text-[#0F6A5B] font-semibold'
                    : 'border-[#E2E6E5] bg-white text-[#475569] hover:border-[#0F6A5B]/40'
                }`}
              >
                {item.label} ({item.page})
              </button>
            ))}
          </div>

          {/* Top page navigation */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E6E5] bg-white px-3 py-2">
            <button
              type="button"
              disabled={pdfPage <= 1}
              onClick={() => openPdfAtPage(pdfPage - 1)}
              className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Oldingi bet</span>
            </button>
            <span className="whitespace-nowrap shrink-0 text-xs font-semibold tabular-nums text-[#334155]">
              {pdfPage} / {MABDAUL_EROB_BOOK.totalPages}-bet
            </span>
            <button
              type="button"
              disabled={pdfPage >= MABDAUL_EROB_BOOK.totalPages}
              onClick={() => openPdfAtPage(pdfPage + 1)}
              className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Keyingi bet</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Native crisp page image viewer */}
          <div className="overflow-auto rounded-2xl border border-[#E2E6E5] bg-white p-2 sm:p-4">
            {pageError ? (
              <div className="flex min-h-[360px] flex-col items-center justify-center gap-3 px-4 py-12 text-center">
                <p className="max-w-sm text-sm font-medium text-[#334155]">
                  Bu sahifani onlayn yuklab bo‘lmadi. Internet aloqasini tekshirib, qayta urinib ko‘ring.
                </p>
                <button
                  type="button"
                  onClick={() => setPageRetryKey((k) => k + 1)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F6A5B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B5549]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Qayta urinish</span>
                </button>
              </div>
            ) : (
              <div className="relative mx-auto flex min-h-[380px] items-center justify-center">
                {pageLoading && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/85">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#E2E6E5] border-t-[#0F6A5B]" />
                    <span className="text-xs font-medium text-[#475569]">
                      {pdfPage}-sahifa yuklanmoqda...
                    </span>
                  </div>
                )}
                <img
                  key={`${pdfPage}-${pageRetryKey}`}
                  src={`${MABDAUL_EROB_BOOK.pageImageBaseUrl}/${pdfPage}${
                    pageRetryKey > 0 ? `?r=${pageRetryKey}` : ''
                  }`}
                  alt={`${MABDAUL_EROB_BOOK.title} — ${pdfPage}-sahifa`}
                  onLoad={() => {
                    setPageLoading(false);
                    setPageError(false);
                  }}
                  onError={() => {
                    setPageLoading(false);
                    setPageError(true);
                  }}
                  className={`mx-auto h-auto select-none rounded-lg border border-[#E2E6E5] bg-white transition-all ${
                    pageZoomed ? 'w-[165%] max-w-none' : 'w-full max-w-[820px]'
                  }`}
                />
              </div>
            )}
          </div>

          {/* Bottom page navigation */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E6E5] bg-white px-3 py-2">
            <button
              type="button"
              disabled={pdfPage <= 1}
              onClick={() => openPdfAtPage(pdfPage - 1)}
              className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Oldingi bet</span>
            </button>
            <span className="whitespace-nowrap shrink-0 text-xs font-semibold tabular-nums text-[#334155]">
              {pdfPage} / {MABDAUL_EROB_BOOK.totalPages}-bet
            </span>
            <button
              type="button"
              disabled={pdfPage >= MABDAUL_EROB_BOOK.totalPages}
              onClick={() => openPdfAtPage(pdfPage + 1)}
              className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-[#E2E6E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0F6A5B]/50 hover:text-[#0F6A5B] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Keyingi bet</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <p className="text-xs text-[#64748B]">
            Kitob sahifalari internet orqali betma-bet ko‘rsatiladi. To‘liq asl PDF nusxasini
            «Yuklab olish (PDF · {MABDAUL_EROB_BOOK.pdfSizeLabel})» tugmasi orqali qurilmangizga saqlashingiz mumkin.
          </p>
        </section>
      ) : (
        <section className="space-y-4">
          {/* Group filter */}
          <div className="flex flex-wrap gap-2">
            {GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGroup(g.id)}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selectedGroup === g.id
                    ? 'border-[#0F6A5B] bg-[#0F6A5B] text-white'
                    : 'border-[#E2E6E5] bg-white text-[#475569] hover:border-[#0F6A5B]/40 hover:text-[#0F172A]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          {filteredLessons.length === 0 ? (
            <div className="rounded-xl border border-[#E2E6E5] bg-white p-8 text-center">
              <p className="text-sm font-medium text-[#475569]">
                Qidiruv bo‘yicha dars topilmadi.
              </p>
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredLessons.map((lesson) => {
                const done = completedLessonIds.includes(lesson.id);
                const pageLabel =
                  lesson.pageStart === lesson.pageEnd
                    ? `${lesson.pageStart}-bet`
                    : `${lesson.pageStart}–${lesson.pageEnd}-bet`;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => handleOpenLesson(lesson.id)}
                    className="group flex h-full cursor-pointer flex-col justify-between rounded-xl border border-[#E2E6E5] bg-white p-4 text-left transition-colors hover:border-[#0F6A5B]/60"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#0F6A5B]">
                          {lesson.number}-dars · {pageLabel}
                        </span>
                        {done && (
                          <CheckCircle2
                            aria-label="O‘rganilgan"
                            className="h-4 w-4 shrink-0 text-[#0F6A5B]"
                          />
                        )}
                      </div>
                      <h3 className="mt-1.5 text-base font-semibold leading-snug text-[#0F172A] group-hover:text-[#0F6A5B]">
                        {lesson.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                        {lesson.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E2E6E5] pt-2.5 text-xs text-[#64748B]">
                      <span>
                        {lesson.isIndependent
                          ? 'Mustaqil dars'
                          : `${lesson.rules.length} qoida · ${lesson.examples.length} misol${
                              lesson.quiz.length > 0 ? ` · ${lesson.quiz.length} test` : ''
                            }`}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#0F6A5B] transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
