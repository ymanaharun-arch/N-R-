import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Headphones,
  Heart,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  ScrollText,
  Search,
  Volume2,
  XCircle,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../assets/media';
import { useAppState } from '../context/AppStateContext';
import { getProphetById, PROPHETS_DATA } from '../data/prophets';
import type { ProphetChapter, ProphetNarrativeLevel } from '../types';
import { EditorialImage } from './GeoDecor';
import { useGlobalAudio } from './GlobalAudioBar';
import { ProphetsMapView } from './ProphetsMapView';

const LEVEL_OPTIONS: Array<{ id: ProphetNarrativeLevel; label: string }> = [
  { id: 'kisa', label: 'Kısa ve Kolay' },
  { id: 'detayli', label: 'Ayrıntılı' },
  { id: 'cocuk', label: 'Çocuklara Uygun' },
];

export const ProphetsAcademyView: React.FC = () => {
  const {
    state,
    setProphetNarrativeLevel,
    toggleProphetChapterCompleted,
    toggleFavoriteProphet,
    saveProphetPosition,
    saveProphetQuizScore,
  } = useAppState();
  const audio = useGlobalAudio();

  const [sectionTab, setSectionTab] = useState<'list' | 'timeline' | 'map'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProphetId, setSelectedProphetId] = useState<string>(
    state.prophetLastPlayed?.prophetId ?? 'yusuf'
  );
  const [activeChapterId, setActiveChapterId] = useState<string | null>(
    state.prophetLastPlayed?.chapterId ?? null
  );
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const prophet = useMemo(() => getProphetById(selectedProphetId), [selectedProphetId]);
  const activeChapter: ProphetChapter = useMemo(() => {
    const found = prophet.chapters.find((c) => c.id === activeChapterId);
    return found ?? prophet.chapters[0];
  }, [prophet, activeChapterId]);

  const filteredProphets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PROPHETS_DATA;
    return PROPHETS_DATA.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.regionLabel.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const totalChapters = useMemo(
    () => PROPHETS_DATA.reduce((sum, p) => sum + p.chapters.length, 0),
    []
  );
  const completedTotal = state.completedProphetChapters.length;
  const pctTotal = Math.round((completedTotal / Math.max(1, totalChapters)) * 100);

  const activeParagraphs =
    state.prophetNarrativeLevel === 'cocuk'
      ? activeChapter.childParagraphs
      : activeChapter.paragraphs;

  // Synchronized paragraph highlight based on actual audio progress and character length weights
  const isThisChapterActive = audio.track?.chapterId === activeChapter.id;
  const highlightedParagraphIndex = useMemo(() => {
    if (!isThisChapterActive || audio.duration <= 0 || activeParagraphs.length === 0) return -1;
    const ratio = Math.min(0.999, Math.max(0, audio.currentTime / audio.duration));
    const weights = activeParagraphs.map((p) => Math.max(20, p.length));
    const total = weights.reduce((a, b) => a + b, 0);
    let acc = 0;
    for (let i = 0; i < weights.length; i++) {
      acc += weights[i] / total;
      if (ratio <= acc) return i;
    }
    return activeParagraphs.length - 1;
  }, [activeParagraphs, audio.currentTime, audio.duration, isThisChapterActive]);

  const openProphet = (id: string) => {
    const next = getProphetById(id);
    setSelectedProphetId(id);
    setActiveChapterId(next.chapters[0]?.id ?? null);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handlePlayChapter = (chapter: ProphetChapter) => {
    const isChild = state.prophetNarrativeLevel === 'cocuk';
    const paras = isChild ? chapter.childParagraphs : chapter.paragraphs;
    const spokenText = `${prophet.name}. ${chapter.title}. ${paras.join(' ')}`;
    const savedSec = state.prophetPositions[chapter.id] ?? 0;

    if (audio.track?.chapterId === chapter.id && audio.track.url) {
      audio.togglePlayPause();
      return;
    }

    void audio.playRemoteTtsTr({
      id: `prophet-${chapter.id}`,
      cacheKey: `${prophet.id}-${chapter.id}-${isChild ? 'child' : 'adult'}`,
      text: spokenText,
      tone: isChild ? 'child' : 'adult',
      title: `${prophet.name} — ${chapter.title}`,
      subtitle: isChild ? 'Çocuklara Uygun Sesli Anlatım' : 'Türkçe Sesli Kıssa',
      prophetId: prophet.id,
      chapterId: chapter.id,
      startAtSec: savedSec > 1 ? savedSec : 0,
      onPosition: (sec) =>
        saveProphetPosition(chapter.id, sec, {
          prophetId: prophet.id,
          chapterTitle: chapter.title,
          prophetName: prophet.name,
        }),
    });
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    prophet.quiz.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correctIndex) score += 1;
    });
    setQuizSubmitted(true);
    saveProphetQuizScore(prophet.id, score, prophet.quiz.length);
  };

  const isFav = state.favoriteProphets.includes(prophet.id);

  return (
    <div className="space-y-8">
      {/* Respectful Atmospheric Hero (zero realistic depictions of prophets) */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--accent-gold)] font-medium">
            <span>Peygamberler Akademisi</span>
            <span aria-hidden="true">·</span>
            <span>25 Peygamber</span>
            <span aria-hidden="true">·</span>
            <span>Türkçe Sesli Anlatım</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
            Kur’an’da adı geçen 25 peygamberin hayatını okuyun ve dinleyin.
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Bölüm bölüm Türkçe seslendirme, okuma sırasında eş zamanlı paragraf takibi, çocuklar ve yetişkinler için farklı anlatım seviyeleri, zaman çizelgesi ve etkileşimli coğrafya haritası.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {state.prophetLastPlayed ? (
              <button
                type="button"
                onClick={() => {
                  openProphet(state.prophetLastPlayed!.prophetId);
                  setActiveChapterId(state.prophetLastPlayed!.chapterId);
                  setSectionTab('list');
                }}
                className="min-h-[44px] px-5 rounded-xl bg-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-hover)] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Headphones className="w-4 h-4" />
                Devam Et: {state.prophetLastPlayed.prophetName}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  openProphet('yusuf');
                  setSectionTab('list');
                }}
                className="min-h-[44px] px-5 rounded-xl bg-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-hover)] text-white text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Hz. Yusuf ile Başla
              </button>
            )}
            <div className="text-xs text-[var(--text-muted)] font-mono-num">
              İlerleme: {completedTotal}/{totalChapters} bölüm (%{pctTotal})
            </div>
          </div>
        </div>
        <div className="lg:col-span-6">
          <EditorialImage
            src={MEDIA_ASSETS.prophetsBanner}
            alt="Gün doğumunda kadim taş kervan yolu ve çöl vadisi"
            fallbackTitle="Peygamberler Akademisi"
            aspectClass="aspect-[16/9] lg:aspect-auto lg:h-full"
            className="rounded-none"
          />
        </div>
      </section>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)]">
          {[
            { id: 'list', label: '25 Peygamber' },
            { id: 'timeline', label: 'Zaman Çizelgesi' },
            { id: 'map', label: 'Coğrafya Haritası' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSectionTab(t.id as typeof sectionTab)}
              className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                sectionTab === t.id ? 'bg-[var(--bg-surface)] text-[var(--accent-emerald)] shadow-sm' : 'text-[var(--text-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)]">
          {LEVEL_OPTIONS.map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setProphetNarrativeLevel(lvl.id)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                state.prophetNarrativeLevel === lvl.id
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-emerald)] shadow-sm'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {lvl.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main List + Reader/Audio Stage */}
      {sectionTab === 'list' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 25 Prophets List */}
          <aside className="lg:col-span-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Peygamber veya bölge ara…"
                className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-9 pr-3 text-sm text-[var(--text-primary)]"
              />
            </div>

            <div className="max-h-[600px] overflow-y-auto pr-1 space-y-1">
              {filteredProphets.map((p) => {
                const active = p.id === prophet.id;
                const doneCount = p.chapters.filter((c) => state.completedProphetChapters.includes(c.id)).length;
                const fav = state.favoriteProphets.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openProphet(p.id)}
                    className={`w-full text-left rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      active ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]' : 'hover:bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono-num text-xs font-semibold w-6 text-center opacity-75">{p.order}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{p.name}</p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                          {p.chapters.length} bölüm {doneCount > 0 ? `· ${doneCount} bitti` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {fav && <Heart className="w-3.5 h-3.5 fill-[var(--accent-gold)] text-[var(--accent-gold)]" />}
                      <span className="font-arabic text-base opacity-80" lang="ar">{p.arabicName}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Prophet Detail + Audio Story Stage */}
          <article className="lg:col-span-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-6">
            <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[var(--accent-gold)]">
                  {prophet.order}. Peygamber · {prophet.title}
                </p>
                <div className="flex flex-wrap items-baseline gap-3">
                  <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">{prophet.name}</h2>
                  <span className="font-arabic text-2xl text-[var(--accent-emerald)]" lang="ar">{prophet.arabicName}</span>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  {prophet.period} · {prophet.regionLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleFavoriteProphet(prophet.id)}
                className="min-h-[40px] px-3.5 rounded-xl border border-[var(--border-hairline)] hover:border-[var(--accent-gold)] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-[var(--accent-gold)] text-[var(--accent-gold)]' : 'text-[var(--text-muted)]'}`} />
                {isFav ? 'Favorilerde' : 'Favoriye Ekle'}
              </button>
            </header>

            {/* Level Summary */}
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {state.prophetNarrativeLevel === 'cocuk'
                ? prophet.childSummary
                : state.prophetNarrativeLevel === 'kisa'
                ? prophet.shortSummary
                : prophet.detailedOverview}
            </p>

            {/* Chapter Audio Player & Synchronized Text */}
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[var(--accent-emerald)] flex items-center gap-1.5">
                    <Headphones className="w-3.5 h-3.5" /> Bölüm Bölüm Sesli Dinleme Modu
                  </p>
                  <h3 className="text-lg font-semibold text-[var(--text-primary)] mt-0.5">{activeChapter.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => toggleProphetChapterCompleted(activeChapter.id)}
                  className={`min-h-[36px] px-3 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    state.completedProphetChapters.includes(activeChapter.id)
                      ? 'bg-[var(--accent-emerald-soft)] border-[var(--accent-emerald)] text-[var(--accent-emerald)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  {state.completedProphetChapters.includes(activeChapter.id) ? 'Tamamlandı' : 'Tamamlandı İşaretle'}
                </button>
              </div>

              {/* Chapter Selector */}
              <div className="flex flex-wrap gap-2">
                {prophet.chapters.map((ch) => {
                  const selected = ch.id === activeChapter.id;
                  const done = state.completedProphetChapters.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveChapterId(ch.id)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-medium border cursor-pointer flex items-center gap-1.5 transition-colors ${
                        selected
                          ? 'bg-[var(--accent-emerald)] text-white border-[var(--accent-emerald)]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span className="truncate max-w-[180px]">{ch.order}. {ch.title.replace(/^\d+\.\s*Bölüm:\s*/i, '')}</span>
                    </button>
                  );
                })}
              </div>

              {/* Big Tactile Mobile/Desktop Playback Controls */}
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={audio.isLoading && isThisChapterActive}
                      onClick={() => handlePlayChapter(activeChapter)}
                      className="min-h-[46px] px-5 rounded-xl bg-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-hover)] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {audio.isLoading && isThisChapterActive ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Hazırlanıyor…</>
                      ) : isThisChapterActive && audio.isPlaying ? (
                        <><Pause className="w-4 h-4" /> Duraklat</>
                      ) : (
                        <><Play className="w-4 h-4" /> Bölümü Dinle</>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => audio.seekBy(-10)}
                      disabled={!isThisChapterActive}
                      aria-label="10 saniye geri"
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-hairline)] flex items-center justify-center cursor-pointer disabled:opacity-40"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => audio.seekBy(10)}
                      disabled={!isThisChapterActive}
                      aria-label="10 saniye ileri"
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-hairline)] flex items-center justify-center cursor-pointer disabled:opacity-40"
                    >
                      <RotateCw className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4 text-[var(--text-muted)]" />
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={audio.volume}
                        onChange={(e) => audio.setVolume(Number(e.target.value))}
                        aria-label="Ses seviyesi"
                        className="w-20 nura-scrubber"
                      />
                    </div>
                  </div>
                </div>

                {audio.error && isThisChapterActive && (
                  <p className="text-xs text-[var(--danger)]">{audio.error}</p>
                )}

                <p className="text-[11px] text-[var(--text-muted)]">
                  Türkçe anlatım yapay zekâ seslendirmesi ile anlık üretilip önbelleklenir. Okuma sırasında aktif paragraf ses ilerlemesine göre vurgulanır.
                </p>
              </div>

              {/* Synchronized Paragraphs */}
              <div className="space-y-3">
                {activeParagraphs.map((p, idx) => {
                  const activePara = idx === highlightedParagraphIndex;
                  return (
                    <p
                      key={idx}
                      className={`rounded-xl px-4 py-3 text-sm sm:text-base leading-relaxed transition-colors ${
                        activePara
                          ? 'bg-[var(--accent-emerald-soft)] text-[var(--text-primary)] font-medium'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {p}
                    </p>
                  );
                })}
                <p className="text-[11px] text-[var(--text-muted)] px-1">
                  Kaynak: {activeChapter.sourceNote} · Statü:{' '}
                  {activeChapter.reliability === 'kuran'
                    ? 'Doğrudan Kur’an Kıssası'
                    : activeChapter.reliability === 'karma'
                    ? 'Kur’an ve Sahih Siyer/Hadis'
                    : 'Tarihî Rivayet (kesinlik ayrımıyla)'}
                </p>
              </div>
            </div>

            {/* Structured Knowledge Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[var(--border-hairline)] p-4 space-y-2">
                <p className="text-xs font-semibold text-[var(--accent-emerald)]">Önemli Olaylar</p>
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc pl-4">
                  {prophet.keyEvents.map((e, i) => <li key={i}>{e}</li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] p-4 space-y-2">
                <p className="text-xs font-semibold text-[var(--accent-gold)]">Hayatından Çıkarılacak Dersler</p>
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc pl-4">
                  {prophet.characterLessons.map((e, i) => <li key={i}>{e}</li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] p-4 space-y-2">
                <p className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5 text-[var(--accent-emerald)]" /> İlgili Kur’an Ayetleri</p>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{prophet.quranReferences.join(' · ')}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] p-4 space-y-2">
                <p className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5"><ScrollText className="w-3.5 h-3.5 text-[var(--accent-gold)]" /> Güvenilirlik Notu</p>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{prophet.reliabilityNote}</p>
              </div>
            </div>

            {/* End-of-Prophet Quiz */}
            {prophet.quiz.length > 0 && (
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">Kıssa Sonu Mini Test</h3>
                  {state.prophetQuizScores[prophet.id] && (
                    <span className="text-xs font-mono-num text-[var(--accent-emerald)]">
                      Son skor: {state.prophetQuizScores[prophet.id].score}/{state.prophetQuizScores[prophet.id].total}
                    </span>
                  )}
                </div>

                {prophet.quiz.map((q, qIdx) => (
                  <div key={qIdx} className="space-y-2">
                    <p className="text-sm font-medium text-[var(--text-primary)]">{qIdx + 1}. {q.question}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const chosen = quizAnswers[qIdx] === oIdx;
                        const correct = oIdx === q.correctIndex;
                        const style = quizSubmitted
                          ? correct
                            ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                            : chosen
                            ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] opacity-70'
                          : chosen
                          ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]';
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                            className={`text-left min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 cursor-pointer ${style}`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && correct && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                            {quizSubmitted && chosen && !correct && <XCircle className="w-4 h-4 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-surface)] rounded-lg px-3 py-2 border border-[var(--border-hairline)]">
                        {q.explanation} <span className="text-[var(--text-muted)]">({q.source})</span>
                      </p>
                    )}
                  </div>
                ))}

                <div className="flex gap-2">
                  {!quizSubmitted ? (
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      disabled={Object.keys(quizAnswers).length < prophet.quiz.length}
                      className="min-h-[40px] px-5 rounded-xl bg-[var(--accent-emerald)] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      Cevapları Kontrol Et
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => { setQuizAnswers({}); setQuizSubmitted(false); }}
                      className="min-h-[40px] px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-semibold cursor-pointer"
                    >
                      Testi Tekrarla
                    </button>
                  )}
                </div>
              </div>
            )}
          </article>
        </div>
      )}

      {/* Chronological Timeline View */}
      {sectionTab === 'timeline' && (
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-5">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold text-[var(--text-primary)]">25 Peygamber Zaman Çizelgesi</h2>
            <p className="text-xs text-[var(--text-muted)]">
              İslam geleneğinde genel kabul gören sıra esas alınmıştır. Kesin tarihleri bilinmeyen dönemler kesin yıl gibi yazılmamıştır.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PROPHETS_DATA.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => { openProphet(p.id); setSectionTab('list'); }}
                className="text-left rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] hover:border-[var(--accent-emerald)] p-4 transition-colors cursor-pointer space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-num font-semibold text-[var(--accent-emerald)]">#{p.order}</span>
                  <span className="font-arabic text-base text-[var(--accent-gold)]" lang="ar">{p.arabicName}</span>
                </div>
                <p className="text-base font-semibold text-[var(--text-primary)]">{p.name}</p>
                <p className="text-[11px] text-[var(--text-muted)]">{p.period}</p>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{p.shortSummary}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Historical Geography Atlas & Journey Routes */}
      {sectionTab === 'map' && (
        <ProphetsMapView
          completedChapterIds={state.completedProphetChapters}
          onOpenProphet={(id) => {
            openProphet(id);
            setSectionTab('list');
          }}
        />
      )}
    </div>
  );
};
