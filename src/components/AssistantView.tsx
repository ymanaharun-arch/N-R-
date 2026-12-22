import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Loader2,
  MessageCircle,
  Send,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import type { AppRoute, LearningLevel } from '../types';

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
}

interface GeneratedQuiz {
  title: string;
  questions: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    source: string;
  }[];
}

const STARTER_PROMPTS = [
  'Namaza yeni başlayan biri için ilk 3 adım nedir?',
  'Rükû ve secde arasındaki farkları sade anlat.',
  'Abdest alırken Hanefi ve Şafii arasındaki başlıca farklar neler?',
  'Hz. Yusuf’un hayatından çıkarabileceğimiz 3 temel ders nedir?',
];

export const AssistantView: React.FC<{ onNavigate: (route: AppRoute) => void }> = ({ onNavigate }) => {
  const { state, setLearningLevel, recordQuizResult } = useAppState();
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      text: 'Selamün aleyküm. Ben NÛRÂ eğitim asistanıyım. Namaz, Kur’an, dualar, peygamber kıssaları, tecvid veya Arapça hakkında merak ettiklerinizi seviyenize uygun ve kaynak odaklı biçimde açıklayabilir, dilerseniz anında mini test hazırlayabilirim.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [quizTopic, setQuizTopic] = useState('Namazın temel şartları');
  const [quizLoading, setQuizLoading] = useState(false);
  const [quiz, setQuiz] = useState<GeneratedQuiz | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const sendMessage = async (textToSend?: string) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || loading) return;
    setInput('');
    setError(null);
    const nextHistory: ChatMsg[] = [...messages, { role: 'user', text: clean }];
    setMessages(nextHistory);
    setLoading(true);
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'chat',
          level: state.learningLevel,
          messages: nextHistory,
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Asistandan yanıt alınamadı.');
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply! }]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Bağlantı hatası oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizTopic.trim() || quizLoading) return;
    setQuizLoading(true);
    setError(null);
    setQuiz(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'quiz',
          level: state.learningLevel,
          topic: quizTopic.trim(),
        }),
      });
      const data = (await res.json()) as GeneratedQuiz & { error?: string };
      if (!res.ok || !Array.isArray(data.questions)) {
        throw new Error(data.error || 'Mini test oluşturulamadı.');
      }
      setQuiz(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Mini test hazırlanamadı.');
    } finally {
      setQuizLoading(false);
    }
  };

  const submitQuiz = () => {
    if (!quiz) return;
    let score = 0;
    quiz.questions.forEach((q, i) => {
      if (quizAnswers[i] === q.correctIndex) score += 1;
    });
    setQuizSubmitted(true);
    recordQuizResult(
      { title: quiz.title, category: 'AI Mini Test', score, total: quiz.questions.length },
      score * 10
    );
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--accent-gold)]">NÛRÂ Akıllı Asistan</p>
          <h1 className="text-3xl font-semibold text-[var(--text-primary)] mt-1">
            Kaynak odaklı öğrenme ve mini test rehberi
          </h1>
        </div>
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)]">
          {([
            { id: 'baslangic', label: 'Başlangıç' },
            { id: 'orta', label: 'Orta' },
            { id: 'ileri', label: 'İleri' },
          ] as Array<{ id: LearningLevel; label: string }>).map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setLearningLevel(lvl.id)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                state.learningLevel === lvl.id
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-emerald)] shadow-sm'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {lvl.label}
            </button>
          ))}
        </div>
      </header>

      <div className="rounded-xl border border-[var(--accent-gold)]/40 bg-[var(--accent-gold-soft)]/50 px-4 py-3 text-xs text-[var(--text-secondary)] flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-[var(--accent-gold)] shrink-0 mt-0.5" />
        <span>
          <strong>Güvenilirlik ilkesi:</strong> NÛRÂ Asistan yalnızca eğitim amaçlı rehberlik sunar; fetva makamı değildir. Karmaşık, kişisel veya hukuki fıkıh konularında yetkin bir din âlimine veya resmî müftülüğe danışılması gerekir.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chat Column */}
        <section className="lg:col-span-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-col overflow-hidden">
          <div className="p-4 sm:p-5 space-y-4 max-h-[520px] overflow-y-auto flex-1">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[var(--accent-emerald)] text-white'
                      : 'bg-[var(--bg-stage)] border border-[var(--border-hairline)] text-[var(--text-primary)]'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] px-2">
                <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-emerald)]" />
                Yanıt hazırlanıyor…
              </div>
            )}
          </div>

          <div className="border-t border-[var(--border-hairline)] p-4 space-y-3 bg-[var(--bg-stage)]/60">
            <div className="flex flex-wrap gap-2">
              {STARTER_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => void sendMessage(p)}
                  className="text-left min-h-[32px] px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-emerald)] text-[11px] text-[var(--text-secondary)] cursor-pointer transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Sorunuzu yazın (ör. Tecvidde ihfa nedir?)…"
                className="flex-1 min-h-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-sm text-[var(--text-primary)]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="min-h-[44px] px-5 rounded-xl bg-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-hover)] text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                Gönder
              </button>
            </form>

            {error && (
              <div className="rounded-lg bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--danger)] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </section>

        {/* Mini Quiz Generator & Module Shortcuts */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[var(--accent-emerald)]" />
              Anında Mini Test Hazırla
            </h2>
            <form onSubmit={handleGenerateQuiz} className="space-y-2.5">
              <input
                type="text"
                value={quizTopic}
                onChange={(e) => setQuizTopic(e.target.value)}
                placeholder="Konu (ör. Abdestin farzları)"
                className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
              <button
                type="submit"
                disabled={quizLoading}
                className="w-full min-h-[42px] rounded-xl bg-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-hover)] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {quizLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Hazırlanıyor…</> : '4 Soruluk Test Oluştur'}
              </button>
            </form>

            {quiz && (
              <div className="space-y-4 pt-2 border-t border-[var(--border-hairline)]">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{quiz.title}</p>
                {quiz.questions.map((q, qi) => (
                  <div key={qi} className="space-y-1.5">
                    <p className="text-xs font-medium text-[var(--text-primary)]">{qi + 1}. {q.question}</p>
                    <div className="space-y-1">
                      {q.options.map((opt, oi) => {
                        const chosen = quizAnswers[qi] === oi;
                        const right = oi === q.correctIndex;
                        const cls = quizSubmitted
                          ? right
                            ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                            : chosen
                            ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                            : 'border-[var(--border-hairline)] opacity-70'
                          : chosen
                          ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-stage)]';
                        return (
                          <button
                            key={oi}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() => setQuizAnswers((p) => ({ ...p, [qi]: oi }))}
                            className={`w-full text-left px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && right && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                            {quizSubmitted && chosen && !right && <XCircle className="w-3.5 h-3.5 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <p className="text-[11px] text-[var(--text-secondary)]">{q.explanation} ({q.source})</p>
                    )}
                  </div>
                ))}
                {!quizSubmitted && (
                  <button
                    type="button"
                    onClick={submitQuiz}
                    disabled={Object.keys(quizAnswers).length < quiz.questions.length}
                    className="w-full min-h-[38px] rounded-xl border border-[var(--accent-emerald)] text-[var(--accent-emerald)] text-xs font-semibold cursor-pointer disabled:opacity-45"
                  >
                    Sonuçları Gör
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2.5">
            <p className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> Hızlı Ders Geçişleri
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: '3D Namaz', route: 'animations' as AppRoute },
                { label: 'Kur’an Merkezi', route: 'quran' as AppRoute },
                { label: 'Peygamberler', route: 'prophets' as AppRoute },
                { label: 'Dualar', route: 'duas' as AppRoute },
                { label: 'Tecvid', route: 'tajweed' as AppRoute },
              ].map((l) => (
                <button
                  key={l.route}
                  type="button"
                  onClick={() => onNavigate(l.route)}
                  className="min-h-[34px] px-3 rounded-lg bg-[var(--bg-subtle)] hover:bg-[var(--accent-emerald-soft)] hover:text-[var(--accent-emerald)] text-xs font-medium cursor-pointer flex items-center gap-1"
                >
                  <MessageCircle className="w-3 h-3" /> {l.label}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
