import React, { useEffect, useMemo, useState } from 'react';
import { Check, Eye, EyeOff, Heart, Search } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { DUAS_DATA } from '../data/duas';
import type { DuaItem } from '../types';
import { DuaAudioPlayer } from './DuaAudioPlayer';

type FilterType = 'all' | 'favori' | 'ezber' | DuaItem['category'];

interface DuasViewProps {
  initialDuaId?: string;
}

export const DuasView: React.FC<DuasViewProps> = ({ initialDuaId }) => {
  const { state, toggleDuaFavorite, toggleDuaMemorized } = useAppState();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedId, setSelectedId] = useState<string>(initialDuaId || DUAS_DATA[0].id);

  // Memorization controls
  const [hideArabic, setHideArabic] = useState(false);
  const [hideReading, setHideReading] = useState(false);
  const [hideMeaning, setHideMeaning] = useState(false);
  const [wordHideMode, setWordHideMode] = useState(false);
  const [revealedWords, setRevealedWords] = useState<number[]>([]);

  useEffect(() => {
    if (initialDuaId) {
      setSelectedId(initialDuaId);
    }
  }, [initialDuaId]);

  useEffect(() => {
    setRevealedWords([]);
  }, [selectedId, wordHideMode]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DUAS_DATA.filter((d) => {
      if (filter === 'favori' && !state.favoriteDuas.includes(d.id)) return false;
      if (filter === 'ezber' && !state.memorizedDuas.includes(d.id)) return false;
      if (filter !== 'all' && filter !== 'favori' && filter !== 'ezber' && d.category !== filter) {
        return false;
      }
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.transliteration.toLowerCase().includes(q) ||
        d.meaning.toLowerCase().includes(q)
      );
    });
  }, [search, filter, state.favoriteDuas, state.memorizedDuas]);

  const activeDua = useMemo(
    () => DUAS_DATA.find((d) => d.id === selectedId) ?? filtered[0] ?? DUAS_DATA[0],
    [selectedId, filtered]
  );

  const arabicWords = useMemo(
    () => activeDua.arabic.split(/\s+/).filter((w) => w.length > 0),
    [activeDua.arabic]
  );

  const isFav = state.favoriteDuas.includes(activeDua.id);
  const isMem = state.memorizedDuas.includes(activeDua.id);

  const toggleWordReveal = (idx: number) => {
    setRevealedWords((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Dua ve Kısa Sûre Kütüphanesi · {state.memorizedDuas.length}/{DUAS_DATA.length} Ezberlendi
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Dualar ve Ezberleme Modu
          </h1>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Dua veya sûre ara..."
            aria-label="Dua veya sûre ara"
            className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-emerald)]"
          />
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {(
          [
            { id: 'all', label: 'Tümü' },
            { id: 'zikir', label: 'Hareket Zikirleri' },
            { id: 'namaz-icinde', label: 'Namaz Duaları' },
            { id: 'oturus', label: 'Oturuş Duaları' },
            { id: 'kisa-sure', label: 'Kısa Sûreler' },
            { id: 'kunut', label: 'Kunut' },
            { id: 'favori', label: 'Favoriler' },
            { id: 'ezber', label: 'Ezberlenenler' },
          ] as Array<{ id: FilterType; label: string }>
        ).map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`min-h-[38px] px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
                  : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Dua List */}
        <div className="lg:col-span-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)] overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-sm text-[var(--text-muted)]">
              Seçili filtre veya aramaya uygun dua bulunamadı.
            </div>
          ) : (
            filtered.map((d) => {
              const active = d.id === activeDua.id;
              const mem = state.memorizedDuas.includes(d.id);
              const fav = state.favoriteDuas.includes(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedId(d.id)}
                  className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                    active ? 'bg-[var(--accent-emerald-soft)]' : 'hover:bg-[var(--bg-subtle)]/60'
                  }`}
                >
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold truncate ${active ? 'text-[var(--accent-emerald)]' : 'text-[var(--text-primary)]'}`}>
                      {d.title}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                      {d.categoryLabel} · {d.source}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {fav && <Heart className="w-3.5 h-3.5 text-[var(--accent-gold)] fill-current" aria-label="Favori" />}
                    {mem && <Check className="w-4 h-4 text-[var(--accent-emerald)]" aria-label="Ezberlendi" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Active Dua & Interactive Memorization Canvas */}
        <div className="lg:col-span-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
            <div>
              <p className="text-xs text-[var(--text-muted)]">
                {activeDua.categoryLabel} · {activeDua.source}
              </p>
              <h2 className="mt-1 text-2xl font-semibold text-[var(--text-primary)]">
                {activeDua.title}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => toggleDuaFavorite(activeDua.id)}
                aria-pressed={isFav}
                className={`min-h-[40px] px-3 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isFav
                    ? 'border-[var(--accent-gold)] bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]'
                    : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                {isFav ? 'Favoride' : 'Favorile'}
              </button>
              <button
                type="button"
                onClick={() => toggleDuaMemorized(activeDua.id)}
                aria-pressed={isMem}
                className={`min-h-[40px] px-3 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isMem
                    ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald)] text-white'
                    : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--accent-emerald)]'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {isMem ? 'Ezberlendi' : 'Ezberledim'}
              </button>
            </div>
          </div>

          {/* Interactive Memorization Toggles */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-[var(--text-muted)] mr-1">Ezber Araçları:</span>
            {[
              { active: hideArabic, toggle: () => setHideArabic((v) => !v), label: 'Arapça' },
              { active: hideReading, toggle: () => setHideReading((v) => !v), label: 'Okunuş' },
              { active: hideMeaning, toggle: () => setHideMeaning((v) => !v), label: 'Anlam' },
              { active: wordHideMode, toggle: () => setWordHideMode((v) => !v), label: 'Kelime Gizle' },
            ].map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={btn.toggle}
                aria-pressed={btn.active}
                className={`min-h-[34px] px-2.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                  btn.active
                    ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {btn.active ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                {btn.label}
              </button>
            ))}
          </div>

          {/* Arabic RTL Area */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] p-5">
            {hideArabic ? (
              <button
                type="button"
                onClick={() => setHideArabic(false)}
                className="w-full py-6 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Arapça metin ezber için gizlendi — görmek için dokunun.
              </button>
            ) : wordHideMode ? (
              <div className="space-y-3">
                <p className="text-[11px] text-[var(--text-muted)] text-center">
                  Gizli kelimelere dokunarak kendinizi test edin.
                </p>
                <div className="font-arabic text-2xl sm:text-3xl text-right flex flex-wrap justify-start gap-x-2.5 gap-y-2" dir="rtl" lang="ar">
                  {arabicWords.map((word, idx) => {
                    const isStopMark = word === '۝';
                    const isHidden = !isStopMark && idx % 2 === 1 && !revealedWords.includes(idx);
                    if (isStopMark) {
                      return (
                        <span key={idx} className="text-[var(--accent-gold)]">
                          {word}
                        </span>
                      );
                    }
                    if (isHidden) {
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => toggleWordReveal(idx)}
                          className="px-3 py-0.5 rounded-md border border-dashed border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] text-sm font-sans cursor-pointer"
                        >
                          [ … ]
                        </button>
                      );
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => toggleWordReveal(idx)}
                        className="text-[var(--text-primary)] hover:text-[var(--accent-emerald)] cursor-pointer"
                      >
                        {word}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="font-arabic text-2xl sm:text-[32px] text-[var(--text-primary)] text-right leading-[2.1]" lang="ar">
                {activeDua.arabic}
              </p>
            )}
          </div>

          {/* Turkish Transliteration */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-[var(--text-muted)]">Türkçe Okunuş</h3>
            {hideReading ? (
              <button
                type="button"
                onClick={() => setHideReading(false)}
                className="text-sm text-[var(--text-muted)] underline cursor-pointer"
              >
                Okunuşu göster
              </button>
            ) : (
              <p className="text-sm sm:text-base font-medium text-[var(--text-primary)] leading-relaxed">
                {activeDua.transliteration}
              </p>
            )}
          </div>

          {/* Turkish Meaning */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-[var(--text-muted)]">Türkçe Anlam</h3>
            {hideMeaning ? (
              <button
                type="button"
                onClick={() => setHideMeaning(false)}
                className="text-sm text-[var(--text-muted)] underline cursor-pointer"
              >
                Anlamı göster
              </button>
            ) : (
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {activeDua.meaning}
              </p>
            )}
          </div>

          <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2 text-xs text-[var(--text-secondary)]">
            <p>
              <strong className="text-[var(--text-primary)]">Okunduğu Yer:</strong> {activeDua.whereUsed}
            </p>
            {activeDua.mezhepNote && (
              <p>
                <strong className="text-[var(--text-primary)]">Mezhep Notu:</strong> {activeDua.mezhepNote}
              </p>
            )}
          </div>

          {/* Real Server-Side Arabic Audio Player */}
          <DuaAudioPlayer duaId={activeDua.id} duaTitle={activeDua.title} />
        </div>
      </div>
    </div>
  );
};
