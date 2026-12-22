import React, { useState } from 'react';
import { Check, CheckCircle2, Languages, Volume2 } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { ARABIC_ALPHABET, HARAKAT_GUIDE, TAJWEED_LESSONS } from '../data/learningModules';
import { DuaAudioPlayer } from './DuaAudioPlayer';

export const ArabicLearningView: React.FC = () => {
  const { state, toggleArabicLetterCompleted } = useAppState();
  const [selectedId, setSelectedId] = useState(ARABIC_ALPHABET[0].id);
  const letter = ARABIC_ALPHABET.find((l) => l.id === selectedId) ?? ARABIC_ALPHABET[0];
  const learned = state.completedArabicLetters.includes(letter.id);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--accent-gold)]">Sıfırdan Arapça Öğrenme Merkezi</p>
          <h1 className="text-3xl font-semibold text-[var(--text-primary)] mt-1">Alfabe, harf şekilleri ve harekeler</h1>
        </div>
        <span className="text-xs font-mono-num text-[var(--accent-emerald)]">
          {state.completedArabicLetters.length}/28 harf öğrenildi
        </span>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 grid grid-cols-4 sm:grid-cols-7 gap-2">
          {ARABIC_ALPHABET.map((l) => {
            const active = l.id === letter.id;
            const done = state.completedArabicLetters.includes(l.id);
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => setSelectedId(l.id)}
                className={`relative rounded-xl border p-3 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                  active
                    ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                {done && <Check className="w-3 h-3 absolute top-1.5 right-1.5 text-[var(--accent-emerald)]" />}
                <span className="font-arabic text-2xl leading-none" lang="ar">{l.isolated}</span>
                <span className="text-[10px] text-[var(--text-muted)] truncate max-w-full">{l.name.split(' ')[0]}</span>
              </button>
            );
          })}
        </section>

        <aside className="lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs text-[var(--accent-gold)] font-mono-num">{letter.order}. Harf</p>
              <h2 className="text-2xl font-semibold text-[var(--text-primary)]">{letter.name}</h2>
            </div>
            <button
              type="button"
              onClick={() => toggleArabicLetterCompleted(letter.id)}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 cursor-pointer ${
                learned ? 'bg-[var(--accent-emerald)] text-white border-[var(--accent-emerald)]' : 'border-[var(--accent-emerald)] text-[var(--accent-emerald)]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> {learned ? 'Öğrenildi' : 'Öğrendim'}
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: 'Yalın', glyph: letter.isolated },
              { label: 'Başta', glyph: letter.initial },
              { label: 'Ortada', glyph: letter.medial },
              { label: 'Sonda', glyph: letter.final },
            ].map((f) => (
              <div key={f.label} className="rounded-xl bg-[var(--bg-stage)] border border-[var(--border-hairline)] p-3">
                <p className="font-arabic text-2xl sm:text-3xl leading-normal" lang="ar">{f.glyph}</p>
                <p className="text-[10px] text-[var(--text-muted)] mt-1">{f.label}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-xs sm:text-sm text-[var(--text-secondary)]">
            <p><strong>Telaffuz:</strong> {letter.pronunciation}</p>
            <p><strong>Mahreç:</strong> {letter.makhraj}</p>
            <p><strong>Sonraki harfe bağlanır mı?</strong> {letter.connectsLeft ? 'Evet, bağlanır.' : 'Hayır, sonraki harfe bağlanmaz.'}</p>
          </div>

          <div className="rounded-xl bg-[var(--accent-emerald-soft)]/60 border border-[var(--accent-emerald)]/30 p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] text-[var(--accent-emerald)] font-medium">Örnek Kelime</p>
              <p className="text-sm font-semibold text-[var(--text-primary)]">{letter.exampleReading} — {letter.exampleMeaning}</p>
            </div>
            <span className="font-arabic text-3xl text-[var(--text-primary)]" lang="ar">{letter.exampleWord}</span>
          </div>
        </aside>
      </div>

      {/* Harakat Guide */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
        <h2 className="text-xl font-semibold text-[var(--text-primary)] flex items-center gap-2">
          <Languages className="w-5 h-5 text-[var(--accent-gold)]" /> Harekeler ve Temel Okuma İşaretleri
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {HARAKAT_GUIDE.map((h) => (
            <div key={h.id} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{h.name}</p>
                <span className="font-arabic text-2xl text-[var(--accent-emerald)]" lang="ar">{h.mark}</span>
              </div>
              <p className="text-[11px] font-mono-num text-[var(--accent-gold)]">Ses: {h.sound}</p>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{h.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export const TajweedAcademyView: React.FC = () => {
  const { state, toggleTajweedLessonCompleted } = useAppState();
  const [cat, setCat] = useState<'all' | 'mahrec' | 'nun-tenvin' | 'med'>('all');
  const filtered = TAJWEED_LESSONS.filter((t) => cat === 'all' || t.category === cat);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--accent-gold)]">Tecvid ve Mahreç Akademisi</p>
          <h1 className="text-3xl font-semibold text-[var(--text-primary)] mt-1">Kur’an’ı kurallarına uygun okuyun</h1>
        </div>
        <span className="text-xs font-mono-num text-[var(--accent-emerald)]">
          {state.completedTajweedLessons.length}/{TAJWEED_LESSONS.length} ders tamamlandı
        </span>
      </header>

      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-stage)] px-4 py-3 text-xs text-[var(--text-secondary)]">
        <Volume2 className="w-3.5 h-3.5 inline mr-1.5 text-[var(--accent-gold)]" />
        Bu bölüm teorik tekrar ve dinleme karşılaştırması içindir. Yapay zekâ telaffuz değerlendirmesi kesin hüküm vermez; tecvid doğruluğu için fem-i muhsin (uzman hoca) ile çalışılması tavsiye edilir.
      </div>

      <div className="inline-flex gap-1 p-1 rounded-xl bg-[var(--bg-subtle)]">
        {[
          { id: 'all', label: 'Tümü' },
          { id: 'mahrec', label: 'Mahreç' },
          { id: 'nun-tenvin', label: 'Sakin Nun & Tenvin' },
          { id: 'med', label: 'Med Çeşitleri' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setCat(t.id as typeof cat)}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
              cat === t.id ? 'bg-[var(--bg-surface)] text-[var(--accent-emerald)] shadow-sm' : 'text-[var(--text-muted)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((lesson) => {
          const done = state.completedTajweedLessons.includes(lesson.id);
          return (
            <article key={lesson.id} className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-medium text-[var(--accent-gold)]">{lesson.level}</p>
                  <h2 className="text-lg font-semibold text-[var(--text-primary)]">{lesson.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => toggleTajweedLessonCompleted(lesson.id)}
                  className={`min-h-[34px] px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                    done ? 'bg-[var(--accent-emerald)] text-white border-[var(--accent-emerald)]' : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                  }`}
                >
                  {done ? 'Tamamlandı' : 'İşaretle'}
                </button>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{lesson.rule}</p>
              <div className="space-y-2">
                {lesson.examples.map((ex, i) => (
                  <div key={i} className="rounded-xl bg-[var(--bg-stage)] border border-[var(--border-hairline)] px-4 py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-primary)]">{ex.reading}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">{ex.note}</p>
                    </div>
                    <span className="font-arabic text-2xl text-[var(--accent-emerald)] shrink-0" lang="ar">{ex.arabic}</span>
                  </div>
                ))}
              </div>
              {lesson.duaIdForAudio && <DuaAudioPlayer duaId={lesson.duaIdForAudio} duaTitle="Fâtiha Uygulama Örneği" compact />}
            </article>
          );
        })}
      </div>
    </div>
  );
};
