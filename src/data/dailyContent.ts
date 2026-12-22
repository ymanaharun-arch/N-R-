export interface DailyFeedItem {
  verse: { arabic: string; translation: string; source: string };
  hadith: { text: string; source: string; reliability: string };
  dua: { arabic: string; translation: string; source: string };
  dhikr: { arabic: string; reading: string; meaning: string; count: number };
  fact: { title: string; detail: string };
  lesson: { title: string; summary: string; route: 'animations' | 'quran' | 'prophets' | 'tajweed' | 'arabic' };
  goal: string;
}

export const DAILY_FEED_POOL: DailyFeedItem[] = [
  {
    verse: {
      arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا',
      translation: 'Şüphesiz güçlükle beraber bir kolaylık vardır. Gerçekten güçlükle beraber bir kolaylık vardır.',
      source: 'İnşirâh Suresi, 94:5-6 (Diyanet Meali)',
    },
    hadith: {
      text: 'Ameller niyetlere göredir. Herkese ancak niyet ettiği şey vardır.',
      source: 'Buhârî, Bed’ü’l-vahy, 1; Müslim, İmâre, 155',
      reliability: 'Sahih (Müttefekun aleyh)',
    },
    dua: {
      arabic: 'رَبِّ زِدْنِي عِلْمًا',
      translation: 'Rabbim! İlmimi artır.',
      source: 'Tâhâ Suresi, 20:114',
    },
    dhikr: {
      arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
      reading: 'Sübhânallâhi ve bi-hamdihî',
      meaning: 'Allah’ı hamd ile tüm noksanlıklardan tenzih ederim.',
      count: 33,
    },
    fact: {
      title: 'Kur’an’da Kaç Sure ve Cüz Vardır?',
      detail: 'Kur’an-ı Kerim 114 sureden, 30 cüzden ve genel kabul gören sayıma göre yaklaşık 6.236 ayetten oluşur. En uzun sure Bakara, en kısa sure Kevser’dir.',
    },
    lesson: {
      title: 'Rükûda Sırt Hizası ve Tadîl-i Erkân',
      summary: '3D namaz stüdyosunda rükûya eğilirken belin düz tutulmasını ve kısa bir duraklama (tuma’nîne) yapılmasını 2 dakikada inceleyin.',
      route: 'animations',
    },
    goal: 'Bugün 1 namaz geçişi çalış ve 1 kısa peygamber bölümü dinle.',
  },
  {
    verse: {
      arabic: 'وَقُل رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
      translation: 'De ki: Rabbim! Onlar beni küçükken nasıl terbiye ettilerse Sen de onlara merhamet eyle.',
      source: 'İsrâ Suresi, 17:24 (Diyanet Meali)',
    },
    hadith: {
      text: 'Sizin en hayırlınız, Kur’an’ı öğrenen ve öğretendir.',
      source: 'Buhârî, Fezâilü’l-Kur’ân, 21',
      reliability: 'Sahih',
    },
    dua: {
      arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',
      translation: 'Allah’ım! Seni zikretmek, Sana şükretmek ve Sana güzelce ibadet etmek konusunda bana yardım et.',
      source: 'Ebû Dâvûd, Vitir, 26; Nesâî, Sehv, 60',
      },
    dhikr: {
      arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ',
      reading: 'Estağfirullâhe’l-azîm',
      meaning: 'Yüce Allah’tan bağışlanma dilerim.',
      count: 33,
    },
    fact: {
      title: 'İlim Tarihinde Beytü’l-Hikme',
      detail: '9. yüzyılda Bağdat’ta kurulan Beytü’l-Hikme, astronomiden matematiğe ve tıbba kadar pek çok eserin Arapçaya çevrilip geliştirildiği öncü bir araştırma merkeziydi.',
    },
    lesson: {
      title: 'Hz. Yusuf’un Sabrı ve Aile Ahlakı',
      summary: 'Peygamberler Akademisinde Hz. Yusuf’un çocukluktan Mısır’a uzanan hikâyesinin ilk bölümünü Türkçe sesli olarak dinleyin.',
      route: 'prophets',
    },
    goal: 'Bugün Kur’an Merkezinde 5 ayet meal ile oku ve 1 ayeti favorine ekle.',
  },
  {
    verse: {
      arabic: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
      translation: 'Şüphesiz Allah sabredenlerle beraberdir.',
      source: 'Bakara Suresi, 2:153 (Diyanet Meali)',
    },
    hadith: {
      text: 'Kolaylaştırınız, zorlaştırmayınız; müjdeleyiniz, nefret ettirmeyiniz.',
      source: 'Buhârî, İlim, 11; Müslim, Cihâd, 6',
      reliability: 'Sahih (Müttefekun aleyh)',
    },
    dua: {
      arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
      translation: 'Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver ve bizi ateş azabından koru.',
      source: 'Bakara Suresi, 2:201',
    },
    dhikr: {
      arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
      reading: 'Elhamdülillâhi Rabbi’l-âlemîn',
      meaning: 'Hamd, âlemlerin Rabbi Allah’a mahsustur.',
      count: 33,
    },
    fact: {
      title: 'Hicri Takvim Ay Esaslıdır',
      detail: 'Hicri takvim, ayın dünya etrafındaki dönüşüne göre hesaplanır ve bir yıl yaklaşık 354–355 gün sürer. Bu yüzden Ramazan her yıl miladi takvimde yaklaşık 10–11 gün erken başlar.',
    },
    lesson: {
      title: 'İzhar ve İhfa Kurallarına Giriş',
      summary: 'Tecvid Akademisinde sakin nun ve tenvin okunuşlarını örnek kelimelerle adım adım kavrayın.',
      route: 'tajweed',
    },
    goal: 'Bugün 1 tecvid kuralı ve 3 Arapça harf çalış.',
  },
];

