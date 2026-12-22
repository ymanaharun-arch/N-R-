import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Bookmark,
  BookOpen,
  Calendar,
  Compass,
  Gamepad2,
  GraduationCap,
  Landmark,
  Languages,
  MessageCircle,
  MoonStar,
  Palette,
  PlayCircle,
  Repeat,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  Target,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { VERIFIED_HADITHS } from '../data/dailyContent';
import { DUAS_DATA } from '../data/duas';
import { ARABIC_ALPHABET, HISTORY_STOPS, ISLAMIC_ARTS_ITEMS, TAJWEED_LESSONS } from '../data/learningModules';
import { PROPHETS_DATA } from '../data/prophets';
import { TURKISH_SURAH_NAMES } from '../services/quranApi';
import type { AppRoute } from '../types';

const MODULE_GROUPS: Array<{
  title: string;
  items: Array<{ route: AppRoute; title: string; desc: string; icon: React.FC<{ className?: string }> }>;
}> = [
  {
    title: 'İbadet ve Pratik Eğitim',
    items: [
      { route: 'animations', title: '3D Namaz Animasyonları', desc: 'Her açıdan döndürülebilir 8 hareket geçişi', icon: PlayCircle },
      { route: 'academy', title: 'Namaz Simülatörü ve Abdest', desc: '5 vakit adım adım rehber ve gusül/teyemmüm', icon: GraduationCap },
      { route: 'qibla', title: 'Kıble Pusulası ve Vakitler', desc: 'Manuel şehir, yön açısı ve hesaplama yöntemi', icon: Compass },
      { route: 'profile', title: 'Dijital Tesbih ve Profil', desc: 'Sayaç, hedefler, yedekleme ve tema ayarları', icon: Repeat },
    ],
  },
  {
    title: 'Kur’an, Dua ve Ezber',
    items: [
      { route: 'quran', title: 'Kur’an Merkezi', desc: '114 sure, 30 cüz, Diyanet meali ve sesli kıraat', icon: BookOpen },
      { route: 'duas', title: 'Dualar ve Kısa Sureler', desc: 'Arapça sesli dinleme ve okunuş rehberi', icon: BookOpen },
      { route: 'memorize', title: 'Ezberleme Akademisi', desc: 'Gizli metin, boşluk tamamlama ve aralıklı tekrar', icon: Target },
      { route: 'arabic', title: 'Arapça Öğrenme Merkezi', desc: '28 harf yazılışı, harekeler ve kelimeler', icon: Languages },
      { route: 'tajweed', title: 'Tecvid ve Mahreç Akademisi', desc: 'İzhar, ihfa, idgam, iklab ve med dersleri', icon: GraduationCap },
    ],
  },
  {
    title: 'Keşif, Tarih ve Akıllı Rehber',
    items: [
      { route: 'prophets', title: 'Peygamberler Akademisi', desc: '25 peygamber, Türkçe sesli bölümler, harita ve test', icon: ScrollText },
      { route: 'assistant', title: 'NÛRÂ AI Asistanı', desc: 'Kaynaklı sohbet ve anında mini test üretimi', icon: MessageCircle },
      { route: 'games', title: 'Bilgi Yarışmaları ve Oyunlar', desc: '10 farklı eğitici mod ve günlük 5 soru', icon: Gamepad2 },
      { route: 'history', title: 'İslami Tarih ve Keşif', desc: 'Siyer, Dört Halife, medeniyet haritası', icon: Landmark },
      { route: 'arts', title: 'İslam Sanatları ve Mimari', desc: 'Hat, tezhip, ebru, çini, Osmanlı ve Endülüs', icon: Palette },
    ],
  },
  {
    title: 'Zaman, Kütüphane ve Çalışma Alanı',
    items: [
      { route: 'calendar', title: 'İslami Takvim ve Özel Günler', desc: 'Hicri-Miladi dönüşüm ve kandil/bayramlar', icon: Calendar },
      { route: 'ramadan', title: 'Ramazan Merkezi', desc: 'Sahur/iftar, teravih rehberi ve günlük takip', icon: MoonStar },
      { route: 'library', title: 'Kişisel Kütüphane ve Rapor', desc: 'Koleksiyonlar, notlar, favoriler ve gelişim', icon: Bookmark },
      { route: 'search', title: 'Gelişmiş Arama Motoru', desc: 'Tüm platform içeriklerinde anlık arama', icon: Search },
      { route: 'notifications', title: 'Bildirim Merkezi', desc: 'Kategori bazlı hatırlatma tercihleri', icon: Bell },
      { route: 'community', title: 'Topluluk (Yerel Alan)', desc: 'Öğrenme grupları, soru-cevap ve güvenlik', icon: Users },
      { route: 'admin', title: 'Yönetim Çalışma Alanı', desc: 'Taslak, inceleme ve yayın akışı (yerel)', icon: ShieldCheck },
      { route: 'profile', title: 'Hesap ve Kişiselleştirme', desc: 'Seviye, hedefler, gizlilik ve veri indirme', icon: User },
    ],
  },
];

