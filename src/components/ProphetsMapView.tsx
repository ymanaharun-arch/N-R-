import React, { useMemo, useRef, useState } from 'react';
import {
  Compass,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  Route,
  Sparkles,
} from 'lucide-react';
import {
  getProphetById,
  PROPHET_JOURNEYS,
  PROPHET_MAP_REGIONS,
  PROPHETS_DATA,
  type ProphetJourney,
  type ProphetMapRegion,
} from '../data/prophets';

const MAP_W = 840;
const MAP_H = 480;

type CertaintyFilter = 'all' | 'kesin' | 'yaklasik' | 'tartismali';

interface ProphetsMapViewProps {
  completedChapterIds: string[];
  onOpenProphet: (prophetId: string) => void;
}

const CERTAINTY_META: Record<ProphetMapRegion['certainty'], { label: string; color: string }> = {
  kesin: { label: 'Kesin bilinen', color: '#0f5c4a' },
  yaklasik: { label: 'Yaklaşık bölge', color: '#b58833' },
  tartismali: { label: 'Tarihî rivayet', color: '#6b7d77' },
};

function getLabelAnchor(align: ProphetMapRegion['labelAlign']): {
  dx: number;
  dy: number;
  anchor: 'start' | 'middle' | 'end';
} {
  switch (align) {
    case 'left':
      return { dx: -13, dy: 4, anchor: 'end' };
    case 'top':
      return { dx: 0, dy: -15, anchor: 'middle' };
    case 'bottom':
      return { dx: 0, dy: 21, anchor: 'middle' };
    case 'right':
    default:
      return { dx: 13, dy: 4, anchor: 'start' };
  }
}

