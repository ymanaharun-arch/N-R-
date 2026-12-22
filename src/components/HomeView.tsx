import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Compass,
  Heart,
  MessageCircle,
  Play,
  Repeat,
  ScrollText,
  Search,
  Sparkles,
  Target,
} from 'lucide-react';
import { ORDERED_TRANSITIONS, getTransitionById } from '../animation/prayerPoses';
import { MEDIA_ASSETS } from '../assets/media';
import { useAppState } from '../context/AppStateContext';
import { formatHijriDate, getTodayFeed, RELIGIOUS_DAYS_LIST } from '../data/dailyContent';
import { calculatePrayerTimes, calculateQiblaBearing, getNextPrayer, TURKISH_CITIES } from '../data/prayerTimes';
import { getProphetById } from '../data/prophets';
import { getTurkishSurahName } from '../services/quranApi';
import type { AppRoute } from '../types';
import { EditorialImage, GeoDivider } from './GeoDecor';
import { MiniPoseSnapshot } from './PrayerFigure';
import { PWAInstallButton } from './PWAHelpers';

interface HomeViewProps {
  onOpenAnimation: (transitionId?: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onOpenAnimation, onNavigate }) => {
  const { state, setSelectedCityId, toggleFavoriteHadith } = useAppState();
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const city = useMemo(
    () => TURKISH_CITIES.find((c) => c.id === state.selectedCityId) ?? TURKISH_CITIES[0],
    [state.selectedCityId]
  );

  const schedule = useMemo(() => calculatePrayerTimes(city, now), [city, now.toDateString()]);
  const nextInfo = useMemo(() => getNextPrayer(schedule, now), [schedule, now]);
  const qiblaBearing = useMemo(() => Math.round(calculateQiblaBearing(city.lat, city.lng)), [city]);
  const todayFeed = useMemo(() => getTodayFeed(now), [now.toDateString()]);
  const hijriToday = useMemo(() => formatHijriDate(now), [now.toDateString()]);

  const resumeTransition = getTransitionById(state.lastTransitionId);
  const completedCount = state.completedTransitions.length;
  const totalTransitions = ORDERED_TRANSITIONS.length;
  const lastProphet = state.prophetLastPlayed ? getProphetById(state.prophetLastPlayed.prophetId) : getProphetById('yusuf');

  // Last 7 days activity bars from real weeklyActivityLog
  const weeklyBars = useMemo(() => {
    const labels = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
    const days: { label: string; count: number; key: string }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({ label: labels[d.getDay()], count: state.weeklyActivityLog[key] ?? 0, key });
    }
    return days;
  }, [state.weeklyActivityLog]);

  const weeklyTotal = weeklyBars.reduce((acc, b) => acc + b.count, 0);
  const maxBar = Math.max(1, ...weeklyBars.map((b) => b.count));

  // Personalized featured recommendation based on active section & interests
  const primaryFocus = state.lastActiveSection === 'quran' || state.interests.includes('kuran') && state.quranReadHistory.length > 0
    ? {
        kicker: 'Kur’an Okumaya Devam Et',
        title: `${getTurkishSurahName(state.lastQuranSurah)} Suresi · ${state.lastQuranAyah}. Ayet`,
        desc: 'Arapça metin, Diyanet meali ve ayet bazlı sesli kıraat ile kaldığınız yerden sürdürün.',
        cta: 'Kur’an Merkezini Aç',
        action: () => onNavigate('quran'),
      }
    : state.lastActiveSection === 'prophets' && state.prophetLastPlayed
    ? {
        kicker: 'Dinlemeye Devam Et',
        title: `${lastProphet.name} — ${state.prophetLastPlayed.chapterTitle}`,
        desc: 'Türkçe sesli anlatım ve eş zamanlı metin takibiyle peygamber kıssasına devam edin.',
        cta: 'Bölümü Aç',
        action: () => onNavigate('prophets'),
      }
    : {
        kicker: '3D Namaz Simülatörüne Devam Et',
        title: `Vakit Namazları · Farz & Sünnet`,
        desc: 'Sabah, Öğle, İkindi, Akşam, Yatsı, Vitir, Cuma ve Teravih vakitlerini 3D sahnede otomatik sesli dualarla çalışın.',
        cta: 'Namaz Simülatörünü Aç',
        action: () => onNavigate('academy'),
      };

  const todayHadithFav = state.favoriteHadiths.includes(`daily-${now.toISOString().slice(0, 10)}`);

  return (
    <div className="space-y-10">
      {/* Smart Personalized Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-5 py-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[var(--accent-gold)]">
            <span>Hoş geldiniz, {state.userName}</span>
            <span aria-hidden="true">·</span>
            <span>{hijriToday}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[var(--text-primary)] leading-[1.12]">
            İslam’ı güvenilir kaynaklarla öğrenin, dinleyin ve yaşayın.
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-xl leading-relaxed">
            {primaryFocus.desc}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={primaryFocus.action}
              className="min-h-[48px] px-6 rounded-xl bg-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-hover)] text-white text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              {primaryFocus.cta}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('prophets')}
              className="min-h-[48px] px-5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <ScrollText className="w-4 h-4 text-[var(--accent-gold)]" />
              Peygamberler Akademisi
            </button>
            <PWAInstallButton compact />
          </div>

          <button
            type="button"
            onClick={() => onNavigate('search')}
            className="mt-1 max-w-md w-full min-h-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 flex items-center gap-2.5 text-sm text-[var(--text-muted)] hover:border-[var(--border-strong)] transition-colors cursor-pointer text-left"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span className="truncate">Sure, ayet, dua, peygamber veya ders ara…</span>
          </button>
        </div>

        {/* Live Prayer Times & Qibla Card */}
        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-[var(--text-muted)]">Sonraki Vakit (Yaklaşık)</p>
              <div className="mt-1 flex items-baseline gap-2.5">
                <h2 className="text-2xl font-semibold text-[var(--text-primary)]">{nextInfo.next.name}</h2>
                <span className="font-mono-num text-sm font-medium text-[var(--accent-emerald)]">{nextInfo.next.time}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-[var(--text-muted)]">Kalan Süre</p>
              <p className="mt-1 font-mono-num text-xl font-semibold text-[var(--text-primary)]">{nextInfo.remainingText}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 border-y border-[var(--border-hairline)] py-3.5">
            {schedule.map((slot) => {
              const isNext = slot.key === nextInfo.next.key;
              return (
                <div key={slot.key} className="text-center">
                  <p className={`text-[11px] ${isNext ? 'font-semibold text-[var(--accent-emerald)]' : 'text-[var(--text-muted)]'}`}>
                    {slot.name}
                  </p>
                  <p className={`mt-0.5 font-mono-num text-xs ${isNext ? 'font-semibold text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                    {slot.time}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <label className="flex items-center gap-2 text-[var(--text-secondary)]">
              <span>Şehir:</span>
              <select
                value={city.id}
                onChange={(e) => setSelectedCityId(e.target.value)}
                aria-label="Şehir seçimi"
                className="min-h-[36px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 text-xs font-medium text-[var(--text-primary)] cursor-pointer"
              >
                {TURKISH_CITIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => onNavigate('qibla')}
              className="flex items-center gap-1.5 text-[var(--accent-emerald)] hover:underline font-mono-num font-medium cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
              Kıble {qiblaBearing}° →
            </button>
          </div>
          <p className="text-[11px] text-[var(--text-muted)] -mt-2 leading-snug">
            Astronomik güneş açılarıyla çevrimdışı yaklaşık hesaplama. Kesin vakitler için Diyanet takvimi esas alınmalıdır.
          </p>
        </div>
      </section>

      {/* Personalized Continuation & Weekly Stats Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-y border-[var(--border-hairline)] py-6">
        <button
          type="button"
          onClick={() => onNavigate('quran')}
          className="text-left rounded-xl p-4 hover:bg-[var(--bg-surface)] transition-colors border border-transparent hover:border-[var(--border-hairline)] cursor-pointer"
        >
          <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> Son Kur’an Okuması</p>
          <p className="mt-1.5 text-base font-semibold text-[var(--text-primary)] truncate">
            {getTurkishSurahName(state.lastQuranSurah)} · {state.lastQuranAyah}. Ayet
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)] font-mono-num">
            {state.quranBookmarks.length} yer imi · {state.favoriteAyahs.length} favori ayet
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('prophets')}
          className="text-left rounded-xl p-4 hover:bg-[var(--bg-surface)] transition-colors border border-transparent hover:border-[var(--border-hairline)] cursor-pointer"
        >
          <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5"><ScrollText className="w-3.5 h-3.5" /> Peygamberler Akademisi</p>
          <p className="mt-1.5 text-base font-semibold text-[var(--text-primary)] truncate">
            {state.prophetLastPlayed ? state.prophetLastPlayed.prophetName : 'Hz. Yusuf Kıssası'}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)] font-mono-num">
            {state.completedProphetChapters.length} bölüm tamamlandı
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('memorize')}
          className="text-left rounded-xl p-4 hover:bg-[var(--bg-surface)] transition-colors border border-transparent hover:border-[var(--border-hairline)] cursor-pointer"
        >
          <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5"><Target className="w-3.5 h-3.5" /> Ezber & Tekrar</p>
          <p className="mt-1.5 text-base font-semibold text-[var(--text-primary)]">
            {state.memorizedDuas.length} Dua · {state.totalGamePoints} Puan
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)] font-mono-num">
            {state.reviewSchedule.length} tekrar planlandı
          </p>
        </button>

        <div className="rounded-xl p-4 bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[var(--text-muted)]">Haftalık Etkinlik</p>
            <span className="font-mono-num text-xs font-semibold text-[var(--accent-emerald)]">{weeklyTotal}/{state.weeklyGoalLessons}</span>
          </div>
          <div className="flex items-end gap-1.5 h-10 pt-1">
            {weeklyBars.map((b) => (
              <div key={b.key} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full rounded-sm transition-all ${b.count > 0 ? 'bg-[var(--accent-emerald)]' : 'bg-[var(--border-hairline)]'}`}
                  style={{ height: `${Math.max(4, Math.round((b.count / maxBar) * 26))}px` }}
                />
                <span className="text-[9px] text-[var(--text-muted)]">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Editorial Modules Showcase */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={() => onNavigate('prophets')}
          className="group text-left rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden hover:border-[var(--accent-emerald)] transition-colors cursor-pointer flex flex-col"
        >
          <EditorialImage src={MEDIA_ASSETS.prophetsBanner} alt="Çöl vadisi ve tarihi kervan yolu" fallbackTitle="Peygamberler Akademisi" aspectClass="aspect-[16/9]" className="rounded-none" />
          <div className="p-5 flex-1 flex flex-col justify-between gap-2">
            <div>
              <p className="text-xs text-[var(--accent-gold)] font-medium">25 Peygamber · Türkçe Sesli</p>
              <h3 className="mt-1 text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-emerald)] transition-colors">Peygamberler Akademisi</h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">Bölüm bölüm sesli dinleme, eş zamanlı metin, zaman çizelgesi ve etkileşimli harita.</p>
            </div>
            <span className="text-xs font-semibold text-[var(--accent-emerald)] flex items-center gap-1 pt-2">Keşfet <ArrowRight className="w-3.5 h-3.5" /></span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('quran')}
          className="group text-left rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden hover:border-[var(--accent-emerald)] transition-colors cursor-pointer flex flex-col"
        >
          <EditorialImage src={MEDIA_ASSETS.quranBanner} alt="Tarihi avluda rahle üzerinde Kur'an-ı Kerim" fallbackTitle="Kur'an Merkezi" aspectClass="aspect-[16/9]" className="rounded-none" />
          <div className="p-5 flex-1 flex flex-col justify-between gap-2">
            <div>
              <p className="text-xs text-[var(--accent-gold)] font-medium">114 Sure · 30 Cüz · Meal ve Ses</p>
              <h3 className="mt-1 text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-emerald)] transition-colors">Kur’an Merkezi</h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">Diyanet Türkçe meali, ayet bazlı sesli kıraat, notlar, yer imi ve gece okuma modu.</p>
            </div>
            <span className="text-xs font-semibold text-[var(--accent-emerald)] flex items-center gap-1 pt-2">Okumaya Başla <ArrowRight className="w-3.5 h-3.5" /></span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('ramadan')}
          className="group text-left rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden hover:border-[var(--accent-emerald)] transition-colors cursor-pointer flex flex-col"
        >
          <EditorialImage src={MEDIA_ASSETS.ramadanLantern} alt="Geometrik ışık yayan geleneksel fener" fallbackTitle="Ramazan ve Takvim" aspectClass="aspect-[16/9]" className="rounded-none" />
          <div className="p-5 flex-1 flex flex-col justify-between gap-2">
            <div>
              <p className="text-xs text-[var(--accent-gold)] font-medium">Hicri Takvim · İbadet Planı</p>
              <h3 className="mt-1 text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-emerald)] transition-colors">Ramazan ve Özel Günler</h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">Sahur/iftar vakitleri, günlük Ramazan takip listesi, kandiller ve bayram rehberi.</p>
            </div>
            <span className="text-xs font-semibold text-[var(--accent-emerald)] flex items-center gap-1 pt-2">Planı Aç <ArrowRight className="w-3.5 h-3.5" /></span>
          </div>
        </button>
      </section>

      {/* Daily Complete Spiritual & Learning Feed */}
      <section className="space-y-5">
        <GeoDivider />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2.5">
            <p className="text-xs font-medium text-[var(--accent-gold)]">Günün Ayeti</p>
            <p className="font-arabic text-2xl text-[var(--text-primary)] text-right leading-[2.1]" lang="ar">{todayFeed.verse.arabic}</p>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">“{todayFeed.verse.translation}”</p>
            <p className="text-xs text-[var(--text-muted)]">{todayFeed.verse.source}</p>
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-3">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[var(--accent-emerald)]">Günün Hadisi · {todayFeed.hadith.reliability}</p>
                <button
                  type="button"
                  onClick={() => toggleFavoriteHadith(`daily-${now.toISOString().slice(0, 10)}`)}
                  aria-label="Hadisi favorilere ekle"
                  className="min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <Heart className={`w-4 h-4 ${todayHadithFav ? 'fill-[var(--accent-gold)] text-[var(--accent-gold)]' : 'text-[var(--text-muted)]'}`} />
                </button>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed">“{todayFeed.hadith.text}”</p>
              <p className="text-xs text-[var(--text-muted)]">{todayFeed.hadith.source}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2.5">
            <p className="text-xs font-medium text-[var(--accent-gold)] flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" /> Günün Duası</p>
            <p className="font-arabic text-2xl text-[var(--text-primary)] text-right leading-[2.1]" lang="ar">{todayFeed.dua.arabic}</p>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">“{todayFeed.dua.translation}”</p>
            <p className="text-xs text-[var(--text-muted)]">{todayFeed.dua.source}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button type="button" onClick={() => onNavigate('profile')} className="text-left rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-emerald)] transition-colors cursor-pointer space-y-1.5">
            <p className="text-xs text-[var(--accent-emerald)] font-medium flex items-center gap-1.5"><Repeat className="w-3.5 h-3.5" /> Günün Zikri ({todayFeed.dhikr.count}×)</p>
            <p className="font-arabic text-lg text-right text-[var(--text-primary)]" lang="ar">{todayFeed.dhikr.arabic}</p>
            <p className="text-xs text-[var(--text-secondary)]">{todayFeed.dhikr.reading}</p>
          </button>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-1.5">
            <p className="text-xs text-[var(--accent-gold)] font-medium">Günün İslami Bilgisi</p>
            <p className="text-sm font-semibold text-[var(--text-primary)]">{todayFeed.fact.title}</p>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{todayFeed.fact.detail}</p>
          </div>

          <button type="button" onClick={() => onNavigate(todayFeed.lesson.route)} className="text-left rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-emerald)] transition-colors cursor-pointer space-y-1.5">
            <p className="text-xs text-[var(--accent-emerald)] font-medium">Günün Kısa Dersi</p>
            <p className="text-sm font-semibold text-[var(--text-primary)]">{todayFeed.lesson.title}</p>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{todayFeed.lesson.summary}</p>
          </button>

          <button type="button" onClick={() => onNavigate('assistant')} className="text-left rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-emerald)] transition-colors cursor-pointer space-y-1.5">
            <p className="text-xs text-[var(--accent-gold)] font-medium flex items-center gap-1.5"><MessageCircle className="w-3.5 h-3.5" /> Günün Hedefi</p>
            <p className="text-sm font-semibold text-[var(--text-primary)] leading-snug">{todayFeed.goal}</p>
            <p className="text-xs text-[var(--accent-emerald)] pt-1 font-medium">Asistana sor →</p>
          </button>
        </div>
      </section>

      {/* Existing 8 Prayer Transition Previews (Preserved Intact) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-[var(--text-primary)]">3D Namaz Hareketleri Stüdyosu</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">İncelemek istediğiniz geçişe dokunarak 3D veya 2D animasyon stüdyosunu açın.</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('academy')}
            className="text-xs font-semibold text-[var(--accent-emerald)] hover:underline cursor-pointer"
          >
            Namaz Simülatörü ve Abdest Rehberi →
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {ORDERED_TRANSITIONS.map((tr, idx) => {
            const done = state.completedTransitions.includes(tr.id);
            const endPose = tr.keyframes[tr.keyframes.length - 1].pose;
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => onOpenAnimation(tr.id)}
                className="group text-left rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 hover:border-[var(--accent-emerald)] transition-colors cursor-pointer flex flex-col gap-2.5"
              >
                <MiniPoseSnapshot pose={endPose} label={idx === 0 ? 'Hazırlık' : `${idx}. Geçiş`} accent={done ? 'emerald' : 'neutral'} />
                <div className="px-1 space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <h3 className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-emerald)] transition-colors truncate">{tr.shortTitle}</h3>
                    {done && <Check className="w-3.5 h-3.5 text-[var(--accent-emerald)] shrink-0" />}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">{tr.startName} → {tr.endName}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Upcoming Religious Days Quick Strip */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[var(--accent-gold)] flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> İslami Takvim ve Özel Günler</p>
            <h2 className="mt-1 text-xl font-semibold text-[var(--text-primary)]">Mübarek Gün ve Geceler</h2>
          </div>
          <button type="button" onClick={() => onNavigate('calendar')} className="text-xs font-semibold text-[var(--accent-emerald)] hover:underline cursor-pointer">
            Tüm Takvimi Gör →
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {RELIGIOUS_DAYS_LIST.slice(3, 7).map((d) => (
            <div key={d.id} className="rounded-xl bg-[var(--bg-stage)] border border-[var(--border-hairline)] p-3.5 space-y-1">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{d.name}</p>
              <p className="text-xs text-[var(--accent-emerald)]">{d.hijriDate}</p>
              <p className="text-[11px] text-[var(--text-muted)] line-clamp-2">{d.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
