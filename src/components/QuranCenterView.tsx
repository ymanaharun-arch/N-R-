import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookOpen,
  Check,
  Copy,
  Eye,
  EyeOff,
  Heart,
  Loader2,
  Moon,
  Pause,
  Play,
  Repeat,
  Search,
  StickyNote,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../assets/media';
import { useAppState } from '../context/AppStateContext';
import {
  type AyahDetail,
  fetchSurahList,
  fetchSurahWithMealAndAudio,
  type FullSurahData,
  getCachedSurahNumbers,
  getTurkishSurahName,
  JUZ_START_MAP,
  type QuranSearchHit,
  searchQuranTurkish,
  type SurahSummary,
} from '../services/quranApi';
import type { AppRoute } from '../types';
import { EditorialImage } from './GeoDecor';

interface QuranCenterViewProps {
  onNavigate: (route: AppRoute) => void;
  initialSurah?: number;
}

export const QuranCenterView: React.FC<QuranCenterViewProps> = ({ onNavigate, initialSurah }) => {
  const {
    state,
    updateQuranReading,
    toggleQuranBookmark,
    toggleFavoriteAyah,
    setAyahNote,
    updateQuranPrefs,
    scheduleReviewItem,
    addItemToCollection,
  } = useAppState();

  const [tab, setTab] = useState<'surahs' | 'juz' | 'saved' | 'search'>('surahs');
  const [surahList, setSurahList] = useState<SurahSummary[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [filterText, setFilterText] = useState('');

  const [activeSurahNum, setActiveSurahNum] = useState<number>(initialSurah ?? state.lastQuranSurah ?? 1);
  const [surahData, setSurahData] = useState<FullSurahData | null>(null);
  const [surahLoading, setSurahLoading] = useState(false);
  const [surahError, setSurahError] = useState<string | null>(null);

  const [selectedAyahNum, setSelectedAyahNum] = useState<number | null>(null);
  const [editingNoteKey, setEditingNoteKey] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [cachedNums, setCachedNums] = useState<number[]>(() => getCachedSurahNumbers());

  // Ayah / Surah sequential audio playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [loopAyah, setLoopAyah] = useState<boolean>(false);
  const [sequentialMode, setSequentialMode] = useState<boolean>(false);

  // Turkish meal search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHits, setSearchHits] = useState<QuranSearchHit[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchDone, setSearchDone] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    let active = true;
    setListLoading(true);
    fetchSurahList()
      .then((list) => {
        if (!active) return;
        setSurahList(list);
        setListError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setListError(err instanceof Error ? err.message : 'Sure listesi yüklenemedi.');
      })
      .finally(() => {
        if (active) setListLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadSurah = useCallback(
    async (num: number, targetAyah?: number) => {
      setActiveSurahNum(num);
      setSurahLoading(true);
      setSurahError(null);
      setSelectedAyahNum(null);
      audioRef.current?.pause();
      setPlayingAyah(null);
      setSequentialMode(false);
      try {
        const data = await fetchSurahWithMealAndAudio(num);
        setSurahData(data);
        setCachedNums(getCachedSurahNumbers());
        updateQuranReading(num, targetAyah ?? 1, getTurkishSurahName(num, data.summary.englishName));
      } catch (err: unknown) {
        setSurahError(err instanceof Error ? err.message : 'Sure yüklenemedi.');
      } finally {
        setSurahLoading(false);
      }
    },
    [updateQuranReading]
  );

  useEffect(() => {
    void loadSurah(activeSurahNum);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = state.quranAudioRate;
    }
  }, [state.quranAudioRate]);

  const playAyah = useCallback(
    (ayah: AyahDetail, sequential = false, forceLoop = false) => {
      const el = audioRef.current;
      if (!el) return;
      if (playingAyah === ayah.numberInSurah && !el.paused && !forceLoop) {
        el.pause();
        setPlayingAyah(null);
        setSequentialMode(false);
        return;
      }
      setLoopAyah(forceLoop);
      setSequentialMode(sequential);
      setPlayingAyah(ayah.numberInSurah);
      el.src = ayah.audioUrl;
      el.playbackRate = state.quranAudioRate;
      el.play().catch(() => {
        setPlayingAyah(null);
        showToast('Ses çalınamadı. İnternet bağlantısını kontrol edin.');
      });
      if (surahData) {
        updateQuranReading(surahData.summary.number, ayah.numberInSurah, getTurkishSurahName(surahData.summary.number));
      }
    },
    [playingAyah, state.quranAudioRate, surahData, updateQuranReading]
  );

  const handleAudioEnded = () => {
    if (!surahData || playingAyah === null) return;
    if (loopAyah) {
      const cur = surahData.ayahs.find((a) => a.numberInSurah === playingAyah);
      if (cur && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => setPlayingAyah(null));
      }
      return;
    }
    if (sequentialMode) {
      const next = surahData.ayahs.find((a) => a.numberInSurah === playingAyah + 1);
      if (next) {
        playAyah(next, true, false);
        return;
      }
    }
    setPlayingAyah(null);
    setSequentialMode(false);
  };

  const handleQuranSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length < 3) {
      showToast('Arama için en az 3 harf yazın.');
      return;
    }
    setSearchLoading(true);
    setSearchDone(false);
    try {
      const hits = await searchQuranTurkish(searchQuery);
      setSearchHits(hits);
    } catch {
      setSearchHits([]);
    } finally {
      setSearchLoading(false);
      setSearchDone(true);
    }
  };

  const filteredSurahs = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return surahList;
    return surahList.filter((s) => {
      const trName = getTurkishSurahName(s.number, s.englishName).toLowerCase();
      return (
        trName.includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        String(s.number) === q
      );
    });
  }, [surahList, filterText]);

  const activeSurahTrName = getTurkishSurahName(activeSurahNum, surahData?.summary.englishName);

  const copyAyahText = async (ayah: AyahDetail) => {
    const txt = `${ayah.arabic}\n\n“${ayah.meal}”\n(${activeSurahTrName} Suresi, ${ayah.numberInSurah}. Ayet — Diyanet Meali)`;
    try {
      await navigator.clipboard.writeText(txt);
      showToast('Ayet panoya kopyalandı.');
    } catch {
      showToast('Kopyalama bu tarayıcıda desteklenmiyor.');
    }
  };

  return (
    <div className="space-y-6">
      <audio ref={audioRef} preload="none" onEnded={handleAudioEnded} onPause={() => setPlayingAyah(null)} />

      {/* Editorial Header */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--accent-gold)] font-medium">
            <span>Kur’an Merkezi</span>
            <span aria-hidden="true">·</span>
            <span>114 Sure · 30 Cüz</span>
            <span aria-hidden="true">·</span>
            <span>Çevrimdışı Önbellek: {cachedNums.length} Sure</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
            Arapça metin, Diyanet meali ve ayet bazlı sesli kıraat.
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed">
            Okumak için bir sure veya cüz seçin; bir ayete dokunarak dinleme, tekrar, meal, not alma, favori ve ezberleme menüsünü açın. Açılan sureler çevrimdışı okunmak üzere cihazınızda saklanır.
          </p>
        </div>
        <div className="lg:col-span-5">
          <EditorialImage
            src={MEDIA_ASSETS.quranBanner}
            alt="Avluda rahle üzerinde açık Mushaf-ı Şerif"
            fallbackTitle="Kur’an Merkezi"
            aspectClass="aspect-[16/9] lg:aspect-auto lg:h-full"
            className="rounded-none"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigation Panel */}
        <aside className="lg:col-span-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-4">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[var(--bg-subtle)]">
            {[
              { id: 'surahs', label: 'Sure' },
              { id: 'juz', label: 'Cüz' },
              { id: 'saved', label: 'Kayıtlı' },
              { id: 'search', label: 'Ara' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  tab === t.id ? 'bg-[var(--bg-surface)] text-[var(--accent-emerald)] shadow-sm' : 'text-[var(--text-muted)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'surahs' && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  placeholder="Sure adı veya numarası ara…"
                  className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-9 pr-3 text-sm text-[var(--text-primary)]"
                />
              </div>

              {listLoading ? (
                <div className="flex items-center justify-center py-8 text-xs text-[var(--text-muted)] gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Sure listesi yükleniyor…
                </div>
              ) : listError ? (
                <div className="rounded-xl bg-[var(--danger-soft)] p-3 text-xs text-[var(--danger)] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{listError}</span>
                </div>
              ) : (
                <div className="max-h-[460px] overflow-y-auto pr-1 space-y-1">
                  {filteredSurahs.map((s) => {
                    const trName = getTurkishSurahName(s.number, s.englishName);
                    const active = s.number === activeSurahNum;
                    const cached = cachedNums.includes(s.number);
                    return (
                      <button
                        key={s.number}
                        type="button"
                        onClick={() => void loadSurah(s.number)}
                        className={`w-full text-left rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          active ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]' : 'hover:bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono-num text-xs font-semibold w-7 text-center shrink-0">{s.number}</span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">{trName}</p>
                            <p className="text-[11px] text-[var(--text-muted)] truncate">
                              {s.numberOfAyahs} ayet · {s.revelationType === 'Meccan' ? 'Mekkî' : 'Medenî'}
                              {cached ? ' · Çevrimdışı' : ''}
                            </p>
                          </div>
                        </div>
                        <span className="font-arabic text-base shrink-0 opacity-85" lang="ar">{s.name.replace('سُورَةُ ', '')}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'juz' && (
            <div className="grid grid-cols-2 gap-2 max-h-[500px] overflow-y-auto pr-1">
              {JUZ_START_MAP.map((j) => (
                <button
                  key={j.juz}
                  type="button"
                  onClick={() => void loadSurah(j.surah, j.ayah)}
                  className="text-left rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] hover:border-[var(--accent-emerald)] p-3 cursor-pointer transition-colors"
                >
                  <p className="font-mono-num text-xs font-semibold text-[var(--accent-emerald)]">{j.juz}. Cüz</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">{j.label}</p>
                </button>
              ))}
            </div>
          )}

          {tab === 'saved' && (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)] mb-2">Yer İmleri ({state.quranBookmarks.length})</p>
                {state.quranBookmarks.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">Henüz yer imi eklemediniz.</p>
                ) : (
                  <div className="space-y-2">
                    {state.quranBookmarks.map((b) => (
                      <button
                        key={`${b.surahNumber}:${b.ayahNumber}`}
                        type="button"
                        onClick={() => void loadSurah(b.surahNumber, b.ayahNumber)}
                        className="w-full text-left rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] p-3 hover:border-[var(--accent-emerald)] cursor-pointer"
                      >
                        <p className="text-xs font-semibold text-[var(--accent-emerald)]">{b.surahName} · {b.ayahNumber}. Ayet</p>
                        <p className="font-arabic text-sm text-right truncate mt-1" lang="ar">{b.arabicSnippet}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)] mb-2">Okuma Geçmişi</p>
                <div className="space-y-1">
                  {state.quranReadHistory.map((h) => (
                    <button
                      key={h.surahNumber}
                      type="button"
                      onClick={() => void loadSurah(h.surahNumber)}
                      className="w-full text-left rounded-lg px-2.5 py-2 hover:bg-[var(--bg-subtle)] text-xs text-[var(--text-secondary)] flex items-center justify-between cursor-pointer"
                    >
                      <span className="font-medium text-[var(--text-primary)]">{h.surahNumber}. {h.surahName}</span>
                      <span className="text-[10px] text-[var(--text-muted)]">{new Date(h.readAt).toLocaleDateString('tr-TR')}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'search' && (
            <div className="space-y-3">
              <form onSubmit={handleQuranSearch} className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Türkçe mealde ara (ör. sabır)"
                  className="flex-1 min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  disabled={searchLoading}
                  className="min-h-[40px] px-4 rounded-xl bg-[var(--accent-emerald)] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {searchLoading ? '…' : 'Ara'}
                </button>
              </form>
              {searchHits.length > 0 ? (
                <div className="max-h-[420px] overflow-y-auto space-y-2 pr-1">
                  {searchHits.map((hit, i) => (
                    <button
                      key={`${hit.surahNumber}:${hit.ayahNumberInSurah}:${i}`}
                      type="button"
                      onClick={() => void loadSurah(hit.surahNumber, hit.ayahNumberInSurah)}
                      className="w-full text-left rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] p-3 hover:border-[var(--accent-emerald)] cursor-pointer space-y-1"
                    >
                      <p className="text-xs font-semibold text-[var(--accent-emerald)]">{hit.surahName} · {hit.ayahNumberInSurah}. Ayet</p>
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-3">{hit.text}</p>
                    </button>
                  ))}
                </div>
              ) : searchDone ? (
                <p className="text-xs text-[var(--text-muted)]">Eşleşen ayet bulunamadı.</p>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">Diyanet İşleri Başkanlığı Türkçe mealinde canlı arama yapılır.</p>
              )}
            </div>
          )}
        </aside>

        {/* Right Reading Stage */}
        <section
          className={`lg:col-span-8 rounded-2xl border p-5 sm:p-7 space-y-5 transition-colors ${
            state.quranNightMode
              ? 'bg-[#0b1310] text-[#ede8dc] border-[#21332b]'
              : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-hairline)]'
          }`}
        >
          {/* Reader Header & Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-current/10 pb-4">
            <div>
              <p className="text-xs opacity-70 font-mono-num">
                {activeSurahNum}. Sure {surahData ? `· ${surahData.summary.numberOfAyahs} Ayet` : ''}
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold flex items-baseline gap-3">
                <span>{activeSurahTrName}</span>
                {surahData && (
                  <span className="font-arabic text-2xl text-[var(--accent-gold)]" lang="ar">
                    {surahData.summary.name.replace('سُورَةُ ', '')}
                  </span>
                )}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {surahData && surahData.ayahs.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (sequentialMode && playingAyah !== null) {
                      audioRef.current?.pause();
                      setSequentialMode(false);
                      setPlayingAyah(null);
                    } else {
                      playAyah(surahData.ayahs[0], true, false);
                    }
                  }}
                  className="min-h-[40px] px-4 rounded-xl bg-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-hover)] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {sequentialMode && playingAyah !== null ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {sequentialMode && playingAyah !== null ? 'Sureyi Duraklat' : 'Sureyi Dinle'}
                </button>
              )}

              <button
                type="button"
                onClick={() => updateQuranPrefs({ quranShowMeal: !state.quranShowMeal })}
                className="min-h-[40px] px-3 rounded-xl border border-current/20 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                {state.quranShowMeal ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {state.quranShowMeal ? 'Meali Gizle' : 'Meali Göster'}
              </button>

              <button
                type="button"
                onClick={() => updateQuranPrefs({ quranNightMode: !state.quranNightMode })}
                aria-label="Gece okuma modu"
                className="min-h-[40px] px-3 rounded-xl border border-current/20 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                {state.quranNightMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                Gece Modu
              </button>
            </div>
          </div>

          {/* Reading Sliders & Speed */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pb-2">
            <label className="space-y-1">
              <div className="flex justify-between opacity-75">
                <span>Arapça Boyut</span>
                <span className="font-mono-num">{Math.round(state.quranArabicScale * 16)}px</span>
              </div>
              <input
                type="range"
                min={1.4}
                max={2.6}
                step={0.1}
                value={state.quranArabicScale}
                onChange={(e) => updateQuranPrefs({ quranArabicScale: Number(e.target.value) })}
                className="w-full nura-scrubber"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between opacity-75">
                <span>Satır Aralığı</span>
                <span className="font-mono-num">{state.quranLineHeight.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={1.8}
                max={2.8}
                step={0.1}
                value={state.quranLineHeight}
                onChange={(e) => updateQuranPrefs({ quranLineHeight: Number(e.target.value) })}
                className="w-full nura-scrubber"
              />
            </label>
            <div className="space-y-1">
              <p className="opacity-75">Ses Hızı</p>
              <div className="flex gap-1">
                {[0.75, 1, 1.25, 1.5].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => updateQuranPrefs({ quranAudioRate: r })}
                    className={`flex-1 min-h-[30px] rounded-lg border text-[11px] font-semibold cursor-pointer ${
                      state.quranAudioRate === r
                        ? 'bg-[var(--accent-emerald)] text-white border-[var(--accent-emerald)]'
                        : 'border-current/20 opacity-80'
                    }`}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {surahLoading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-sm opacity-75">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--accent-emerald)]" />
              <span>{activeSurahTrName} Suresi, meali ve kıraat bağlantıları yükleniyor…</span>
            </div>
          ) : surahError ? (
            <div className="rounded-xl bg-[var(--danger-soft)] p-5 text-sm text-[var(--danger)] space-y-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p>{surahError}</p>
              </div>
              <button
                type="button"
                onClick={() => void loadSurah(activeSurahNum)}
                className="min-h-[38px] px-4 rounded-lg bg-[var(--danger)] text-white text-xs font-semibold cursor-pointer"
              >
                Tekrar Dene
              </button>
            </div>
          ) : surahData ? (
            <div className="space-y-4">
              {activeSurahNum !== 9 && activeSurahNum !== 1 && (
                <p className="font-arabic text-center text-2xl sm:text-3xl py-2 text-[var(--accent-gold)]" lang="ar">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
              )}

              {surahData.ayahs.map((ayah) => {
                const key = `${surahData.summary.number}:${ayah.numberInSurah}`;
                const isSelected = selectedAyahNum === ayah.numberInSurah;
                const isPlaying = playingAyah === ayah.numberInSurah;
                const isFav = state.favoriteAyahs.includes(key);
                const isBm = state.quranBookmarks.some(
                  (b) => b.surahNumber === surahData.summary.number && b.ayahNumber === ayah.numberInSurah
                );
                const note = state.ayahNotes[key];

                return (
                  <article
                    key={ayah.number}
                    className={`rounded-2xl border p-4 sm:p-5 transition-colors cursor-pointer ${
                      isPlaying
                        ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)]/30'
                        : isSelected
                        ? 'border-[var(--accent-gold)] bg-current/[0.03]'
                        : 'border-current/10 hover:border-current/25'
                    }`}
                    onClick={() => setSelectedAyahNum(isSelected ? null : ayah.numberInSurah)}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3 text-[11px] opacity-70 font-mono-num">
                      <span>{activeSurahTrName} {ayah.numberInSurah} · {ayah.juz}. Cüz · s. {ayah.page}</span>
                      <div className="flex items-center gap-2">
                        {isBm && <Bookmark className="w-3.5 h-3.5 fill-[var(--accent-emerald)] text-[var(--accent-emerald)]" />}
                        {isFav && <Heart className="w-3.5 h-3.5 fill-[var(--accent-gold)] text-[var(--accent-gold)]" />}
                        {isPlaying && <Volume2 className="w-3.5 h-3.5 text-[var(--accent-emerald)]" />}
                      </div>
                    </div>

                    <p
                      className="font-arabic text-right"
                      lang="ar"
                      style={{
                        fontSize: `${state.quranArabicScale}rem`,
                        lineHeight: state.quranLineHeight,
                      }}
                    >
                      {ayah.arabic}
                    </p>

                    {state.quranShowMeal && (
                      <p className="mt-3 text-sm sm:text-base opacity-90 leading-relaxed">
                        {ayah.meal}
                      </p>
                    )}

                    {note && (
                      <p className="mt-2.5 text-xs rounded-lg bg-[var(--accent-gold-soft)] text-[var(--text-primary)] px-3 py-2">
                        <strong>Notum:</strong> {note}
                      </p>
                    )}

                    {/* Tap-activated Ayah Action Menu */}
                    {isSelected && (
                      <div
                        className="mt-4 pt-3 border-t border-current/10 flex flex-wrap items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => playAyah(ayah, false, false)}
                          className="min-h-[36px] px-3 rounded-lg bg-[var(--accent-emerald)] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                        >
                          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          Dinle
                        </button>
                        <button
                          type="button"
                          onClick={() => playAyah(ayah, false, true)}
                          className="min-h-[36px] px-3 rounded-lg border border-current/20 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                        >
                          <Repeat className="w-3.5 h-3.5" /> Tekrar
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavoriteAyah(key)}
                          className="min-h-[36px] px-3 rounded-lg border border-current/20 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                        >
                          <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-[var(--accent-gold)] text-[var(--accent-gold)]' : ''}`} />
                          Favori
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            toggleQuranBookmark({
                              surahNumber: surahData.summary.number,
                              surahName: activeSurahTrName,
                              ayahNumber: ayah.numberInSurah,
                              arabicSnippet: ayah.arabic.slice(0, 60),
                              savedAt: new Date().toISOString(),
                            });
                            showToast(isBm ? 'Yer imi kaldırıldı.' : 'Yer imi kaydedildi.');
                          }}
                          className="min-h-[36px] px-3 rounded-lg border border-current/20 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                        >
                          <Bookmark className="w-3.5 h-3.5" /> Yer İmi
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteKey(key);
                            setNoteDraft(note ?? '');
                          }}
                          className="min-h-[36px] px-3 rounded-lg border border-current/20 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                        >
                          <StickyNote className="w-3.5 h-3.5" /> Not Al
                        </button>
                        <button
                          type="button"
                          onClick={() => void copyAyahText(ayah)}
                          className="min-h-[36px] px-3 rounded-lg border border-current/20 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" /> Paylaş
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            scheduleReviewItem({
                              id: `ayah-${key}`,
                              type: 'sure',
                              title: `${activeSurahTrName} Suresi, ${ayah.numberInSurah}. Ayet`,
                              difficulty: 'orta',
                              score: 0,
                            });
                            if (state.libraryCollections[0]) {
                              addItemToCollection(state.libraryCollections[0].id, {
                                id: key,
                                type: 'ayet',
                                title: `${activeSurahTrName} ${ayah.numberInSurah}`,
                                subtitle: ayah.meal.slice(0, 80),
                                route: 'quran',
                              });
                            }
                            showToast('Ezber ve tekrar listesine eklendi.');
                            onNavigate('memorize');
                          }}
                          className="min-h-[36px] px-3 rounded-lg border border-[var(--accent-emerald)] text-[var(--accent-emerald)] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" /> Ezberle
                        </button>
                      </div>
                    )}

                    {editingNoteKey === key && (
                      <div className="mt-3 pt-3 border-t border-current/10 space-y-2" onClick={(e) => e.stopPropagation()}>
                        <textarea
                          rows={2}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Bu ayetle ilgili kişisel notunuzu yazın…"
                          className="w-full rounded-xl border border-current/20 bg-transparent p-2.5 text-xs"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setAyahNote(key, noteDraft);
                              setEditingNoteKey(null);
                              showToast('Ayet notu kaydedildi.');
                            }}
                            className="min-h-[34px] px-3 rounded-lg bg-[var(--accent-emerald)] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Kaydet
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingNoteKey(null)}
                            className="min-h-[34px] px-3 rounded-lg border border-current/20 text-xs flex items-center gap-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" /> Vazgeç
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}

              <p className="text-[11px] opacity-65 pt-2 border-t border-current/10">
                {surahData.sourceNote}
              </p>
            </div>
          ) : null}
        </section>
      </div>

      {toast && (
        <div className="fixed top-18 right-4 z-50 rounded-xl bg-[var(--accent-emerald)] text-white px-4 py-2.5 text-xs font-semibold shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
};
