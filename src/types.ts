export type AppRoute =
  | 'home'
  | 'animations'
  | 'academy'
  | 'duas'
  | 'profile'
  | 'quran'
  | 'prophets'
  | 'assistant'
  | 'explore'
  | 'memorize'
  | 'games'
  | 'arabic'
  | 'tajweed'
  | 'history'
  | 'arts'
  | 'calendar'
  | 'ramadan'
  | 'qibla'
  | 'library'
  | 'community'
  | 'admin'
  | 'notifications'
  | 'search';

export type ThemeMode = 'light' | 'dark';

export type FontScale = 0.9 | 1 | 1.12 | 1.24;

export type LearningLevel = 'baslangic' | 'orta' | 'ileri';

export type ProphetNarrativeLevel = 'kisa' | 'detayli' | 'cocuk';

export type ContentStatus = 'taslak' | 'incelemede' | 'onaylandi' | 'yayinda';

export interface DuaItem {
  id: string;
  title: string;
  category: 'namaz-icinde' | 'kisa-sure' | 'oturus' | 'zikir' | 'kunut';
  categoryLabel: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  source: string;
  whereUsed: string;
  mezhepNote?: string;
}

export interface PrayerPose {
  hipX: number;
  hipY: number;
  torsoDeg: number;
  headDeg: number;
  thighFrontDeg: number;
  shinFrontDeg: number;
  footFrontDeg: number;
  thighBackDeg: number;
  shinBackDeg: number;
  footBackDeg: number;
  upperArmFrontDeg: number;
  forearmFrontDeg: number;
  upperArmBackDeg: number;
  forearmBackDeg: number;
  headYaw: number;
  label?: string;
  handState?: 'open-floor' | 'grip-knee' | 'folded' | 'raised' | 'thigh-rest' | 'neutral';
  shahadahFinger?: boolean;
}

export interface TransitionKeyframe {
  t: number;
  pose: PrayerPose;
  caption: string;
}

export interface MotionArrow {
  fromX: number;
  fromY: number;
  ctrlX: number;
  ctrlY: number;
  toX: number;
  toY: number;
  label?: string;
}

export interface PrayerTransition {
  id: string;
  order: number;
  shortTitle: string;
  title: string;
  startName: string;
  endName: string;
  durationMs: number;
  summary: string;
  bodySteps: string[];
  duaId: string;
  extraDuaNote?: string;
  hanefiNote: string;
  mezhepDiff: string;
  alignmentPoints: {
    label: string;
    detail: string;
    phase: 'start' | 'mid' | 'end' | 'all';
  }[];
  hasSelamDial?: boolean;
  keyframes: TransitionKeyframe[];
  arrows: MotionArrow[];
}

export interface SimulatorStep {
  id: string;
  rekat: number;
  transitionId: string;
  title: string;
  instruction: string;
  duaIds: string[];
  note?: string;
  sectionLabel?: string;
}

export interface PrayerSection {
  id: string;
  label: string;
  kind: 'sunnet' | 'farz' | 'vacip' | 'tam';
  rekatCount: number;
  description: string;
  steps: SimulatorStep[];
}

export interface PrayerTypeGuide {
  id: string;
  name: string;
  timeWindow: string;
  category: 'bes-vakit' | 'cemaat-ozel' | 'nafile';
  totalRekat: number;
  breakdown: string;
  summary: string;
  mezhepNote?: string;
  simulatorSteps?: SimulatorStep[];
  sections?: PrayerSection[];
}

export interface AbdestStep {
  order: number;
  title: string;
  type: 'farz' | 'sunnet' | 'niyet' | 'adab';
  description: string;
  count?: string;
  duaArabic?: string;
  duaReading?: string;
  duaMeaning?: string;
  mezhepNote?: string;
}

export interface TesbihItem {
  id: string;
  name: string;
  arabic: string;
  meaning: string;
  defaultTarget: number;
}

export interface TesbihHistoryEntry {
  id: string;
  name: string;
  count: number;
  target: number;
  completedAt: string;
}

export interface QuranBookmark {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  arabicSnippet: string;
  savedAt: string;
}

export interface LibraryCollection {
  id: string;
  name: string;
  description: string;
  items: {
    id: string;
    type: 'dua' | 'ayet' | 'sure' | 'hadis' | 'ders' | 'peygamber';
    title: string;
    subtitle?: string;
    route?: AppRoute;
  }[];
}

export interface QuizHistoryEntry {
  id: string;
  title: string;
  category: string;
  score: number;
  total: number;
  date: string;
}

export interface ReviewScheduleItem {
  id: string;
  type: 'dua' | 'sure' | 'konu' | 'peygamber';
  title: string;
  intervalDays: number;
  nextReviewAt: string;
  lastScore: number;
  difficulty: 'kolay' | 'orta' | 'zor';
}

