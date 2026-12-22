import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Info,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { sampleKeyframesWithHold } from '../animation/poseMath';
import { getTransitionById } from '../animation/prayerPoses';
import { useAppState } from '../context/AppStateContext';
import {
  ABDEST_STEPS,
  GUSUL_FARZLARI,
  NAMAZ_FAQ,
  NAMAZ_FUNDAMENTALS,
  PRAYER_TYPES,
  TEYEMMUM_STEPS,
} from '../data/academy';
import { getDuaById } from '../data/duas';
import type { PrayerSection } from '../types';
import { DuaSequencePlayer } from './DuaSequencePlayer';
import { PrayerFigure } from './PrayerFigure';
import { PrayerScene3D } from './PrayerScene3D';

type AcademyTab = 'simulator' | 'namazlar' | 'temel' | 'abdest';

interface AcademyViewProps {
  onOpenAnimation: (transitionId: string) => void;
}

const PHASE_LABELS: Record<'start' | 'move' | 'hold', string> = {
  start: 'Başlangıç Duruşu',
  move: 'Geçiş Hareketi',
  hold: 'Tuma’nîne (sükûnet)',
};

function getSectionTone(kind: PrayerSection['kind'], active: boolean): string {
  if (active) {
    if (kind === 'tam' || kind === 'vacip') {
      return 'bg-[var(--accent-gold)] border-[var(--accent-gold)] text-white';
    }
    return 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white';
  }
  return 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]';
}

