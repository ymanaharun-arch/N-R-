import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Loader2, Pause, Play, RotateCcw, RotateCw, Volume2, X } from 'lucide-react';
import type { GlobalAudioTrack } from '../types';

interface GlobalAudioContextValue {
  track: GlobalAudioTrack | null;
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  currentTime: number;
  duration: number;
  rate: number;
  volume: number;
  playTrack: (track: GlobalAudioTrack, startAtSec?: number, onPosition?: (sec: number) => void) => void;
  playRemoteTtsTr: (params: {
    id: string;
    cacheKey: string;
    text: string;
    tone: 'adult' | 'child';
    title: string;
    subtitle: string;
    prophetId?: string;
    chapterId?: string;
    startAtSec?: number;
    onPosition?: (sec: number) => void;
  }) => Promise<void>;
  togglePlayPause: () => void;
  seekBy: (deltaSec: number) => void;
  seekTo: (sec: number) => void;
  setRate: (rate: number) => void;
  setVolume: (vol: number) => void;
  stopAndClose: () => void;
}

const GlobalAudioContext = createContext<GlobalAudioContextValue | null>(null);
const trAudioUrlCache = new Map<string, string>();
const trInFlight = new Map<string, Promise<string>>();

async function fetchTurkishTtsUrl(cacheKey: string, text: string, tone: 'adult' | 'child'): Promise<string> {
  const fullKey = `${cacheKey}:${tone}`;
  const cached = trAudioUrlCache.get(fullKey);
  if (cached) return cached;
  const inflight = trInFlight.get(fullKey);
  if (inflight) return inflight;

  const job = (async () => {
    const res = await fetch('/api/tts-tr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cacheKey, text, tone }),
    });
    if (!res.ok) {
      let msg = 'Türkçe seslendirme yüklenemedi.';
      try {
        const d = (await res.json()) as { error?: string };
        if (d?.error) msg = d.error;
      } catch {
        // fallback
      }
      throw new Error(msg);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    trAudioUrlCache.set(fullKey, url);
    return url;
  })();

  trInFlight.set(fullKey, job);
  try {
    return await job;
  } finally {
    trInFlight.delete(fullKey);
  }
}

export const GlobalAudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const reqIdRef = useRef(0);
  const positionCbRef = useRef<((sec: number) => void) | undefined>(undefined);
  const lastSavedRef = useRef(0);

  const [track, setTrack] = useState<GlobalAudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRateState] = useState(1);
  const [volume, setVolumeState] = useState(1);

  const syncMediaSession = useCallback((t: GlobalAudioTrack | null) => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !t) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: t.title,
        artist: 'NÛRÂ Sesli Eğitim',
        album: t.subtitle,
      });
      navigator.mediaSession.setActionHandler('play', () => {
        audioRef.current?.play().catch(() => {});
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        audioRef.current?.pause();
      });
      navigator.mediaSession.setActionHandler('seekbackward', () => {
        if (audioRef.current) audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10);
      });
      navigator.mediaSession.setActionHandler('seekforward', () => {
        if (audioRef.current) audioRef.current.currentTime = Math.min(audioRef.current.duration || 0, audioRef.current.currentTime + 10);
      });
    } catch {
      // Unsupported browser media session
    }
  }, []);

  const loadAndPlay = useCallback(
    async (t: GlobalAudioTrack, startAtSec = 0, onPosition?: (sec: number) => void, reqId?: number) => {
      const el = audioRef.current;
      if (!el) return;
      if (reqId !== undefined && reqId !== reqIdRef.current) return;

      positionCbRef.current = onPosition;
      lastSavedRef.current = 0;
      setTrack(t);
      setError(null);
      setCurrentTime(startAtSec);
      setDuration(0);

      if (el.src !== t.url) {
        el.src = t.url;
        el.load();
      }
      el.playbackRate = rate;
      el.volume = volume;
      if (startAtSec > 0) {
        el.currentTime = startAtSec;
      }

      try {
        await el.play();
        if (reqId === undefined || reqId === reqIdRef.current) {
          setIsPlaying(true);
          syncMediaSession(t);
        }
      } catch {
        if (reqId === undefined || reqId === reqIdRef.current) {
          setIsPlaying(false);
          setError('Tarayıcı otomatik oynatmayı engelledi; lütfen Oynat butonuna dokunun.');
        }
      }
    },
    [rate, syncMediaSession, volume]
  );

  const playTrack = useCallback(
    (t: GlobalAudioTrack, startAtSec = 0, onPosition?: (sec: number) => void) => {
      reqIdRef.current += 1;
      setIsLoading(false);
      void loadAndPlay(t, startAtSec, onPosition, reqIdRef.current);
    },
    [loadAndPlay]
  );

  const playRemoteTtsTr = useCallback(
    async (params: {
      id: string;
      cacheKey: string;
      text: string;
      tone: 'adult' | 'child';
      title: string;
      subtitle: string;
      prophetId?: string;
      chapterId?: string;
      startAtSec?: number;
      onPosition?: (sec: number) => void;
    }) => {
      const myReq = ++reqIdRef.current;
      setError(null);
      setIsLoading(true);
      setTrack({
        id: params.id,
        kind: 'prophet',
        title: params.title,
        subtitle: params.subtitle,
        url: '',
        cacheKey: params.cacheKey,
        prophetId: params.prophetId,
        chapterId: params.chapterId,
      });

      try {
        const url = await fetchTurkishTtsUrl(params.cacheKey, params.text, params.tone);
        if (myReq !== reqIdRef.current) return;
        setIsLoading(false);
        await loadAndPlay(
          {
            id: params.id,
            kind: 'prophet',
            title: params.title,
            subtitle: params.subtitle,
            url,
            cacheKey: params.cacheKey,
            prophetId: params.prophetId,
            chapterId: params.chapterId,
          },
          params.startAtSec ?? 0,
          params.onPosition,
          myReq
        );
      } catch (err: unknown) {
        if (myReq !== reqIdRef.current) return;
        setIsLoading(false);
        setIsPlaying(false);
        setError(err instanceof Error ? err.message : 'Seslendirme başlatılamadı.');
      }
    },
    [loadAndPlay]
  );

  const togglePlayPause = useCallback(() => {
    const el = audioRef.current;
    if (!el || !track?.url) return;
    if (el.paused) {
      el.play().then(() => setIsPlaying(true)).catch(() => setError('Ses oynatılamadı.'));
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }, [track]);

  const seekBy = useCallback((deltaSec: number) => {
    const el = audioRef.current;
    if (!el || !el.duration) return;
    el.currentTime = Math.max(0, Math.min(el.duration, el.currentTime + deltaSec));
    setCurrentTime(el.currentTime);
  }, []);

  const seekTo = useCallback((sec: number) => {
    const el = audioRef.current;
    if (!el || !el.duration) return;
    el.currentTime = Math.max(0, Math.min(el.duration, sec));
    setCurrentTime(el.currentTime);
  }, []);

  const setRate = useCallback((r: number) => {
    setRateState(r);
    if (audioRef.current) audioRef.current.playbackRate = r;
  }, []);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    if (audioRef.current) audioRef.current.volume = clamped;
  }, []);

  const stopAndClose = useCallback(() => {
    reqIdRef.current += 1;
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.removeAttribute('src');
      el.load();
    }
    setTrack(null);
    setIsPlaying(false);
    setIsLoading(false);
    setError(null);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  return (
    <GlobalAudioContext.Provider
      value={{
        track,
        isPlaying,
        isLoading,
        error,
        currentTime,
        duration,
        rate,
        volume,
        playTrack,
        playRemoteTtsTr,
        togglePlayPause,
        seekBy,
        seekTo,
        setRate,
        setVolume,
        stopAndClose,
      }}
    >
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          setCurrentTime(t);
          if (Math.abs(t - lastSavedRef.current) >= 3) {
            lastSavedRef.current = t;
            positionCbRef.current?.(t);
          }
        }}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={() => {
          setIsPlaying(false);
          positionCbRef.current?.(0);
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />
      {children}
      <GlobalMiniPlayer />
    </GlobalAudioContext.Provider>
  );
};

