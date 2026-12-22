import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Volume2,
} from 'lucide-react';

// Client-side memory cache so revisiting or replaying any dua is instantaneous
const clientAudioUrlCache = new Map<string, string>();
const clientInFlight = new Map<string, Promise<string>>();

export async function fetchDuaAudioUrl(duaId: string): Promise<string> {
  const cached = clientAudioUrlCache.get(duaId);
  if (cached) return cached;

  const existing = clientInFlight.get(duaId);
  if (existing) return existing;

  const job = (async () => {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ duaId }),
    });

    if (!res.ok) {
      let msg = 'Ses kaydı yüklenemedi.';
      try {
        const data = (await res.json()) as { error?: string };
        if (data?.error) msg = data.error;
      } catch {
        // Use fallback message
      }
      throw new Error(msg);
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    clientAudioUrlCache.set(duaId, url);
    return url;
  })();

  clientInFlight.set(duaId, job);
  try {
    return await job;
  } finally {
    clientInFlight.delete(duaId);
  }
}

export interface DuaAudioPlayerProps {
  duaId: string;
  duaTitle: string;
  compact?: boolean;
}

const SPEED_OPTIONS = [
  { value: 0.75, label: 'Yavaş (0.75x)' },
  { value: 1, label: 'Normal (1x)' },
  { value: 1.2, label: 'Hızlı (1.2x)' },
];

export const DuaAudioPlayer: React.FC<DuaAudioPlayerProps> = ({
  duaId,
  duaTitle,
  compact = false,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeDuaIdRef = useRef<string>(duaId);
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loop, setLoop] = useState(false);
  const [rate, setRate] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(() => clientAudioUrlCache.get(duaId) ?? null);

  // Cleanly stop and reset audio when switching duas
  useEffect(() => {
    activeDuaIdRef.current = duaId;
    const cachedUrl = clientAudioUrlCache.get(duaId) ?? null;
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
      if (!cachedUrl) {
        el.removeAttribute('src');
        el.load();
      }
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setError(null);
    setLoading(false);
    setAudioUrl(cachedUrl);
  }, [duaId]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate, audioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.loop = loop;
    }
  }, [loop, audioUrl]);

  const handleTogglePlay = useCallback(async () => {
    setError(null);
    const requestDuaId = duaId;
    const el = audioRef.current;

    if (isPlaying && el) {
      el.pause();
      setIsPlaying(false);
      return;
    }

    try {
      let url = audioUrl ?? clientAudioUrlCache.get(requestDuaId) ?? null;
      if (!url) {
        setLoading(true);
        url = await fetchDuaAudioUrl(requestDuaId);
        if (activeDuaIdRef.current !== requestDuaId) {
          return;
        }
        setAudioUrl(url);
        setLoading(false);
      }

      const player = audioRef.current;
      if (!player || activeDuaIdRef.current !== requestDuaId) return;
      if (player.src !== url) {
        player.src = url;
        player.load();
      }
      player.playbackRate = rate;
      player.loop = loop;
      await player.play();
      if (activeDuaIdRef.current === requestDuaId) {
        setIsPlaying(true);
      }
    } catch (err: unknown) {
      if (activeDuaIdRef.current !== requestDuaId) return;
      setLoading(false);
      setIsPlaying(false);
      setError(err instanceof Error ? err.message : 'Ses oynatılamadı.');
    }
  }, [audioUrl, duaId, isPlaying, loop, rate]);

  const handleReplay = useCallback(async () => {
    const player = audioRef.current;
    if (player && audioUrl) {
      player.currentTime = 0;
      player.playbackRate = rate;
      try {
        await player.play();
        setIsPlaying(true);
      } catch {
        setError('Ses tekrar başlatılamadı.');
      }
    } else {
      await handleTogglePlay();
    }
  }, [audioUrl, handleTogglePlay, rate]);

  const handleSeek = (value: number) => {
    if (audioRef.current && duration > 0) {
      audioRef.current.currentTime = value;
      setCurrentTime(value);
    }
  };

  const formatSec = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className={`rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] ${compact ? 'p-3 space-y-2.5' : 'p-4 space-y-3'}`}>
      {/* Hidden native audio element driven by React controls */}
      <audio
        ref={audioRef}
        src={audioUrl ?? undefined}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => {
          if (!loop) setIsPlaying(false);
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Volume2 className="w-4 h-4 text-[var(--accent-emerald)] shrink-0" />
          <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
            {duaTitle} · Sesli Okunuş
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={loading}
            onClick={handleTogglePlay}
            className="min-h-[38px] px-3.5 rounded-lg bg-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-hover)] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Hazırlanıyor
              </>
            ) : isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Duraklat
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                Dinle
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReplay}
            disabled={loading}
            title="Baştan dinle"
            aria-label="Baştan dinle"
            className="min-h-[38px] min-w-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] flex items-center justify-center cursor-pointer hover:border-[var(--border-strong)] disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setLoop((l) => !l)}
            aria-pressed={loop}
            title="Tekrar döngüsü"
            aria-label="Tekrar döngüsü"
            className={`min-h-[38px] min-w-[38px] rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
              loop
                ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Seek bar & playback speed */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-[140px] flex items-center gap-2">
          <span className="font-mono-num text-[11px] text-[var(--text-muted)] shrink-0">
            {formatSec(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={duration > 0 ? currentTime : 0}
            disabled={!duration}
            onChange={(e) => handleSeek(Number(e.target.value))}
            aria-label="Ses ilerleme çubuğu"
            className="w-full nura-scrubber disabled:opacity-40"
          />
          <span className="font-mono-num text-[11px] text-[var(--text-muted)] shrink-0">
            {formatSec(duration)}
          </span>
        </div>

        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--bg-subtle)] shrink-0">
          {SPEED_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRate(opt.value)}
              className={`min-h-[28px] px-2 rounded-md text-[11px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
                rate === opt.value
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-emerald)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--danger)]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!compact && (
        <p className="text-[11px] text-[var(--text-muted)] leading-snug">
          Telaffuz desteği için yapay zekâ destekli Arapça seslendirme kullanılmaktadır; tecvid ve kıraat incelikleri için uzman bir okuyucudan teyit edilmesi tavsiye edilir.
        </p>
      )}
    </div>
  );
};
