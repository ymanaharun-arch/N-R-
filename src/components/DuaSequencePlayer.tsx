import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getDuaById } from '../data/duas';
import { fetchDuaAudioUrl } from './DuaAudioPlayer';

export interface DuaSequencePlayerProps {
  /** Unique key representing the current step/transition so rapid changes cancel stale audio cleanly */
  stepKey: string;
  duaIds: string[];
  autoPlayEnabled: boolean;
  onToggleAutoPlay: (enabled: boolean) => void;
  autoAdvanceStep?: boolean;
  onToggleAutoAdvance?: (enabled: boolean) => void;
  onActiveDuaChange?: (duaId: string | null) => void;
  onSequenceComplete?: () => void;
  /** Optional jump trigger to start playing a specific dua index without dual-audio overlap */
  jumpRequest?: { index: number; nonce: number } | null;
  /** Sync play/pause/restart directly with the 3D stage transport controls */
  syncSignal?: { action: 'play' | 'pause' | 'restart'; nonce: number } | null;
  compact?: boolean;
}

const RATES = [0.75, 1, 1.2];

export const DuaSequencePlayer: React.FC<DuaSequencePlayerProps> = ({
  stepKey,
  duaIds,
  autoPlayEnabled,
  onToggleAutoPlay,
  autoAdvanceStep = false,
  onToggleAutoAdvance,
  onActiveDuaChange,
  onSequenceComplete,
  jumpRequest = null,
  syncSignal = null,
  compact = false,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const runIdRef = useRef(0);
  const mountedRef = useRef(true);
  const idxRef = useRef(0);
  const rateRef = useRef(1);
  const autoPlayRef = useRef(autoPlayEnabled);
  const duaIdsRef = useRef(duaIds);
  const onCompleteRef = useRef(onSequenceComplete);
  const onActiveChangeRef = useRef(onActiveDuaChange);

  autoPlayRef.current = autoPlayEnabled;
  duaIdsRef.current = duaIds;
  onCompleteRef.current = onSequenceComplete;
  onActiveChangeRef.current = onActiveDuaChange;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rate, setRate] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  rateRef.current = rate;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      runIdRef.current += 1;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
      }
    };
  }, []);

  const stopAudio = useCallback(() => {
    runIdRef.current += 1;
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    setIsPlaying(false);
    setIsLoading(false);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  const playAtIndex = useCallback(async (index: number, runId: number) => {
    const ids = duaIdsRef.current;
    if (!ids.length || index < 0 || index >= ids.length) return;
    const duaId = ids[index];
    idxRef.current = index;
    setActiveIndex(index);
    setError(null);
    setAutoplayBlocked(false);
    setCurrentTime(0);
    setDuration(0);
    onActiveChangeRef.current?.(duaId);

    setIsLoading(true);
    try {
      const url = await fetchDuaAudioUrl(duaId);
      if (!mountedRef.current || runIdRef.current !== runId) return;

      // Preload next dua silently into cache for seamless gapless flow
      const nextId = ids[index + 1];
      if (nextId) {
        fetchDuaAudioUrl(nextId).catch(() => {});
      }

      const el = audioRef.current;
      if (!el) return;
      if (el.src !== url) {
        el.src = url;
        el.load();
      }
      el.currentTime = 0;
      el.playbackRate = rateRef.current;
      setIsLoading(false);
      try {
        await el.play();
        if (mountedRef.current && runIdRef.current === runId) {
          setIsPlaying(true);
        }
      } catch {
        if (mountedRef.current && runIdRef.current === runId) {
          setIsPlaying(false);
          setAutoplayBlocked(true);
        }
      }
    } catch (err: unknown) {
      if (!mountedRef.current || runIdRef.current !== runId) return;
      setIsLoading(false);
      setIsPlaying(false);
      setError(err instanceof Error ? err.message : 'Ses kaydı yüklenemedi.');
    }
  }, []);

  // Reset & auto-start when step changes
  useEffect(() => {
    const newRunId = ++runIdRef.current;
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    setActiveIndex(0);
    idxRef.current = 0;
    setIsPlaying(false);
    setIsLoading(false);
    setError(null);
    setAutoplayBlocked(false);
    setCurrentTime(0);
    setDuration(0);

    if (!duaIds.length) {
      onActiveChangeRef.current?.(null);
      return;
    }
    onActiveChangeRef.current?.(duaIds[0]);

    if (autoPlayRef.current) {
      const timer = window.setTimeout(() => {
        if (mountedRef.current && runIdRef.current === newRunId) {
          void playAtIndex(0, newRunId);
        }
      }, 30);
      return () => window.clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepKey]);

  // Jump cleanly to a specific dua index when a dua card's play button is clicked
  useEffect(() => {
    if (!jumpRequest || !duaIdsRef.current.length) return;
    const clamped = Math.max(0, Math.min(duaIdsRef.current.length - 1, jumpRequest.index));
    const runId = ++runIdRef.current;
    void playAtIndex(clamped, runId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpRequest?.nonce]);

  // Synchronize with main 3D animation Play / Pause / Restart controls
  useEffect(() => {
    if (!syncSignal || !duaIdsRef.current.length) return;
    const el = audioRef.current;
    if (syncSignal.action === 'pause') {
      if (el) el.pause();
      setIsPlaying(false);
      return;
    }
    if (syncSignal.action === 'restart') {
      if (autoPlayRef.current) {
        const runId = ++runIdRef.current;
        void playAtIndex(0, runId);
      }
      return;
    }
    // action === 'play'
    if (autoPlayRef.current) {
      if (el && el.src && !autoplayBlocked && !error && duration > 0 && currentTime < duration - 0.1) {
        el.playbackRate = rateRef.current;
        el.play()
          .then(() => setIsPlaying(true))
          .catch(() => setAutoplayBlocked(true));
      } else {
        const runId = ++runIdRef.current;
        void playAtIndex(idxRef.current, runId);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncSignal?.nonce]);

  // Stop or resume immediately when user toggles auto-play off/on
  const handleToggleAuto = () => {
    const next = !autoPlayEnabled;
    onToggleAutoPlay(next);
    if (!next) {
      stopAudio();
    } else if (duaIds.length > 0 && !isPlaying && !isLoading) {
      const runId = ++runIdRef.current;
      void playAtIndex(activeIndex, runId);
    }
  };

  const handleTogglePlayPause = () => {
    const el = audioRef.current;
    if (!duaIds.length) return;
    if (isPlaying && el) {
      el.pause();
      setIsPlaying(false);
      return;
    }
    if (el && el.src && !autoplayBlocked && !error && duration > 0 && currentTime < duration - 0.1) {
      el.playbackRate = rate;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setAutoplayBlocked(true));
      return;
    }
    const runId = ++runIdRef.current;
    void playAtIndex(activeIndex, runId);
  };

  const handleSkip = (delta: number) => {
    if (!duaIds.length) return;
    const next = Math.max(0, Math.min(duaIds.length - 1, activeIndex + delta));
    const runId = ++runIdRef.current;
    void playAtIndex(next, runId);
  };

  const handleRestartSequence = () => {
    if (!duaIds.length) return;
    const runId = ++runIdRef.current;
    void playAtIndex(0, runId);
  };

  const handleEnded = () => {
    const currentRun = runIdRef.current;
    const nextIdx = idxRef.current + 1;
    if (nextIdx < duaIdsRef.current.length) {
      window.setTimeout(() => {
        if (mountedRef.current && runIdRef.current === currentRun) {
          void playAtIndex(nextIdx, currentRun);
        }
      }, 320);
    } else {
      setIsPlaying(false);
      onCompleteRef.current?.();
    }
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  if (!duaIds.length) return null;

  const currentDua = getDuaById(duaIds[Math.min(activeIndex, duaIds.length - 1)]);
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className={`rounded-xl border border-[var(--accent-emerald)]/35 bg-[var(--accent-emerald-soft)]/55 ${compact ? 'p-3 space-y-2' : 'p-3.5 space-y-2.5'}`}>
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={handleEnded}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-[var(--accent-emerald)] text-white flex items-center justify-center shrink-0">
            {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Volume2 className="w-3.5 h-3.5" />}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
              {currentDua?.title ?? 'Sesli Rehber'}
            </p>
            <p className="text-[11px] font-mono-num text-[var(--text-muted)]">
              Dua {activeIndex + 1}/{duaIds.length} · {isLoading ? 'Ses hazırlanıyor…' : isPlaying ? 'Okunuyor' : 'Hazır'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleAuto}
            aria-pressed={autoPlayEnabled}
            className={`min-h-[32px] px-2.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
              autoPlayEnabled
                ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
                : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)]'
            }`}
          >
            {autoPlayEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
            Oto Ses {autoPlayEnabled ? 'Açık' : 'Kapalı'}
          </button>

          {onToggleAutoAdvance && (
            <button
              type="button"
              onClick={() => onToggleAutoAdvance(!autoAdvanceStep)}
              aria-pressed={autoAdvanceStep}
              title="Dua sırası bitince otomatik sonraki adıma geç"
              className={`min-h-[32px] px-2.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                autoAdvanceStep
                  ? 'bg-[var(--accent-gold-soft)] border-[var(--accent-gold)] text-[var(--accent-gold)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-muted)]'
              }`}
            >
              Oto İlerle
            </button>
          )}
        </div>
      </div>

      {/* Slim progress indicator */}
      <div className="h-1 w-full rounded-full bg-[var(--bg-surface)]/80 overflow-hidden">
        <div
          className="h-full bg-[var(--accent-emerald)] transition-all duration-150"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Transport + speed */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={activeIndex === 0 || isLoading}
            onClick={() => handleSkip(-1)}
            aria-label="Önceki dua"
            className="min-h-[34px] min-w-[34px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={handleTogglePlayPause}
            className="min-h-[34px] px-3.5 rounded-lg bg-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-hover)] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Duraklat' : 'Dinle'}
          </button>

          <button
            type="button"
            disabled={activeIndex >= duaIds.length - 1 || isLoading}
            onClick={() => handleSkip(1)}
            aria-label="Sonraki dua"
            className="min-h-[34px] min-w-[34px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleRestartSequence}
            disabled={isLoading}
            title="Bu adımın dualarını baştan oku"
            aria-label="Baştan oku"
            className="min-h-[34px] min-w-[34px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer disabled:opacity-40"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
          {RATES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRate(r)}
              className={`min-h-[26px] px-2 rounded text-[11px] font-mono-num font-semibold cursor-pointer ${
                rate === r ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]' : 'text-[var(--text-muted)]'
              }`}
            >
              {r}x
            </button>
          ))}
        </div>
      </div>

      {autoplayBlocked && (
        <div className="rounded-lg bg-[var(--accent-gold-soft)] px-3 py-2 text-[11px] text-[var(--text-primary)] flex items-center justify-between gap-2">
          <span>Tarayıcı otomatik sesi bekletti. Başlatmak için dokunun.</span>
          <button
            type="button"
            onClick={() => void playAtIndex(activeIndex, ++runIdRef.current)}
            className="font-semibold text-[var(--accent-emerald)] underline shrink-0 cursor-pointer"
          >
            Başlat
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-[var(--danger-soft)] px-3 py-2 text-[11px] text-[var(--danger)] flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 min-w-0">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{error}</span>
          </span>
          <button
            type="button"
            onClick={() => void playAtIndex(activeIndex, ++runIdRef.current)}
            className="font-semibold underline shrink-0 cursor-pointer"
          >
            Tekrar Dene
          </button>
        </div>
      )}
    </div>
  );
};