export function useGlobalAudio(): GlobalAudioContextValue {
  const ctx = useContext(GlobalAudioContext);
  if (!ctx) throw new Error('useGlobalAudio must be used within GlobalAudioProvider');
  return ctx;
}

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

const GlobalMiniPlayer: React.FC = () => {
  const { track, isPlaying, isLoading, error, currentTime, duration, rate, togglePlayPause, seekBy, seekTo, setRate, stopAndClose } = useGlobalAudio();
  if (!track) return null;

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      className="fixed bottom-16 md:bottom-4 left-3 right-3 md:left-auto md:right-5 md:w-[400px] z-35 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 backdrop-blur-md shadow-xl p-3 space-y-2"
      role="region"
      aria-label="Aktif ses oynatıcı"
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] flex items-center justify-center shrink-0">
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{track.title}</p>
            <p className="text-[11px] text-[var(--text-muted)] truncate">{isLoading ? 'Ses hazırlanıyor…' : error || track.subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={stopAndClose}
          aria-label="Oynatıcıyı kapat"
          className="min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span className="font-mono-num text-[10px] text-[var(--text-muted)] w-8">{fmtTime(currentTime)}</span>
        <input
          type="range"
          min={0}
          max={duration || 100}
          step={0.5}
          value={duration > 0 ? currentTime : 0}
          disabled={!duration}
          onChange={(e) => seekTo(Number(e.target.value))}
          aria-label="Dinleme ilerleme çubuğu"
          className="flex-1 nura-scrubber h-5 disabled:opacity-40"
        />
        <span className="font-mono-num text-[10px] text-[var(--text-muted)] w-8 text-right">{duration > 0 ? fmtTime(duration) : `${Math.round(pct)}%`}</span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {[0.75, 1, 1.25, 1.5].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRate(r)}
              className={`min-h-[28px] px-2 rounded-md text-[10px] font-semibold cursor-pointer ${
                rate === r ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]' : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {r}x
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => seekBy(-10)}
            title="10 saniye geri"
            aria-label="10 saniye geri"
            className="min-h-[34px] min-w-[34px] rounded-lg border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer hover:bg-[var(--bg-subtle)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={isLoading || !track.url}
            onClick={togglePlayPause}
            aria-label={isPlaying ? 'Duraklat' : 'Oynat'}
            className="min-h-[34px] px-3.5 rounded-lg bg-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-hover)] text-white flex items-center justify-center gap-1 text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Duraklat' : 'Oynat'}
          </button>
          <button
            type="button"
            onClick={() => seekBy(10)}
            title="10 saniye ileri"
            aria-label="10 saniye ileri"
            className="min-h-[34px] min-w-[34px] rounded-lg border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer hover:bg-[var(--bg-subtle)]"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
