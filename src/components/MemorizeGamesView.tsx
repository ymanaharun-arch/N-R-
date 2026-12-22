import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Gamepad2,
  Plus,
  RotateCcw,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { DUAS_DATA } from '../data/duas';
import {
  ARABIC_ALPHABET,
  QUIZ_GAME_MODES,
  QUIZ_QUESTION_BANK,
  SURAH_ORDER_ROUNDS,
  WORD_MATCH_PAIRS,
} from '../data/learningModules';
import { DuaAudioPlayer } from './DuaAudioPlayer';

export const MemorizeAcademyView: React.FC = () => {
  const { state, toggleDuaMemorized, scheduleReviewItem, addMemorizeList } = useAppState();
  const [selectedDuaId, setSelectedDuaId] = useState(DUAS_DATA[6]?.id ?? DUAS_DATA[0].id);
  const [hideMode, setHideMode] = useState<'none' | 'partial' | 'full'>('none');
  const [revealedCount, setRevealedCount] = useState(3);
  const [blankGuess, setBlankGuess] = useState('');
  const [blankResult, setBlankResult] = useState<'ok' | 'no' | null>(null);
  const [newListName, setNewListName] = useState('');

  const dua = DUAS_DATA.find((d) => d.id === selectedDuaId) ?? DUAS_DATA[0];
  const words = useMemo(() => dua.transliteration.split(/\s+/).filter(Boolean), [dua]);
  const blankIdx = Math.max(0, Math.min(words.length - 1, Math.floor(words.length / 2)));
  const blankWord = words[blankIdx]?.replace(/[.,!?;:"'()]/g, '') ?? '';
  const memorized = state.memorizedDuas.includes(dua.id);

  const checkBlank = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = blankGuess.trim().toLowerCase() === blankWord.toLowerCase();
    setBlankResult(ok ? 'ok' : 'no');
    scheduleReviewItem({
      id: `dua-${dua.id}`,
      type: 'dua',
      title: dua.title,
      difficulty: ok ? 'kolay' : 'zor',
      score: ok ? 100 : 40,
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--accent-gold)]">Ezberleme ve Tekrar Akademisi</p>
          <h1 className="text-3xl font-semibold text-[var(--text-primary)] mt-1">Kelime kelime ezber ve aralıklı tekrar</h1>
        </div>
        <p className="text-xs font-mono-num text-[var(--accent-emerald)]">
          {state.memorizedDuas.length}/{DUAS_DATA.length} dua ezberlendi · {state.reviewSchedule.length} tekrar planında
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-4">
          <p className="text-xs font-semibold text-[var(--text-primary)]">Dua / Sure Seç</p>
          <div className="max-h-[420px] overflow-y-auto space-y-1 pr-1">
            {DUAS_DATA.map((d) => {
              const done = state.memorizedDuas.includes(d.id);
              const active = d.id === dua.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setSelectedDuaId(d.id);
                    setHideMode('none');
                    setRevealedCount(3);
                    setBlankGuess('');
                    setBlankResult(null);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-xs font-medium cursor-pointer ${
                    active ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]' : 'hover:bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  <span className="truncate">{d.title}</span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-emerald)] shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="border-t border-[var(--border-hairline)] pt-3 space-y-2">
            <p className="text-xs font-semibold text-[var(--text-primary)]">Kişisel Ezber Listeleri</p>
            {state.memorizeLists.map((l) => (
              <div key={l.id} className="rounded-lg bg-[var(--bg-stage)] px-3 py-2 text-xs flex justify-between">
                <span className="truncate font-medium">{l.name}</span>
                <span className="text-[var(--text-muted)] font-mono-num">{l.itemIds.length}</span>
              </div>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newListName.trim()) {
                  addMemorizeList(newListName, [dua.id]);
                  setNewListName('');
                }
              }}
              className="flex gap-1.5"
            >
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="Yeni liste adı…"
                className="flex-1 min-h-[36px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs"
              />
              <button type="submit" className="min-h-[36px] px-3 rounded-lg bg-[var(--accent-emerald)] text-white cursor-pointer" aria-label="Liste ekle">
                <Plus className="w-4 h-4" />
              </button>
            </form>
          </div>
        </aside>

        <section className="lg:col-span-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
            <div>
              <p className="text-xs text-[var(--accent-gold)]">{dua.categoryLabel}</p>
              <h2 className="text-2xl font-semibold text-[var(--text-primary)]">{dua.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => toggleDuaMemorized(dua.id)}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold border flex items-center gap-1.5 cursor-pointer ${
                memorized
                  ? 'bg-[var(--accent-emerald)] text-white border-[var(--accent-emerald)]'
                  : 'border-[var(--accent-emerald)] text-[var(--accent-emerald)]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {memorized ? 'Ezberlendi' : 'Ezberledim İşaretle'}
            </button>
          </div>

          <DuaAudioPlayer duaId={dua.id} duaTitle={dua.title} />

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'none', label: 'Tam Metin' },
              { id: 'partial', label: 'Kelime Kelime Aç' },
              { id: 'full', label: 'Metni Gizle (Hatırla)' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setHideMode(m.id as typeof hideMode)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border flex items-center gap-1.5 cursor-pointer ${
                  hideMode === m.id
                    ? 'bg-[var(--accent-emerald-soft)] border-[var(--accent-emerald)] text-[var(--accent-emerald)]'
                    : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                }`}
              >
                {m.id === 'full' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {m.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] p-5 space-y-4">
            <p className={`font-arabic text-2xl sm:text-3xl text-right leading-[2.2] transition-opacity ${hideMode === 'full' ? 'blur-md select-none' : ''}`} lang="ar">
              {dua.arabic}
            </p>
            <div className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed">
              {hideMode === 'full' ? (
                <p className="italic text-[var(--text-muted)]">Metin gizlendi. Ezberinizden okuyup kontrol etmek için “Tam Metin”e tıklayın.</p>
              ) : hideMode === 'partial' ? (
                <div className="space-y-3">
                  <p>
                    {words.map((w, i) => (
                      <span key={i} className={`mr-1.5 ${i >= revealedCount ? 'opacity-15 blur-[3px] select-none' : ''}`}>
                        {w}
                      </span>
                    ))}
                  </p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setRevealedCount((c) => Math.min(words.length, c + 2))} className="min-h-[34px] px-3 rounded-lg bg-[var(--accent-emerald)] text-white text-xs font-semibold cursor-pointer">
                      +2 Kelime Göster
                    </button>
                    <button type="button" onClick={() => setRevealedCount(2)} className="min-h-[34px] px-3 rounded-lg border border-[var(--border-hairline)] text-xs cursor-pointer flex items-center gap-1">
                      <RotateCcw className="w-3.5 h-3.5" /> Başa Al
                    </button>
                  </div>
                </div>
              ) : (
                <p>{dua.transliteration}</p>
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)] border-t border-[var(--border-hairline)] pt-3">
              <strong>Anlamı:</strong> {dua.meaning}
            </p>
          </div>

          {/* Missing Word Recall Exercise */}
          <form onSubmit={checkBlank} className="rounded-xl border border-[var(--border-hairline)] p-4 space-y-3">
            <p className="text-xs font-semibold text-[var(--accent-emerald)] flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" /> Eksik Kelimeyi Tamamla Testi
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              {words.map((w, i) => (i === blankIdx ? '______' : w)).join(' ')}
            </p>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={blankGuess}
                onChange={(e) => setBlankGuess(e.target.value)}
                placeholder="Eksik kelimeyi yazın…"
                className="flex-1 min-w-[160px] min-h-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
              <button type="submit" className="min-h-[38px] px-4 rounded-lg bg-[var(--accent-emerald)] text-white text-xs font-semibold cursor-pointer">
                Kontrol Et
              </button>
            </div>
            {blankResult === 'ok' && (
              <p className="text-xs text-[var(--accent-emerald)] font-medium">Doğru! Tekrar programınız 7 gün sonraya planlandı.</p>
            )}
            {blankResult === 'no' && (
              <p className="text-xs text-[var(--danger)]">Doğru kelime: <strong>{blankWord}</strong>. Endişelenmeyin; tekrar listenizde yarın için işaretlendi.</p>
            )}
          </form>

          {/* Spaced Repetition Schedule */}
          {state.reviewSchedule.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--text-primary)]">Akıllı Tekrar Programım</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {state.reviewSchedule.slice(0, 6).map((r) => (
                  <div key={r.id} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] p-3 text-xs flex justify-between items-center">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{r.title}</p>
                      <p className="text-[var(--text-muted)]">Tekrar: {new Date(r.nextReviewAt).toLocaleDateString('tr-TR')}</p>
                    </div>
                    <span className="text-[11px] font-medium text-[var(--accent-gold)] shrink-0">{r.difficulty}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export const GamesArenaView: React.FC = () => {
  const { state, recordQuizResult } = useAppState();
  const [activeMode, setActiveMode] = useState<string>('daily5');
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Word match state
  const [selectedAr, setSelectedAr] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [matchError, setMatchError] = useState<string | null>(null);

  // Surah order state
  const [orderRoundIdx, setOrderRoundIdx] = useState(0);
  const [orderPick, setOrderPick] = useState<number[]>([]);
  const [orderStatus, setOrderStatus] = useState<'idle' | 'ok' | 'no'>('idle');

  const questions = useMemo(() => {
    if (activeMode === 'daily5') return QUIZ_QUESTION_BANK.slice(0, 5);
    if (activeMode === 'harf-oyunu') {
      return ARABIC_ALPHABET.slice(0, 5).map((l, i) => ({
        id: `al-${l.id}`,
        mode: 'harf-oyunu',
        question: `“${l.isolated}” harfinin adı nedir?`,
        options: [l.name, ARABIC_ALPHABET[(i + 3) % 28].name, ARABIC_ALPHABET[(i + 7) % 28].name, ARABIC_ALPHABET[(i + 11) % 28].name],
        correctIndex: 0,
        explanation: `${l.name} harfinin mahreci: ${l.makhraj}. Örnek kelime: ${l.exampleReading} (${l.exampleMeaning}).`,
        source: 'Arap Alfabesi',
      }));
    }
    const filtered = QUIZ_QUESTION_BANK.filter((q) => q.mode === activeMode);
    return filtered.length > 0 ? filtered : QUIZ_QUESTION_BANK.slice(0, 4);
  }, [activeMode]);

  const currentQ = questions[qIdx];
  const level = Math.floor(state.totalGamePoints / 150) + 1;

  const startMode = (id: string) => {
    setActiveMode(id);
    setQIdx(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
    setMatchedPairs([]);
    setSelectedAr(null);
    setOrderPick([]);
    setOrderStatus('idle');
  };

  const handleNext = () => {
    const newScore = picked === currentQ.correctIndex ? score + 1 : score;
    setScore(newScore);
    if (qIdx + 1 >= questions.length) {
      setFinished(true);
      const modeMeta = QUIZ_GAME_MODES.find((m) => m.id === activeMode);
      recordQuizResult(
        { title: modeMeta?.title ?? 'Bilgi Yarışması', category: activeMode, score: newScore, total: questions.length },
        newScore * 10,
        activeMode
      );
    } else {
      setQIdx(qIdx + 1);
      setPicked(null);
    }
  };

  const handleMatchTr = (tr: string) => {
    if (!selectedAr) return;
    const pair = WORD_MATCH_PAIRS.find((p) => p.ar === selectedAr);
    if (pair && pair.tr === tr) {
      const next = [...matchedPairs, pair.ar];
      setMatchedPairs(next);
      setSelectedAr(null);
      setMatchError(null);
      if (next.length === WORD_MATCH_PAIRS.length) {
        recordQuizResult({ title: 'Kelime Eşleştirme', category: 'kelime-eslestirme', score: next.length, total: next.length }, 40, 'kelime-eslestirme');
      }
    } else {
      setMatchError('Bu eşleşme doğru değil; tekrar deneyin.');
    }
  };

  const activeRound = SURAH_ORDER_ROUNDS[orderRoundIdx];
  const pickOrderItem = (idx: number) => {
    if (orderPick.includes(idx) || orderStatus !== 'idle') return;
    const next = [...orderPick, idx];
    setOrderPick(next);
    if (next.length === activeRound.items.length) {
      const ok = next.every((v, i) => v === activeRound.correct[i]);
      setOrderStatus(ok ? 'ok' : 'no');
      if (ok) recordQuizResult({ title: 'Sure Sıralama', category: 'sure-siralama', score: 1, total: 1 }, 25, 'sure-siralama');
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--accent-gold)]">Eğitici Oyunlar ve Yarışmalar</p>
          <h1 className="text-3xl font-semibold text-[var(--text-primary)] mt-1">Öğrenirken pekiştirin</h1>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono-num">
          <span className="flex items-center gap-1.5 text-[var(--accent-emerald)] font-semibold">
            <Trophy className="w-4 h-4 text-[var(--accent-gold)]" /> Seviye {level}
          </span>
          <span className="text-[var(--text-secondary)]">{state.totalGamePoints} Puan</span>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {QUIZ_GAME_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => startMode(m.id)}
            className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
              activeMode === m.id
                ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
            }`}
          >
            <p className="text-xs font-semibold truncate">{m.title}</p>
            <p className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">{m.desc}</p>
          </button>
        ))}
      </div>

      {/* Special Interactive Game: Word Match */}
      {activeMode === 'kelime-eslestirme' ? (
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold flex items-center gap-2"><Gamepad2 className="w-5 h-5 text-[var(--accent-emerald)]" /> Arapça–Türkçe Kelime Eşleştirme</h2>
            <span className="font-mono-num text-xs text-[var(--accent-emerald)]">{matchedPairs.length}/{WORD_MATCH_PAIRS.length}</span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">Önce bir Arapça kelimeye, ardından doğru Türkçe anlamına dokunun.</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              {WORD_MATCH_PAIRS.map((p) => {
                const done = matchedPairs.includes(p.ar);
                const sel = selectedAr === p.ar;
                return (
                  <button
                    key={p.ar}
                    type="button"
                    disabled={done}
                    onClick={() => { setSelectedAr(p.ar); setMatchError(null); }}
                    className={`w-full min-h-[48px] rounded-xl border font-arabic text-xl cursor-pointer ${
                      done ? 'bg-[var(--accent-emerald-soft)] border-[var(--accent-emerald)] opacity-60' : sel ? 'border-[var(--accent-gold)] bg-[var(--accent-gold-soft)]' : 'border-[var(--border-hairline)] bg-[var(--bg-stage)]'
                    }`}
                  >
                    {p.ar}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2">
              {[...WORD_MATCH_PAIRS].reverse().map((p) => {
                const done = matchedPairs.includes(p.ar);
                return (
                  <button
                    key={p.tr}
                    type="button"
                    disabled={done}
                    onClick={() => handleMatchTr(p.tr)}
                    className={`w-full min-h-[48px] rounded-xl border text-xs sm:text-sm font-medium cursor-pointer ${
                      done ? 'bg-[var(--accent-emerald-soft)] border-[var(--accent-emerald)] opacity-60' : 'border-[var(--border-hairline)] bg-[var(--bg-stage)] hover:border-[var(--accent-emerald)]'
                    }`}
                  >
                    {p.tr}
                  </button>
                );
              })}
            </div>
          </div>
          {matchError && <p className="text-xs text-[var(--danger)]">{matchError}</p>}
          {matchedPairs.length === WORD_MATCH_PAIRS.length && (
            <p className="text-sm font-semibold text-[var(--accent-emerald)]">Tebrikler! Tüm kelimeleri doğru eşleştirdiniz (+40 puan).</p>
          )}
        </section>
      ) : activeMode === 'sure-siralama' ? (
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
          <h2 className="text-xl font-semibold">Sure Sıralama Oyunu</h2>
          <p className="text-xs text-[var(--text-secondary)]">Surelere Mushaf sırasına göre küçükten büyüğe dokunun.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {activeRound.items.map((item, idx) => {
              const pos = orderPick.indexOf(idx);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => pickOrderItem(idx)}
                  className={`min-h-[54px] rounded-xl border px-4 text-sm font-semibold cursor-pointer ${
                    pos >= 0 ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]' : 'border-[var(--border-hairline)] bg-[var(--bg-stage)]'
                  }`}
                >
                  {pos >= 0 ? `${pos + 1}. ` : ''}{item}
                </button>
              );
            })}
          </div>
          {orderStatus === 'ok' && <p className="text-sm text-[var(--accent-emerald)] font-medium">Doğru sıra! {activeRound.note}</p>}
          {orderStatus === 'no' && <p className="text-sm text-[var(--danger)]">Bu sıralama tam olmadı. Doğru bilgi: {activeRound.note}</p>}
          <button
            type="button"
            onClick={() => {
              setOrderRoundIdx((i) => (i + 1) % SURAH_ORDER_ROUNDS.length);
              setOrderPick([]);
              setOrderStatus('idle');
            }}
            className="min-h-[40px] px-4 rounded-xl border border-[var(--border-strong)] text-xs font-semibold cursor-pointer"
          >
            Sonraki Tur
          </button>
        </section>
      ) : (
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-5">
          {finished ? (
            <div className="text-center py-6 space-y-3">
              <Trophy className="w-10 h-10 text-[var(--accent-gold)] mx-auto" />
              <h2 className="text-2xl font-semibold text-[var(--text-primary)]">Tebrikler! Tur Tamamlandı</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Doğru sayısı: <strong className="font-mono-num">{score}/{questions.length}</strong> · Kazanılan puan: <strong className="font-mono-num">+{score * 10}</strong>
              </p>
              <button type="button" onClick={() => startMode(activeMode)} className="min-h-[42px] px-5 rounded-xl bg-[var(--accent-emerald)] text-white text-sm font-semibold cursor-pointer">
                Yeniden Oyna
              </button>
            </div>
          ) : currentQ ? (
            <div className="space-y-4">
              <div className="flex justify-between text-xs text-[var(--text-muted)] font-mono-num">
                <span>Soru {qIdx + 1}/{questions.length}</span>
                <span>Skor: {score}</span>
              </div>
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">{currentQ.question}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.options.map((opt, idx) => {
                  const chosen = picked === idx;
                  const right = idx === currentQ.correctIndex;
                  const cls =
                    picked !== null
                      ? right
                        ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                        : chosen
                        ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                        : 'border-[var(--border-hairline)] opacity-60'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-stage)] hover:border-[var(--accent-emerald)]';
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={picked !== null}
                      onClick={() => setPicked(idx)}
                      className={`text-left min-h-[48px] px-4 rounded-xl border text-sm font-medium flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                    >
                      <span>{opt}</span>
                      {picked !== null && right && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                      {picked !== null && chosen && !right && <XCircle className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {picked !== null && (
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] p-4 text-xs sm:text-sm text-[var(--text-secondary)] space-y-3">
                  <p>
                    <strong>{picked === currentQ.correctIndex ? 'Doğru cevap!' : 'Doğru bilgi:'}</strong> {currentQ.explanation}{' '}
                    <span className="text-[var(--text-muted)]">({currentQ.source})</span>
                  </p>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="min-h-[40px] px-5 rounded-xl bg-[var(--accent-emerald)] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    {qIdx + 1 >= questions.length ? 'Sonucu Gör' : 'Sonraki Soru'} <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </section>
      )}

      {state.quizHistory.length > 0 && (
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Son Test Sonuçları</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {state.quizHistory.slice(0, 6).map((h) => (
              <div key={h.id} className="rounded-xl bg-[var(--bg-stage)] px-3 py-2.5 text-xs flex justify-between items-center">
                <div className="min-w-0">
                  <p className="font-semibold truncate">{h.title}</p>
                  <p className="text-[var(--text-muted)]">{new Date(h.date).toLocaleDateString('tr-TR')}</p>
                </div>
                <span className="font-mono-num font-semibold text-[var(--accent-emerald)]">{h.score}/{h.total}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