export const ProphetsMapView: React.FC<ProphetsMapViewProps> = ({
  completedChapterIds,
  onOpenProphet,
}) => {
  const [selectedRegionId, setSelectedRegionId] = useState<string>('jerusalem');
  const [selectedJourneyId, setSelectedJourneyId] = useState<string | null>(null);
  const [certaintyFilter, setCertaintyFilter] = useState<CertaintyFilter>('all');
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const activeRegion = useMemo(
    () => PROPHET_MAP_REGIONS.find((r) => r.id === selectedRegionId) ?? PROPHET_MAP_REGIONS[0],
    [selectedRegionId]
  );

  const activeJourney: ProphetJourney | null = useMemo(
    () => (selectedJourneyId ? PROPHET_JOURNEYS.find((j) => j.id === selectedJourneyId) ?? null : null),
    [selectedJourneyId]
  );

  const visibleRegions = useMemo(() => {
    if (certaintyFilter === 'all') return PROPHET_MAP_REGIONS;
    return PROPHET_MAP_REGIONS.filter((r) => r.certainty === certaintyFilter);
  }, [certaintyFilter]);

  const prophetsInRegion = useMemo(() => {
    const ids = new Set<string>(activeRegion.relatedProphetIds);
    return PROPHETS_DATA.filter((p) => p.regionId === activeRegion.id || ids.has(p.id));
  }, [activeRegion]);

  // ViewBox calculation with safe clamping
  const viewW = MAP_W / zoom;
  const viewH = MAP_H / zoom;
  const maxPanX = Math.max(0, MAP_W - viewW);
  const maxPanY = Math.max(0, MAP_H - viewH);
  const clampedX = Math.min(maxPanX, Math.max(0, pan.x));
  const clampedY = Math.min(maxPanY, Math.max(0, pan.y));

  const applyZoom = (nextZoom: number, focusX = MAP_W / 2, focusY = MAP_H / 2) => {
    const z = Math.min(2.4, Math.max(1, Number(nextZoom.toFixed(2))));
    const nextW = MAP_W / z;
    const nextH = MAP_H / z;
    setZoom(z);
    setPan({
      x: Math.min(MAP_W - nextW, Math.max(0, focusX - nextW / 2)),
      y: Math.min(MAP_H - nextH, Math.max(0, focusY - nextH / 2)),
    });
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleSelectRegion = (region: ProphetMapRegion) => {
    setSelectedJourneyId(null);
    setSelectedRegionId(region.id);
    if (zoom > 1.05) {
      applyZoom(zoom, region.x, region.y);
    }
  };

  const handleSelectJourney = (journeyId: string) => {
    if (selectedJourneyId === journeyId) {
      setSelectedJourneyId(null);
      resetView();
      return;
    }
    const j = PROPHET_JOURNEYS.find((x) => x.id === journeyId);
    setSelectedJourneyId(journeyId);
    if (j && j.stops.length > 0) {
      const avgX = j.stops.reduce((a, s) => a + s.x, 0) / j.stops.length;
      const avgY = j.stops.reduce((a, s) => a + s.y, 0) / j.stops.length;
      applyZoom(j.id === 'journey-muhammed' ? 1.85 : 1.32, avgX, avgY);
    }
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (zoom <= 1.02) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: clampedX,
      origY: clampedY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current?.active || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = viewW / Math.max(1, rect.width);
    const scaleY = viewH / Math.max(1, rect.height);
    const dx = (e.clientX - dragRef.current.startX) * scaleX;
    const dy = (e.clientY - dragRef.current.startY) * scaleY;
    setPan({
      x: Math.min(maxPanX, Math.max(0, dragRef.current.origX - dx)),
      y: Math.min(maxPanY, Math.max(0, dragRef.current.origY - dy)),
    });
  };

  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragRef.current?.active) {
      dragRef.current = null;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
    }
  };

  return (
    <section className="space-y-5">
      {/* Top Toolbar: Journey Routes & Certainty Filters */}
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            <Route className="w-4 h-4 text-[var(--accent-gold)]" />
            Tarihî Peygamber Güzergâhları
          </p>
          <div className="flex flex-wrap items-center gap-1 p-0.5 rounded-lg bg-[var(--bg-subtle)]">
            {(
              [
                { id: 'all', label: 'Tüm Bölgeler' },
                { id: 'kesin', label: 'Kesin' },
                { id: 'yaklasik', label: 'Yaklaşık' },
                { id: 'tartismali', label: 'Rivayet' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setCertaintyFilter(f.id)}
                className={`min-h-[30px] px-2.5 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                  certaintyFilter === f.id
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-emerald)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {PROPHET_JOURNEYS.map((journey) => {
            const active = selectedJourneyId === journey.id;
            return (
              <button
                key={journey.id}
                type="button"
                onClick={() => handleSelectJourney(journey.id)}
                className={`min-h-[36px] px-3 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors flex items-center gap-2 ${
                  active
                    ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald)] text-white'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-stage)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/60"
                  style={{ backgroundColor: journey.color }}
                />
                {journey.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Atlas Canvas + Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                Peygamberler Tarihî Coğrafya Atlası
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                Bölgelere veya yolculuk hatlarına dokunun · Yakınlaştırarak sürükleyebilirsiniz
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
              <button
                type="button"
                onClick={() => applyZoom(zoom - 0.3, clampedX + viewW / 2, clampedY + viewH / 2)}
                disabled={zoom <= 1.01}
                aria-label="Haritayı uzaklaştır"
                className="min-h-[32px] min-w-[32px] rounded-md flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-surface)] disabled:opacity-40 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono-num text-[11px] font-semibold px-1.5 text-[var(--text-muted)]">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => applyZoom(zoom + 0.3, activeRegion.x, activeRegion.y)}
                disabled={zoom >= 2.39}
                aria-label="Haritayı yakınlaştır"
                className="min-h-[32px] min-w-[32px] rounded-md flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-surface)] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={resetView}
                aria-label="Haritayı sıfırla"
                className="min-h-[32px] min-w-[32px] rounded-md flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[#cfe2dd] dark:bg-[#0d1f1d]">
            <svg
              ref={svgRef}
              viewBox={`${clampedX} ${clampedY} ${viewW} ${viewH}`}
              className={`w-full h-auto block select-none ${zoom > 1.02 ? 'cursor-grab active:cursor-grabbing' : ''}`}
              role="img"
              aria-label="Peygamberlerin yaşadığı tarihî coğrafyalar ve hicret güzergâhları haritası"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            >
              <defs>
                <linearGradient id="nuraSeaGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#cde0da" stopOpacity="1" />
                  <stop offset="100%" stopColor="#bcd5cf" stopOpacity="1" />
                </linearGradient>
                <linearGradient id="nuraSeaGradDark" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#102926" stopOpacity="1" />
                  <stop offset="100%" stopColor="#0b1e1b" stopOpacity="1" />
                </linearGradient>
                <radialGradient id="nuraDesertShade" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#d9c69e" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#d9c69e" stopOpacity="0" />
                </radialGradient>
                <marker
                  id="nuraArrow"
                  markerWidth="6"
                  markerHeight="6"
                  refX="5"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0,0 L6,3 L0,6 Z" fill="#b58833" />
                </marker>
              </defs>

              {/* Sea base */}
              <rect x="0" y="0" width={MAP_W} height={MAP_H} className="fill-[#cbe0da] dark:fill-[#0f2623]" />

              {/* Subtle historical atlas graticule grid */}
              <g stroke="#0f5c4a" strokeOpacity="0.09" strokeWidth="0.8" strokeDasharray="3 5">
                {[120, 240, 360, 480, 600, 720].map((gx) => (
                  <line key={`gx-${gx}`} x1={gx} y1="0" x2={gx} y2={MAP_H} />
                ))}
                {[96, 192, 288, 384].map((gy) => (
                  <line key={`gy-${gy}`} x1="0" y1={gy} x2={MAP_W} y2={gy} />
                ))}
              </g>

              {/* Africa (Egypt & Nubia) */}
              <path
                d="M 0 248 L 88 256 L 160 246 L 202 238 L 234 248 L 258 272 L 284 328 L 320 390 L 368 480 L 0 480 Z"
                className="fill-[#f0e9da] dark:fill-[#1b2f28]"
                stroke="#9c875f"
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />
              {/* Anatolia, Levant, Mesopotamia, Arabia, Persia */}
              <path
                d="M 78 52 L 165 40 L 235 44 L 308 38 L 382 28 L 470 24 L 560 12 L 680 0 L 840 0 L 840 480 L 664 480 L 682 406 L 734 342 L 722 292 L 668 250 L 622 242 L 604 276 L 566 296 L 538 338 L 496 410 L 456 462 L 428 480 L 408 440 L 368 378 L 328 318 L 304 282 L 292 296 L 278 326 L 262 292 L 252 268 L 274 260 L 290 242 L 298 198 L 314 150 L 320 118 L 288 118 L 244 128 L 194 124 L 154 134 L 116 122 L 82 96 Z"
                className="fill-[#f4eee0] dark:fill-[#1f342c]"
                stroke="#9c875f"
                strokeOpacity="0.48"
                strokeWidth="1.3"
              />

              {/* Subtle sea carve-outs: Black Sea, Caspian Sea, Persian Gulf */}
              <path
                d="M 192 0 L 415 0 Q 388 38 318 42 Q 232 42 192 14 Z"
                className="fill-[#cbe0da] dark:fill-[#0f2623]"
                stroke="#9c875f"
                strokeOpacity="0.3"
                strokeWidth="1"
              />
              <path
                d="M 642 0 Q 676 58 672 108 Q 726 126 762 96 Q 778 48 748 0 Z"
                className="fill-[#cbe0da] dark:fill-[#0f2623]"
                stroke="#9c875f"
                strokeOpacity="0.3"
                strokeWidth="1"
              />
              <path
                d="M 616 240 Q 668 258 696 292 Q 722 318 758 320 L 798 292 Q 768 262 728 242 Q 678 228 632 232 Z"
                className="fill-[#cbe0da] dark:fill-[#0f2623]"
                stroke="#9c875f"
                strokeOpacity="0.32"
                strokeWidth="1"
              />

              {/* Cyprus & Crete */}
              <path
                d="M 244 162 Q 260 156 276 158 Q 272 168 252 170 Z"
                className="fill-[#f4eee0] dark:fill-[#1f342c]"
                stroke="#9c875f"
                strokeOpacity="0.4"
                strokeWidth="0.9"
              />
              <path
                d="M 78 164 Q 108 160 132 164 Q 124 174 86 172 Z"
                className="fill-[#f4eee0] dark:fill-[#1f342c]"
                stroke="#9c875f"
                strokeOpacity="0.4"
                strokeWidth="0.9"
              />

              {/* Desert warm shading ellipses (Nefud & Rub al-Khali) */}
              <ellipse cx="478" cy="305" rx="92" ry="44" fill="url(#nuraDesertShade)" />
              <ellipse cx="566" cy="390" rx="88" ry="46" fill="url(#nuraDesertShade)" />

              {/* Subtle mountain chevron relief (Taurus, Zagros, Hejaz) */}
              <g stroke="#96815b" strokeOpacity="0.38" fill="none" strokeWidth="1.2" strokeLinecap="round">
                {/* Taurus / Eastern Anatolia */}
                <path d="M210 108 l7 -8 l7 8 M245 106 l7 -8 l7 8 M430 88 l8 -9 l8 9 M455 86 l8 -9 l8 9 M480 94 l8 -9 l8 9" />
                {/* Zagros */}
                <path d="M618 118 l7 -8 l7 8 M638 148 l7 -8 l7 8 M658 178 l7 -8 l7 8 M680 206 l7 -8 l7 8" />
                {/* Hejaz mountains */}
                <path d="M368 332 l6 -7 l6 7 M392 356 l6 -7 l6 7 M434 398 l6 -7 l6 7 M478 424 l6 -7 l6 7" />
              </g>

              {/* Major Rivers: Nile, Euphrates (Fırat), Tigris (Dicle) */}
              <g fill="none" stroke="#5b9c92" strokeLinecap="round">
                {/* Nile + Delta */}
                <path d="M 212 480 Q 224 412 206 346 Q 198 302 212 262" strokeWidth="3.2" strokeOpacity="0.65" />
                <path d="M 212 262 Q 200 248 188 242" strokeWidth="1.8" strokeOpacity="0.55" />
                <path d="M 212 262 Q 224 248 232 246" strokeWidth="1.8" strokeOpacity="0.55" />
                {/* Euphrates */}
                <path d="M 418 76 Q 436 122 478 168 Q 536 210 618 242" strokeWidth="2.4" strokeOpacity="0.65" />
                {/* Tigris */}
                <path d="M 464 78 Q 512 118 548 158 Q 584 202 618 242" strokeWidth="2.4" strokeOpacity="0.65" />
              </g>

              {/* Dead Sea (Lut Gölü) */}
              <ellipse cx="322" cy="224" rx="4.5" ry="12" className="fill-[#80b5ab] dark:fill-[#1d4c45]" />

              {/* Geographic Sea & Region Watermark Labels */}
              <g className="fill-[#4d6e66] dark:fill-[#6d988d]" fontSize="12" fontWeight="500" letterSpacing="1.6">
                <text x="115" y="206">AKDENİZ</text>
                <text x="275" y="18" fontSize="10">KARADENİZ</text>
                <text x="692" y="64" fontSize="10">HAZAR</text>
              </g>
              <text
                x="312"
                y="374"
                fontSize="11"
                fontWeight="500"
                letterSpacing="1.4"
                transform="rotate(56 312 374)"
                className="fill-[#4d6e66] dark:fill-[#6d988d]"
              >
                KIZILDENİZ
              </text>
              <text
                x="690"
                y="272"
                fontSize="9.5"
                fontWeight="500"
                letterSpacing="1"
                transform="rotate(22 690 272)"
                className="fill-[#4d6e66] dark:fill-[#6d988d]"
              >
                Basra Körfezi
              </text>
              <g className="fill-[#87785c] dark:fill-[#9c927d]" fontSize="11" letterSpacing="2" opacity="0.68">
                <text x="180" y="92">ANADOLU</text>
                <text x="456" y="348">ARABİSTAN YARIMADASI</text>
              </g>
              <g className="fill-[#4c8177] dark:fill-[#6da89c]" fontSize="8.5" fontStyle="italic">
                <text x="188" y="420">Nil</text>
                <text x="450" y="176">Fırat</text>
                <text x="536" y="140">Dicle</text>
              </g>

              {/* Vintage Minimal Compass Rose */}
              <g transform="translate(76, 412)" opacity="0.72">
                <circle r="24" fill="none" stroke="#9c875f" strokeWidth="1" strokeOpacity="0.65" />
                <polygon points="0,-18 4,-3 0,0 -4,-3" fill="#0f5c4a" />
                <polygon points="0,18 4,3 0,0 -4,3" fill="#9c875f" />
                <polygon points="18,0 3,4 0,0 3,-4" fill="#9c875f" />
                <polygon points="-18,0 -3,4 0,0 -3,-4" fill="#9c875f" />
                <text y="-28" textAnchor="middle" fontSize="9" fontWeight="700" className="fill-[#0f5c4a] dark:fill-[#62b99f]">K</text>
                <text y="36" textAnchor="middle" fontSize="8" className="fill-[#7c725e] dark:fill-[#a29984]">G</text>
                <text x="32" y="3" textAnchor="middle" fontSize="8" className="fill-[#7c725e] dark:fill-[#a29984]">D</text>
                <text x="-32" y="3" textAnchor="middle" fontSize="8" className="fill-[#7c725e] dark:fill-[#a29984]">B</text>
              </g>

              {/* Optional faint preview of all journeys when none selected */}
              {!activeJourney &&
                PROPHET_JOURNEYS.map((j) => (
                  <path
                    key={`bg-${j.id}`}
                    d={j.pathD}
                    fill="none"
                    stroke={j.color}
                    strokeWidth="1.4"
                    strokeOpacity="0.22"
                    strokeDasharray="4 6"
                  />
                ))}

              {/* Region Markers */}
              {visibleRegions.map((r) => {
                const selected = !activeJourney && r.id === activeRegion.id;
                const meta = CERTAINTY_META[r.certainty];
                const { dx, dy, anchor } = getLabelAnchor(r.labelAlign);
                const count = new Set([
                  ...r.relatedProphetIds,
                  ...PROPHETS_DATA.filter((p) => p.regionId === r.id).map((p) => p.id),
                ]).size;
                return (
                  <g
                    key={r.id}
                    onClick={() => handleSelectRegion(r)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${r.name} (${count} peygamber)`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectRegion(r);
                      }
                    }}
                  >
                    <circle
                      cx={r.x}
                      cy={r.y}
                      r={selected ? 21 : 13}
                      fill={selected ? '#0f5c4a' : meta.color}
                      fillOpacity={selected ? 0.24 : 0.14}
                      stroke={r.certainty === 'tartismali' ? meta.color : 'none'}
                      strokeWidth={r.certainty === 'tartismali' ? 1 : 0}
                      strokeDasharray={r.certainty === 'tartismali' ? '3 2' : undefined}
                    />
                    <circle
                      cx={r.x}
                      cy={r.y}
                      r={selected ? 8.5 : 6.2}
                      fill={selected ? '#0f5c4a' : meta.color}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={r.x + dx}
                      y={r.y + dy}
                      textAnchor={anchor}
                      fontSize={selected ? 12 : 10.5}
                      fontWeight={selected ? 700 : 600}
                      className="fill-[#182621] dark:fill-[#f4f1ea] stroke-[#f4eee0]/90 dark:stroke-[#102420]/90"
                      style={{ paintOrder: 'stroke', strokeWidth: 3.5 }}
                    >
                      {r.shortLabel}
                    </text>
                  </g>
                );
              })}

              {/* Highlighted Journey Route & Numbered Stops */}
              {activeJourney && (
                <g>
                  <path
                    d={activeJourney.pathD}
                    fill="none"
                    stroke={activeJourney.color}
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    strokeDasharray="9 6"
                    markerEnd="url(#nuraArrow)"
                  />
                  {activeJourney.stops.map((stop) => (
                    <g key={`${activeJourney.id}-${stop.order}`}>
                      <circle
                        cx={stop.x}
                        cy={stop.y}
                        r="11.5"
                        fill={activeJourney.color}
                        stroke="#ffffff"
                        strokeWidth="2.2"
                      />
                      <text
                        x={stop.x}
                        y={stop.y + 4}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="700"
                        fill="#ffffff"
                      >
                        {stop.order}
                      </text>
                      <text
                        x={stop.x}
                        y={stop.y - 16}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="700"
                        className="fill-[#182621] dark:fill-[#f4f1ea] stroke-[#f4eee0]/90 dark:stroke-[#102420]/90"
                        style={{ paintOrder: 'stroke', strokeWidth: 3.5 }}
                      >
                        {stop.label.split(' (')[0]}
                      </text>
                    </g>
                  ))}
                </g>
              )}
            </svg>
          </div>

          {/* Mobile-friendly Quick Region Chips + Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0f5c4a]" /> Kesin bilinen şehir
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#b58833]" /> Yaklaşık bölge
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6b7d77]" /> Rivayet / tartışmalı
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Kesin konumu bilinmeyen kıssalar bölgesel olarak işaretlenmiştir.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-hairline)]">
            {visibleRegions.map((r) => {
              const active = !activeJourney && r.id === activeRegion.id;
              return (
                <button
                  key={`chip-${r.id}`}
                  type="button"
                  onClick={() => handleSelectRegion(r)}
                  className={`min-h-[32px] px-2.5 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${
                    active
                      ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
                      : 'bg-[var(--bg-stage)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--accent-emerald)]'
                  }`}
                >
                  {r.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detail Panel: Active Journey OR Selected Region */}
        <aside className="lg:col-span-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
          {activeJourney ? (
            <>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-[var(--accent-gold)] flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5" /> Seçili Güzergâh
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedJourneyId(null);
                      resetView();
                    }}
                    className="text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Bölgelere Dön
                  </button>
                </div>
                <h3 className="text-xl font-semibold text-[var(--text-primary)]">{activeJourney.title}</h3>
                <p className="text-xs text-[var(--text-muted)]">{activeJourney.subtitle}</p>
              </div>

              <ol className="space-y-2.5 border-t border-[var(--border-hairline)] pt-3">
                {activeJourney.stops.map((stop) => (
                  <li
                    key={stop.order}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-5 h-5 rounded-full text-[11px] font-bold text-white flex items-center justify-center shrink-0"
                          style={{ backgroundColor: activeJourney.color }}
                        >
                          {stop.order}
                        </span>
                        <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                          {stop.label}
                        </span>
                      </div>
                      <span className="text-[10px] font-medium text-[var(--accent-gold)] shrink-0">
                        {stop.subLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed pl-7">
                      {stop.note}
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] pl-7">{stop.verseRef}</p>
                  </li>
                ))}
              </ol>

              <p className="text-[11px] text-[var(--text-muted)]">{activeJourney.certaintyNote}</p>

              <button
                type="button"
                onClick={() => onOpenProphet(activeJourney.prophetId)}
                className="w-full min-h-[42px] rounded-xl bg-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-hover)] text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                {getProphetById(activeJourney.prophetId).name} Kıssasını Oku & Dinle →
              </button>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[var(--accent-gold)] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Seçili Coğrafya
                </p>
                <h3 className="text-xl font-semibold text-[var(--text-primary)]">{activeRegion.name}</h3>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                  <Compass className="w-3.5 h-3.5 text-[var(--accent-emerald)]" />
                  {CERTAINTY_META[activeRegion.certainty].label}
                </span>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed pt-1">
                  {activeRegion.description}
                </p>
              </div>

              <div className="rounded-xl bg-[var(--accent-emerald-soft)]/55 border border-[var(--accent-emerald)]/25 p-3 text-xs text-[var(--text-primary)] flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-[var(--accent-emerald)] shrink-0 mt-0.5" />
                <p className="leading-relaxed">{activeRegion.highlightFact}</p>
              </div>

              <p className="text-[11px] text-[var(--text-muted)]">{activeRegion.certaintyNote}</p>

              <div className="border-t border-[var(--border-hairline)] pt-4 space-y-2">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Bu Bölgeyle İlişkili Peygamberler ({prophetsInRegion.length})
                </p>
                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                  {prophetsInRegion.map((p) => {
                    const doneCount = p.chapters.filter((c) => completedChapterIds.includes(c.id)).length;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onOpenProphet(p.id)}
                        className="w-full text-left rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] hover:border-[var(--accent-emerald)] p-3 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-2">
                            <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                              {p.name}
                            </p>
                            <span className="font-arabic text-sm text-[var(--accent-gold)] shrink-0" lang="ar">
                              {p.arabicName}
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {p.chapters.length} bölüm
                            {doneCount > 0 ? ` · ${doneCount} okundu` : ''}
                            {' · '}
                            {p.locationCertainty === 'kesin'
                              ? 'Kesin'
                              : p.locationCertainty === 'yaklasik'
                              ? 'Yaklaşık'
                              : 'Rivayet'}
                          </p>
                        </div>
                        <span className="text-xs text-[var(--accent-emerald)] font-semibold shrink-0">
                          Aç →
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </section>
  );
};
