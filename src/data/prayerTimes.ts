export interface CityInfo {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  tzOffset: number;
}

export const TURKISH_CITIES: CityInfo[] = [
  { id: 'istanbul', name: 'İstanbul', region: 'Marmara', lat: 41.0082, lng: 28.9784, tzOffset: 3 },
  { id: 'ankara', name: 'Ankara', region: 'İç Anadolu', lat: 39.9334, lng: 32.8597, tzOffset: 3 },
  { id: 'izmir', name: 'İzmir', region: 'Ege', lat: 38.4237, lng: 27.1428, tzOffset: 3 },
  { id: 'bursa', name: 'Bursa', region: 'Marmara', lat: 40.1885, lng: 29.061, tzOffset: 3 },
  { id: 'konya', name: 'Konya', region: 'İç Anadolu', lat: 37.8746, lng: 32.4932, tzOffset: 3 },
  { id: 'antalya', name: 'Antalya', region: 'Akdeniz', lat: 36.8969, lng: 30.7133, tzOffset: 3 },
  { id: 'adana', name: 'Adana', region: 'Akdeniz', lat: 37.0, lng: 35.3213, tzOffset: 3 },
  { id: 'gaziantep', name: 'Gaziantep', region: 'Güneydoğu Anadolu', lat: 37.0662, lng: 37.3833, tzOffset: 3 },
  { id: 'trabzon', name: 'Trabzon', region: 'Karadeniz', lat: 41.0027, lng: 39.7168, tzOffset: 3 },
  { id: 'kayseri', name: 'Kayseri', region: 'İç Anadolu', lat: 38.7312, lng: 35.4787, tzOffset: 3 },
  { id: 'diyarbakir', name: 'Diyarbakır', region: 'Güneydoğu Anadolu', lat: 37.9144, lng: 40.2306, tzOffset: 3 },
  { id: 'erzurum', name: 'Erzurum', region: 'Doğu Anadolu', lat: 39.9043, lng: 41.2679, tzOffset: 3 },
];

export interface DailyPrayerSchedule {
  name: string;
  key: 'imsak' | 'gunes' | 'ogle' | 'ikindi' | 'aksam' | 'yatsi';
  time: string;
  minutesFromMidnight: number;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

function fixAngle(angle: number): number {
  let a = angle - 360 * Math.floor(angle / 360);
  return a < 0 ? a + 360 : a;
}

function fixHour(hour: number): number {
  let h = hour - 24 * Math.floor(hour / 24);
  return h < 0 ? h + 24 : h;
}

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    B -
    1524.5
  );
}

function sunPosition(jd: number): { decl: number; eqt: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * Math.sin(g * DEG_TO_RAD) + 0.02 * Math.sin(2 * g * DEG_TO_RAD));
  const e = 23.439 - 0.00000036 * D;
  const RA =
    Math.atan2(Math.cos(e * DEG_TO_RAD) * Math.sin(L * DEG_TO_RAD), Math.cos(L * DEG_TO_RAD)) *
    RAD_TO_DEG;
  const eqt = q / 15 - fixHour(RA / 15);
  const decl = Math.asin(Math.sin(e * DEG_TO_RAD) * Math.sin(L * DEG_TO_RAD)) * RAD_TO_DEG;
  return { decl, eqt };
}

function hourAngleForAltitude(lat: number, decl: number, altitudeDeg: number): number {
  const latR = lat * DEG_TO_RAD;
  const declR = decl * DEG_TO_RAD;
  const altR = altitudeDeg * DEG_TO_RAD;
  const cosH =
    (Math.sin(altR) - Math.sin(latR) * Math.sin(declR)) /
    (Math.cos(latR) * Math.cos(declR));
  const clamped = Math.max(-1, Math.min(1, cosH));
  return Math.acos(clamped) * RAD_TO_DEG;
}

function formatTime(hoursDecimal: number): { time: string; minutesFromMidnight: number } {
  const hNorm = fixHour(hoursDecimal + 0.5 / 60);
  const hours = Math.floor(hNorm);
  const minutes = Math.floor((hNorm - hours) * 60);
  return {
    time: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
    minutesFromMidnight: hours * 60 + minutes,
  };
}

/**
 * Offline astronomical prayer time estimate (Diyanet-aligned angles: Fajr 18°, Isha 17°,
 * Asr standard shadow ratio 1). Displayed transparently as astronomical estimation
 * for educational reference without external network dependency.
 */