export function getTodayFeed(date = new Date()): DailyFeedItem {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / 86400000);
  return DAILY_FEED_POOL[Math.abs(dayOfYear) % DAILY_FEED_POOL.length];
}

export interface ReligiousDay {
  id: string;
  name: string;
  hijriDate: string;
  approxGregorian: string;
  category: 'ramazan' | 'kandil' | 'bayram' | 'ozel';
  description: string;
  note?: string;
}

// Note: Exact Gregorian dates depend on local moon sighting / official calendars (e.g. Diyanet İşleri Başkanlığı).
export const RELIGIOUS_DAYS_LIST: ReligiousDay[] = [
  {
    id: 'regalib',
    name: 'Regaib Kandili',
    hijriDate: 'Recep ayının ilk cuma gecesi',
    approxGregorian: 'Resmî Diyanet takvimine bakınız',
    category: 'kandil',
    description: 'Üç ayların başlangıcını müjdeleyen, dua ve tövbe bilincini tazeleyen mübarek gecedir.',
  },
  {
    id: 'mirac',
    name: 'Mirac Kandili',
    hijriDate: '27 Recep',
    approxGregorian: 'Resmî Diyanet takvimine bakınız',
    category: 'kandil',
    description: 'İsrâ ve Mirac hadisesinin hatırlandığı, beş vakit namazın farz kılındığı gecedir.',
  },
  {
    id: 'berat',
    name: 'Berat Kandili',
    hijriDate: '15 Şaban',
    approxGregorian: 'Resmî Diyanet takvimine bakınız',
    category: 'kandil',
    description: 'Ramazan ayına hazırlık, muhasebe ve bağışlanma dileğiyle ihya edilen gecedir.',
  },
  {
    id: 'ramazan-baslangic',
    name: 'Ramazan-ı Şerif Başlangıcı',
    hijriDate: '1 Ramazan',
    approxGregorian: 'Hilal gözlemi / Diyanet takvimi',
    category: 'ramazan',
    description: 'Kur’an-ı Kerim’in indirilmeye başlandığı, oruç, teravih, infak ve paylaşma ayıdır.',
  },
  {
    id: 'kadir',
    name: 'Kadir Gecesi',
    hijriDate: '27 Ramazan (son on tek gecede aranır)',
    approxGregorian: 'Resmî Diyanet takvimine bakınız',
    category: 'ramazan',
    description: 'Kur’an’da "bin aydan daha hayırlı" olduğu bildirilen gecedir; kesin günü Ramazan’ın son on günündeki tek gecelerde aranması tavsiye edilir.',
    note: 'Sahih hadislerde son on gecenin tek gecelerinde aranması öğütlenmiştir (Buhârî, Leyletü’l-Kadr, 3).',
  },
  {
    id: 'ramazan-bayrami',
    name: 'Ramazan Bayramı',
    hijriDate: '1–3 Şevval',
    approxGregorian: 'Resmî Diyanet takvimine bakınız',
    category: 'bayram',
    description: 'Bir aylık orucun ardından şükür, sıla-i rahim, bayram namazı ve paylaşma günleridir.',
  },
  {
    id: 'kurban-bayrami',
    name: 'Kurban Bayramı',
    hijriDate: '10–13 Zilhicce',
    approxGregorian: 'Resmî Diyanet takvimine bakınız',
    category: 'bayram',
    description: 'Hz. İbrahim ve Hz. İsmail’in teslimiyetini hatırlatan, kurban, hac ve dayanışma bayramıdır.',
  },
  {
    id: 'hicri-yilbasi',
    name: 'Hicri Yılbaşı',
    hijriDate: '1 Muharrem',
    approxGregorian: 'Resmî Diyanet takvimine bakınız',
    category: 'ozel',
    description: 'Hz. Peygamber’in Mekke’den Medine’ye hicretini esas alan Hicri takvimin başlangıç günüdür.',
  },
  {
    id: 'asure',
    name: 'Aşure Günü',
    hijriDate: '10 Muharrem',
    approxGregorian: 'Resmî Diyanet takvimine bakınız',
    category: 'ozel',
    description: 'İslam tarihinde önemli kurtuluş ve ibret hatıralarını barındıran, paylaşmanın öne çıktığı gündür.',
  },
  {
    id: 'mevlid',
    name: 'Mevlid Kandili',
    hijriDate: '12 Rebîülevvel',
    approxGregorian: 'Resmî Diyanet takvimine bakınız',
    category: 'kandil',
    description: 'Sevgili Peygamberimiz Hz. Muhammed’in (s.a.v.) dünyaya teşrifinin anıldığı gecedir.',
  },
];

