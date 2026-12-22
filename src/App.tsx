/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { AcademyView } from './components/AcademyView';
import { AnimationStudio } from './components/AnimationStudio';
import { ArabicLearningView, TajweedAcademyView } from './components/ArabicTajweedView';
import { AssistantView } from './components/AssistantView';
import {
  IslamicCalendarView,
  QiblaView,
  RamadanCenterView,
} from './components/CalendarRamadanQiblaView';
import { DuasView } from './components/DuasView';
import { GlobalAudioProvider } from './components/GlobalAudioBar';
import { HistoryDiscoverView, IslamicArtsView } from './components/HistoryArtsView';
import { HomeView } from './components/HomeView';
import {
  AdminWorkspaceView,
  CommunityView,
  LibraryLearningView,
  NotificationsView,
} from './components/LibraryCommunityAdminView';
import { GamesArenaView, MemorizeAcademyView } from './components/MemorizeGamesView';
import { ProfileTesbihView } from './components/ProfileTesbihView';
import { ProphetsAcademyView } from './components/ProphetsAcademyView';
import { QuranCenterView } from './components/QuranCenterView';
import { ExploreHubView, GlobalSearchView } from './components/SearchExploreView';
import { Shell } from './components/Shell';
import { AppStateProvider } from './context/AppStateContext';
import type { AppRoute } from './types';

function NuraApp() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [focusedTransitionId, setFocusedTransitionId] = useState<string | undefined>(undefined);
  const [focusedDuaId, setFocusedDuaId] = useState<string | undefined>(undefined);

  const navigateTo = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAnimation = useCallback((transitionId?: string) => {
    setFocusedTransitionId(transitionId);
    setRoute('animations');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openDua = useCallback((duaId?: string) => {
    setFocusedDuaId(duaId);
    setRoute('duas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <Shell activeRoute={route} onNavigate={navigateTo}>
      {route === 'home' && (
        <HomeView onOpenAnimation={openAnimation} onNavigate={navigateTo} />
      )}
      {route === 'animations' && (
        <AnimationStudio
          initialTransitionId={focusedTransitionId}
          onNavigateToDuas={openDua}
          onOpenAcademy={() => navigateTo('academy')}
        />
      )}
      {route === 'academy' && <AcademyView onOpenAnimation={openAnimation} />}
      {route === 'duas' && <DuasView initialDuaId={focusedDuaId} />}
      {route === 'quran' && <QuranCenterView onNavigate={navigateTo} />}
      {route === 'prophets' && <ProphetsAcademyView />}
      {route === 'assistant' && <AssistantView onNavigate={navigateTo} />}
      {route === 'explore' && <ExploreHubView onNavigate={navigateTo} />}
      {route === 'search' && <GlobalSearchView onNavigate={navigateTo} />}
      {route === 'memorize' && <MemorizeAcademyView />}
      {route === 'games' && <GamesArenaView />}
      {route === 'arabic' && <ArabicLearningView />}
      {route === 'tajweed' && <TajweedAcademyView />}
      {route === 'history' && <HistoryDiscoverView />}
      {route === 'arts' && <IslamicArtsView />}
      {route === 'calendar' && <IslamicCalendarView />}
      {route === 'ramadan' && <RamadanCenterView />}
      {route === 'qibla' && <QiblaView />}
      {route === 'library' && <LibraryLearningView onNavigate={navigateTo} />}
      {route === 'notifications' && <NotificationsView />}
      {route === 'community' && <CommunityView />}
      {route === 'admin' && <AdminWorkspaceView />}
      {route === 'profile' && <ProfileTesbihView />}
    </Shell>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <GlobalAudioProvider>
        <NuraApp />
      </GlobalAudioProvider>
    </AppStateProvider>
  );
}