export function calculatePrayerTimes(
  city: CityInfo,
  date: Date = new Date(),
  method: 'diyanet' | 'mwl' | 'egypt' = 'diyanet'
): DailyPrayerSchedule[] {
  const jd = julianDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const { decl, eqt } = sunPosition(jd - city.lng / 360);

  const noon = fixHour(12 + city.tzOffset - city.lng / 15 - eqt);

  const config =
    method === 'egypt'
      ? { fajr: -19.5, isha: -17.5, sunriseAdj: 0, dhuhrAdj: 0, asrAdj: 0, maghribAdj: 0 }
      : method === 'mwl'
        ? { fajr: -18, isha: -17, sunriseAdj: 0, dhuhrAdj: 0, asrAdj: 0, maghribAdj: 0 }
        : { fajr: -18, isha: -17, sunriseAdj: -7 / 60, dhuhrAdj: 5 / 60, asrAdj: 4 / 60, maghribAdj: 7 / 60 };

  const fajrHA = hourAngleForAltitude(city.lat, decl, config.fajr) / 15;
  const sunriseHA = hourAngleForAltitude(city.lat, decl, -0.833) / 15;
  const sunsetHA = hourAngleForAltitude(city.lat, decl, -0.833) / 15;
  const ishaHA = hourAngleForAltitude(city.lat, decl, config.isha) / 15;

  // Shafi'i / Diyanet Asr: shadow length = object length + noon shadow (factor 1)
  const asrAltRad = Math.atan(1 / (1 + Math.tan(Math.abs(city.lat - decl) * DEG_TO_RAD)));
  const asrHA = hourAngleForAltitude(city.lat, decl, asrAltRad * RAD_TO_DEG) / 15;

  const entries: Array<{ key: DailyPrayerSchedule['key']; name: string; raw: number }> = [
    { key: 'imsak', name: 'İmsak', raw: noon - fajrHA },
    { key: 'gunes', name: 'Güneş', raw: noon - sunriseHA + config.sunriseAdj },
    { key: 'ogle', name: 'Öğle', raw: noon + config.dhuhrAdj },
    { key: 'ikindi', name: 'İkindi', raw: noon + asrHA + config.asrAdj },
    { key: 'aksam', name: 'Akşam', raw: noon + sunsetHA + config.maghribAdj },
    { key: 'yatsi', name: 'Yatsı', raw: noon + ishaHA },
  ];

  return entries.map((item) => {
    const f = formatTime(item.raw);
    return {
      key: item.key,
      name: item.name,
      time: f.time,
      minutesFromMidnight: f.minutesFromMidnight,
    };
  });
}

export function getNextPrayer(schedule: DailyPrayerSchedule[], now: Date = new Date()): {
  current: DailyPrayerSchedule;
  next: DailyPrayerSchedule;
  remainingText: string;
} {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nowSeconds = now.getSeconds();

  let nextIndex = schedule.findIndex((s) => s.minutesFromMidnight > nowMinutes);
  let isTomorrow = false;
  if (nextIndex === -1) {
    nextIndex = 0;
    isTomorrow = true;
  }

  const currentIndex = (nextIndex - 1 + schedule.length) % schedule.length;
  const next = schedule[nextIndex];
  const current = schedule[currentIndex];

  let diffSeconds =
    (isTomorrow ? 1440 - nowMinutes + next.minutesFromMidnight : next.minutesFromMidnight - nowMinutes) * 60 -
    nowSeconds;
  if (diffSeconds < 0) diffSeconds = 0;

  const h = Math.floor(diffSeconds / 3600);
  const m = Math.floor((diffSeconds % 3600) / 60);
  const s = diffSeconds % 60;

  return {
    current,
    next,
    remainingText: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
  };
}

/**
 * Great-circle initial bearing from given lat/lng to Kaaba (21.4225° N, 39.8262° E).
 */
export function calculateQiblaBearing(lat: number, lng: number): number {
  const kaabaLat = 21.422487 * DEG_TO_RAD;
  const kaabaLng = 39.826206 * DEG_TO_RAD;
  const phi = lat * DEG_TO_RAD;
  const dLambda = kaabaLng - lng * DEG_TO_RAD;
  const y = Math.sin(dLambda) * Math.cos(kaabaLat);
  const x =
    Math.cos(phi) * Math.sin(kaabaLat) - Math.sin(phi) * Math.cos(kaabaLat) * Math.cos(dLambda);
  return fixAngle(Math.atan2(y, x) * RAD_TO_DEG);
}
