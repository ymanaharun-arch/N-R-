import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  CalendarDays,
  Check,
  Compass,
  Info,
  MoonStar,
  Navigation,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../assets/media';
import { useAppState } from '../context/AppStateContext';
import {
  formatHijriDate,
  RAMADAN_CHECKLIST_ITEMS,
  RELIGIOUS_DAYS_LIST,
  type ReligiousDay,
} from '../data/dailyContent';
import {
  calculatePrayerTimes,
  calculateQiblaBearing,
  getNextPrayer,
  TURKISH_CITIES,
} from '../data/prayerTimes';
import { EditorialImage, GeoDivider } from './GeoDecor';

const DAY_CATEGORIES: Record<ReligiousDay['category'] | 'all', string> = {
  all: 'Tümü',
  ramazan: 'Ramazan',
  kandil: 'Kandiller',
  bayram: 'Bayramlar',
  ozel: 'Özel Günler',
};

export const IslamicCalendarView: React.FC = () => {
  const { state, toggleCalendarReminder } = useAppState();
  const [cat, setCat] = useState<ReligiousDay['category'] | 'all'>('all');

  const today = useMemo(() => new Date(), []);
  const hijriToday = useMemo(() => formatHijriDate(today), [today]);
  const gregorianToday = useMemo(
    () =>
      today.toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        weekday: 'long',
      }),
    [today]
  );

  const visibleDays = useMemo(
    () => (cat === 'all' ? RELIGIOUS_DAYS_LIST : RELIGIOUS_DAYS_LIST.filter((d) => d.category === cat)),
    [cat]
  );

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[var(--accent-gold)]">Hicri ve Miladi Takvim</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
            İslami Takvim ve Dini Günler
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Kandiller, bayramlar ve mübarek günler için yerel hatırlatma işaretleyebilirsiniz.
          </p>
        </div>
        <div className="rounded-2xl bg-[var(--bg-subtle)] p-4 sm:min-w-[240px] space-y-1 border border-[var(--border-hairline)]">
          <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5 text-[var(--accent-emerald)]" />
            Bugün
          </p>
          <p className="text-lg font-semibold text-[var(--text-primary)]">{hijriToday}</p>
          <p className="text-xs text-[var(--text-secondary)]">{gregorianToday}</p>
        </div>
      </div>

      <div className="rounded-xl bg-[var(--accent-gold-soft)]/50 border border-[var(--accent-gold)]/30 p-3.5 flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
        <Info className="w-4 h-4 text-[var(--accent-gold)] shrink-0 mt-0.5" />
        <span>
          Hicri tarihler cihazınızın Ümmü’l-Kurâ takvim hesaplamasıyla yaklaşık gösterilir. Resmî dini gün, Ramazan ve bayram başlangıçları hilal gözlemine ve Diyanet İşleri Başkanlığı takvimine göre kesinleşir.
        </span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(Object.keys(DAY_CATEGORIES) as Array<ReligiousDay['category'] | 'all'>).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setCat(key)}
            className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              cat === key
                ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {DAY_CATEGORIES[key]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleDays.map((day) => {
          const reminded = state.calendarReminders.includes(day.id);
          return (
            <article
              key={day.id}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[var(--accent-gold)]">
                      {DAY_CATEGORIES[day.category]} · {day.hijriDate}
                    </p>
                    <h2 className="mt-0.5 text-lg font-semibold text-[var(--text-primary)]">{day.name}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCalendarReminder(day.id)}
                    aria-pressed={reminded}
                    aria-label={`${day.name} hatırlatması`}
                    className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 ${
                      reminded
                        ? 'bg-[var(--accent-emerald-soft)] border-[var(--accent-emerald)] text-[var(--accent-emerald)]'
                        : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {reminded ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                    {reminded ? 'İşaretli' : 'Hatırlat'}
                  </button>
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{day.description}</p>
                {day.note && <p className="text-xs text-[var(--text-muted)]">{day.note}</p>}
              </div>
              <p className="text-xs text-[var(--text-muted)] border-t border-[var(--border-hairline)] pt-2.5">
                Miladi eşleşme: {day.approxGregorian}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export const RamadanCenterView: React.FC = () => {
  const { state, toggleRamadanCheck, setRamadanDailyGoal, setSelectedCityId } = useAppState();
  const [goalDraft, setGoalDraft] = useState(state.ramadanDailyGoal);
  const [savedNotice, setSavedNotice] = useState(false);

  const city = useMemo(
    () => TURKISH_CITIES.find((c) => c.id === state.selectedCityId) ?? TURKISH_CITIES[0],
    [state.selectedCityId]
  );

  const schedule = useMemo(
    () => calculatePrayerTimes(city, new Date(), state.prayerCalcMethod),
    [city, state.prayerCalcMethod]
  );

  const imsak = schedule.find((s) => s.key === 'imsak');
  const iftar = schedule.find((s) => s.key === 'aksam');
  const completedCount = RAMADAN_CHECKLIST_ITEMS.filter((i) => state.ramadanChecklist[i.id]).length;

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center space-y-4">
            <p className="text-xs font-medium text-[var(--accent-gold)]">Rahmet · Mağfiret · Paylaşma</p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
              Ramazan Merkezi ve Günlük Takip
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Sahur ve iftar vakitleri, günlük ibadet kontrol listesi, kişisel hedef planı ve teravih / Kadir Gecesi rehberi tek yerde.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <label className="text-xs text-[var(--text-muted)]" htmlFor="ramadan-city">Şehir:</label>
              <select
                id="ramadan-city"
                value={city.id}
                onChange={(e) => setSelectedCityId(e.target.value)}
                className="min-h-[38px] px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-primary)]"
              >
                {TURKISH_CITIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="lg:col-span-6 p-4 lg:p-5 flex items-center">
            <EditorialImage
              src={MEDIA_ASSETS.ramadanLantern}
              alt="Sıcak ışıklı geleneksel Ramazan feneri ve geometrik gölgeler"
              fallbackTitle="Ramazan-ı Şerif"
              aspectClass="aspect-[16/9]"
            />
          </div>
        </div>
      </section>

      {/* Sahur / Iftar Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--text-muted)] flex items-center gap-1.5">
              <Sunrise className="w-4 h-4 text-[var(--accent-emerald)]" />
              Sahur / İmsak ({city.name})
            </p>
            <p className="font-mono-num text-3xl font-semibold text-[var(--text-primary)]">{imsak?.time ?? '--:--'}</p>
            <p className="text-xs text-[var(--text-muted)]">Yaklaşık astronomik hesap</p>
          </div>
          <MoonStar className="w-8 h-8 text-[var(--accent-emerald)] opacity-70" />
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--text-muted)] flex items-center gap-1.5">
              <Sunset className="w-4 h-4 text-[var(--accent-gold)]" />
              İftar / Akşam ({city.name})
            </p>
            <p className="font-mono-num text-3xl font-semibold text-[var(--accent-gold)]">{iftar?.time ?? '--:--'}</p>
            <p className="text-xs text-[var(--text-muted)]">Kesin vakit için Diyanet takvimini kontrol ediniz</p>
          </div>
          <Sunset className="w-8 h-8 text-[var(--accent-gold)] opacity-80" />
        </div>
      </div>

      {/* Checklist & Daily Goal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Günlük Ramazan Kontrol Listesi</h2>
            <span className="font-mono-num text-xs font-semibold text-[var(--accent-emerald)]">
              {completedCount}/{RAMADAN_CHECKLIST_ITEMS.length}
            </span>
          </div>

          <ul className="divide-y divide-[var(--border-hairline)]">
            {RAMADAN_CHECKLIST_ITEMS.map((item) => {
              const done = Boolean(state.ramadanChecklist[item.id]);
              return (
                <li key={item.id} className="py-3">
                  <button
                    type="button"
                    onClick={() => toggleRamadanCheck(item.id)}
                    className="w-full flex items-center justify-between gap-3 text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                          done
                            ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-white'
                            : 'border-[var(--border-strong)] group-hover:border-[var(--accent-emerald)]'
                        }`}
                      >
                        {done && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span className={`text-sm ${done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                        {item.label}
                      </span>
                    </div>
                    <span className="text-xs text-[var(--text-muted)] shrink-0">{item.category}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Kişisel Ramazan Hedefim</h2>
            <textarea
              rows={3}
              value={goalDraft}
              onChange={(e) => setGoalDraft(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 text-sm text-[var(--text-primary)]"
              placeholder="Örn: Her gün 1 cüz veya 2 sayfa meal okuyup bir iyilik yapmak..."
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[var(--accent-emerald)] font-medium">
                {savedNotice ? 'Hedefiniz kaydedildi.' : ''}
              </span>
              <button
                type="button"
                onClick={() => {
                  setRamadanDailyGoal(goalDraft);
                  setSavedNotice(true);
                  window.setTimeout(() => setSavedNotice(false), 2500);
                }}
                className="min-h-[38px] px-4 rounded-xl bg-[var(--accent-emerald)] text-white text-xs font-semibold cursor-pointer"
              >
                Kaydet
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">İftar Duası</h3>
            <p className="font-arabic text-xl text-right text-[var(--text-primary)] leading-loose" lang="ar">
              اللَّهُمَّ لَكَ صُمْتُ وَبِكَ آمَنْتُ وَعَلَيْكَ تَوَكَّلْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ
            </p>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              “Allah’ım! Senin rızan için oruç tuttum, Sana inandım, Sana güvendim ve Senin verdiğin rızıkla orucumu açtım.”
            </p>
          </div>
        </aside>
      </div>

      <GeoDivider />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">Teravih Namazı Rehberi</h3>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Ramazan gecelerinde yatsı namazından sonra vitirden önce kılınan müekked sünnet namazdır. Türkiye’de Hanefi geleneğinde yaygın olarak 20 rekât (ikişer veya dörder rekât hâlinde) kılınır; 8 rekât olarak kılınabileceğine dair görüşler de kaynaklarda yer alır.
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">Kadir Gecesi Bilinci</h3>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Kadir Suresi’nde “bin aydan daha hayırlı” olduğu bildirilen bu gece, sahih rivayetlere göre Ramazan’ın son on günündeki tek gecelerde aranır. Dua olarak “Allâhümme inneke afüvvün tuhibbü’l-afve fa‘fü annî” okunması tavsiye edilir.
          </p>
        </div>
      </div>
    </div>
  );
};

export const QiblaView: React.FC = () => {
  const { state, setSelectedCityId, updateProfile } = useAppState();
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [compassActive, setCompassActive] = useState(false);
  const [compassMsg, setCompassMsg] = useState<string | null>(null);
  const [manualHeading, setManualHeading] = useState(0);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const city = useMemo(
    () => TURKISH_CITIES.find((c) => c.id === state.selectedCityId) ?? TURKISH_CITIES[0],
    [state.selectedCityId]
  );

  const qiblaBearing = useMemo(() => calculateQiblaBearing(city.lat, city.lng), [city.lat, city.lng]);
  const schedule = useMemo(
    () => calculatePrayerTimes(city, now, state.prayerCalcMethod),
    [city, now, state.prayerCalcMethod]
  );
  const nextInfo = useMemo(() => getNextPrayer(schedule, now), [schedule, now]);

  useEffect(() => {
    if (!compassActive) return;
    const handleOrientation = (e: DeviceOrientationEvent) => {
      const webkitHeading = (e as unknown as { webkitCompassHeading?: number }).webkitCompassHeading;
      if (typeof webkitHeading === 'number' && !Number.isNaN(webkitHeading)) {
        setDeviceHeading(webkitHeading);
      } else if (typeof e.alpha === 'number') {
        setDeviceHeading((360 - e.alpha) % 360);
      }
    };
    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => window.removeEventListener('deviceorientation', handleOrientation, true);
  }, [compassActive]);

  const enableCompass = async () => {
    setCompassMsg(null);
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setCompassMsg('Bu cihaz veya tarayıcı pusula sensörünü desteklemiyor. Aşağıdaki şehir ve açı ayarını kullanabilirsiniz.');
      return;
    }
    const devOri = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof devOri.requestPermission === 'function') {
      try {
        const res = await devOri.requestPermission();
        if (res !== 'granted') {
          setCompassMsg('Pusula izni verilmedi. Manuel yön ayarını kullanabilirsiniz.');
          return;
        }
      } catch {
        setCompassMsg('Sensör izni alınamadı. Manuel yön ayarını kullanabilirsiniz.');
        return;
      }
    }
    setCompassActive(true);
    setCompassMsg('Sensör etkin. Masaüstü cihazlarda sensör verisi gelmezse manuel kaydırıcıyı kullanın.');
  };

  const activeHeading = deviceHeading ?? manualHeading;
  const relativeNeedleDeg = (qiblaBearing - activeHeading + 360) % 360;

  return (
    <div className="space-y-8">
      <div className="border-b border-[var(--border-hairline)] pb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[var(--accent-gold)]">Yön Tayini · Vakit Hesaplama</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
            Kıble Pusulası ve Namaz Vakitleri
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={city.id}
            onChange={(e) => setSelectedCityId(e.target.value)}
            aria-label="Şehir seç"
            className="min-h-[40px] px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)]"
          >
            {TURKISH_CITIES.map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.region})</option>
            ))}
          </select>
          <select
            value={state.prayerCalcMethod}
            onChange={(e) =>
              updateProfile({ prayerCalcMethod: e.target.value as 'diyanet' | 'mwl' | 'egypt' })
            }
            aria-label="Hesaplama yöntemi"
            className="min-h-[40px] px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value="diyanet">Diyanet Yaklaşımı (18° / 17° + temkin)</option>
            <option value="mwl">MWL (18° / 17°)</option>
            <option value="egypt">Mısır (19.5° / 17.5°)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Compass */}
        <section className="lg:col-span-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col items-center space-y-5">
          <div className="w-full flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <Compass className="w-5 h-5 text-[var(--accent-emerald)]" />
                {city.name} → Kâbe
              </h2>
              <p className="text-xs text-[var(--text-muted)] font-mono-num">
                Kuzeyden saat yönünde {Math.round(qiblaBearing)}° · {city.lat.toFixed(2)}°K, {city.lng.toFixed(2)}°D
              </p>
            </div>
            <button
              type="button"
              onClick={enableCompass}
              className="min-h-[38px] px-3 rounded-xl bg-[var(--accent-emerald)] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" />
              {compassActive ? 'Sensör Açık' : 'Pusulayı Aç'}
            </button>
          </div>

          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
            <svg viewBox="0 0 260 260" className="w-full h-full">
              <circle cx="130" cy="130" r="118" fill="var(--bg-stage)" stroke="var(--border-strong)" strokeWidth="2" />
              <circle cx="130" cy="130" r="98" fill="none" stroke="var(--border-hairline)" strokeDasharray="3 5" strokeWidth="1.2" />
              {/* Degree ticks */}
              {Array.from({ length: 36 }).map((_, idx) => {
                const a = (idx * 10 * Math.PI) / 180;
                const inner = idx % 3 === 0 ? 104 : 110;
                return (
                  <line
                    key={idx}
                    x1={130 + Math.sin(a) * inner}
                    y1={130 - Math.cos(a) * inner}
                    x2={130 + Math.sin(a) * 116}
                    y2={130 - Math.cos(a) * 116}
                    stroke="var(--text-muted)"
                    strokeWidth={idx % 9 === 0 ? 2 : 1}
                    opacity={idx % 3 === 0 ? 0.9 : 0.4}
                  />
                );
              })}

              {/* Cardinal Labels rotated opposite to active heading */}
              <g transform={`rotate(${-activeHeading} 130 130)`}>
                <text x="130" y="32" textAnchor="middle" fill="var(--danger)" fontSize="13" fontWeight="700">K</text>
                <text x="228" y="135" textAnchor="middle" fill="var(--text-secondary)" fontSize="12" fontWeight="600">D</text>
                <text x="130" y="236" textAnchor="middle" fill="var(--text-secondary)" fontSize="12" fontWeight="600">G</text>
                <text x="32" y="135" textAnchor="middle" fill="var(--text-secondary)" fontSize="12" fontWeight="600">B</text>
              </g>

              {/* Qibla needle */}
              <g transform={`rotate(${relativeNeedleDeg} 130 130)`} style={{ transition: 'transform 180ms ease-out' }}>
                <polygon points="130,36 121,130 139,130" fill="var(--accent-emerald)" />
                <polygon points="130,214 123,130 137,130" fill="var(--border-strong)" />
                <rect x="122" y="20" width="16" height="14" rx="2" fill="var(--accent-gold)" stroke="#231c0e" strokeWidth="1.2" />
              </g>
              <circle cx="130" cy="130" r="8" fill="var(--bg-surface)" stroke="var(--accent-emerald)" strokeWidth="3" />
            </svg>
          </div>

          <div className="w-full space-y-2 border-t border-[var(--border-hairline)] pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">
                {deviceHeading !== null ? 'Canlı cihaz yönü' : 'Manuel kuzey yönü ayarı'}
              </span>
              <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                {Math.round(activeHeading)}°
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={359}
              value={Math.round(manualHeading)}
              onChange={(e) => {
                setDeviceHeading(null);
                setManualHeading(Number(e.target.value));
              }}
              aria-label="Manuel pusula açısı"
              className="w-full nura-scrubber h-5"
            />
            {compassMsg && <p className="text-xs text-[var(--text-muted)]">{compassMsg}</p>}
          </div>
        </section>

        {/* Prayer Times & World Arc */}
        <section className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Sonraki Vakit</p>
                <p className="text-xl font-semibold text-[var(--text-primary)]">{nextInfo.next.name}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[var(--text-muted)]">Kalan Süre</p>
                <p className="font-mono-num text-2xl font-semibold text-[var(--accent-emerald)]">
                  {nextInfo.remainingText}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 border-t border-[var(--border-hairline)] pt-4">
              {schedule.map((slot) => {
                const isNext = slot.key === nextInfo.next.key;
                return (
                  <div
                    key={slot.key}
                    className={`rounded-xl p-2.5 text-center border ${
                      isNext
                        ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <p className="text-[11px] font-medium text-[var(--text-muted)]">{slot.name}</p>
                    <p className={`mt-1 font-mono-num text-sm font-semibold ${isNext ? 'text-[var(--accent-emerald)]' : 'text-[var(--text-primary)]'}`}>
                      {slot.time}
                    </p>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              Vakitler UTC+3 saat dilimi ve astronomik güneş açısı formülleriyle çevrimdışı yaklaşık hesaplanır; resmî ibadet saatleri için Diyanet İşleri Başkanlığı takvimini esas alınız.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Büyük Daire Yön Hattı (Şematik)</h3>
            <svg viewBox="0 0 360 120" className="w-full h-auto rounded-xl bg-[var(--bg-stage)] border border-[var(--border-hairline)]" aria-label="Şehirden Mekke'ye kıble yayı">
              <path d="M 30 95 Q 180 12 315 88" fill="none" stroke="var(--accent-emerald)" strokeWidth="2.2" strokeDasharray="5 4" />
              <circle cx="30" cy="95" r="6" fill="var(--accent-emerald)" />
              <text x="30" y="112" textAnchor="middle" fontSize="11" fill="var(--text-primary)" fontWeight="600">{city.name}</text>
              <rect x="308" y="81" width="14" height="14" rx="2" fill="var(--accent-gold)" />
              <text x="315" y="112" textAnchor="middle" fontSize="11" fill="var(--text-primary)" fontWeight="600">Kâbe (Mekke)</text>
              <text x="172" y="38" textAnchor="middle" fontSize="11" fill="var(--accent-gold)" fontWeight="700">
                Azimut {Math.round(qiblaBearing)}°
              </text>
            </svg>
          </div>
        </section>
      </div>
    </div>
  );
};
