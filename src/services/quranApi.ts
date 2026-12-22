// Verified open AlQuran Cloud API client with offline localStorage caching
const BASE_URL = 'https://api.alquran.cloud/v1';
const SURAH_LIST_CACHE_KEY = 'nura_quran_surah_list_v1';
const SURAH_CACHE_PREFIX = 'nura_quran_surah_';

export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface AyahDetail {
  number: number; // global ayah number (1..6236)
  numberInSurah: number;
  juz: number;
  page: number;
  arabic: string;
  meal: string;
  audioUrl: string;
  sajda?: boolean;
}

export interface FullSurahData {
  summary: SurahSummary;
  ayahs: AyahDetail[];
  sourceNote: string;
  fetchedAt: string;
}

export interface QuranSearchHit {
  surahNumber: number;
  surahName: string;
  ayahNumberInSurah: number;
  text: string;
}

// Turkish display names for all 114 surahs so the interface reads naturally in Turkish
export const TURKISH_SURAH_NAMES: Record<number, string> = {
  1: 'Fâtiha', 2: 'Bakara', 3: 'Âl-i İmrân', 4: 'Nisâ', 5: 'Mâide', 6: 'En‘âm', 7: 'A‘râf',
  8: 'Enfâl', 9: 'Tevbe', 10: 'Yûnus', 11: 'Hûd', 12: 'Yûsuf', 13: 'Ra‘d', 14: 'İbrâhîm',
  15: 'Hicr', 16: 'Nahl', 17: 'İsrâ', 18: 'Kehf', 19: 'Meryem', 20: 'Tâhâ', 21: 'Enbiyâ',
  22: 'Hac', 23: 'Mü’minûn', 24: 'Nûr', 25: 'Furkân', 26: 'Şuarâ', 27: 'Neml', 28: 'Kasas',
  29: 'Ankebût', 30: 'Rûm', 31: 'Lokmân', 32: 'Secde', 33: 'Ahzâb', 34: 'Sebe’', 35: 'Fâtır',
  36: 'Yâsîn', 37: 'Sâffât', 38: 'Sâd', 39: 'Zümer', 40: 'Mü’min', 41: 'Fussilet', 42: 'Şûrâ',
  43: 'Zuhruf', 44: 'Duhân', 45: 'Câsiye', 46: 'Ahkâf', 47: 'Muhammed', 48: 'Fetih', 49: 'Hucurât',
  50: 'Kâf', 51: 'Zâriyât', 52: 'Tûr', 53: 'Necm', 54: 'Kamer', 55: 'Rahmân', 56: 'Vâkıa',
  57: 'Hadîd', 58: 'Mücâdele', 59: 'Haşr', 60: 'Mümtehine', 61: 'Saf', 62: 'Cuma', 63: 'Münâfikûn',
  64: 'Tegâbün', 65: 'Talâk', 66: 'Tahrîm', 67: 'Mülk', 68: 'Kalem', 69: 'Hâkka', 70: 'Meâric',
  71: 'Nûh', 72: 'Cin', 73: 'Müzzemmil', 74: 'Müddessir', 75: 'Kıyâmet', 76: 'İnsân', 77: 'Mürselât',
  78: 'Nebe’', 79: 'Nâziât', 80: 'Abese', 81: 'Tekvîr', 82: 'İnfitâr', 83: 'Mutaffifîn', 84: 'İnşikâk',
  85: 'Burûc', 86: 'Târık', 87: 'A‘lâ', 88: 'Gâşiye', 89: 'Fecr', 90: 'Beled', 91: 'Şems',
  92: 'Leyl', 93: 'Duhâ', 94: 'İnşirâh', 95: 'Tîn', 96: 'Alak', 97: 'Kadir', 98: 'Beyyine',
  99: 'Zilzâl', 100: 'Âdiyât', 101: 'Kâria', 102: 'Tekâsür', 103: 'Asr', 104: 'Hümeze', 105: 'Fîl',
  106: 'Kureyş', 107: 'Mâûn', 108: 'Kevser', 109: 'Kâfirûn', 110: 'Nasr', 111: 'Tebbet', 112: 'İhlâs',
  113: 'Felak', 114: 'Nâs',
};

