import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AdminManagedItem,
  AppRoute,
  CommunityPost,
  ContentStatus,
  FontScale,
  LearningLevel,
  LibraryCollection,
  NotificationPrefs,
  PersistedState,
  ProphetNarrativeLevel,
  QuranBookmark,
  QuizHistoryEntry,
  TesbihItem,
  ThemeMode,
} from '../types';

const STORAGE_KEY = 'nura_local_state_v1';

const INITIAL_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'cp-1',
    author: 'Zeynep K.',
    group: 'Namaz Öğrenme Grubu',
    category: 'basari',
    title: 'Sabah namazı simülatörünü tamamladım',
    body: '3D animasyonlarla rükû ve secde geçişlerini çalışmak çok faydalı oldu. Şimdi kısa surelerin ezberine geçiyorum.',
    createdAt: '2026-12-20T09:15:00.000Z',
    likes: 12,
    replies: [
      { id: 'r-1', author: 'Mehmet A.', text: 'Allah kabul etsin, adım adım devam etmek en güzeli.', createdAt: '2026-12-20T10:02:00.000Z' },
    ],
  },
  {
    id: 'cp-2',
    author: 'Ömer F.',
    group: 'Kur’an ve Meal Okuma',
    category: 'hedef',
    title: 'Haftalık hedef: Yûsuf Suresi ilk 20 ayet',
    body: 'Hem Kur’an Merkezinden meal okuyup hem Peygamberler Akademisinden bölüm dinleyerek ilerlemeyi planlıyorum.',
    createdAt: '2026-12-21T16:30:00.000Z',
    likes: 8,
    replies: [],
  },
];

const INITIAL_ADMIN_ITEMS: AdminManagedItem[] = [
  { id: 'ad-1', kind: 'peygamber', title: 'Hz. Yusuf — 7 Bölümlü Kıssa', source: 'Yûsuf Suresi (Diyanet Meali)', status: 'yayinda', updatedAt: '2026-12-22', note: 'Tüm bölümler Kur’an metniyle eşleştirildi.' },
  { id: 'ad-2', kind: 'ders', title: '3D Rükû ve Secde Geçişleri', source: 'Hanefi İlmihali & Sahih Sünnet', status: 'yayinda', updatedAt: '2026-12-22', note: 'Mezhep notları eklendi.' },
  { id: 'ad-3', kind: 'kaynak', title: 'Tecvid — İhfa Dinleme Alıştırması', source: 'Klasik Tecvid Kaynakları', status: 'incelemede', updatedAt: '2026-12-21', note: 'Uzman okuyucu kaydı için kontrol bekliyor.' },
  { id: 'ad-4', kind: 'bildirim', title: 'Ramazan Hazırlık Duyurusu', source: 'İçerik Ekibi', status: 'taslak', updatedAt: '2026-12-22', note: 'Hicri takvim teyidi sonrası yayınlanacak.' },
];

const DEFAULT_NOTIFICATIONS: NotificationPrefs = {
  prayerTimes: true,
  dailyVerse: true,
  dailyDua: false,
  lessonReminder: true,
  memorizeReview: true,
  learningGoals: true,
  religiousDays: true,
  ramadan: true,
};