export const ExploreHubView: React.FC<{ onNavigate: (route: AppRoute) => void }> = ({ onNavigate }) => {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-medium text-[var(--accent-gold)]">Tüm NÛRÂ Modülleri</p>
        <h1 className="text-3xl font-semibold text-[var(--text-primary)]">Keşfet Merkezi</h1>
        <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
          Eğitim, ibadet, tarih, sanat ve kişisel takip bölümlerinin tamamına buradan hızlıca ulaşabilirsiniz.
        </p>
      </header>

      {MODULE_GROUPS.map((group) => (
        <section key={group.title} className="space-y-4">
          <h2 className="text-lg font-semibold text-[var(--text-primary)] border-b border-[var(--border-hairline)] pb-2">
            {group.title}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={`${group.title}-${item.title}`}
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  className="group text-left rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-emerald)] transition-colors cursor-pointer flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <span className="w-9 h-9 rounded-xl bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </span>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-emerald)] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
                  </div>
                  <span className="text-xs font-medium text-[var(--accent-emerald)] flex items-center gap-1">
                    Aç <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};

interface SearchHit {
  id: string;
  category: 'sure' | 'dua' | 'peygamber' | 'hadis' | 'tecvid' | 'arapca' | 'tarih' | 'sanat';
  categoryLabel: string;
  title: string;
  snippet: string;
  route: AppRoute;
}

const ALL_SEARCH_CATEGORIES: Array<{ id: SearchHit['category'] | 'all'; label: string }> = [
  { id: 'all', label: 'Tümü' },
  { id: 'sure', label: 'Sureler' },
  { id: 'peygamber', label: 'Peygamberler' },
  { id: 'dua', label: 'Dualar' },
  { id: 'hadis', label: 'Hadisler' },
  { id: 'tecvid', label: 'Tecvid' },
  { id: 'arapca', label: 'Arapça' },
  { id: 'tarih', label: 'Tarih' },
  { id: 'sanat', label: 'Sanat' },
];

export const GlobalSearchView: React.FC<{ onNavigate: (route: AppRoute) => void }> = ({ onNavigate }) => {
  const { state, addRecentSearch, clearRecentSearches } = useAppState();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<SearchHit['category'] | 'all'>('all');

  const index = useMemo<SearchHit[]>(() => {
    const items: SearchHit[] = [];
    Object.entries(TURKISH_SURAH_NAMES).forEach(([num, name]) => {
      items.push({ id: `s-${num}`, category: 'sure', categoryLabel: 'Sure', title: `${num}. ${name} Suresi`, snippet: 'Kur’an Merkezinde Arapça, meal ve sesle okuyun.', route: 'quran' });
    });
    DUAS_DATA.forEach((d) => {
      items.push({ id: `d-${d.id}`, category: 'dua', categoryLabel: 'Dua', title: d.title, snippet: d.meaning, route: 'duas' });
    });
    PROPHETS_DATA.forEach((p) => {
      items.push({ id: `p-${p.id}`, category: 'peygamber', categoryLabel: 'Peygamber', title: `${p.name} — ${p.title}`, snippet: p.shortSummary, route: 'prophets' });
    });
    VERIFIED_HADITHS.forEach((h) => {
      items.push({ id: `h-${h.id}`, category: 'hadis', categoryLabel: 'Hadis', title: `${h.topic} (${h.grade})`, snippet: `${h.text} — ${h.source}`, route: 'library' });
    });
    TAJWEED_LESSONS.forEach((t) => {
      items.push({ id: `t-${t.id}`, category: 'tecvid', categoryLabel: 'Tecvid', title: t.title, snippet: t.summary, route: 'tajweed' });
    });
    ARABIC_ALPHABET.forEach((a) => {
      items.push({ id: `a-${a.id}`, category: 'arapca', categoryLabel: 'Arapça Harf', title: `${a.name} (${a.isolated})`, snippet: `${a.pronunciation} — Örnek: ${a.exampleReading} (${a.exampleMeaning})`, route: 'arabic' });
    });
    HISTORY_STOPS.forEach((h) => {
      items.push({ id: `hi-${h.id}`, category: 'tarih', categoryLabel: 'İslam Tarihi', title: `${h.year} · ${h.title}`, snippet: h.summary, route: 'history' });
    });
    ISLAMIC_ARTS_ITEMS.forEach((a) => {
      items.push({ id: `ar-${a.id}`, category: 'sanat', categoryLabel: 'İslam Sanatı', title: a.title, snippet: a.summary, route: 'arts' });
    });
    return items;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return index
      .filter((item) => cat === 'all' || item.category === cat)
      .filter((item) => !q || item.title.toLowerCase().includes(q) || item.snippet.toLowerCase().includes(q))
      .slice(0, 48);
  }, [index, query, cat]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) addRecentSearch(query);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <p className="text-xs font-medium text-[var(--accent-gold)]">Platform Çapında Arama</p>
        <h1 className="text-3xl font-semibold text-[var(--text-primary)]">Gelişmiş Arama Motoru</h1>
      </header>

      <form onSubmit={handleSubmit} className="relative max-w-2xl">
        <Search className="w-5 h-5 text-[var(--text-muted)] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Sure, peygamber, dua, hadis, tecvid, tarih veya sanat ara…"
          className="w-full min-h-[50px] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-12 pr-12 text-sm text-[var(--text-primary)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Aramayı temizle"
            className="absolute right-3 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </form>

      {state.recentSearches.length > 0 && !query && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[var(--text-muted)]">Son aramalar:</span>
          {state.recentSearches.map((s) => (
            <button key={s} type="button" onClick={() => setQuery(s)} className="min-h-[30px] px-3 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
              {s}
            </button>
          ))}
          <button type="button" onClick={clearRecentSearches} className="text-[var(--danger)] hover:underline cursor-pointer">Temizle</button>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {ALL_SEARCH_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer border transition-colors ${
              cat === c.id
                ? 'bg-[var(--accent-emerald)] text-white border-[var(--accent-emerald)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {results.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => {
              if (query.trim()) addRecentSearch(query);
              onNavigate(r.route);
            }}
            className="text-left rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-emerald)] p-4 space-y-1.5 transition-colors cursor-pointer"
          >
            <p className="text-[11px] font-medium text-[var(--accent-gold)]">{r.categoryLabel}</p>
            <p className="text-sm font-semibold text-[var(--text-primary)]">{r.title}</p>
            <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{r.snippet}</p>
          </button>
        ))}
      </div>

      {results.length === 0 && (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center space-y-2">
          <Settings className="w-6 h-6 text-[var(--text-muted)] mx-auto" />
          <p className="text-sm font-medium text-[var(--text-primary)]">“{query}” için sonuç bulunamadı.</p>
          <p className="text-xs text-[var(--text-muted)]">Kur’an ayet metinlerinde arama yapmak için Kur’an Merkezindeki Arama sekmesini de kullanabilirsiniz.</p>
        </div>
      )}
    </div>
  );
};