export function getTurkishSurahName(num: number, fallback?: string): string {
  return TURKISH_SURAH_NAMES[num] || fallback || `${num}. Sure`;
}

// First surah number mapped approximately to each of the 30 juz for fast navigation
export const JUZ_START_MAP: Array<{ juz: number; surah: number; ayah: number; label: string }> = [
  { juz: 1, surah: 1, ayah: 1, label: 'Fâtiha 1' },
  { juz: 2, surah: 2, ayah: 142, label: 'Bakara 142' },
  { juz: 3, surah: 2, ayah: 253, label: 'Bakara 253' },
  { juz: 4, surah: 3, ayah: 93, label: 'Âl-i İmrân 93' },
  { juz: 5, surah: 4, ayah: 24, label: 'Nisâ 24' },
  { juz: 6, surah: 4, ayah: 148, label: 'Nisâ 148' },
  { juz: 7, surah: 5, ayah: 82, label: 'Mâide 82' },
  { juz: 8, surah: 6, ayah: 111, label: 'En‘âm 111' },
  { juz: 9, surah: 7, ayah: 88, label: 'A‘râf 88' },
  { juz: 10, surah: 8, ayah: 41, label: 'Enfâl 41' },
  { juz: 11, surah: 9, ayah: 93, label: 'Tevbe 93' },
  { juz: 12, surah: 11, ayah: 6, label: 'Hûd 6' },
  { juz: 13, surah: 12, ayah: 53, label: 'Yûsuf 53' },
  { juz: 14, surah: 15, ayah: 1, label: 'Hicr 1' },
  { juz: 15, surah: 17, ayah: 1, label: 'İsrâ 1' },
  { juz: 16, surah: 18, ayah: 75, label: 'Kehf 75' },
  { juz: 17, surah: 21, ayah: 1, label: 'Enbiyâ 1' },
  { juz: 18, surah: 23, ayah: 1, label: 'Mü’minûn 1' },
  { juz: 19, surah: 25, ayah: 21, label: 'Furkân 21' },
  { juz: 20, surah: 27, ayah: 56, label: 'Neml 56' },
  { juz: 21, surah: 29, ayah: 46, label: 'Ankebût 46' },
  { juz: 22, surah: 33, ayah: 31, label: 'Ahzâb 31' },
  { juz: 23, surah: 36, ayah: 28, label: 'Yâsîn 28' },
  { juz: 24, surah: 39, ayah: 32, label: 'Zümer 32' },
  { juz: 25, surah: 41, ayah: 47, label: 'Fussilet 47' },
  { juz: 26, surah: 46, ayah: 1, label: 'Ahkâf 1' },
  { juz: 27, surah: 51, ayah: 31, label: 'Zâriyât 31' },
  { juz: 28, surah: 58, ayah: 1, label: 'Mücâdele 1' },
  { juz: 29, surah: 67, ayah: 1, label: 'Mülk 1' },
  { juz: 30, surah: 78, ayah: 1, label: 'Nebe’ 1' },
];

