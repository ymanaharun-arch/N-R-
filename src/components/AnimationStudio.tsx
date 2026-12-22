import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  FastForward,
  Info,
  Layers,
  Pause,
  Play,
  Repeat,
  Rewind,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { sampleKeyframesWithHold } from '../animation/poseMath';
import { ORDERED_TRANSITIONS } from '../animation/prayerPoses';
import { useAppState } from '../context/AppStateContext';
import { getDuaById } from '../data/duas';
import { DuaSequencePlayer } from './DuaSequencePlayer';
import { MiniPoseSnapshot, PrayerFigure } from './PrayerFigure';
import { PrayerScene3D } from './PrayerScene3D';

const SPEED_OPTIONS = [0.25, 0.5, 0.75, 1, 1.25];

// Continuous 1-rekât sequence IDs (from Niyet to rising for 2nd rekât)
const FULL_CYCLE_IDS = [
  'niyet-tekbir',
  'kiyam-ruku',
  'ruku-kavme',
  'kavme-secde',
  'secde-celse',
  'celse-secde',
  'secde-kiyam',
];

interface AnimationStudioProps {
  initialTransitionId?: string;
  onNavigateToDuas?: (duaId?: string) => void;
  onOpenAcademy?: () => void;
}

export const AnimationStudio: React.FC<AnimationStudioProps> = ({
  initialTransitionId,
  onNavigateToDuas,
  onOpenAcademy,
}) => {
  const {
    state,
    setLastTransitionId,
    toggleTransitionCompleted,
    setShowGhosts,
    setShowGuides,
    setShowArrows,
  } = useAppState();

  const [selectedId, setSelectedId] = useState<string>(
    initialTransitionId || state.lastTransitionId || 'kiyam-ruku'
  );
  const [continuousMode, setContinuousMode] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [loop, setLoop] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'rehber' | 'dua' | 'mezhep'>('rehber');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [autoPlayDua, setAutoPlayDua] = useState<boolean>(true);
  const [duaSyncSignal, setDuaSyncSignal] = useState<{ action: 'play' | 'pause' | 'restart'; nonce: number } | null>(null);

  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const progressRef = useRef<number>(progress);
  progressRef.current = progress;

  useEffect(() => {
    if (initialTransitionId) {
      setSelectedId(initialTransitionId);
      setContinuousMode(false);
      setProgress(0);
      setIsPlaying(false);
    }
  }, [initialTransitionId]);

  const currentIndex = useMemo(() => {
    const idx = ORDERED_TRANSITIONS.findIndex((t) => t.id === selectedId);
    return idx >= 0 ? idx : 1;
  }, [selectedId]);

  const transition = ORDERED_TRANSITIONS[currentIndex];
  const linkedDua = useMemo(() => getDuaById(transition.duaId), [transition.duaId]);
  const isCompleted = state.completedTransitions.includes(transition.id);

  // Sync last visited transition to localStorage
  useEffect(() => {
    setLastTransitionId(transition.id);
  }, [transition.id, setLastTransitionId]);

  // Respect prefers-reduced-motion on initial auto-playback (manual play always works)
  const selectTransition = useCallback((id: string, autoPlay = false) => {
    setSelectedId(id);
    setProgress(0);
    setIsPlaying(autoPlay);
    lastFrameRef.current = null;
  }, []);

  const handleStepTransition = useCallback(
    (delta: number) => {
      const nextIdx =
        (currentIndex + delta + ORDERED_TRANSITIONS.length) % ORDERED_TRANSITIONS.length;
      setContinuousMode(false);
      selectTransition(ORDERED_TRANSITIONS[nextIdx].id, false);
    },
    [currentIndex, selectTransition]
  );

  // requestAnimationFrame loop for fluid 60fps skeletal animation
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = now - lastFrameRef.current;
      lastFrameRef.current = now;

      const step = (dt * speed) / transition.durationMs;
      let next = progressRef.current + step;

      if (next >= 1) {
        if (continuousMode) {
          // If auto-reciting duas, hold calmly on the finished pose until the dua ends
          if (autoPlayDua) {
            setProgress(1);
            setIsPlaying(false);
            return;
          }
          const cycleIdx = FULL_CYCLE_IDS.indexOf(transition.id);
          if (cycleIdx >= 0 && cycleIdx < FULL_CYCLE_IDS.length - 1) {
            setSelectedId(FULL_CYCLE_IDS[cycleIdx + 1]);
            setProgress(0);
            lastFrameRef.current = now;
            return;
          } else if (loop) {
            setSelectedId(FULL_CYCLE_IDS[0]);
            setProgress(0);
            lastFrameRef.current = now;
            return;
          } else {
            setProgress(1);
            setIsPlaying(false);
            return;
          }
        }

        if (loop && !autoPlayDua) {
          next = 0;
        } else {
          setProgress(1);
          setIsPlaying(false);
          return;
        }
      }

      setProgress(next);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, speed, loop, continuousMode, autoPlayDua, transition.durationMs, transition.id]);

  // Keyboard shortcuts (Space: play/pause, Arrows: scrub)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => {
          if (!p && progressRef.current >= 0.999) setProgress(0);
          return !p;
        });
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setProgress((p) => Math.max(0, p - 0.1));
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setProgress((p) => Math.min(1, p + 0.1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleTogglePlay = () => {
    const next = !isPlaying;
    if (next && progress >= 0.995) {
      setProgress(0);
    }
    setIsPlaying(next);
    setDuaSyncSignal({ action: next ? 'play' : 'pause', nonce: Date.now() });
  };

  const handleReplay = () => {
    setProgress(0);
    lastFrameRef.current = null;
    setIsPlaying(true);
    setDuaSyncSignal({ action: 'restart', nonce: Date.now() });
  };

  const handleSeek = (val: number) => {
    setIsPlaying(false);
    setProgress(Math.max(0, Math.min(1, val)));
  };

  const handleToggleContinuous = () => {
    const nextMode = !continuousMode;
    setContinuousMode(nextMode);
    if (nextMode) {
      setSelectedId(FULL_CYCLE_IDS[0]);
      setProgress(0);
      setIsPlaying(true);
      setDuaSyncSignal({ action: 'restart', nonce: Date.now() });
    }
  };

  const sampled = useMemo(
    () => sampleKeyframesWithHold(transition.keyframes, progress),
    [transition.keyframes, progress]
  );

  const phaseLabel =
    sampled.phase === 'hold'
      ? 'Tuma’nîne'
      : sampled.phase === 'start'
      ? 'Başlangıç'
      : 'Geçiş';

  const startPose = transition.keyframes[0].pose;
  const endPose = transition.keyframes[transition.keyframes.length - 1].pose;
  const elapsedSec = ((progress * transition.durationMs) / 1000 / speed).toFixed(1);
  const totalSec = (transition.durationMs / 1000 / speed).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)] tracking-wide">
            16.9 Gerçek Hareketli Namaz Animasyonları · Hanefi Esaslı {viewMode === '3d' ? '3D İnteraktif Sahne' : '2D İskelet Motoru'}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            {transition.title}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenAcademy && (
            <button
              type="button"
              onClick={onOpenAcademy}
              className="min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg border border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] hover:bg-[var(--accent-emerald)] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Vakit Seç (Sabah, İkindi…)
            </button>
          )}
          <button
            type="button"
            onClick={() => setAutoPlayDua((v) => !v)}
            aria-pressed={autoPlayDua}
            className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
              autoPlayDua
                ? 'bg-[var(--accent-emerald-soft)] border-[var(--accent-emerald)] text-[var(--accent-emerald)]'
                : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {autoPlayDua ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            Oto Dua Sesi
          </button>
          <button
            type="button"
            onClick={handleToggleContinuous}
            className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
              continuousMode
                ? 'bg-[var(--accent-gold-soft)] border-[var(--accent-gold)] text-[var(--accent-gold)]'
                : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            {continuousMode ? 'Tam Rekât Akışı Açık' : 'Tam 1 Rekât Oynat'}
          </button>
          <button
            type="button"
            onClick={() => toggleTransitionCompleted(transition.id)}
            className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
              isCompleted
                ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
                : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--accent-emerald)]'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            {isCompleted ? 'Öğrenildi' : 'Tamamlandı'}
          </button>
        </div>
      </div>

      {/* Transition Selector Strip */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0"
        role="tablist"
        aria-label="Namaz hareket geçişleri"
      >
        {ORDERED_TRANSITIONS.map((item, idx) => {
          const active = item.id === transition.id;
          const done = state.completedTransitions.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setContinuousMode(false);
                selectTransition(item.id, false);
              }}
              className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border flex items-center gap-2 ${
                active
                  ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
                  : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <span className="font-mono-num opacity-75">{idx === 0 ? '0' : idx}.</span>
              <span>{item.shortTitle}</span>
              {done && (
                <Check
                  className={`w-3.5 h-3.5 ${active ? 'text-white' : 'text-[var(--accent-emerald)]'}`}
                  aria-label="Tamamlandı"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Main 2-column Simulation Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Top Zone: Interactive 2D Stage + Controls + Start/End Snapshots */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] overflow-hidden nura-geo-pattern">
            {/* Stage overlay toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">{transition.startName}</span>
                <span aria-hidden="true">→</span>
                <span className="font-semibold text-[var(--accent-emerald)]">{transition.endName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num text-[var(--text-muted)]">
                  %{Math.round(progress * 100)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div className="flex items-center gap-0.5 p-0.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    aria-pressed={viewMode === '3d'}
                    className={`min-h-[28px] px-2.5 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                      viewMode === '3d'
                        ? 'bg-[var(--accent-emerald)] text-white'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('2d')}
                    aria-pressed={viewMode === '2d'}
                    className={`min-h-[28px] px-2.5 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                      viewMode === '2d'
                        ? 'bg-[var(--accent-emerald)] text-white'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    2D
                  </button>
                </div>

                {viewMode === '2d' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowGhosts(!state.showGhosts)}
                      aria-pressed={state.showGhosts}
                      className={`min-h-[34px] px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                        state.showGhosts
                          ? 'bg-[var(--accent-emerald-soft)] border-[var(--accent-emerald)]/40 text-[var(--accent-emerald)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-muted)]'
                      }`}
                    >
                      <Layers className="w-3 h-3" />
                      Başlangıç/Bitiş İz
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowArrows(!state.showArrows)}
                      aria-pressed={state.showArrows}
                      className={`min-h-[34px] px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                        state.showArrows
                          ? 'bg-[var(--accent-emerald-soft)] border-[var(--accent-emerald)]/40 text-[var(--accent-emerald)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-muted)]'
                      }`}
                    >
                      <Eye className="w-3 h-3" />
                      Yön Oku
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setShowGuides(!state.showGuides)}
                  aria-pressed={state.showGuides}
                  className={`min-h-[34px] px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                    state.showGuides
                      ? 'bg-[var(--accent-emerald-soft)] border-[var(--accent-emerald)]/40 text-[var(--accent-emerald)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-muted)]'
                  }`}
                >
                  <Compass className="w-3 h-3" />
                  Hiza & Açı
                </button>
              </div>
            </div>

            {/* Live 3D or 2D Articulated Stage */}
            {viewMode === '3d' ? (
              <PrayerScene3D
                pose={sampled.pose}
                startPose={startPose}
                endPose={endPose}
                isDark={state.theme === 'dark'}
                showGuides={state.showGuides}
                ariaLabel={`${transition.title} 3D görünüm`}
              />
            ) : (
              <div className="px-2 pt-2 sm:px-4 sm:pt-3">
                <PrayerFigure
                  pose={sampled.pose}
                  startPose={startPose}
                  endPose={endPose}
                  showGhosts={state.showGhosts}
                  showGuides={state.showGuides}
                  showArrows={state.showArrows}
                  arrows={transition.arrows}
                  hasSelamDial={transition.hasSelamDial}
                  ariaLabel={`${transition.title} — ${sampled.caption}`}
                />
              </div>
            )}

            {/* Dynamic phase caption inside stage footer */}
            <div className="px-4 py-3 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/90 flex items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-snug">
                {sampled.caption}
              </p>
              <div className="flex items-center gap-2.5 shrink-0">
                <span
                  className={`text-[11px] font-semibold ${
                    sampled.phase === 'hold'
                      ? 'text-[var(--accent-gold)]'
                      : 'text-[var(--accent-emerald)]'
                  }`}
                >
                  {phaseLabel}
                </span>
                <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                  {elapsedSec}s / {totalSec}s
                </span>
              </div>
            </div>
          </div>

          {/* Playback Controls Deck */}
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
            {/* Timeline scrubber */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span>Başlangıç ({transition.startName})</span>
                <span className="font-mono-num">
                  Zaman Çizelgesi · %{Math.round(progress * 100)}
                </span>
                <span>Bitiş ({transition.endName})</span>
              </div>
              <input
                type="range"
                min={0}
                max={1000}
                value={Math.round(progress * 1000)}
                onChange={(e) => handleSeek(Number(e.target.value) / 1000)}
                aria-label="Animasyon zaman çizelgesi"
                className="w-full nura-scrubber"
              />
            </div>

            {/* Primary Transport Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? 'Animasyonu durdur' : 'Animasyonu oynat'}
                  className="min-h-[44px] px-5 rounded-xl bg-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-hover)] text-white text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isPlaying ? 'Durdur' : 'Oynat'}
                </button>

                <button
                  type="button"
                  onClick={handleReplay}
                  title="Baştan oynat"
                  aria-label="Tekrar oynat"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] text-[var(--text-primary)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleSeek(progress - 0.1)}
                  title="Geri sar (%10)"
                  aria-label="Geri sar"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[var(--text-primary)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Rewind className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleSeek(progress + 0.1)}
                  title="İleri sar (%10)"
                  aria-label="İleri sar"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[var(--text-primary)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <FastForward className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setLoop((l) => !l)}
                  aria-pressed={loop}
                  title="Döngü oynatma"
                  aria-label="Döngüyü aç/kapat"
                  className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                    loop
                      ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                  }`}
                >
                  <Repeat className="w-4 h-4" />
                </button>
              </div>

              {/* Speed Selector */}
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]" role="group" aria-label="Oynatma hızı">
                {SPEED_OPTIONS.map((opt) => {
                  const active = speed === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSpeed(opt)}
                      className={`min-h-[34px] px-2.5 rounded-md font-mono-num text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[var(--bg-surface)] text-[var(--accent-emerald)] shadow-sm'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {opt}x
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Position Jump + Prev/Next Transition */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-hairline)]">
              <div className="flex items-center gap-1.5">
                {[
                  { label: 'Başlangıç', val: 0 },
                  { label: 'Orta', val: 0.5 },
                  { label: 'Bitiş', val: 1 },
                ].map((pt) => (
                  <button
                    key={pt.label}
                    type="button"
                    onClick={() => handleSeek(pt.val)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      Math.abs(progress - pt.val) < 0.04
                        ? 'border-[var(--accent-gold)] bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {pt.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStepTransition(-1)}
                  className="min-h-[36px] px-3 rounded-lg text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Önceki
                </button>
                <button
                  type="button"
                  onClick={() => handleStepTransition(1)}
                  className="min-h-[36px] px-3 rounded-lg text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  Sonraki
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Side-by-side Start & End Posture Snapshots (explicitly required by 16.9) */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleSeek(0)}
              className="text-left transition-transform active:scale-[0.99] cursor-pointer"
            >
              <MiniPoseSnapshot pose={startPose} label="Başlangıç Pozisyonu" accent="neutral" />
            </button>
            <button
              type="button"
              onClick={() => handleSeek(1)}
              className="text-left transition-transform active:scale-[0.99] cursor-pointer"
            >
              <MiniPoseSnapshot pose={endPose} label="Bitiş Pozisyonu" accent="emerald" />
            </button>
          </div>
        </div>

        {/* Right/Bottom Zone: Instructional Explanation Deck */}
        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          {/* Sub-navigation Tabs */}
          <div className="grid grid-cols-3 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50">
            {[
              { id: 'rehber' as const, label: 'Hareket Rehberi' },
              { id: 'dua' as const, label: 'Okunan Dua' },
              { id: 'mezhep' as const, label: 'Mezhep Notu' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[46px] px-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[var(--accent-emerald)] text-[var(--accent-emerald)] bg-[var(--bg-surface)]'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {linkedDua && (autoPlayDua || activeTab === 'dua') && (
              <DuaSequencePlayer
                stepKey={`studio:${transition.id}`}
                duaIds={[linkedDua.id]}
                autoPlayEnabled={autoPlayDua}
                onToggleAutoPlay={setAutoPlayDua}
                syncSignal={duaSyncSignal}
                onSequenceComplete={() => {
                  if (!continuousMode) return;
                  const cycleIdx = FULL_CYCLE_IDS.indexOf(transition.id);
                  if (cycleIdx >= 0 && cycleIdx < FULL_CYCLE_IDS.length - 1) {
                    setSelectedId(FULL_CYCLE_IDS[cycleIdx + 1]);
                    setProgress(0);
                    setIsPlaying(true);
                    lastFrameRef.current = null;
                  } else if (loop) {
                    setSelectedId(FULL_CYCLE_IDS[0]);
                    setProgress(0);
                    setIsPlaying(true);
                    lastFrameRef.current = null;
                  }
                }}
                compact={activeTab !== 'dua'}
              />
            )}

            {activeTab === 'rehber' && (
              <>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {transition.summary}
                </p>

                <div className="space-y-3">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Adım Adım Vücut Konumlandırması
                  </h2>
                  <ol className="space-y-2.5">
                    {transition.bodySteps.map((step, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                        <span className="font-mono-num text-xs font-semibold text-[var(--accent-emerald)] mt-0.5 shrink-0">
                          0{i + 1}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Kontrol ve Hiza Noktaları
                  </h3>
                  <dl className="divide-y divide-[var(--border-hairline)]">
                    {transition.alignmentPoints.map((pt, i) => (
                      <div key={i} className="py-2.5 flex items-baseline justify-between gap-4">
                        <dt className="text-xs font-semibold text-[var(--text-primary)] shrink-0">
                          {pt.label}
                        </dt>
                        <dd className="text-xs text-[var(--text-secondary)] text-right">
                          {pt.detail}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </>
            )}

            {activeTab === 'dua' && linkedDua && (
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {linkedDua.categoryLabel} · {linkedDua.source}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                    {linkedDua.title}
                  </h2>
                </div>

                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] p-4">
                  <p
                    className="font-arabic text-2xl sm:text-[26px] text-[var(--text-primary)] text-right"
                    lang="ar"
                  >
                    {linkedDua.arabic}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[var(--text-muted)]">Türkçe Okunuş</p>
                  <p className="text-sm font-medium text-[var(--text-primary)] leading-relaxed">
                    {linkedDua.transliteration}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[var(--text-muted)]">Türkçe Anlam</p>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {linkedDua.meaning}
                  </p>
                </div>

                {transition.extraDuaNote && (
                  <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-subtle)] rounded-lg p-3 leading-relaxed">
                    {transition.extraDuaNote}
                  </p>
                )}

                {onNavigateToDuas && (
                  <button
                    type="button"
                    onClick={() => onNavigateToDuas(linkedDua.id)}
                    className="w-full min-h-[44px] rounded-xl border border-[var(--accent-emerald)] text-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-soft)] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Ezberleme Modunda Aç
                  </button>
                )}
              </div>
            )}

            {activeTab === 'mezhep' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Hanefi Mezhebi Esaslı Uygulama
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {transition.hanefiNote}
                  </p>
                </div>

                <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Diğer Mezheplerle Farklılıklar
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {transition.mezhepDiff}
                  </p>
                </div>

                <div className="flex items-start gap-2.5 rounded-lg bg-[var(--accent-gold-soft)] p-3.5 text-xs text-[var(--text-primary)]">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-[var(--accent-gold)]" />
                  <p className="leading-relaxed">
                    Dört mezhebin tamamı sahih delillere dayanan muteber ictihadlardır. Bu rehberdeki animasyonlar yalnızca öğretim amaçlıdır; özel fıkhî durumlar için yetkin bir din görevlisine danışabilirsiniz.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Concise keyboard hint */}
      <p className="hidden md:block text-xs text-[var(--text-muted)] text-center">
        Klavye kısayolları: Boşluk (Oynat / Durdur) · Sol / Sağ ok tuşları (%10 geri ve ileri sarma)
      </p>
    </div>
  );
};
