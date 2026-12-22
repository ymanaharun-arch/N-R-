import React, { useMemo, useState } from 'react';
import { BookOpen, Compass, Landmark, MapPin, Palette, Sparkles } from 'lucide-react';
import { MEDIA_ASSETS } from '../assets/media';
import { HISTORY_STOPS, ISLAMIC_ARTS_ITEMS, type HistoryStop } from '../data/learningModules';
import { EditorialImage, GeoDivider } from './GeoDecor';

const CATEGORY_LABELS: Record<HistoryStop['category'] | 'all', string> = {
  all: 'Tümü',
  siyer: 'Siyer',
  halifeler: 'Dört Halife',
  medeniyet: 'Medeniyet',
  alim: 'İlim Ocakları',
  cami: 'Tarihî Camiler',
};

export const HistoryDiscoverView: React.FC = () => {
  const [filter, setFilter] = useState<HistoryStop['category'] | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(HISTORY_STOPS[0].id);

  const visibleStops = useMemo(
    () => (filter === 'all' ? HISTORY_STOPS : HISTORY_STOPS.filter((s) => s.category === filter)),
    [filter]
  );

  const selected = useMemo(
    () => visibleStops.find((s) => s.id === selectedId) ?? visibleStops[0] ?? HISTORY_STOPS[0],
    [visibleStops, selectedId]
  );

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center space-y-3">
            <p className="text-xs font-medium text-[var(--accent-gold)] tracking-wide">
              Siyer · Medeniyet · İlim Şehirleri
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
              İslam Tarihi ve Medeniyet Haritası
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Mekke’den Medine’ye, Bağdat’tan Buhara ve Kurtuba’ya uzanan ilim, adalet ve vakıf mirasını zaman çizelgesi ve etkileşimli harita üzerinde inceleyin.
            </p>
          </div>
          <div className="lg:col-span-6 p-4 lg:p-5 flex items-center">
            <EditorialImage
              src={MEDIA_ASSETS.historyCities}
              alt="Tarihî İslam şehirlerinin kubbe ve avlu mimarisi"
              fallbackTitle="İslam Medeniyet Havzası"
              aspectClass="aspect-[16/9]"
            />
          </div>
        </div>
      </section>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(Object.keys(CATEGORY_LABELS) as Array<HistoryStop['category'] | 'all'>).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              filter === key
                ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {CATEGORY_LABELS[key]}
          </button>
        ))}
      </div>

      {/* Interactive Stylized Map + Selected Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <Compass className="w-4 h-4 text-[var(--accent-emerald)]" />
              Tarihî Coğrafya (Şematik)
            </h2>
            <span className="text-xs text-[var(--text-muted)]">Durak seçmek için dokunun</span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 620 310"
              className="w-full h-auto min-w-[320px] rounded-xl bg-[var(--bg-stage)] border border-[var(--border-hairline)]"
              role="img"
              aria-label="İslam tarihi şehirleri şematik haritası"
            >
              {/* Subtle latitude/longitude grid */}
              {[60, 120, 180, 240].map((y) => (
                <line key={`h-${y}`} x1="0" y1={y} x2="620" y2={y} stroke="var(--border-hairline)" strokeDasharray="4 6" strokeWidth="1" />
              ))}
              {[120, 240, 360, 480].map((x) => (
                <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="310" stroke="var(--border-hairline)" strokeDasharray="4 6" strokeWidth="1" />
              ))}

              {/* Simplified landmass silhouettes (Iberia, Europe/Anatolia, North Africa, Arabian Peninsula, Central Asia) */}
              <path
                d="M 42 78 L 116 74 L 126 118 L 86 132 L 48 118 Z"
                fill="var(--accent-emerald-soft)"
                stroke="var(--border-strong)"
                strokeWidth="1"
              />
              <path
                d="M 42 152 L 245 156 L 266 238 L 152 260 L 38 228 Z"
                fill="var(--accent-emerald-soft)"
                stroke="var(--border-strong)"
                strokeWidth="1"
              />
              <path
                d="M 218 52 L 322 48 L 352 94 L 244 102 Z"
                fill="var(--accent-emerald-soft)"
                stroke="var(--border-strong)"
                strokeWidth="1"
              />
              <path
                d="M 284 114 L 418 98 L 468 182 L 392 276 L 318 264 L 274 176 Z"
                fill="var(--accent-emerald-soft)"
                stroke="var(--border-strong)"
                strokeWidth="1"
              />
              <path
                d="M 412 52 L 584 44 L 598 134 L 478 148 L 416 102 Z"
                fill="var(--accent-emerald-soft)"
                stroke="var(--border-strong)"
                strokeWidth="1"
              />

              {/* Subtle connecting trade & scholarship paths */}
              <path
                d="M 332 244 Q 320 228 318 214 T 288 146 T 256 68 M 318 214 Q 378 175 430 118 T 540 80 M 288 146 Q 185 128 74 102"
                fill="none"
                stroke="var(--accent-gold)"
                strokeWidth="1.4"
                strokeDasharray="3 5"
                opacity="0.65"
              />

              {visibleStops.map((stop) => {
                const isActive = stop.id === selected.id;
                return (
                  <g
                    key={stop.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedId(stop.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={`${stop.title} (${stop.year})`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(stop.id);
                      }
                    }}
                  >
                    {isActive && (
                      <circle cx={stop.x} cy={stop.y} r="15" fill="var(--accent-gold)" opacity="0.24" />
                    )}
                    <circle
                      cx={stop.x}
                      cy={stop.y}
                      r={isActive ? 8 : 6}
                      fill={isActive ? 'var(--accent-gold)' : 'var(--accent-emerald)'}
                      stroke="var(--bg-surface)"
                      strokeWidth="2"
                    />
                    <text
                      x={stop.x}
                      y={stop.y - 12}
                      textAnchor="middle"
                      fill="var(--text-primary)"
                      fontSize="10"
                      fontWeight={isActive ? '700' : '500'}
                    >
                      {stop.title.split(' ')[0]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            Bu harita eğitim amaçlı şematik bir gösterimdir; tarihî sınırlar dönemlere göre değişiklik göstermiştir.
          </p>
        </div>

        <aside className="lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--accent-gold)] font-mono-num">
                {selected.year} · {CATEGORY_LABELS[selected.category]} · {selected.region}
              </p>
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">{selected.title}</h2>
            </div>
            <span className="w-10 h-10 rounded-xl bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </span>
          </div>

          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{selected.summary}</p>

          <div className="rounded-xl bg-[var(--bg-subtle)] p-3.5 space-y-1">
            <p className="text-xs font-semibold text-[var(--text-primary)]">Tarihî Önemi</p>
            <p className="text-sm text-[var(--text-secondary)]">{selected.importance}</p>
          </div>

          <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            Kaynak: {selected.sourceNote}
          </p>
        </aside>
      </div>

      <GeoDivider />

      {/* Chronological Timeline List */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[var(--text-primary)] flex items-center gap-2">
          <Landmark className="w-5 h-5 text-[var(--accent-emerald)]" />
          Zaman Çizelgesi
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleStops.map((stop) => {
            const isActive = stop.id === selected.id;
            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => setSelectedId(stop.id)}
                className={`text-left rounded-2xl border p-4 sm:p-5 space-y-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)]/50'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-num font-semibold text-[var(--accent-gold)]">{stop.year}</span>
                  <span className="text-[var(--text-muted)]">
                    {CATEGORY_LABELS[stop.category]} · {stop.region}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{stop.title}</h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                  {stop.summary}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export const IslamicArtsView: React.FC = () => {
  const [selectedArtId, setSelectedArtId] = useState<string>('all');

  const items = useMemo(
    () =>
      selectedArtId === 'all'
        ? ISLAMIC_ARTS_ITEMS
        : ISLAMIC_ARTS_ITEMS.filter((i) => i.id === selectedArtId),
    [selectedArtId]
  );

  return (
    <div className="space-y-8">
      <div className="border-b border-[var(--border-hairline)] pb-5 space-y-2">
        <p className="text-xs font-medium text-[var(--accent-gold)]">Estetik · Geometri · Mimari Miras</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          İslam Sanatları ve Mimarisi
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl">
          Hattan tezhibe, ebrudan çiniye ve Osmanlı, Selçuklu, Endülüs mimarisine uzanan sabır, ölçü ve estetik geleneğini keşfedin.
        </p>
      </div>

      {/* Editorial Pair Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
          <EditorialImage
            src={MEDIA_ASSETS.artsCalligraphy}
            alt="Geleneksel hat, tezhip ve ebru sanat malzemeleri"
            fallbackTitle="Kitap ve Bezeme Sanatları"
            aspectClass="aspect-[4/3]"
          />
          <div className="px-1">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Kitap ve Bezeme Sanatları</h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Hat, tezhip ve ebru; sözün zarafetini altın, doğal boya ve sabırla buluşturur.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
          <EditorialImage
            src={MEDIA_ASSETS.artsArchitecture}
            alt="Geometrik çini ve kubbe detaylarıyla klasik İslam mimarisi"
            fallbackTitle="Mimari ve Geometrik Uyum"
            aspectClass="aspect-[4/3]"
          />
          <div className="px-1">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Mimari ve Geometrik Uyum</h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Selçuklu taş işçiliği, Endülüs kemerleri ve Osmanlı kubbe dengesi aynı hikmet arayışını taşır.
            </p>
          </div>
        </div>
      </div>

      {/* Filter buttons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedArtId('all')}
          className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
            selectedArtId === 'all'
              ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
          }`}
        >
          Tüm Dallar ({ISLAMIC_ARTS_ITEMS.length})
        </button>
        {ISLAMIC_ARTS_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedArtId(item.id)}
            className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              selectedArtId === item.id
                ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {item.title}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((art) => (
          <article
            key={art.id}
            className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="w-9 h-9 rounded-xl bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] flex items-center justify-center">
                  {art.media === 'calligraphy' ? <Palette className="w-4 h-4" /> : <Landmark className="w-4 h-4" />}
                </span>
                <span className="text-xs text-[var(--text-muted)]">{art.era}</span>
              </div>
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">{art.title}</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{art.summary}</p>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] p-3 flex items-start gap-2 text-xs text-[var(--text-primary)] font-medium">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0 mt-0.5" />
              <span>{art.highlight}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