export interface CommunityPost {
  id: string;
  author: string;
  group: string;
  category: 'basari' | 'soru' | 'hedef';
  title: string;
  body: string;
  createdAt: string;
  likes: number;
  reported?: boolean;
  replies: { id: string; author: string; text: string; createdAt: string }[];
}

export interface AdminManagedItem {
  id: string;
  kind: 'ders' | 'dua' | 'sure' | 'peygamber' | 'kaynak' | 'bildirim';
  title: string;
  source: string;
  status: ContentStatus;
  updatedAt: string;
  note: string;
}

export interface NotificationPrefs {
  prayerTimes: boolean;
  dailyVerse: boolean;
  dailyDua: boolean;
  lessonReminder: boolean;
  memorizeReview: boolean;
  learningGoals: boolean;
  religiousDays: boolean;
  ramadan: boolean;
}

export interface ProphetChapter {
  id: string;
  order: number;
  title: string;
  summary: string;
  paragraphs: string[];
  childParagraphs: string[];
  sourceNote: string;
  reliability: 'kuran' | 'rivayet' | 'karma';
}

export interface ProphetQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: string;
}

export interface ProphetProfile {
  id: string;
  order: number;
  name: string;
  arabicName: string;
  title: string;
  period: string;
  regionId: string;
  regionLabel: string;
  locationCertainty: 'kesin' | 'yaklasik' | 'tartismali';
  society: string;
  lineage?: string;
  mission: string;
  shortSummary: string;
  childSummary: string;
  detailedOverview: string;
  keyEvents: string[];
  trials: string[];
  characterLessons: string[];
  quranReferences: string[];
  sources: string[];
  reliabilityNote: string;
  chapters: ProphetChapter[];
  quiz: ProphetQuizQuestion[];
}

export interface GlobalAudioTrack {
  id: string;
  kind: 'prophet' | 'quran' | 'dua';
  title: string;
  subtitle: string;
  url: string;
  cacheKey?: string;
  prophetId?: string;
  chapterId?: string;
  durationHintSec?: number;
}

export interface PersistedState {
  theme: ThemeMode;
  fontScale: FontScale;
  selectedCityId: string;
  completedTransitions: string[];
  completedSimulators: string[];
  memorizedDuas: string[];
  favoriteDuas: string[];
  lastTransitionId: string;
  showGhosts: boolean;
  showGuides: boolean;
  showArrows: boolean;
  activeTesbihId: string;
  tesbihCount: number;
  tesbihTarget: number;
  tesbihVibrate: boolean;
  tesbihHistory: TesbihHistoryEntry[];
  dailyGoalAnimations: number;
  // v2 additions (all backward-compatible via defaults)
  userName: string;
  userBio: string;
  learningLevel: LearningLevel;
  interests: string[];
  weeklyGoalLessons: number;
  dailyGoalMinutes: number;
  privacyPublicProgress: boolean;
  prayerCalcMethod: 'diyanet' | 'mwl' | 'egypt';
  customTesbihs: TesbihItem[];
  tesbihSound: boolean;
  dailyDhikrGoal: number;
  lastQuranSurah: number;
  lastQuranAyah: number;
  quranBookmarks: QuranBookmark[];
  favoriteAyahs: string[];
  ayahNotes: Record<string, string>;
  quranArabicScale: number;
  quranLineHeight: number;
  quranShowMeal: boolean;
  quranNightMode: boolean;
  quranAudioRate: number;
  quranReadHistory: { surahNumber: number; surahName: string; readAt: string }[];
  prophetNarrativeLevel: ProphetNarrativeLevel;
  completedProphetChapters: string[];
  favoriteProphets: string[];
  prophetPositions: Record<string, number>;
  prophetLastPlayed?: { prophetId: string; chapterId: string; chapterTitle: string; prophetName: string; updatedAt: string };
  prophetQuizScores: Record<string, { score: number; total: number }>;
  reviewSchedule: ReviewScheduleItem[];
  memorizeLists: { id: string; name: string; itemIds: string[] }[];
  favoriteHadiths: string[];
  savedLessons: string[];
  libraryCollections: LibraryCollection[];
  recentItems: { id: string; title: string; route: AppRoute; visitedAt: string }[];
  quizHistory: QuizHistoryEntry[];
  totalGamePoints: number;
  completedGames: string[];
  dailyQuizDate: string;
  dailyQuizScore: number;
  completedArabicLetters: string[];
  completedTajweedLessons: string[];
  ramadanChecklist: Record<string, boolean>;
  ramadanDailyGoal: string;
  calendarReminders: string[];
  recentSearches: string[];
  notifications: NotificationPrefs;
  communityPosts: CommunityPost[];
  blockedUsers: string[];
  adminItems: AdminManagedItem[];
  weeklyActivityLog: Record<string, number>;
  lastActiveSection: AppRoute;
}