export const AcademyView: React.FC<AcademyViewProps> = ({ onOpenAnimation }) => {
  const { state, markSimulatorCompleted } = useAppState();
  const [tab, setTab] = useState<AcademyTab>('simulator');

  // Simulator state across all 8 prayers (5 vakit + Vitir + Cuma + Teravih)
  const simulatorPrayers = useMemo(
    () =>
      PRAYER_TYPES.filter(
        (p) => (p.sections && p.sections.length > 0) || (p.simulatorSteps && p.simulatorSteps.length > 0)
      ),
    []
  );
  const [selectedPrayerId, setSelectedPrayerId] = useState<string>('sabah');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [animProgress, setAnimProgress] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(true);
  const [simViewMode, setSimViewMode] = useState<'3d' | '2d'>('3d');
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  // Sequential dua audio state
  const [autoDuaEnabled, setAutoDuaEnabled] = useState<boolean>(true);
  const [autoAdvanceStep, setAutoAdvanceStep] = useState<boolean>(true);
  const [activeDuaId, setActiveDuaId] = useState<string | null>(null);
  const [duaJumpRequest, setDuaJumpRequest] = useState<{ index: number; nonce: number } | null>(null);
  const [duaSyncSignal, setDuaSyncSignal] = useState<{ action: 'play' | 'pause' | 'restart'; nonce: number } | null>(null);

  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number | null>(null);
  const progRef = useRef<number>(0);
  progRef.current = animProgress;

  const selectedPrayer = useMemo(
    () => simulatorPrayers.find((p) => p.id === selectedPrayerId) ?? simulatorPrayers[0],
    [simulatorPrayers, selectedPrayerId]
  );

  const sections: PrayerSection[] = useMemo(() => {
    if (selectedPrayer.sections && selectedPrayer.sections.length > 0) {
      return selectedPrayer.sections;
    }
    return [
      {
        id: `${selectedPrayer.id}-default`,
        label: selectedPrayer.breakdown,
        kind: 'farz',
        rekatCount: selectedPrayer.totalRekat,
        description: selectedPrayer.summary,
        steps: selectedPrayer.simulatorSteps ?? [],
      },
    ];
  }, [selectedPrayer]);

  const selectedSection = useMemo(
    () => sections.find((s) => s.id === selectedSectionId) ?? sections[0],
    [sections, selectedSectionId]
  );

  const steps = selectedSection.steps;
  const currentStep = steps[Math.min(stepIdx, Math.max(0, steps.length - 1))];
  const currentTransition = useMemo(
    () => getTransitionById(currentStep?.transitionId ?? 'kiyam-ruku'),
    [currentStep]
  );

  // Switch prayer resets section, step and animation cleanly
  const handleSelectPrayer = (id: string, targetSectionId?: string) => {
    setSelectedPrayerId(id);
    setSelectedSectionId(targetSectionId ?? '');
    setStepIdx(0);
    setAnimProgress(0);
    setPlaying(true);
    setDuaJumpRequest(null);
    lastRef.current = null;
  };

  const handleSelectSection = (sectionId: string) => {
    setSelectedSectionId(sectionId);
    setStepIdx(0);
    setAnimProgress(0);
    setPlaying(true);
    setDuaJumpRequest(null);
    lastRef.current = null;
  };

  // Auto-play the step's articulated animation when switching steps or sections
  useEffect(() => {
    if (tab !== 'simulator' || !playing) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = now - lastRef.current;
      lastRef.current = now;

      const next = progRef.current + dt / currentTransition.durationMs;
      if (next >= 1) {
        setAnimProgress(1);
        setPlaying(false);
        return;
      }
      setAnimProgress(next);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [tab, playing, currentTransition.durationMs, stepIdx, selectedPrayerId, selectedSection.id]);

  const sampled = useMemo(
    () => sampleKeyframesWithHold(currentTransition.keyframes, animProgress),
    [currentTransition.keyframes, animProgress]
  );

  const goStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(steps.length - 1, nextIdx));
    setStepIdx(clamped);
    setAnimProgress(0);
    setPlaying(true);
    setDuaJumpRequest(null);
    lastRef.current = null;
    if (clamped === steps.length - 1) {
      markSimulatorCompleted(selectedSection.id);
      const hasTam = sections.some((s) => s.kind === 'tam');
      if (selectedSection.kind === 'tam' || !hasTam) {
        markSimulatorCompleted(selectedPrayer.id);
      }
    }
  };

  const handleSequenceComplete = () => {
    if (autoAdvanceStep && stepIdx < steps.length - 1) {
      goStep(stepIdx + 1);
    }
  };

  const handlePlaySingleDua = (idx: number) => {
    setDuaJumpRequest({ index: idx, nonce: Date.now() });
  };

  const stepKey = `${selectedPrayer.id}:${selectedSection.id}:${stepIdx}`;

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Namaz ve Temizlik Akademisi · Hanefi Esaslı Eğitim Rehberi
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Adım Adım Öğrenme Merkezi
          </h1>
        </div>

        {/* Sub-navigation segmented bar */}
        <div
          className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] overflow-x-auto max-w-full"
          role="tablist"
          aria-label="Akademi bölümleri"
        >
          {[
            { id: 'simulator' as const, label: 'Simülatör' },
            { id: 'namazlar' as const, label: 'Namazlar' },
            { id: 'temel' as const, label: 'Temel Bilgiler' },
            { id: 'abdest' as const, label: 'Abdest & Gusül' },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-emerald)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: INTERACTIVE PRAYER SIMULATOR */}
      {tab === 'simulator' && currentStep && (
        <div className="space-y-4">
          {/* Row 1: All 8 Prayers Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {simulatorPrayers.map((p) => {
                const active = p.id === selectedPrayer.id;
                const done = state.completedSimulators.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPrayer(p.id)}
                    className={`min-h-[40px] px-3.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      active
                        ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
                        : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{p.name.replace(' Namazı', '').replace(' ve Vitir', '')}</span>
                    {done && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
            <span className="font-mono-num text-xs text-[var(--text-muted)]">
              {currentStep.rekat}. Rekât · Adım {stepIdx + 1}/{steps.length}
            </span>
          </div>

          {/* Row 2: Farz / Sünnet / Vacip / Tam Vakit Section Selector */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {sections.map((sec) => {
                const active = sec.id === selectedSection.id;
                const done = state.completedSimulators.includes(sec.id);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSelectSection(sec.id)}
                    className={`min-h-[34px] px-3 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${getSectionTone(
                      sec.kind,
                      active
                    )}`}
                  >
                    <span>{sec.label}</span>
                    {done && <Check className="w-3 h-3" />}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] sm:text-right leading-snug max-w-md">
              {selectedSection.description}
            </p>
          </div>

          <div className="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent-emerald)] transition-all duration-300"
              style={{ width: `${Math.round(((stepIdx + 1) / steps.length) * 100)}%` }}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] overflow-hidden nura-geo-pattern">
              {simViewMode === '3d' ? (
                <PrayerScene3D
                  pose={sampled.pose}
                  isDark={state.theme === 'dark'}
                  showGuides={true}
                  ariaLabel={`${selectedPrayer.name} — ${currentStep.title} 3D`}
                />
              ) : (
                <div className="px-3 pt-3">
                  <PrayerFigure
                    pose={sampled.pose}
                    showGuides={true}
                    showArrows={true}
                    arrows={currentTransition.arrows}
                    hasSelamDial={currentTransition.hasSelamDial}
                    ariaLabel={`${selectedPrayer.name} — ${currentStep.title}`}
                  />
                </div>
              )}

              {/* Subtle movement phase bar */}
              <div className="px-4 py-2 border-t border-[var(--border-hairline)] bg-[var(--bg-stage)] flex items-center justify-between gap-2 text-[11px]">
                <span className="text-[var(--text-secondary)] truncate">{sampled.caption}</span>
                <span
                  className={`font-semibold shrink-0 ${
                    sampled.phase === 'hold'
                      ? 'text-[var(--accent-gold)]'
                      : 'text-[var(--accent-emerald)]'
                  }`}
                >
                  {PHASE_LABELS[sampled.phase]}
                </span>
              </div>

              <div className="px-4 py-3 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const nextPlaying = !playing;
                      if (nextPlaying && animProgress >= 0.99) setAnimProgress(0);
                      setPlaying(nextPlaying);
                      setDuaSyncSignal({ action: nextPlaying ? 'play' : 'pause', nonce: Date.now() });
                    }}
                    className="min-h-[40px] px-4 rounded-lg bg-[var(--accent-emerald)] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {playing ? 'Durdur' : 'Oynat'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAnimProgress(0);
                      setPlaying(true);
                      setDuaSyncSignal({ action: 'restart', nonce: Date.now() });
                    }}
                    aria-label="Adımı tekrar oynat"
                    className="min-h-[40px] min-w-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] flex items-center justify-center cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex items-center gap-0.5 p-0.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
                    <button
                      type="button"
                      onClick={() => setSimViewMode('3d')}
                      className={`min-h-[30px] px-2 rounded text-[11px] font-semibold cursor-pointer ${
                        simViewMode === '3d' ? 'bg-[var(--accent-emerald)] text-white' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      3D
                    </button>
                    <button
                      type="button"
                      onClick={() => setSimViewMode('2d')}
                      className={`min-h-[30px] px-2 rounded text-[11px] font-semibold cursor-pointer ${
                        simViewMode === '2d' ? 'bg-[var(--accent-emerald)] text-white' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      2D
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenAnimation(currentStep.transitionId)}
                  className="text-xs font-semibold text-[var(--accent-emerald)] hover:underline cursor-pointer whitespace-nowrap"
                >
                  Detaylı Stüdyoda İncele
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs text-[var(--accent-gold)] font-medium">
                  {selectedPrayer.name} · {currentStep.sectionLabel || selectedSection.label} · {currentStep.rekat}. Rekât
                </p>
                <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                  {currentStep.title}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {currentStep.instruction}
                </p>
              </div>

              {currentStep.note && (
                <div className="flex items-start gap-2 rounded-lg bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-secondary)]">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-[var(--accent-emerald)]" />
                  <p className="leading-relaxed">{currentStep.note}</p>
                </div>
              )}

              {/* Sequential Auto-Playing Dua Guide */}
              <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[var(--text-muted)]">
                    Bu Adımda Okunan Dualar ({currentStep.duaIds.length})
                  </h3>
                </div>

                <DuaSequencePlayer
                  stepKey={stepKey}
                  duaIds={currentStep.duaIds}
                  autoPlayEnabled={autoDuaEnabled}
                  onToggleAutoPlay={setAutoDuaEnabled}
                  autoAdvanceStep={autoAdvanceStep}
                  onToggleAutoAdvance={setAutoAdvanceStep}
                  onActiveDuaChange={setActiveDuaId}
                  onSequenceComplete={handleSequenceComplete}
                  jumpRequest={duaJumpRequest}
                  syncSignal={duaSyncSignal}
                  compact
                />

                <div className="space-y-2.5 max-h-[270px] overflow-y-auto pr-1">
                  {currentStep.duaIds.map((id, idx) => {
                    const dua = getDuaById(id);
                    if (!dua) return null;
                    const isActive = activeDuaId === dua.id;
                    return (
                      <div
                        key={`${dua.id}-${idx}`}
                        className={`rounded-xl border p-3.5 space-y-1.5 transition-colors ${
                          isActive
                            ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)]/50'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-stage)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono-num text-[11px] text-[var(--text-muted)] shrink-0">
                              0{idx + 1}.
                            </span>
                            <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                              {dua.title}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {isActive && (
                              <span className="text-[10px] font-semibold text-[var(--accent-emerald)]">
                                Seçili
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handlePlaySingleDua(idx)}
                              aria-label={`${dua.title} sesini başlat`}
                              className="min-h-[28px] px-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-emerald)] text-[11px] font-semibold text-[var(--accent-emerald)] flex items-center gap-1 cursor-pointer"
                            >
                              <Volume2 className="w-3 h-3" />
                              Dinle
                            </button>
                          </div>
                        </div>
                        <p className="font-arabic text-lg text-[var(--text-primary)] text-right" lang="ar">
                          {dua.arabic}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">{dua.transliteration}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => goStep(stepIdx - 1)}
                  className="min-h-[44px] px-4 rounded-xl border border-[var(--border-hairline)] text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40 flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Önceki Adım
                </button>
                <button
                  type="button"
                  disabled={stepIdx === steps.length - 1}
                  onClick={() => goStep(stepIdx + 1)}
                  className="min-h-[44px] px-5 rounded-xl bg-[var(--accent-emerald)] text-white text-xs font-semibold disabled:opacity-40 flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                >
                  Sonraki Adım
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] text-center">
                Not: Bu simülatör gerçek ibadetin yerine geçmez; sesli Arapça okunuşlar telaffuz desteği amaçlıdır.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRAYER TYPES GUIDE */}
      {tab === 'namazlar' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRAYER_TYPES.map((p) => {
            const hasSim = (p.sections && p.sections.length > 0) || (p.simulatorSteps && p.simulatorSteps.length > 0);
            return (
              <div
                key={p.id}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-lg font-semibold text-[var(--text-primary)]">{p.name}</h2>
                    {p.totalRekat > 0 && (
                      <span className="font-mono-num text-xs font-semibold text-[var(--accent-emerald)] shrink-0">
                        {p.totalRekat} Rekât
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--accent-gold)] font-medium">{p.breakdown}</p>
                  <p className="text-xs text-[var(--text-muted)]">{p.timeWindow}</p>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed pt-1">
                    {p.summary}
                  </p>
                  {p.mezhepNote && (
                    <p className="text-xs text-[var(--text-muted)] bg-[var(--bg-subtle)] rounded-lg p-2.5 mt-2">
                      Mezhep Notu: {p.mezhepNote}
                    </p>
                  )}
                </div>

                {hasSim && (
                  <div className="pt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectPrayer(p.id);
                        setTab('simulator');
                      }}
                      className="min-h-[38px] px-4 rounded-lg border border-[var(--accent-emerald)] text-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-soft)] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Simülatörde Başlat
                    </button>
                    {p.sections &&
                      p.sections.map((sec) => (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => {
                            handleSelectPrayer(p.id, sec.id);
                            setTab('simulator');
                          }}
                          className="min-h-[32px] px-2.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-emerald)] hover:text-[var(--accent-emerald)] transition-colors cursor-pointer"
                        >
                          {sec.label}
                        </button>
                      ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: FUNDAMENTALS & FAQ */}
      {tab === 'temel' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {NAMAZ_FUNDAMENTALS.map((block) => (
              <div
                key={block.title}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
              >
                <h2 className="text-base font-semibold text-[var(--text-primary)]">{block.title}</h2>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {block.items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono-num text-xs text-[var(--accent-emerald)] mt-0.5 shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Sık Sorulan Sorular</h2>
            <div className="divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
              {NAMAZ_FAQ.map((faq, idx) => {
                const open = openFaqIdx === idx;
                return (
                  <div key={idx}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(open ? -1 : idx)}
                      aria-expanded={open}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[var(--bg-subtle)]/40 transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-[var(--text-primary)]">{faq.q}</span>
                      <span className="text-xs text-[var(--accent-emerald)] shrink-0">
                        {open ? 'Gizle' : 'Aç'}
                      </span>
                    </button>
                    {open && (
                      <div className="px-5 pb-4 text-sm text-[var(--text-secondary)] leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ABDEST, GUSUL & TEYEMMUM */}
      {tab === 'abdest' && (
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Droplets className="w-5 h-5 text-[var(--accent-emerald)]" />
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                Abdestin Alınışı (Hanefi Esaslı)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ABDEST_STEPS.map((step) => (
                <div
                  key={step.order}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-2"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono-num text-xs font-semibold text-[var(--accent-emerald)]">
                      0{step.order}. {step.type === 'farz' ? 'Farz' : step.type === 'sunnet' ? 'Sünnet' : 'Niyet'}
                    </span>
                    {step.count && (
                      <span className="text-[11px] text-[var(--text-muted)]">{step.count}</span>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">{step.title}</h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {step.description}
                  </p>
                  {step.mezhepNote && (
                    <p className="text-[11px] text-[var(--text-muted)] pt-2 border-t border-[var(--border-hairline)]">
                      {step.mezhepNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">Guslün Farzları (3)</h3>
              <ol className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                {GUSUL_FARZLARI.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="font-mono-num text-xs font-semibold text-[var(--accent-emerald)] mt-0.5">
                      0{i + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">Teyemmümün Uygulanışı</h3>
              <ol className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                {TEYEMMUM_STEPS.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="font-mono-num text-xs font-semibold text-[var(--accent-gold)] mt-0.5">
                      0{i + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
