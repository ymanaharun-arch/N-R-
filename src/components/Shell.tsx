import React from 'react';
import {
  BookOpen,
  Compass,
  Grid,
  Home,
  MessageCircle,
  Moon,
  PlayCircle,
  ScrollText,
  Search,
  Sun,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import type { AppRoute } from '../types';
import { useGlobalAudio } from './GlobalAudioBar';
import { OfflineIndicator } from './PWAHelpers';

interface ShellProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  children: React.ReactNode;
}

const DESKTOP_NAV: Array<{ id: AppRoute; label: string; match: AppRoute[] }> = [
  { id: 'home', label: 'Ana Sayfa', match: ['home'] },
  { id: 'academy', label: 'Namaz', match: ['academy', 'animations'] },
  { id: 'quran', label: 'Kur’an', match: ['quran', 'duas', 'memorize'] },
  { id: 'prophets', label: 'Peygamberler', match: ['prophets'] },
  {
    id: 'explore',
    label: 'Keşfet',
    match: ['explore', 'games', 'arabic', 'tajweed', 'history', 'arts', 'calendar', 'ramadan', 'qibla', 'library', 'community', 'admin', 'notifications', 'profile', 'search'],
  },
];

const MOBILE_TABS: Array<{ id: AppRoute; label: string; icon: React.FC<{ className?: string }>; match: AppRoute[] }> = [
  { id: 'home', label: 'Ana Sayfa', icon: Home, match: ['home'] },
  { id: 'quran', label: 'Kur’an', icon: BookOpen, match: ['quran', 'duas', 'memorize'] },
  { id: 'academy', label: 'Namaz', icon: PlayCircle, match: ['academy', 'animations'] },
  { id: 'prophets', label: 'Peygamber', icon: ScrollText, match: ['prophets'] },
  {
    id: 'explore',
    label: 'Keşfet',
    icon: Grid,
    match: ['explore', 'assistant', 'games', 'arabic', 'tajweed', 'history', 'arts', 'calendar', 'ramadan', 'qibla', 'library', 'community', 'admin', 'notifications', 'profile', 'search'],
  },
];

export const Shell: React.FC<ShellProps> = ({ activeRoute, onNavigate, children }) => {
  const { state, toggleTheme } = useAppState();
  const { track } = useGlobalAudio();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop 3-Zone Top Bar Contract */}
      <header className="hidden md:block sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/92 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark only */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-2xl font-semibold tracking-tight text-[var(--accent-emerald)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            NÛRÂ
          </button>

          {/* Zone 2: 5 concise single-line links */}
          <nav className="flex items-center gap-7" aria-label="Ana navigasyon">
            {DESKTOP_NAV.map((item) => {
              const active = item.match.includes(activeRoute);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                    active
                      ? 'border-[var(--accent-emerald)] text-[var(--accent-emerald)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeRoute === 'assistant'
                ? 'bg-[var(--accent-emerald-hover)] text-white'
                : 'bg-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-hover)] text-white'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            Asistan
          </button>
        </div>
      </header>

      {/* Compact Mobile Header (48px) */}
      <header className="md:hidden sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="px-4 h-12 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-xl font-semibold tracking-tight text-[var(--accent-emerald)] whitespace-nowrap cursor-pointer"
          >
            NÛRÂ
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onNavigate('search')}
              aria-label="Ara"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              aria-label="NÛRÂ Asistan"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[var(--accent-emerald)] hover:bg-[var(--accent-emerald-soft)] cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={state.theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              {state.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main
        className={`flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 ${
          track ? 'pb-44 md:pb-28' : 'page-main-padding'
        }`}
      >
        {children}
      </main>

      {/* Quiet Desktop Footer with Utility Actions */}
      <footer className="hidden md:block border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/70">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-4">
            <span className="font-display text-sm font-medium text-[var(--text-primary)]">NÛRÂ</span>
            <span>Öğren · Keşfet · Yaşa</span>
            <button type="button" onClick={() => onNavigate('search')} className="hover:text-[var(--text-primary)] cursor-pointer flex items-center gap-1">
              <Search className="w-3.5 h-3.5" />
              Arama
            </button>
            <button type="button" onClick={() => onNavigate('profile')} className="hover:text-[var(--text-primary)] cursor-pointer flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" />
              Profil ve Ayarlar
            </button>
            <button type="button" onClick={toggleTheme} className="hover:text-[var(--text-primary)] cursor-pointer flex items-center gap-1">
              {state.theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {state.theme === 'dark' ? 'Açık Tema' : 'Koyu Tema'}
            </button>
          </div>
          <span>Güvenilir kaynak odaklı eğitim platformu. Hanefi esasıyla mezhep notları sunulur.</span>
        </div>
      </footer>

      {/* Mobile Fixed 5-Tab Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md pb-safe-nav"
        aria-label="Mobil alt navigasyon"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {MOBILE_TABS.map((item) => {
            const active = item.match.includes(activeRoute);
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active ? 'text-[var(--accent-emerald)]' : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium tracking-tight leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
};
