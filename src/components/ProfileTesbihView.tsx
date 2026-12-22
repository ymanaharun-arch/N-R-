import React, { useMemo, useState } from 'react';
import {
  Check,
  Download,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ORDERED_TRANSITIONS } from '../animation/prayerPoses';
import { useAppState } from '../context/AppStateContext';
import { TESBIH_PRESETS } from '../data/academy';
import { DUAS_DATA } from '../data/duas';
import type { FontScale, LearningLevel } from '../types';
import { PWAInstallButton } from './PWAHelpers';

const FONT_SCALE_OPTIONS: Array<{ value: FontScale; label: string }> = [
  { value: 0.9, label: 'Küçük' },
  { value: 1, label: 'Normal' },
  { value: 1.12, label: 'Büyük' },
  { value: 1.24, label: 'Çok Büyük' },
];

export const ProfileTesbihView: React.FC = () => {
  const {
    state,
    setTheme,
    setFontScale,
    setActiveTesbih,
    incrementTesbih,
    resetTesbihCount,
    setTesbihTarget,
    setTesbihVibrate,
    setTesbihSound,
    addCustomTesbih,
    setDailyDhikrGoal,
    setDailyGoalAnimations,
    updateProfile,
    exportDataJson,
    resetAllData,
  } = useAppState();

  const [confirmTesbihReset, setConfirmTesbihReset] = useState(false);
  const [confirmDataReset, setConfirmDataReset] = useState(false);
  const [customTargetInput, setCustomTargetInput] = useState(String(state.tesbihTarget));
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [newDhikrName, setNewDhikrName] = useState('');
  const [newDhikrArabic, setNewDhikrArabic] = useState('');
  const [newDhikrTarget, setNewDhikrTarget] = useState('33');
  const [showAddDhikr, setShowAddDhikr] = useState(false);

  const allPresets = useMemo(() => [...TESBIH_PRESETS, ...state.customTesbihs], [state.customTesbihs]);

  const activePreset = useMemo(
    () => allPresets.find((t) => t.id === state.activeTesbihId) ?? TESBIH_PRESETS[0],
    [allPresets, state.activeTesbihId]
  );

  const pct = Math.min(100, Math.round((state.tesbihCount / Math.max(1, state.tesbihTarget)) * 100));
  const ringRadius = 74;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (pct / 100) * ringCirc;

  const handleExport = () => {
    const json = exportDataJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nura-ilerleme-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('İlerleme yedeğiniz JSON dosyası olarak indirildi.');
    window.setTimeout(() => setStatusMessage(null), 3500);
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <p className="text-xs font-medium text-[var(--text-muted)]">
          Yerel Tarayıcı Kaydı · Giriş Gerektirmeden Anında Kullanım
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
          Dijital Tesbih ve Kişisel İlerleme
        </h1>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-[var(--accent-emerald)]/40 bg-[var(--accent-emerald-soft)] px-4 py-3 text-sm text-[var(--accent-emerald)] font-medium flex items-center gap-2"
        >
          <Check className="w-4 h-4 shrink-0" />
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* DIGITAL TESBIH */}
        <section className="lg:col-span-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">Dijital Tesbih</h2>
              <p className="text-xs text-[var(--text-muted)]">{activePreset.meaning}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTesbihVibrate(!state.tesbihVibrate)}
                aria-pressed={state.tesbihVibrate}
                title="Titreşim tercihi"
                className={`min-h-[38px] px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1 cursor-pointer ${
                  state.tesbihVibrate
                    ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                    : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
                }`}
              >
                <Vibrate className="w-3.5 h-3.5" />
                Titreşim
              </button>
              <button
                type="button"
                onClick={() => setTesbihSound(!state.tesbihSound)}
                aria-pressed={state.tesbihSound}
                title="Hafif dokunuş sesi"
                className={`min-h-[38px] px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1 cursor-pointer ${
                  state.tesbihSound
                    ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                    : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
                }`}
              >
                {state.tesbihSound ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                Ses
              </button>
              <button
                type="button"
                onClick={() => setConfirmTesbihReset(true)}
                aria-label="Sayacı sıfırla"
                className="min-h-[38px] min-w-[38px] rounded-lg border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--danger)] hover:border-[var(--danger)] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Preset Selector + Custom Add */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {allPresets.map((preset) => {
                const active = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setActiveTesbih(preset.id, preset.defaultTarget);
                      setCustomTargetInput(String(preset.defaultTarget));
                    }}
                    className={`min-h-[38px] px-3 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
                        : 'bg-[var(--bg-subtle)] border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setShowAddDhikr((v) => !v)}
                className="min-h-[38px] px-3 rounded-lg border border-dashed border-[var(--border-strong)] text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--accent-emerald)] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Özel Ekle
              </button>
            </div>

            {showAddDhikr && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newDhikrName.trim()) return;
                  addCustomTesbih({
                    name: newDhikrName.trim(),
                    arabic: newDhikrArabic.trim() || newDhikrName.trim(),
                    meaning: 'Kişisel zikir kaydı',
                    defaultTarget: Math.max(1, Number(newDhikrTarget) || 33),
                  });
                  setNewDhikrName('');
                  setNewDhikrArabic('');
                  setNewDhikrTarget('33');
                  setShowAddDhikr(false);
                  setStatusMessage('Özel zikir listenize eklendi.');
                  window.setTimeout(() => setStatusMessage(null), 2500);
                }}
                className="rounded-xl bg-[var(--bg-subtle)] p-3 grid grid-cols-1 sm:grid-cols-12 gap-2"
              >
                <input
                  type="text"
                  value={newDhikrName}
                  onChange={(e) => setNewDhikrName(e.target.value)}
                  placeholder="Zikir adı (ör: Salavat)"
                  className="sm:col-span-5 min-h-[36px] px-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs"
                />
                <input
                  type="text"
                  value={newDhikrArabic}
                  onChange={(e) => setNewDhikrArabic(e.target.value)}
                  placeholder="Arapçası (isteğe bağlı)"
                  className="sm:col-span-4 min-h-[36px] px-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-arabic"
                />
                <div className="sm:col-span-3 flex gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={9999}
                    value={newDhikrTarget}
                    onChange={(e) => setNewDhikrTarget(e.target.value)}
                    className="w-16 min-h-[36px] px-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-mono-num text-xs"
                  />
                  <button
                    type="submit"
                    className="flex-1 min-h-[36px] px-2 rounded-lg bg-[var(--accent-emerald)] text-white text-xs font-semibold cursor-pointer"
                  >
                    Ekle
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Large Thumb-Friendly Tap Counter */}
          <div className="flex flex-col items-center gap-4 py-2">
            <p className="font-arabic text-2xl sm:text-3xl text-[var(--text-primary)]" lang="ar">
              {activePreset.arabic}
            </p>
            <button
              type="button"
              onClick={() => incrementTesbih(activePreset.name)}
              aria-label={`${activePreset.name} sayacını artır`}
              className="relative w-48 h-48 sm:w-52 sm:h-52 rounded-full flex items-center justify-center cursor-pointer active:scale-[0.97] transition-transform focus-visible:outline-2 focus-visible:outline-[var(--accent-emerald)]"
            >
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 180 180">
                <circle
                  cx="90"
                  cy="90"
                  r={ringRadius}
                  fill="var(--bg-stage)"
                  stroke="var(--border-hairline)"
                  strokeWidth="8"
                />
                <circle
                  cx="90"
                  cy="90"
                  r={ringRadius}
                  fill="none"
                  stroke={state.tesbihCount >= state.tesbihTarget ? 'var(--accent-gold)' : 'var(--accent-emerald)'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-150"
                />
              </svg>
              <div className="relative text-center">
                <p className="font-mono-num text-4xl sm:text-5xl font-semibold text-[var(--text-primary)]">
                  {state.tesbihCount}
                </p>
                <p className="mt-1 font-mono-num text-xs text-[var(--text-muted)]">
                  Hedef {state.tesbihTarget} · Dokun
                </p>
              </div>
            </button>

            {state.tesbihCount >= state.tesbihTarget && (
              <p className="text-xs font-semibold text-[var(--accent-gold)]">
                Hedefe ulaşıldı ({state.tesbihTarget}). İsterseniz devam edebilir veya sıfırlayabilirsiniz.
              </p>
            )}
          </div>

          {/* Target Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-1.5">
              {[33, 99, 100].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setTesbihTarget(val);
                    setCustomTargetInput(String(val));
                  }}
                  className={`min-h-[36px] px-3 rounded-lg border font-mono-num text-xs font-semibold cursor-pointer ${
                    state.tesbihTarget === val
                      ? 'border-[var(--accent-gold)] bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]'
                      : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={9999}
                value={customTargetInput}
                onChange={(e) => setCustomTargetInput(e.target.value)}
                aria-label="Özel zikir hedefi"
                className="w-20 min-h-[36px] px-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] font-mono-num text-xs text-[var(--text-primary)]"
              />
              <button
                type="button"
                onClick={() => setTesbihTarget(Number(customTargetInput))}
                className="min-h-[36px] px-3 rounded-lg bg-[var(--accent-emerald)] text-white text-xs font-semibold cursor-pointer"
              >
                Ayarla
              </button>
            </div>
          </div>

          {/* Completed History */}
          {state.tesbihHistory.length > 0 && (
            <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
              <h3 className="text-xs font-semibold text-[var(--text-muted)]">Son Tamamlanan Zikirler</h3>
              <ul className="divide-y divide-[var(--border-hairline)] max-h-36 overflow-y-auto">
                {state.tesbihHistory.slice(0, 5).map((entry) => (
                  <li key={entry.id} className="py-2 flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">{entry.name}</span>
                    <span className="font-mono-num text-[var(--text-muted)]">
                      {entry.count} adet ·{' '}
                      {new Date(entry.completedAt).toLocaleDateString('tr-TR')}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* PROGRESS & ACCESSIBILITY SETTINGS */}
        <section className="lg:col-span-6 space-y-6">
          {/* Progress Overview */}
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Öğrenme İlerlemesi</h2>
            <div className="grid grid-cols-3 gap-4 border-y border-[var(--border-hairline)] py-4">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Animasyon</p>
                <p className="mt-1 font-mono-num text-2xl font-semibold text-[var(--accent-emerald)]">
                  {state.completedTransitions.length}/{ORDERED_TRANSITIONS.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Ezberlenen Dua</p>
                <p className="mt-1 font-mono-num text-2xl font-semibold text-[var(--accent-emerald)]">
                  {state.memorizedDuas.length}/{DUAS_DATA.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Simülatör</p>
                <p className="mt-1 font-mono-num text-2xl font-semibold text-[var(--accent-gold)]">
                  {state.completedSimulators.length}/5
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-[var(--text-secondary)]">Günlük animasyon hedefi</span>
              <div className="flex items-center gap-1.5">
                {[2, 3, 5, 8].map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => setDailyGoalAnimations(goal)}
                    className={`min-h-[34px] min-w-[34px] rounded-lg border font-mono-num text-xs font-semibold cursor-pointer ${
                      state.dailyGoalAnimations === goal
                        ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                        : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 text-sm pt-2 border-t border-[var(--border-hairline)]">
              <span className="text-[var(--text-secondary)]">Günlük zikir hedefi</span>
              <div className="flex items-center gap-1.5">
                {[33, 99, 100, 300].map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => setDailyDhikrGoal(goal)}
                    className={`min-h-[34px] px-2.5 rounded-lg border font-mono-num text-xs font-semibold cursor-pointer ${
                      state.dailyDhikrGoal === goal
                        ? 'border-[var(--accent-gold)] bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]'
                        : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Personal Profile Card */}
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Öğrenci Profilim</h2>
            <div className="space-y-3">
              <div>
                <label htmlFor="profile-name" className="text-xs font-medium text-[var(--text-muted)]">Görünen Ad</label>
                <input
                  id="profile-name"
                  type="text"
                  value={state.userName}
                  onChange={(e) => updateProfile({ userName: e.target.value })}
                  className="mt-1 w-full min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor="profile-bio" className="text-xs font-medium text-[var(--text-muted)]">Kısa Öğrenme Notu</label>
                <input
                  id="profile-bio"
                  type="text"
                  value={state.userBio}
                  onChange={(e) => updateProfile({ userBio: e.target.value })}
                  className="mt-1 w-full min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-sm text-[var(--text-primary)]"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[var(--text-muted)]">Seviye</span>
                <div className="flex items-center gap-1.5">
                  {([
                    { id: 'baslangic', label: 'Başlangıç' },
                    { id: 'orta', label: 'Orta' },
                    { id: 'ileri', label: 'İleri' },
                  ] as Array<{ id: LearningLevel; label: string }>).map((lv) => (
                    <button
                      key={lv.id}
                      type="button"
                      onClick={() => updateProfile({ learningLevel: lv.id })}
                      className={`min-h-[34px] px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                        state.learningLevel === lv.id
                          ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
                          : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {lv.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Theme & Accessibility */}
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Görünüm ve Erişilebilirlik</h2>

            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-[var(--text-secondary)]">Tema</span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-subtle)]">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`min-h-[36px] px-3 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    state.theme === 'light'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-emerald)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  Açık
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`min-h-[36px] px-3 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    state.theme === 'dark'
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-emerald)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  Koyu
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-sm text-[var(--text-secondary)]">Yazı Boyutu</span>
              <div className="grid grid-cols-4 gap-1.5">
                {FONT_SCALE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFontScale(opt.value)}
                    className={`min-h-[40px] rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      state.fontScale === opt.value
                        ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                        : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Data Export, PWA Install & Reset */}
            <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-3">
              <PWAInstallButton />
              <button
                type="button"
                onClick={handleExport}
                className="min-h-[42px] px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Yedeği İndir (JSON)
              </button>
              <button
                type="button"
                onClick={() => setConfirmDataReset(true)}
                className="min-h-[42px] px-4 rounded-xl border border-[var(--danger)]/40 text-[var(--danger)] hover:bg-[var(--danger-soft)] text-xs font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Yerel Verileri Sıfırla
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* In-app Confirmation Modal: Reset Tesbih */}
      {confirmTesbihReset && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-tesbih-title"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
            <h3 id="reset-tesbih-title" className="text-lg font-semibold text-[var(--text-primary)]">
              Sayaç Sıfırlansın mı?
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Aktif zikir sayacı ({state.tesbihCount}) sıfırlanacak. Tamamlanan geçmişiniz korunur.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmTesbihReset(false)}
                className="min-h-[42px] px-4 rounded-xl border border-[var(--border-hairline)] text-xs font-semibold cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => {
                  resetTesbihCount();
                  setConfirmTesbihReset(false);
                }}
                className="min-h-[42px] px-4 rounded-xl bg-[var(--danger)] text-white text-xs font-semibold cursor-pointer"
              >
                Sıfırla
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-app Confirmation Modal: Reset All Data */}
      {confirmDataReset && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-all-title"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
            <h3 id="reset-all-title" className="text-lg font-semibold text-[var(--text-primary)]">
              Tüm Yerel Veriler Silinsin mi?
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Tamamlanan animasyonlar, favoriler, ezberlenen dualar ve tesbih geçmişi kalıcı olarak sıfırlanacaktır.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDataReset(false)}
                className="min-h-[42px] px-4 rounded-xl border border-[var(--border-hairline)] text-xs font-semibold cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllData();
                  setConfirmDataReset(false);
                  setStatusMessage('Tüm yerel veriler sıfırlandı.');
                  window.setTimeout(() => setStatusMessage(null), 3500);
                }}
                className="min-h-[42px] px-4 rounded-xl bg-[var(--danger)] text-white text-xs font-semibold cursor-pointer"
              >
                Evet, Sıfırla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