const DEFAULT_STATE: PersistedState = {
  theme: 'light',
  fontScale: 1,
  selectedCityId: 'istanbul',
  completedTransitions: [],
  completedSimulators: [],
  memorizedDuas: [],
  favoriteDuas: [],
  lastTransitionId: 'kiyam-ruku',
  showGhosts: true,
  showGuides: true,
  showArrows: true,
  activeTesbihId: 'subhanallah',
  tesbihCount: 0,
  tesbihTarget: 33,
  tesbihVibrate: true,
  tesbihHistory: [],
  dailyGoalAnimations: 3,
  userName: 'Misafir Öğrenci',
  userBio: 'İslam’ı güvenilir kaynaklarla adım adım öğreniyorum.',
  learningLevel: 'baslangic',
  interests: ['namaz', 'kuran', 'peygamberler'],
  weeklyGoalLessons: 5,
  dailyGoalMinutes: 15,
  privacyPublicProgress: false,
  prayerCalcMethod: 'diyanet',
  customTesbihs: [],
  tesbihSound: false,
  dailyDhikrGoal: 99,
  lastQuranSurah: 1,
  lastQuranAyah: 1,
  quranBookmarks: [],
  favoriteAyahs: [],
  ayahNotes: {},
  quranArabicScale: 1.85,
  quranLineHeight: 2.25,
  quranShowMeal: true,
  quranNightMode: false,
  quranAudioRate: 1,
  quranReadHistory: [],
  prophetNarrativeLevel: 'detayli',
  completedProphetChapters: [],
  favoriteProphets: [],
  prophetPositions: {},
  prophetQuizScores: {},
  reviewSchedule: [],
  memorizeLists: [
    { id: 'ml-1', name: 'Namaz Duaları Başlangıç', itemIds: ['subhaneke', 'ettehiyyatu', 'salli', 'barik'] },
  ],
  favoriteHadiths: [],
  savedLessons: [],
  libraryCollections: [
    { id: 'col-1', name: 'Ezberleyeceğim Dualar', description: 'Namaz içinde düzenli okunan temel dualar.', items: [] },
    { id: 'col-2', name: 'Tekrar Edeceğim Dersler', description: 'Zorlandığım veya tekrar bakmak istediğim konular.', items: [] },
  ],
  recentItems: [],
  quizHistory: [],
  totalGamePoints: 0,
  completedGames: [],
  dailyQuizDate: '',
  dailyQuizScore: 0,
  completedArabicLetters: [],
  completedTajweedLessons: [],
  ramadanChecklist: {},
  ramadanDailyGoal: 'Her gün 1 sayfa meal okuyup 1 iyilik yapmak.',
  calendarReminders: ['kadir', 'ramazan-baslangic'],
  recentSearches: [],
  notifications: DEFAULT_NOTIFICATIONS,
  communityPosts: INITIAL_COMMUNITY_POSTS,
  blockedUsers: [],
  adminItems: INITIAL_ADMIN_ITEMS,
  weeklyActivityLog: {},
  lastActiveSection: 'home',
};

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      return { ...DEFAULT_STATE, theme: prefersDark ? 'dark' : 'light' };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      notifications: { ...DEFAULT_NOTIFICATIONS, ...(parsed.notifications ?? {}) },
      ayahNotes: parsed.ayahNotes ?? {},
      prophetPositions: parsed.prophetPositions ?? {},
      prophetQuizScores: parsed.prophetQuizScores ?? {},
      ramadanChecklist: parsed.ramadanChecklist ?? {},
      weeklyActivityLog: parsed.weeklyActivityLog ?? {},
      communityPosts: Array.isArray(parsed.communityPosts) ? parsed.communityPosts : INITIAL_COMMUNITY_POSTS,
      adminItems: Array.isArray(parsed.adminItems) ? parsed.adminItems : INITIAL_ADMIN_ITEMS,
      libraryCollections: Array.isArray(parsed.libraryCollections)
        ? parsed.libraryCollections
        : DEFAULT_STATE.libraryCollections,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface AppStateContextValue {
  state: PersistedState;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setFontScale: (scale: FontScale) => void;
  setSelectedCityId: (cityId: string) => void;
  setLastTransitionId: (id: string) => void;
  toggleTransitionCompleted: (id: string) => void;
  markSimulatorCompleted: (prayerId: string) => void;
  toggleDuaMemorized: (id: string) => void;
  toggleDuaFavorite: (id: string) => void;
  setShowGhosts: (v: boolean) => void;
  setShowGuides: (v: boolean) => void;
  setShowArrows: (v: boolean) => void;
  setActiveTesbih: (id: string, defaultTarget: number) => void;
  incrementTesbih: (name: string) => void;
  resetTesbihCount: () => void;
  setTesbihTarget: (target: number) => void;
  setTesbihVibrate: (v: boolean) => void;
  setTesbihSound: (v: boolean) => void;
  addCustomTesbih: (item: Omit<TesbihItem, 'id'>) => void;
  setDailyDhikrGoal: (goal: number) => void;
  setDailyGoalAnimations: (goal: number) => void;
  // v2 actions
  updateProfile: (patch: Partial<Pick<PersistedState, 'userName' | 'userBio' | 'learningLevel' | 'interests' | 'weeklyGoalLessons' | 'dailyGoalMinutes' | 'privacyPublicProgress' | 'prayerCalcMethod'>>) => void;
  recordActivity: (route?: AppRoute, title?: string) => void;
  updateQuranReading: (surahNumber: number, ayahNumber: number, surahName: string) => void;
  toggleQuranBookmark: (bm: QuranBookmark) => void;
  toggleFavoriteAyah: (key: string) => void;
  setAyahNote: (key: string, note: string) => void;
  updateQuranPrefs: (patch: Partial<Pick<PersistedState, 'quranArabicScale' | 'quranLineHeight' | 'quranShowMeal' | 'quranNightMode' | 'quranAudioRate'>>) => void;
  setProphetNarrativeLevel: (level: ProphetNarrativeLevel) => void;
  toggleProphetChapterCompleted: (chapterId: string) => void;
  toggleFavoriteProphet: (prophetId: string) => void;
  saveProphetPosition: (chapterId: string, sec: number, meta?: { prophetId: string; chapterTitle: string; prophetName: string }) => void;
  saveProphetQuizScore: (prophetId: string, score: number, total: number) => void;
  scheduleReviewItem: (item: { id: string; type: 'dua' | 'sure' | 'konu' | 'peygamber'; title: string; difficulty: 'kolay' | 'orta' | 'zor'; score: number }) => void;
  addMemorizeList: (name: string, itemIds: string[]) => void;
  toggleFavoriteHadith: (id: string) => void;
  toggleSavedLesson: (id: string) => void;
  addLibraryCollection: (name: string, description: string) => void;
  addItemToCollection: (collectionId: string, item: LibraryCollection['items'][number]) => void;
  removeItemFromCollection: (collectionId: string, itemId: string) => void;
  recordQuizResult: (entry: Omit<QuizHistoryEntry, 'id' | 'date'>, pointsEarned: number, gameId?: string) => void;
  toggleArabicLetterCompleted: (letterId: string) => void;
  toggleTajweedLessonCompleted: (lessonId: string) => void;
  toggleRamadanCheck: (id: string) => void;
  setRamadanDailyGoal: (goal: string) => void;
  toggleCalendarReminder: (id: string) => void;
  addRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;
  setNotificationPref: (key: keyof NotificationPrefs, value: boolean) => void;
  addCommunityPost: (post: Omit<CommunityPost, 'id' | 'createdAt' | 'likes' | 'replies'>) => void;
  likeCommunityPost: (id: string) => void;
  replyCommunityPost: (postId: string, author: string, text: string) => void;
  reportCommunityPost: (postId: string) => void;
  blockCommunityUser: (userName: string) => void;
  upsertAdminItem: (item: Omit<AdminManagedItem, 'id' | 'updatedAt'> & { id?: string }) => void;
  updateAdminItemStatus: (id: string, status: ContentStatus) => void;
  deleteAdminItem: (id: string) => void;
  setLearningLevel: (level: LearningLevel) => void;
  exportDataJson: () => string;
  resetAllData: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--app-font-scale', String(state.fontScale));
  }, [state.fontScale]);

  const bumpTodayLog = (log: Record<string, number>): Record<string, number> => {
    const key = todayKey();
    return { ...log, [key]: (log[key] ?? 0) + 1 };
  };

  const setTheme = useCallback((theme: ThemeMode) => setState((s) => ({ ...s, theme })), []);
  const toggleTheme = useCallback(() => setState((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' })), []);
  const setFontScale = useCallback((fontScale: FontScale) => setState((s) => ({ ...s, fontScale })), []);
  const setSelectedCityId = useCallback((selectedCityId: string) => setState((s) => ({ ...s, selectedCityId })), []);
  const setLastTransitionId = useCallback((lastTransitionId: string) => setState((s) => ({ ...s, lastTransitionId, lastActiveSection: 'animations' })), []);

  const toggleTransitionCompleted = useCallback((id: string) => {
    setState((s) => {
      const exists = s.completedTransitions.includes(id);
      return {
        ...s,
        completedTransitions: exists ? s.completedTransitions.filter((i) => i !== id) : [...s.completedTransitions, id],
        weeklyActivityLog: exists ? s.weeklyActivityLog : bumpTodayLog(s.weeklyActivityLog),
      };
    });
  }, []);

  const markSimulatorCompleted = useCallback((prayerId: string) => {
    setState((s) => ({
      ...s,
      completedSimulators: s.completedSimulators.includes(prayerId) ? s.completedSimulators : [...s.completedSimulators, prayerId],
      weeklyActivityLog: bumpTodayLog(s.weeklyActivityLog),
    }));
  }, []);

  const toggleDuaMemorized = useCallback((id: string) => {
    setState((s) => {
      const exists = s.memorizedDuas.includes(id);
      return {
        ...s,
        memorizedDuas: exists ? s.memorizedDuas.filter((i) => i !== id) : [...s.memorizedDuas, id],
        weeklyActivityLog: exists ? s.weeklyActivityLog : bumpTodayLog(s.weeklyActivityLog),
      };
    });
  }, []);

  const toggleDuaFavorite = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      favoriteDuas: s.favoriteDuas.includes(id) ? s.favoriteDuas.filter((i) => i !== id) : [...s.favoriteDuas, id],
    }));
  }, []);

  const setShowGhosts = useCallback((showGhosts: boolean) => setState((s) => ({ ...s, showGhosts })), []);
  const setShowGuides = useCallback((showGuides: boolean) => setState((s) => ({ ...s, showGuides })), []);
  const setShowArrows = useCallback((showArrows: boolean) => setState((s) => ({ ...s, showArrows })), []);
  const setActiveTesbih = useCallback((activeTesbihId: string, defaultTarget: number) => setState((s) => ({ ...s, activeTesbihId, tesbihCount: 0, tesbihTarget: defaultTarget })), []);

  const incrementTesbih = useCallback((name: string) => {
    setState((s) => {
      const nextCount = s.tesbihCount + 1;
      if (s.tesbihVibrate && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(nextCount === s.tesbihTarget ? [40, 30, 60] : 18);
        } catch {
          // Ignore
        }
      }
      if (s.tesbihSound && typeof window !== 'undefined' && 'AudioContext' in window) {
        try {
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.value = nextCount === s.tesbihTarget ? 660 : 420;
          gain.gain.setValueAtTime(0.03, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.09);
        } catch {
          // Ignore audio context restriction
        }
      }
      const reachedTarget = nextCount === s.tesbihTarget;
      const history = reachedTarget
        ? [{ id: `${Date.now()}`, name, count: nextCount, target: s.tesbihTarget, completedAt: new Date().toISOString() }, ...s.tesbihHistory].slice(0, 50)
        : s.tesbihHistory;
      return {
        ...s,
        tesbihCount: nextCount,
        tesbihHistory: history,
        weeklyActivityLog: reachedTarget ? bumpTodayLog(s.weeklyActivityLog) : s.weeklyActivityLog,
      };
    });
  }, []);

  const resetTesbihCount = useCallback(() => setState((s) => ({ ...s, tesbihCount: 0 })), []);
  const setTesbihTarget = useCallback((t: number) => setState((s) => ({ ...s, tesbihTarget: Math.max(1, Math.min(9999, Math.floor(t) || 33)) })), []);
  const setTesbihVibrate = useCallback((tesbihVibrate: boolean) => setState((s) => ({ ...s, tesbihVibrate })), []);
  const setTesbihSound = useCallback((tesbihSound: boolean) => setState((s) => ({ ...s, tesbihSound })), []);
  const addCustomTesbih = useCallback((item: Omit<TesbihItem, 'id'>) => {
    setState((s) => ({
      ...s,
      customTesbihs: [{ ...item, id: `custom-${Date.now()}` }, ...s.customTesbihs].slice(0, 20),
    }));
  }, []);
  const setDailyDhikrGoal = useCallback((g: number) => setState((s) => ({ ...s, dailyDhikrGoal: Math.max(10, Math.min(9999, Math.floor(g) || 99)) })), []);
  const setDailyGoalAnimations = useCallback((goal: number) => setState((s) => ({ ...s, dailyGoalAnimations: Math.max(1, Math.min(8, Math.floor(goal) || 3)) })), []);

  const updateProfile = useCallback((patch: Partial<Pick<PersistedState, 'userName' | 'userBio' | 'learningLevel' | 'interests' | 'weeklyGoalLessons' | 'dailyGoalMinutes' | 'privacyPublicProgress' | 'prayerCalcMethod'>>) => {
    setState((s) => ({ ...s, ...patch }));
  }, []);

  const setLearningLevel = useCallback((learningLevel: LearningLevel) => setState((s) => ({ ...s, learningLevel })), []);

  const recordActivity = useCallback((route?: AppRoute, title?: string) => {
    setState((s) => {
      const next: PersistedState = { ...s, lastActiveSection: route ?? s.lastActiveSection };
      if (route && title) {
        const filtered = s.recentItems.filter((i) => !(i.route === route && i.title === title));
        next.recentItems = [{ id: `${Date.now()}`, title, route, visitedAt: new Date().toISOString() }, ...filtered].slice(0, 12);
      }
      return next;
    });
  }, []);

  const updateQuranReading = useCallback((surahNumber: number, ayahNumber: number, surahName: string) => {
    setState((s) => {
      const historyFiltered = s.quranReadHistory.filter((h) => h.surahNumber !== surahNumber);
      return {
        ...s,
        lastQuranSurah: surahNumber,
        lastQuranAyah: ayahNumber,
        lastActiveSection: 'quran',
        quranReadHistory: [{ surahNumber, surahName, readAt: new Date().toISOString() }, ...historyFiltered].slice(0, 20),
        weeklyActivityLog: bumpTodayLog(s.weeklyActivityLog),
      };
    });
  }, []);

  const toggleQuranBookmark = useCallback((bm: QuranBookmark) => {
    setState((s) => {
      const exists = s.quranBookmarks.some((b) => b.surahNumber === bm.surahNumber && b.ayahNumber === bm.ayahNumber);
      return {
        ...s,
        quranBookmarks: exists
          ? s.quranBookmarks.filter((b) => !(b.surahNumber === bm.surahNumber && b.ayahNumber === bm.ayahNumber))
          : [bm, ...s.quranBookmarks].slice(0, 50),
      };
    });
  }, []);

  const toggleFavoriteAyah = useCallback((key: string) => {
    setState((s) => ({
      ...s,
      favoriteAyahs: s.favoriteAyahs.includes(key) ? s.favoriteAyahs.filter((k) => k !== key) : [key, ...s.favoriteAyahs],
    }));
  }, []);

  const setAyahNote = useCallback((key: string, note: string) => {
    setState((s) => {
      const next = { ...s.ayahNotes };
      if (!note.trim()) delete next[key];
      else next[key] = note.trim();
      return { ...s, ayahNotes: next };
    });
  }, []);

  const updateQuranPrefs = useCallback((patch: Partial<Pick<PersistedState, 'quranArabicScale' | 'quranLineHeight' | 'quranShowMeal' | 'quranNightMode' | 'quranAudioRate'>>) => {
    setState((s) => ({ ...s, ...patch }));
  }, []);

  const setProphetNarrativeLevel = useCallback((prophetNarrativeLevel: ProphetNarrativeLevel) => setState((s) => ({ ...s, prophetNarrativeLevel })), []);

  const toggleProphetChapterCompleted = useCallback((chapterId: string) => {
    setState((s) => {
      const exists = s.completedProphetChapters.includes(chapterId);
      return {
        ...s,
        completedProphetChapters: exists ? s.completedProphetChapters.filter((i) => i !== chapterId) : [...s.completedProphetChapters, chapterId],
        weeklyActivityLog: exists ? s.weeklyActivityLog : bumpTodayLog(s.weeklyActivityLog),
      };
    });
  }, []);

  const toggleFavoriteProphet = useCallback((prophetId: string) => {
    setState((s) => ({
      ...s,
      favoriteProphets: s.favoriteProphets.includes(prophetId) ? s.favoriteProphets.filter((i) => i !== prophetId) : [...s.favoriteProphets, prophetId],
    }));
  }, []);

  const saveProphetPosition = useCallback((chapterId: string, sec: number, meta?: { prophetId: string; chapterTitle: string; prophetName: string }) => {
    setState((s) => ({
      ...s,
      prophetPositions: { ...s.prophetPositions, [chapterId]: Math.max(0, Math.floor(sec)) },
      ...(meta ? { prophetLastPlayed: { ...meta, chapterId, updatedAt: new Date().toISOString() }, lastActiveSection: 'prophets' as AppRoute } : {}),
    }));
  }, []);

  const saveProphetQuizScore = useCallback((prophetId: string, score: number, total: number) => {
    setState((s) => ({
      ...s,
      prophetQuizScores: { ...s.prophetQuizScores, [prophetId]: { score, total } },
      totalGamePoints: s.totalGamePoints + score * 10,
      weeklyActivityLog: bumpTodayLog(s.weeklyActivityLog),
    }));
  }, []);

  const scheduleReviewItem = useCallback((item: { id: string; type: 'dua' | 'sure' | 'konu' | 'peygamber'; title: string; difficulty: 'kolay' | 'orta' | 'zor'; score: number }) => {
    const intervalDays = item.difficulty === 'zor' ? 1 : item.difficulty === 'orta' ? 3 : 7;
    const nextDate = new Date(Date.now() + intervalDays * 86400000).toISOString();
    setState((s) => {
      const rest = s.reviewSchedule.filter((r) => r.id !== item.id);
      return {
        ...s,
        reviewSchedule: [{ ...item, intervalDays, nextReviewAt: nextDate, lastScore: item.score }, ...rest].slice(0, 40),
      };
    });
  }, []);

  const addMemorizeList = useCallback((name: string, itemIds: string[]) => {
    setState((s) => ({
      ...s,
      memorizeLists: [{ id: `ml-${Date.now()}`, name: name.trim(), itemIds }, ...s.memorizeLists].slice(0, 20),
    }));
  }, []);

  const toggleFavoriteHadith = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      favoriteHadiths: s.favoriteHadiths.includes(id) ? s.favoriteHadiths.filter((i) => i !== id) : [...s.favoriteHadiths, id],
    }));
  }, []);

  const toggleSavedLesson = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      savedLessons: s.savedLessons.includes(id) ? s.savedLessons.filter((i) => i !== id) : [...s.savedLessons, id],
    }));
  }, []);

  const addLibraryCollection = useCallback((name: string, description: string) => {
    setState((s) => ({
      ...s,
      libraryCollections: [{ id: `col-${Date.now()}`, name: name.trim(), description: description.trim(), items: [] }, ...s.libraryCollections].slice(0, 20),
    }));
  }, []);

  const addItemToCollection = useCallback((collectionId: string, item: LibraryCollection['items'][number]) => {
    setState((s) => ({
      ...s,
      libraryCollections: s.libraryCollections.map((c) =>
        c.id === collectionId && !c.items.some((x) => x.id === item.id && x.type === item.type)
          ? { ...c, items: [item, ...c.items] }
          : c
      ),
    }));
  }, []);

  const removeItemFromCollection = useCallback((collectionId: string, itemId: string) => {
    setState((s) => ({
      ...s,
      libraryCollections: s.libraryCollections.map((c) =>
        c.id === collectionId ? { ...c, items: c.items.filter((x) => x.id !== itemId) } : c
      ),
    }));
  }, []);

  const recordQuizResult = useCallback((entry: Omit<QuizHistoryEntry, 'id' | 'date'>, pointsEarned: number, gameId?: string) => {
    const today = todayKey();
    setState((s) => ({
      ...s,
      quizHistory: [{ ...entry, id: `qz-${Date.now()}`, date: new Date().toISOString() }, ...s.quizHistory].slice(0, 40),
      totalGamePoints: s.totalGamePoints + pointsEarned,
      completedGames: gameId && !s.completedGames.includes(gameId) ? [...s.completedGames, gameId] : s.completedGames,
      ...(gameId === 'daily5' ? { dailyQuizDate: today, dailyQuizScore: entry.score } : {}),
      weeklyActivityLog: bumpTodayLog(s.weeklyActivityLog),
    }));
  }, []);

  const toggleArabicLetterCompleted = useCallback((letterId: string) => {
    setState((s) => ({
      ...s,
      completedArabicLetters: s.completedArabicLetters.includes(letterId) ? s.completedArabicLetters.filter((i) => i !== letterId) : [...s.completedArabicLetters, letterId],
      weeklyActivityLog: bumpTodayLog(s.weeklyActivityLog),
    }));
  }, []);

  const toggleTajweedLessonCompleted = useCallback((lessonId: string) => {
    setState((s) => ({
      ...s,
      completedTajweedLessons: s.completedTajweedLessons.includes(lessonId) ? s.completedTajweedLessons.filter((i) => i !== lessonId) : [...s.completedTajweedLessons, lessonId],
      weeklyActivityLog: bumpTodayLog(s.weeklyActivityLog),
    }));
  }, []);

  const toggleRamadanCheck = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      ramadanChecklist: { ...s.ramadanChecklist, [id]: !s.ramadanChecklist[id] },
      weeklyActivityLog: bumpTodayLog(s.weeklyActivityLog),
    }));
  }, []);

  const setRamadanDailyGoal = useCallback((ramadanDailyGoal: string) => setState((s) => ({ ...s, ramadanDailyGoal })), []);

  const toggleCalendarReminder = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      calendarReminders: s.calendarReminders.includes(id) ? s.calendarReminders.filter((i) => i !== id) : [...s.calendarReminders, id],
    }));
  }, []);

  const addRecentSearch = useCallback((q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setState((s) => ({
      ...s,
      recentSearches: [clean, ...s.recentSearches.filter((x) => x !== clean)].slice(0, 10),
    }));
  }, []);

  const clearRecentSearches = useCallback(() => setState((s) => ({ ...s, recentSearches: [] })), []);

  const setNotificationPref = useCallback((key: keyof NotificationPrefs, value: boolean) => {
    setState((s) => ({ ...s, notifications: { ...s.notifications, [key]: value } }));
  }, []);

  const addCommunityPost = useCallback((post: Omit<CommunityPost, 'id' | 'createdAt' | 'likes' | 'replies'>) => {
    setState((s) => ({
      ...s,
      communityPosts: [{ ...post, id: `cp-${Date.now()}`, createdAt: new Date().toISOString(), likes: 0, replies: [] }, ...s.communityPosts].slice(0, 50),
    }));
  }, []);

  const likeCommunityPost = useCallback((id: string) => {
    setState((s) => ({ ...s, communityPosts: s.communityPosts.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p)) }));
  }, []);

  const replyCommunityPost = useCallback((postId: string, author: string, text: string) => {
    if (!text.trim()) return;
    setState((s) => ({
      ...s,
      communityPosts: s.communityPosts.map((p) =>
        p.id === postId
          ? { ...p, replies: [...p.replies, { id: `rp-${Date.now()}`, author, text: text.trim(), createdAt: new Date().toISOString() }] }
          : p
      ),
    }));
  }, []);

  const reportCommunityPost = useCallback((postId: string) => {
    setState((s) => ({ ...s, communityPosts: s.communityPosts.map((p) => (p.id === postId ? { ...p, reported: true } : p)) }));
  }, []);

  const blockCommunityUser = useCallback((userName: string) => {
    setState((s) => ({ ...s, blockedUsers: s.blockedUsers.includes(userName) ? s.blockedUsers : [...s.blockedUsers, userName] }));
  }, []);

  const upsertAdminItem = useCallback((item: Omit<AdminManagedItem, 'id' | 'updatedAt'> & { id?: string }) => {
    const updatedAt = todayKey();
    setState((s) => {
      if (item.id) {
        return {
          ...s,
          adminItems: s.adminItems.map((a) => (a.id === item.id ? { ...a, ...item, id: a.id, updatedAt } : a)),
        };
      }
      return {
        ...s,
        adminItems: [{ ...item, id: `ad-${Date.now()}`, updatedAt }, ...s.adminItems],
      };
    });
  }, []);

  const updateAdminItemStatus = useCallback((id: string, status: ContentStatus) => {
    setState((s) => ({
      ...s,
      adminItems: s.adminItems.map((a) => (a.id === id ? { ...a, status, updatedAt: todayKey() } : a)),
    }));
  }, []);

  const deleteAdminItem = useCallback((id: string) => {
    setState((s) => ({ ...s, adminItems: s.adminItems.filter((a) => a.id !== id) }));
  }, []);

  const exportDataJson = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const resetAllData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setState({ ...DEFAULT_STATE, theme: state.theme });
  }, [state.theme]);

  return (
    <AppStateContext.Provider
      value={{
        state,
        setTheme,
        toggleTheme,
        setFontScale,
        setSelectedCityId,
        setLastTransitionId,
        toggleTransitionCompleted,
        markSimulatorCompleted,
        toggleDuaMemorized,
        toggleDuaFavorite,
        setShowGhosts,
        setShowGuides,
        setShowArrows,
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
        recordActivity,
        updateQuranReading,
        toggleQuranBookmark,
        toggleFavoriteAyah,
        setAyahNote,
        updateQuranPrefs,
        setProphetNarrativeLevel,
        toggleProphetChapterCompleted,
        toggleFavoriteProphet,
        saveProphetPosition,
        saveProphetQuizScore,
        scheduleReviewItem,
        addMemorizeList,
        toggleFavoriteHadith,
        toggleSavedLesson,
        addLibraryCollection,
        addItemToCollection,
        removeItemFromCollection,
        recordQuizResult,
        toggleArabicLetterCompleted,
        toggleTajweedLessonCompleted,
        toggleRamadanCheck,
        setRamadanDailyGoal,
        toggleCalendarReminder,
        addRecentSearch,
        clearRecentSearches,
        setNotificationPref,
        addCommunityPost,
        likeCommunityPost,
        replyCommunityPost,
        reportCommunityPost,
        blockCommunityUser,
        upsertAdminItem,
        updateAdminItemStatus,
        deleteAdminItem,
        setLearningLevel,
        exportDataJson,
        resetAllData,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