export function formatHijriDate(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('tr-TR-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return 'Hicri tarih cihazda desteklenmiyor';
  }
}

export const RAMADAN_CHECKLIST_ITEMS = [
  { id: 'sahur', label: 'Sahura kalktım ve niyet ettim', category: 'Oruç' },
  { id: 'bes-vakit', label: 'Beş vakit namazı vaktinde eda ettim', category: 'Namaz' },
  { id: 'kuran-okuma', label: 'Bugün Kur’an / meal okudum', category: 'Kur’an' },
  { id: 'teravih', label: 'Teravih namazını kıldım', category: 'Namaz' },
  { id: 'zikir-dua', label: 'Günlük zikir ve iftar duasını okudum', category: 'Zikir' },
  { id: 'iyilik', label: 'Bir iyilik, sadaka veya güzel söz paylaştım', category: 'Ahlak' },
];

export const VERIFIED_HADITHS = [
  {
    id: 'h-niyet',
    text: 'Ameller niyetlere göredir. Herkese ancak niyet ettiği şey vardır.',
    source: 'Buhârî, Bed’ü’l-vahy, 1; Müslim, İmâre, 155',
    grade: 'Sahih',
    topic: 'Niyet',
  },
  {
    id: 'h-kuran',
    text: 'Sizin en hayırlınız, Kur’an’ı öğrenen ve öğretendir.',
    source: 'Buhârî, Fezâilü’l-Kur’ân, 21',
    grade: 'Sahih',
    topic: 'Kur’an',
  },
  {
    id: 'h-kolaylastir',
    text: 'Kolaylaştırınız, zorlaştırmayınız; müjdeleyiniz, nefret ettirmeyiniz.',
    source: 'Buhârî, İlim, 11; Müslim, Cihâd, 6',
    grade: 'Sahih',
    topic: 'Ahlak',
  },
  {
    id: 'h-ahlak',
    text: 'Müminlerin iman bakımından en olgun olanları, ahlakı en güzel olanlardır.',
    source: 'Tirmizî, Radâ, 11; Ebû Dâvûd, Sünnet, 15',
    grade: 'Sahih',
    topic: 'Ahlak',
  },
  {
    id: 'h-tebessum',
    text: 'Mümin kardeşine tebessüm etmen senin için bir sadakadır.',
    source: 'Tirmizî, Birr, 36',
    grade: 'Hasen / Sahih',
    topic: 'İyilik',
  },
  {
    id: 'h-temizlik',
    text: 'Temizlik imanın yarısıdır.',
    source: 'Müslim, Tahâret, 1',
    grade: 'Sahih',
    topic: 'Temizlik',
  },
];
