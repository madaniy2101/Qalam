import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eraser,
  Eye,
  EyeOff,
  Undo2,
  Volume2,
} from 'lucide-react';
import { ARABIC_LETTERS } from '../../data/arabicData';

interface LetterCanvasPanelProps {
  onSpeak: (text: string) => void;
}

interface StrokePoint {
  x: number;
  y: number;
}

interface Stroke {
  color: string;
  width: number;
  points: StrokePoint[];
}

const INK_COLORS = [
  { id: 'teal', hex: '#0F6A5B', label: 'Zumrad' },
  { id: 'ink', hex: '#0F172A', label: 'Qora' },
  { id: 'gold', hex: '#A16207', label: 'Oltin' },
];

export function LetterCanvasPanel({ onSpeak }: LetterCanvasPanelProps) {
  const [letterIdx, setLetterIdx] = useState(0);
  const [showGuide, setShowGuide] = useState(true);
  const [inkColor, setInkColor] = useState('#0F6A5B');
  const [brushWidth, setBrushWidth] = useState(10);
  const [strokes, setStrokes] = useState<Stroke[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrokeRef = useRef<Stroke | null>(null);

  const currentLetter = ARABIC_LETTERS[letterIdx] ?? ARABIC_LETTERS[0];

  const redraw = (list: Stroke[], liveStroke: Stroke | null = null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const cssW = canvas.width / dpr;
    const cssH = canvas.height / dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    // Subtle baseline grid
    ctx.strokeStyle = '#E2E6E5';
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(20, cssH * 0.68);
    ctx.lineTo(cssW - 20, cssH * 0.68);
    ctx.stroke();

    ctx.strokeStyle = '#EAEFED';
    ctx.beginPath();
    ctx.moveTo(cssW * 0.5, 20);
    ctx.lineTo(cssW * 0.5, cssH - 20);
    ctx.stroke();
    ctx.setLineDash([]);

    // Faint guide letter
    if (showGuide) {
      ctx.fillStyle = 'rgba(15, 106, 91, 0.14)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 ${Math.round(Math.min(cssW, cssH) * 0.62)}px "Noto Naskh Arabic", "Amiri", serif`;
      ctx.fillText(currentLetter.letter, cssW / 2, cssH * 0.52);
    }

    const drawStroke = (s: Stroke) => {
      if (s.points.length < 2) {
        const p = s.points[0];
        if (!p) return;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, s.width / 2, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(s.points[0].x, s.points[0].y);
      for (let i = 1; i < s.points.length; i++) {
        ctx.lineTo(s.points[i].x, s.points[i].y);
      }
      ctx.stroke();
    };

    for (const s of list) drawStroke(s);
    if (liveStroke) drawStroke(liveStroke);
    ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      redraw(strokes, activeStrokeRef.current);
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLetter, showGuide, strokes]);

  const getPointerPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPointerPoint(e);
    const stroke: Stroke = { color: inkColor, width: brushWidth, points: [pt] };
    activeStrokeRef.current = stroke;
    redraw(strokes, stroke);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current) return;
    activeStrokeRef.current.points.push(getPointerPoint(e));
    redraw(strokes, activeStrokeRef.current);
  };

  const handlePointerUp = () => {
    if (!activeStrokeRef.current) return;
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    setStrokes((prev) => [...prev, finished]);
  };

  const changeLetter = (nextIdx: number) => {
    const wrapped = (nextIdx + ARABIC_LETTERS.length) % ARABIC_LETTERS.length;
    setLetterIdx(wrapped);
    setStrokes([]);
  };

  return (
    <div className="space-y-5">
      {/* Letter Selector Strip */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {ARABIC_LETTERS.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => changeLetter(i)}
            dir="rtl"
            lang="ar"
            aria-label={item.nameUz}
            className={`font-arabic flex h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border text-2xl font-semibold transition-colors ${
              i === letterIdx
                ? 'border-[#0F6A5B] bg-[#0F6A5B] text-white'
                : 'border-[#E2E6E5] bg-white text-[#0F172A] hover:border-[#0F6A5B]/50'
            }`}
          >
            {item.letter}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="overflow-hidden rounded-2xl border border-[#E2E6E5] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E6E5] bg-[#F9FBFA] px-4 py-2.5">
              <div className="flex items-center gap-2">
                {INK_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setInkColor(c.hex)}
                    aria-label={c.label}
                    className={`h-6 w-6 cursor-pointer rounded-full border-2 transition-transform ${
                      inkColor === c.hex ? 'scale-110 border-[#0F172A]' : 'border-white'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
                <div className="ml-2 inline-flex items-center rounded-md bg-[#EAEFED] p-0.5 text-[11px] font-semibold">
                  {[6, 10, 16].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setBrushWidth(w)}
                      className={`cursor-pointer rounded px-2 py-0.5 tabular-nums ${
                        brushWidth === w ? 'bg-white text-[#0F6A5B]' : 'text-[#475569]'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowGuide((g) => !g)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2E6E5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#475569] hover:text-[#0F6A5B]"
                >
                  {showGuide ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      Andoza
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Andoza
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={strokes.length === 0}
                  onClick={() => setStrokes((prev) => prev.slice(0, -1))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2E6E5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#475569] hover:text-[#0F172A] disabled:opacity-45"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Ortga
                </button>
                <button
                  type="button"
                  disabled={strokes.length === 0}
                  onClick={() => setStrokes([])}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2E6E5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#B42318] hover:bg-[#FEF3F2] disabled:opacity-45"
                >
                  <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                  Tozalash
                </button>
              </div>
            </div>

            <div className="relative h-72 w-full bg-white sm:h-80">
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="h-full w-full cursor-crosshair touch-none"
              />
            </div>

            <div className="flex items-center justify-between border-t border-[#E2E6E5] bg-[#F9FBFA] px-4 py-3">
              <button
                type="button"
                onClick={() => changeLetter(letterIdx - 1)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2E6E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#0F6A5B]/50"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Oldingi
              </button>
              <span className="text-xs font-semibold text-[#64748B] tabular-nums">
                {letterIdx + 1} / {ARABIC_LETTERS.length}
              </span>
              <button
                type="button"
                onClick={() => changeLetter(letterIdx + 1)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#0F6A5B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0B5549]"
              >
                Keyingi
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <aside className="rounded-2xl border border-[#E2E6E5] bg-white p-5 lg:col-span-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#0F6A5B]">Yozilayotgan harf</p>
              <h3 className="mt-1 text-xl font-bold text-[#0F172A]">
                {currentLetter.nameUz}
              </h3>
              <p className="text-xs text-[#64748B]">Tovushi: {currentLetter.soundUz}</p>
            </div>
            <button
              type="button"
              onClick={() => onSpeak(currentLetter.nameAr)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E2E6E5] px-2.5 py-1.5 text-xs font-semibold text-[#0F6A5B] hover:bg-[#EBF4F2]"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              Tinglash
            </button>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2 text-center">
            {[
              { label: 'Yakka', char: currentLetter.forms.isolated },
              { label: 'Bosh', char: currentLetter.forms.initial },
              { label: 'O‘rta', char: currentLetter.forms.medial },
              { label: 'Oxir', char: currentLetter.forms.final },
            ].map((f) => (
              <div
                key={f.label}
                className="rounded-lg border border-[#E2E6E5] bg-[#F6F8F7] py-2"
              >
                <p dir="rtl" lang="ar" className="font-arabic text-2xl font-semibold text-[#0F172A]">
                  {f.char}
                </p>
                <p className="text-[10px] font-medium text-[#64748B]">{f.label}</p>
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[#475569]">{currentLetter.tipUz}</p>
          <p className="mt-2 text-xs font-medium text-[#64748B]">
            {currentLetter.connectsLeft
              ? 'Bu harf chap tomondagi harfga ham ulanadi.'
              : 'Eslatma: bu harf chap tomonga ulanmaydi.'}
          </p>
        </aside>
      </div>
    </div>
  );
}