export async function fetchSurahList(): Promise<SurahSummary[]> {
  try {
    const cached = localStorage.getItem(SURAH_LIST_CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as SurahSummary[];
      if (Array.isArray(parsed) && parsed.length === 114) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read issues
  }

  const res = await fetch(`${BASE_URL}/surah`);
  if (!res.ok) {
    throw new Error('Sure listesi alınamadı. İnternet bağlantınızı kontrol edin.');
  }
  const json = (await res.json()) as { code: number; data: SurahSummary[] };
  if (json.code !== 200 || !Array.isArray(json.data)) {
    throw new Error('Kur’an API yanıtı doğrulanamadı.');
  }

  try {
    localStorage.setItem(SURAH_LIST_CACHE_KEY, JSON.stringify(json.data));
  } catch {
    // Quota guard
  }
  return json.data;
}

export async function fetchSurahWithMealAndAudio(surahNumber: number): Promise<FullSurahData> {
  const safeNum = Math.max(1, Math.min(114, Math.floor(surahNumber)));
  const cacheKey = `${SURAH_CACHE_PREFIX}${safeNum}`;

  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached) as FullSurahData;
      if (parsed?.ayahs?.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Continue to live fetch
  }

  const url = `${BASE_URL}/surah/${safeNum}/editions/quran-uthmani,tr.diyanet,ar.alafasy`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Sure metni ve sesi yüklenemedi. Lütfen tekrar deneyin.');
  }

  const json = (await res.json()) as {
    code: number;
    data: Array<{
      number: number;
      name: string;
      englishName: string;
      englishNameTranslation: string;
      numberOfAyahs: number;
      revelationType: 'Meccan' | 'Medinan';
      ayahs: Array<{
        number: number;
        numberInSurah: number;
        juz: number;
        page: number;
        text: string;
        audio?: string;
        sajda?: boolean | object;
      }>;
    }>;
  };

  if (json.code !== 200 || !Array.isArray(json.data) || json.data.length < 3) {
    throw new Error('Sure verileri eksik döndü.');
  }

  const [arEd, trEd, audioEd] = json.data;
  const ayahs: AyahDetail[] = arEd.ayahs.map((a, idx) => ({
    number: a.number,
    numberInSurah: a.numberInSurah,
    juz: a.juz,
    page: a.page,
    arabic: a.text,
    meal: trEd.ayahs[idx]?.text ?? '',
    audioUrl:
      audioEd.ayahs[idx]?.audio ||
      `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${a.number}.mp3`,
    sajda: Boolean(a.sajda),
  }));

  const data: FullSurahData = {
    summary: {
      number: arEd.number,
      name: arEd.name,
      englishName: arEd.englishName,
      englishNameTranslation: arEd.englishNameTranslation,
      numberOfAyahs: arEd.numberOfAyahs,
      revelationType: arEd.revelationType,
    },
    ayahs,
    sourceNote: 'Arapça: Mushaf-ı Şerif (Uthmânî) · Türkçe Meal: Diyanet İşleri Başkanlığı (tr.diyanet) · Kıraat: Mişari Raşid el-Afâsî (ar.alafasy)',
    fetchedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(cacheKey, JSON.stringify(data));
  } catch {
    // Cache quota full; continue silently
  }

  return data;
}

export async function searchQuranTurkish(query: string): Promise<QuranSearchHit[]> {
  const clean = query.trim();
  if (clean.length < 3) return [];
  const res = await fetch(`${BASE_URL}/search/${encodeURIComponent(clean)}/all/tr.diyanet`);
  if (!res.ok) return [];
  const json = (await res.json()) as {
    code: number;
    data?: {
      matches?: Array<{
        numberInSurah: number;
        text: string;
        surah: { number: number; englishName: string };
      }>;
    };
  };
  if (json.code !== 200 || !Array.isArray(json.data?.matches)) return [];
  return json.data.matches.slice(0, 20).map((m) => ({
    surahNumber: m.surah.number,
    surahName: getTurkishSurahName(m.surah.number, m.surah.englishName),
    ayahNumberInSurah: m.numberInSurah,
    text: m.text,
  }));
}

export function getCachedSurahNumbers(): number[] {
  const nums: number[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(SURAH_CACHE_PREFIX)) {
        const n = Number(k.replace(SURAH_CACHE_PREFIX, ''));
        if (Number.isInteger(n) && n >= 1 && n <= 114) nums.push(n);
      }
    }
  } catch {
    return [];
  }
  return nums.sort((a, b) => a - b);
}
