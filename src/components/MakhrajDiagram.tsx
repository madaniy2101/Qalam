import { MAKHRAJ_POINTS, MakhrajPoint, MakhrajRegionId } from '../data/makharijData';

interface MakhrajDiagramProps {
  activePointId: string;
  secondaryPointId?: string;
  activeRegionId: MakhrajRegionId;
  onSelectPoint: (point: MakhrajPoint) => void;
}

export function MakhrajDiagram({
  activePointId,
  secondaryPointId,
  activeRegionId,
  onSelectPoint,
}: MakhrajDiagramProps) {
  const showJawf = activeRegionId === 'jawf' || secondaryPointId === 'jawf-space';
  const showKhayshum = activeRegionId === 'khayshum' || secondaryPointId === 'khayshum-nasal';
  const showHalq = activeRegionId === 'halq' || secondaryPointId === 'halq-deep';
  const showLisan = activeRegionId === 'lisan';
  const showShafatan = activeRegionId === 'shafatan';

  const activePoint = MAKHRAJ_POINTS.find((p) => p.id === activePointId);
  const secondaryPoint = secondaryPointId
    ? MAKHRAJ_POINTS.find((p) => p.id === secondaryPointId)
    : undefined;

  return (
    <div className="rounded-2xl border border-[#E2E6E5] bg-[#F8FAFA] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#0F172A]">
          Nutq a’zolari xaritasi (yon ko‘rinish)
        </p>
        <p dir="rtl" lang="ar" className="font-arabic text-sm font-semibold text-[#0F6A5B]">
          مَخَارِجُ الْحُرُوفِ
        </p>
      </div>

      <div className="mx-auto max-w-[360px]">
        <svg
          viewBox="0 0 360 320"
          role="img"
          aria-label="Arab harflari mahrajlari — inson nutq a'zolarining yon kesim sxemasi"
          className="h-auto w-full select-none"
        >
          {/* Soft backdrop card */}
          <rect x="0" y="0" width="360" height="320" rx="16" fill="#FFFFFF" stroke="#E2E6E5" />

          {/* Subtle anatomical zone highlights */}
          {/* Nasal cavity (Khayshum) */}
          <path
            d="M78,128 C96,102 128,88 164,96 C188,101 208,116 218,142 C202,130 182,123 158,121 C128,119 102,126 78,128 Z"
            fill={showKhayshum ? '#0F6A5B' : '#EBF2F0'}
            fillOpacity={showKhayshum ? 0.22 : 0.75}
            stroke={showKhayshum ? '#0F6A5B' : '#CBD5E1'}
            strokeWidth={showKhayshum ? 1.8 : 1}
          />

          {/* Throat / Pharynx channel (Halq) */}
          <path
            d="M206,144 C228,148 242,174 242,216 L242,286 L202,286 L202,216 C202,190 198,176 190,168 Z"
            fill={showHalq ? '#0F6A5B' : '#F1F5F4'}
            fillOpacity={showHalq ? 0.18 : 0.9}
            stroke={showHalq ? '#0F6A5B' : '#CBD5E1'}
            strokeWidth={showHalq ? 1.6 : 1}
          />

          {/* Oral + throat empty space (Jawf) */}
          <path
            d="M90,154 C122,138 170,136 204,152 C216,160 222,186 222,230 L210,230 C210,192 204,174 192,166 C166,152 124,152 94,166 Z"
            fill={showJawf ? '#0F6A5B' : 'transparent'}
            fillOpacity={showJawf ? 0.2 : 0}
          />
          {showJawf && (
            <path
              d="M214,242 C214,200 206,172 184,158 C158,142 120,148 76,168"
              fill="none"
              stroke="#0F6A5B"
              strokeWidth="2.2"
              strokeDasharray="5 5"
              strokeLinecap="round"
            />
          )}

          {/* Outer head & neck silhouette */}
          <path
            d="M150,26 C220,24 278,66 290,134 C296,170 288,204 274,230 L264,296 M150,26 C118,26 100,48 96,74 C93,92 84,108 66,128 C58,136 56,144 68,148 C76,150 74,160 66,166 C56,172 56,180 68,184 C74,186 72,194 64,200 C56,206 58,214 68,216 C74,218 76,226 74,234 C72,248 80,262 106,264 C132,266 150,254 166,248 L174,296"
            fill="none"
            stroke="#334155"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Hard & soft palate + alveolar ridge (الحنك الأعلى) */}
          <path
            d="M92,152 C98,144 108,138 124,135 C154,129 184,132 204,146 C209,150 210,158 206,165"
            fill="none"
            stroke="#475569"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* Tongue (Lisan) */}
          <path
            d="M94,192 C98,176 112,164 134,158 C160,151 186,155 200,174 C210,188 208,212 192,226 C168,236 130,234 102,216 C92,210 90,200 94,192 Z"
            fill={showLisan ? '#0F6A5B' : '#E2E6E5'}
            fillOpacity={showLisan ? 0.24 : 0.72}
            stroke={showLisan ? '#0F6A5B' : '#64748B'}
            strokeWidth={showLisan ? 2.1 : 1.5}
          />

          {/* Upper & lower front teeth */}
          <path
            d="M84,153 L92,152 L91,166 L85,165 Z"
            fill="#FFFFFF"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <path
            d="M84,183 L92,182 L93,194 L85,193 Z"
            fill="#FFFFFF"
            stroke="#334155"
            strokeWidth="1.5"
          />

          {/* Subtle lips highlight when shafatan active */}
          {showShafatan && (
            <ellipse
              cx="70"
              cy="178"
              rx="13"
              ry="16"
              fill="#0F6A5B"
              fillOpacity="0.2"
              stroke="#0F6A5B"
              strokeWidth="1.8"
            />
          )}

          {/* Subtle dashed dividers for 3 throat zones */}
          <line x1="203" y1="199" x2="241" y2="199" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="203" y1="238" x2="241" y2="238" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />

          {/* Clean subtle Uzbek labels for the 5 main areas */}
          <text x="132" y="80" textAnchor="middle" fontSize="10" fontWeight="600" fill={showKhayshum ? '#0F6A5B' : '#64748B'}>
            Dimog‘
          </text>
          <text x="27" y="182" textAnchor="start" fontSize="10" fontWeight="600" fill={showShafatan ? '#0F6A5B' : '#64748B'}>
            Lablar
          </text>
          <text x="148" y="206" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={showLisan ? '#0F6A5B' : '#64748B'}>
            Til
          </text>
          <text x="260" y="187" textAnchor="start" fontSize="9" fontWeight="500" fill={showHalq ? '#0F6A5B' : '#64748B'}>
            yuqori
          </text>
          <text x="260" y="222" textAnchor="start" fontSize="9" fontWeight="500" fill={showHalq ? '#0F6A5B' : '#64748B'}>
            o‘rta
          </text>
          <text x="260" y="259" textAnchor="start" fontSize="9" fontWeight="500" fill={showHalq ? '#0F6A5B' : '#64748B'}>
            tubi
          </text>
          <text x="292" y="224" textAnchor="middle" fontSize="9" fontWeight="600" fill={showHalq ? '#0F6A5B' : '#94A3B8'} transform="rotate(90 292 224)">
            Tomoq
          </text>
          <text x="178" y="280" textAnchor="middle" fontSize="9.5" fontWeight="600" fill={showJawf ? '#0F6A5B' : '#94A3B8'}>
            {showJawf ? 'Bo‘shliq (الْجَوْفُ)' : 'Nafas yo‘li'}
          </text>

          {/* All clickable articulation points (inactive first so active sits cleanly on top) */}
          {MAKHRAJ_POINTS.filter((p) => p.id !== activePointId && p.id !== secondaryPointId).map(
            (point) => (
              <g
                key={point.id}
                onClick={() => onSelectPoint(point)}
                className="cursor-pointer"
              >
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="9"
                  fill="transparent"
                />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="3.2"
                  fill="#94A3B8"
                  fillOpacity="0.65"
                />
              </g>
            )
          )}

          {/* Secondary makhraj indicator (e.g. khayshum ghunnah / jawf mad) */}
          {secondaryPoint && (
            <g
              onClick={() => onSelectPoint(secondaryPoint)}
              className="cursor-pointer"
            >
              <circle
                cx={secondaryPoint.x}
                cy={secondaryPoint.y}
                r="13"
                fill="#0F6A5B"
                fillOpacity="0.14"
                stroke="#0F6A5B"
                strokeWidth="1.5"
                strokeDasharray="3 2"
              />
              <circle
                cx={secondaryPoint.x}
                cy={secondaryPoint.y}
                r="5.5"
                fill="#FFFFFF"
                stroke="#0F6A5B"
                strokeWidth="2.2"
              />
            </g>
          )}

          {/* Active primary makhraj hotspot */}
          {activePoint && (
            <g>
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r="16"
                fill="#0F6A5B"
                fillOpacity="0.16"
                className="animate-pulse"
              />
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r="8.5"
                fill="#0F6A5B"
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              <circle cx={activePoint.x} cy={activePoint.y} r="2.6" fill="#FFFFFF" />
            </g>
          )}
        </svg>
      </div>

      {/* Legend + active zone label */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E6E5] pt-3 text-[11px] text-[#475569]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A]">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#0F6A5B]" />
            Asosiy mahraj
          </span>
          {secondaryPoint && (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#0F6A5B]">
              <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-dashed border-[#0F6A5B] bg-white" />
              Qo‘shimcha ({secondaryPoint.labelUz.toLowerCase()})
            </span>
          )}
        </div>
        {activePoint && (
          <span className="font-semibold text-[#0F6A5B]">{activePoint.labelUz}</span>
        )}
      </div>
    </div>
  );
}
