import type { AbdestStep, PrayerSection, PrayerTypeGuide, SimulatorStep, TesbihItem } from '../types';

export const DAILY_REFLECTIONS = {
  verse: {
    arabic: 'إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَوْقُوتًا',
    translation: 'Şüphesiz namaz, müminler üzerine vakitleri belirlenmiş bir farzdır.',
    source: 'Nisâ Sûresi, 4/103',
  },
  hadith: {
    text: 'Kulun Rabbine en yakın olduğu an secde hâlidir; öyleyse secdede çokça dua edin.',
    source: 'Müslim, Salât, 215 (Sahih)',
  },
  dua: {
    arabic: 'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِنْ ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ',
    translation: 'Rabbim! Beni ve soyumdan gelecekleri namazını dosdoğru kılanlardan eyle. Rabbimiz, duamı kabul buyur.',
    source: 'İbrâhîm Suresi, 14/40',
  },
};

interface RekatBuildOpts {
  prefix: string;
  sectionLabel: string;
  niyetText: string;
  rekatCount: 2 | 3 | 4;
  kind: 'sunnet-muekkede' | 'sunnet-gayrimuekkede' | 'farz' | 'vitir' | 'cuma-farz' | 'teravih';
  surahs?: [string, string, string?, string?];
}

function buildSectionSteps(opts: RekatBuildOpts): SimulatorStep[] {
  const { prefix, sectionLabel, niyetText, rekatCount, kind } = opts;
  const isFarz = kind === 'farz' || kind === 'cuma-farz';
  const isGayriMuekkede = kind === 'sunnet-gayrimuekkede';
  const isVitir = kind === 'vitir';
  const s1 = opts.surahs?.[0] ?? 'ihlas';
  const s2 = opts.surahs?.[1] ?? 'kevser';
  const s3 = opts.surahs?.[2] ?? 'felak';
  const s4 = opts.surahs?.[3] ?? 'nas';

  const mk = (
    num: number,
    rekat: number,
    transitionId: string,
    title: string,
    instruction: string,
    duaIds: string[],
    note?: string
  ): SimulatorStep => ({
    id: `${prefix}-${num}`,
    rekat,
    transitionId,
    title,
    instruction,
    duaIds,
    note,
    sectionLabel,
  });

  const steps: SimulatorStep[] = [
    mk(
      1,
      1,
      'niyet-tekbir',
      'Niyet ve İftitah Tekbiri',
      `Kıbleye dönerek "${niyetText}" şeklinde niyet edin, elleri kulak hizasına kaldırıp "Allâhü Ekber" diyerek namaza başlayın.`,
      ['tekbir', 'subhaneke'],
      kind === 'cuma-farz'
        ? 'Cuma hutbesi sessizce dinlendikten sonra imam arkasında cemaatle kılınır. İmam kıraati açıktan okuduğunda cemaat yalnız Sübhaneke okur ve sessizce dinler.'
        : 'Hanefide eller göbek altında bağlanır; kadınlar elleri göğüs üzerinde tutar. Ardından sessizce Sübhaneke okunur.'
    ),
    mk(
      2,
      1,
      'kiyam-ruku',
      '1. Rekât Kıyam ve Rükû',
      'Fâtiha ve bir zamm-ı sûre okuduktan sonra "Allâhü Ekber" diyerek sırt yere paralel olacak biçimde rükûya eğilin.',
      ['fatiha', s1, 'ruku-tesbih'],
      'Rükûda baş ile sırt aynı hizada tutulur ve üç defa "Sübhâne Rabbiye’l-azîm" okunur.'
    ),
    mk(
      3,
      1,
      'ruku-kavme',
      'Rükûdan Doğrulma (Kavme)',
      '"Semiallâhü limen hamideh" diyerek tam doğrulun ve kısa bir an sükûnetle durup "Rabbenâ leke’l-hamd" deyin.',
      ['kavme-tesbih']
    ),
    mk(
      4,
      1,
      'kavme-secde',
      'Birinci Secde',
      '"Allâhü Ekber" diyerek önce dizler, ardından eller, burun ve alın sırasıyla yere gelecek biçimde secdeye inin.',
      ['secde-tesbih']
    ),
    mk(
      5,
      1,
      'secde-celse',
      'İki Secde Arası Oturuş (Celse)',
      '"Allâhü Ekber" diyerek doğrulup kısa bir an oturun; eller uyluklar üzerinde serbest kalır.',
      ['celse-dua']
    ),
    mk(
      6,
      1,
      'celse-secde',
      'İkinci Secde',
      'Tekrar "Allâhü Ekber" diyerek ikinci kez secdeye gidin ve üç defa tesbih okuyun.',
      ['secde-tesbih']
    ),
    mk(
      7,
      2,
      'secde-kiyam',
      '2. Rekâta Kalkış ve Kıraat',
      '"Allâhü Ekber" diyerek ikinci rekât kıyamına geçin; besmeleyle Fâtiha ve bir zamm-ı sûre okuyun.',
      ['fatiha', s2],
      'İkinci rekâtta Sübhaneke okunmaz; doğrudan besmeleyle Fâtiha sûresi okunur.'
    ),
    mk(
      8,
      2,
      'kiyam-ruku',
      '2. Rekât Rükû',
      'Tekbir alarak rükûya eğilin, sırtınızı düz tutun ve üç defa rükû tesbihi okuyun.',
      ['ruku-tesbih']
    ),
    mk(
      9,
      2,
      'ruku-kavme',
      '2. Rekât Doğrulma',
      'Sükûnetle tam dik duruşa geçin ve kavme zikrini okuyun.',
      ['kavme-tesbih']
    ),
    mk(
      10,
      2,
      'kavme-secde',
      '2. Rekât Birinci Secde',
      'Tekbir ile secdeye inin ve üç kez "Sübhâne Rabbiye’l-a‘lâ" deyin.',
      ['secde-tesbih']
    ),
    mk(
      11,
      2,
      'secde-celse',
      '2. Rekât Ara Oturuş',
      'Birinci secdeden doğrulup kısa bir an oturun.',
      ['celse-dua']
    ),
    mk(
      12,
      2,
      'celse-secde',
      '2. Rekât İkinci Secde',
      'Tekbir alarak ikinci secdeyi tamamlayın.',
      ['secde-tesbih']
    ),
  ];

  if (rekatCount === 2) {
    steps.push(
      mk(
        13,
        2,
        'oturus-selam',
        'Son Oturuş ve Selam',
        'Ettehiyyâtü, Salli-Bârik ve Rabbenâ dualarını okuyup önce sağa, sonra sola selam vererek bu bölümü tamamlayın.',
        ['ettehiyyatu', 'salli', 'barik', 'rabbena-atina', 'rabbenagfirli', 'selam']
      )
    );
    return steps;
  }

  // First sitting (Ka'de-i Ûlâ) for 3 or 4 rekat prayers
  steps.push(
    mk(
      13,
      2,
      'secde-celse',
      'İlk Oturuş (Ka’de-i Ûlâ)',
      isGayriMuekkede
        ? 'İkinci rekât sonunda oturup Ettehiyyâtü ile birlikte Salli ve Bârik dualarını okuyun; ardından 3. rekâta kalkın.'
        : 'İkinci rekât sonunda oturup yalnızca Ettehiyyâtü okuyun; Salli-Bârik okumadan üçüncü rekâta kalkın.',
      isGayriMuekkede ? ['ettehiyyatu', 'salli', 'barik'] : ['ettehiyyatu'],
      isGayriMuekkede
        ? 'Hanefi mezhebinde ikindi sünneti ve yatsının ilk sünneti gayr-i müekkededir; ilk oturuşta Salli-Bârik okunması sünnettir.'
        : 'Farz, vitir ve müekkede sünnetlerde ilk oturuşta yalnızca Ettehiyyâtü okunur.'
    )
  );

  // 3rd Rekat
  if (isVitir) {
    steps.push(
      mk(
        14,
        3,
        'secde-kiyam',
        '3. Rekât Kıyam, Tekbir ve Kunut',
        'Üçüncü rekâtta Fâtiha ve bir zamm-ı sûre okuduktan sonra elleri kulak hizasına kaldırıp "Allâhü Ekber" deyin, tekrar bağlayıp Kunut dualarını okuyun.',
        ['fatiha', s3, 'tekbir', 'kunut-1', 'kunut-2'],
        'Hanefide Vitir namazı vaciptir ve Kunut duaları 3. rekâtta rükûdan önce okunur. Şafii mezhebinde rükûdan sonra okunur.'
      ),
      mk(
        15,
        3,
        'kiyam-ruku',
        '3. Rekât Rükû ve Secdeler',
        'Kunut dualarının ardından tekbir ile rükûya eğilin; kavme ve iki secdeyi tamamlayıp son oturuşa geçin.',
        ['ruku-tesbih', 'kavme-tesbih', 'secde-tesbih', 'celse-dua']
      ),
      mk(
        16,
        3,
        'oturus-selam',
        'Son Oturuş ve Selam',
        'Ettehiyyâtü, Salli-Bârik ve Rabbenâ dualarının ardından önce sağa, sonra sola selam verin.',
        ['ettehiyyatu', 'salli', 'barik', 'rabbena-atina', 'rabbenagfirli', 'selam']
      )
    );
    return steps;
  }

  const thirdDua = isGayriMuekkede
    ? ['subhaneke', 'fatiha', s3]
    : isFarz
      ? ['fatiha']
      : ['fatiha', s3];

  const thirdNote = isGayriMuekkede
    ? 'Gayr-i müekkede sünnetin 3. rekâtında yeniden Sübhaneke, Eûzü-Besmele, Fâtiha ve zamm-ı sûre okunur.'
    : isFarz
      ? 'Hanefi mezhebinde farz namazların 3. ve 4. rekâtlarında yalnız Fâtiha sûresi okunur.'
      : 'Müekkede sünnetin 3. ve 4. rekâtlarında Fâtiha ile birlikte bir zamm-ı sûre okunur.';

  steps.push(
    mk(
      14,
      3,
      'secde-kiyam',
      isGayriMuekkede
        ? '3. Rekât Kıyam (Sübhaneke + Fâtiha + Sûre)'
        : isFarz
          ? '3. Rekât Kıyam (Sadece Fâtiha)'
          : '3. Rekât Kıyam (Fâtiha + Sûre)',
      isGayriMuekkede
        ? 'Üçüncü rekâta kalkıp sessizce Sübhaneke okuyun, ardından Eûzü-Besmele ile Fâtiha ve zamm-ı sûre okuyun.'
        : isFarz
          ? 'Üçüncü rekâta kalkıp besmeleyle yalnızca Fâtiha sûresini okuyun.'
          : 'Üçüncü rekâta kalkıp besmeleyle Fâtiha ve bir zamm-ı sûre okuyun.',
      thirdDua,
      thirdNote
    ),
    mk(
      15,
      3,
      'kiyam-ruku',
      '3. Rekât Rükû ve Secdeler',
      'Rükû, kavme, birinci secde, ara oturuş ve ikinci secdeyi aynı sükûnetle yerine getirin.',
      ['ruku-tesbih', 'kavme-tesbih', 'secde-tesbih', 'celse-dua']
    )
  );

  if (rekatCount === 3) {
    steps.push(
      mk(
        16,
        3,
        'oturus-selam',
        'Son Oturuş ve Selam',
        'Ettehiyyâtü, Salli-Bârik ve Rabbenâ dualarının ardından önce sağa, sonra sola selam verin.',
        ['ettehiyyatu', 'salli', 'barik', 'rabbena-atina', 'rabbenagfirli', 'selam']
      )
    );
    return steps;
  }

  // 4th Rekat
  steps.push(
    mk(
      16,
      4,
      'secde-kiyam',
      isFarz ? '4. Rekât Kıyam (Sadece Fâtiha)' : '4. Rekât Kıyam (Fâtiha + Sûre)',
      isFarz
        ? 'Dördüncü rekâta kalkıp yalnız Fâtiha okuyun; rükû, doğrulma ve iki secdeyi tamamlayıp son oturuşa geçin.'
        : 'Dördüncü rekâta kalkıp Fâtiha ve bir zamm-ı sûre okuyun; rükû ve iki secdeyi tamamlayıp son oturuşa geçin.',
      isFarz ? ['fatiha', 'ruku-tesbih', 'kavme-tesbih', 'secde-tesbih'] : ['fatiha', s4, 'ruku-tesbih', 'secde-tesbih']
    ),
    mk(
      17,
      4,
      'oturus-selam',
      'Son Oturuş ve Selam',
      'Ettehiyyâtü, Salli-Bârik ve Rabbenâ dualarını okuyup önce sağa, sonra sola selam vererek namazı tamamlayın.',
      ['ettehiyyatu', 'salli', 'barik', 'rabbena-atina', 'rabbenagfirli', 'selam']
    )
  );

  return steps;
}

function combineFullPrayer(id: string, label: string, description: string, sections: PrayerSection[]): PrayerSection {
  const rekatCount = sections.reduce((sum, s) => sum + s.rekatCount, 0);
  const steps = sections.flatMap((s) =>
    s.steps.map((st) => ({
      ...st,
      id: `${id}-${st.id}`,
      sectionLabel: s.label,
    }))
  );
  return {
    id,
    label,
    kind: 'tam',
    rekatCount,
    description,
    steps,
  };
}

// ---------- Build Sections for All 8 Simulator Prayers ----------

const sabahSunnet: PrayerSection = {
  id: 'sabah-sunnet',
  label: '2 Sünnet',
  kind: 'sunnet',
  rekatCount: 2,
  description: 'Sabah namazının müekked sünnetidir; farzdan önce kılınır.',
  steps: buildSectionSteps({
    prefix: 'sabah-s',
    sectionLabel: 'Sabah · 2 Rekât Sünnet',
    niyetText: 'Niyet ettim Allah rızası için bugünkü sabah namazının sünnetini kılmaya',
    rekatCount: 2,
    kind: 'sunnet-muekkede',
    surahs: ['ihlas', 'kevser'],
  }),
};
const sabahFarz: PrayerSection = {
  id: 'sabah-farz',
  label: '2 Farz',
  kind: 'farz',
  rekatCount: 2,
  description: 'Sabah namazının farzıdır; erkekler için kamet getirildikten sonra kılınır.',
  steps: buildSectionSteps({
    prefix: 'sabah-f',
    sectionLabel: 'Sabah · 2 Rekât Farz',
    niyetText: 'Niyet ettim Allah rızası için bugünkü sabah namazının farzını kılmaya',
    rekatCount: 2,
    kind: 'farz',
    surahs: ['felak', 'nas'],
  }),
};

const ogleIlk: PrayerSection = {
  id: 'ogle-ilk-sunnet',
  label: '4 İlk Sünnet',
  kind: 'sunnet',
  rekatCount: 4,
  description: 'Öğle namazının 4 rekât müekkede ilk sünnetidir.',
  steps: buildSectionSteps({
    prefix: 'ogle-s1',
    sectionLabel: 'Öğle · 4 Rekât İlk Sünnet',
    niyetText: 'Niyet ettim Allah rızası için bugünkü öğle namazının ilk sünnetini kılmaya',
    rekatCount: 4,
    kind: 'sunnet-muekkede',
    surahs: ['ihlas', 'kevser', 'felak', 'nas'],
  }),
};
const ogleFarz: PrayerSection = {
  id: 'ogle-farz',
  label: '4 Farz',
  kind: 'farz',
  rekatCount: 4,
  description: 'Öğle namazının 4 rekât farzıdır; 3. ve 4. rekâtta yalnız Fâtiha okunur.',
  steps: buildSectionSteps({
    prefix: 'ogle-f',
    sectionLabel: 'Öğle · 4 Rekât Farz',
    niyetText: 'Niyet ettim Allah rızası için bugünkü öğle namazının farzını kılmaya',
    rekatCount: 4,
    kind: 'farz',
    surahs: ['ihlas', 'kevser'],
  }),
};
const ogleSon: PrayerSection = {
  id: 'ogle-son-sunnet',
  label: '2 Son Sünnet',
  kind: 'sunnet',
  rekatCount: 2,
  description: 'Öğle namazının 2 rekât müekkede son sünnetidir.',
  steps: buildSectionSteps({
    prefix: 'ogle-s2',
    sectionLabel: 'Öğle · 2 Rekât Son Sünnet',
    niyetText: 'Niyet ettim Allah rızası için bugünkü öğle namazının son sünnetini kılmaya',
    rekatCount: 2,
    kind: 'sunnet-muekkede',
    surahs: ['felak', 'nas'],
  }),
};

const ikindiSunnet: PrayerSection = {
  id: 'ikindi-sunnet',
  label: '4 Sünnet',
  kind: 'sunnet',
  rekatCount: 4,
  description: 'Gayr-i müekkede sünnettir; ilk oturuşta Salli-Bârik, 3. rekât başında Sübhaneke okunur.',
  steps: buildSectionSteps({
    prefix: 'ikindi-s',
    sectionLabel: 'İkindi · 4 Rekât Sünnet',
    niyetText: 'Niyet ettim Allah rızası için bugünkü ikindi namazının sünnetini kılmaya',
    rekatCount: 4,
    kind: 'sunnet-gayrimuekkede',
    surahs: ['ihlas', 'kevser', 'felak', 'nas'],
  }),
};
const ikindiFarz: PrayerSection = {
  id: 'ikindi-farz',
  label: '4 Farz',
  kind: 'farz',
  rekatCount: 4,
  description: 'İkindi namazının 4 rekât farzıdır.',
  steps: buildSectionSteps({
    prefix: 'ikindi-f',
    sectionLabel: 'İkindi · 4 Rekât Farz',
    niyetText: 'Niyet ettim Allah rızası için bugünkü ikindi namazının farzını kılmaya',
    rekatCount: 4,
    kind: 'farz',
    surahs: ['ihlas', 'kevser'],
  }),
};

const aksamFarz: PrayerSection = {
  id: 'aksam-farz',
  label: '3 Farz',
  kind: 'farz',
  rekatCount: 3,
  description: 'Akşam namazında önce 3 rekât farz kılınır.',
  steps: buildSectionSteps({
    prefix: 'aksam-f',
    sectionLabel: 'Akşam · 3 Rekât Farz',
    niyetText: 'Niyet ettim Allah rızası için bugünkü akşam namazının farzını kılmaya',
    rekatCount: 3,
    kind: 'farz',
    surahs: ['ihlas', 'kevser'],
  }),
};
const aksamSunnet: PrayerSection = {
  id: 'aksam-sunnet',
  label: '2 Sünnet',
  kind: 'sunnet',
  rekatCount: 2,
  description: 'Akşam farzından sonra kılınan 2 rekât müekkede sünnettir.',
  steps: buildSectionSteps({
    prefix: 'aksam-s',
    sectionLabel: 'Akşam · 2 Rekât Sünnet',
    niyetText: 'Niyet ettim Allah rızası için bugünkü akşam namazının sünnetini kılmaya',
    rekatCount: 2,
    kind: 'sunnet-muekkede',
    surahs: ['felak', 'nas'],
  }),
};

const yatsiIlk: PrayerSection = {
  id: 'yatsi-ilk-sunnet',
  label: '4 İlk Sünnet',
  kind: 'sunnet',
  rekatCount: 4,
  description: 'Yatsının gayr-i müekkede ilk sünnetidir; ilk oturuşta Salli-Bârik, 3. rekâtta Sübhaneke okunur.',
  steps: buildSectionSteps({
    prefix: 'yatsi-s1',
    sectionLabel: 'Yatsı · 4 Rekât İlk Sünnet',
    niyetText: 'Niyet ettim Allah rızası için bugünkü yatsı namazının ilk sünnetini kılmaya',
    rekatCount: 4,
    kind: 'sunnet-gayrimuekkede',
    surahs: ['ihlas', 'kevser', 'felak', 'nas'],
  }),
};
const yatsiFarz: PrayerSection = {
  id: 'yatsi-farz',
  label: '4 Farz',
  kind: 'farz',
  rekatCount: 4,
  description: 'Yatsı namazının 4 rekât farzıdır.',
  steps: buildSectionSteps({
    prefix: 'yatsi-f',
    sectionLabel: 'Yatsı · 4 Rekât Farz',
    niyetText: 'Niyet ettim Allah rızası için bugünkü yatsı namazının farzını kılmaya',
    rekatCount: 4,
    kind: 'farz',
    surahs: ['ihlas', 'kevser'],
  }),
};
const yatsiSon: PrayerSection = {
  id: 'yatsi-son-sunnet',
  label: '2 Son Sünnet',
  kind: 'sunnet',
  rekatCount: 2,
  description: 'Yatsı farzından sonra kılınan 2 rekât müekkede sünnettir.',
  steps: buildSectionSteps({
    prefix: 'yatsi-s2',
    sectionLabel: 'Yatsı · 2 Rekât Son Sünnet',
    niyetText: 'Niyet ettim Allah rızası için bugünkü yatsı namazının son sünnetini kılmaya',
    rekatCount: 2,
    kind: 'sunnet-muekkede',
    surahs: ['felak', 'nas'],
  }),
};
const vitirVacip: PrayerSection = {
  id: 'vitir-vacip',
  label: '3 Vitir (Kunut)',
  kind: 'vacip',
  rekatCount: 3,
  description: 'Hanefide vacip olan 3 rekâtlı Vitir namazıdır; 3. rekâtta rükûdan önce Kunut duaları okunur.',
  steps: buildSectionSteps({
    prefix: 'vitir-v',
    sectionLabel: 'Vitir · 3 Rekât Vacip',
    niyetText: 'Niyet ettim Allah rızası için bugünkü vitir namazını kılmaya',
    rekatCount: 3,
    kind: 'vitir',
    surahs: ['ihlas', 'felak', 'nas'],
  }),
};

const cumaIlk: PrayerSection = {
  id: 'cuma-ilk-sunnet',
  label: '4 İlk Sünnet',
  kind: 'sunnet',
  rekatCount: 4,
  description: 'Cuma namazının hutbeden önce kılınan 4 rekât ilk sünnetidir.',
  steps: buildSectionSteps({
    prefix: 'cuma-s1',
    sectionLabel: 'Cuma · 4 Rekât İlk Sünnet',
    niyetText: 'Niyet ettim Allah rızası için bugünkü cuma namazının ilk sünnetini kılmaya',
    rekatCount: 4,
    kind: 'sunnet-muekkede',
    surahs: ['ihlas', 'kevser', 'felak', 'nas'],
  }),
};
const cumaFarz: PrayerSection = {
  id: 'cuma-farz',
  label: '2 Farz (Cemaat)',
  kind: 'farz',
  rekatCount: 2,
  description: 'Hutbe sonrasında imamla birlikte cemaat olarak kılınan 2 rekât farzdır.',
  steps: buildSectionSteps({
    prefix: 'cuma-f',
    sectionLabel: 'Cuma · 2 Rekât Farz',
    niyetText: 'Niyet ettim Allah rızası için bugünkü cuma namazının farzını kılmaya, uydum hazır olan imama',
    rekatCount: 2,
    kind: 'cuma-farz',
    surahs: ['ihlas', 'kevser'],
  }),
};
const cumaSon: PrayerSection = {
  id: 'cuma-son-sunnet',
  label: '4 Son Sünnet',
  kind: 'sunnet',
  rekatCount: 4,
  description: 'Cuma farzından sonra kılınan 4 rekât son sünnettir.',
  steps: buildSectionSteps({
    prefix: 'cuma-s2',
    sectionLabel: 'Cuma · 4 Rekât Son Sünnet',
    niyetText: 'Niyet ettim Allah rızası için bugünkü cuma namazının son sünnetini kılmaya',
    rekatCount: 4,
    kind: 'sunnet-muekkede',
    surahs: ['ihlas', 'kevser', 'felak', 'nas'],
  }),
};

const teravihTwo: PrayerSection = {
  id: 'teravih-2',
  label: '2 Rekât Düzeni',
  kind: 'sunnet',
  rekatCount: 2,
  description: 'Teravih 20 rekât olarak kılınır; iki rekâtta bir selam verilerek 10 kez tekrar edilir.',
  steps: buildSectionSteps({
    prefix: 'ter-2',
    sectionLabel: 'Teravih · 2 Rekât Örnek',
    niyetText: 'Niyet ettim Allah rızası için teravih namazını kılmaya',
    rekatCount: 2,
    kind: 'teravih',
    surahs: ['ihlas', 'kevser'],
  }),
};
const teravihFour: PrayerSection = {
  id: 'teravih-4',
  label: '4 Rekât Düzeni',
  kind: 'sunnet',
  rekatCount: 4,
  description: 'Dört rekâtta bir selam verilecekse ilk oturuşta Salli-Bârik, 3. rekâtta Sübhaneke okunarak 5 kez tekrar edilir.',
  steps: buildSectionSteps({
    prefix: 'ter-4',
    sectionLabel: 'Teravih · 4 Rekât Örnek',
    niyetText: 'Niyet ettim Allah rızası için teravih namazını kılmaya',
    rekatCount: 4,
    kind: 'sunnet-gayrimuekkede',
    surahs: ['ihlas', 'kevser', 'felak', 'nas'],
  }),
};

export const PRAYER_TYPES: PrayerTypeGuide[] = [
  {
    id: 'sabah',
    name: 'Sabah Namazı',
    timeWindow: 'İmsak – Güneş doğuşu',
    category: 'bes-vakit',
    totalRekat: 4,
    breakdown: '2 Sünnet + 2 Farz',
    summary: 'Günün ilk namazıdır. İki rekât sünnet müekkededir; ardından iki rekât farz kılınır.',
    simulatorSteps: sabahFarz.steps,
    sections: [
      sabahSunnet,
      sabahFarz,
      combineFullPrayer('sabah-tam', 'Tam Vakit (4)', 'Sabahın 2 sünneti ve 2 farzı sırasıyla tek akışta.', [sabahSunnet, sabahFarz]),
    ],
  },
  {
    id: 'ogle',
    name: 'Öğle Namazı',
    timeWindow: 'Güneşin tepeyi aşması – İkindi',
    category: 'bes-vakit',
    totalRekat: 10,
    breakdown: '4 İlk Sünnet + 4 Farz + 2 Son Sünnet',
    summary: 'Öğle vakti kılınan 10 rekâtlık namazdır. İlk sünnet ve farz dörder rekât, son sünnet iki rekâttır.',
    simulatorSteps: ogleFarz.steps,
    sections: [
      ogleIlk,
      ogleFarz,
      ogleSon,
      combineFullPrayer('ogle-tam', 'Tam Vakit (10)', '4 ilk sünnet, 4 farz ve 2 son sünnet sırasıyla tek akışta.', [ogleIlk, ogleFarz, ogleSon]),
    ],
  },
  {
    id: 'ikindi',
    name: 'İkindi Namazı',
    timeWindow: 'İkindi vakti – Akşam',
    category: 'bes-vakit',
    totalRekat: 8,
    breakdown: '4 Sünnet + 4 Farz',
    summary: 'İkindinin sünneti gayr-i müekkededir; ilk oturuşta Salli-Bârik okunup 3. rekâtta Sübhaneke okunması Hanefide sünnettir.',
    simulatorSteps: ikindiFarz.steps,
    sections: [
      ikindiSunnet,
      ikindiFarz,
      combineFullPrayer('ikindi-tam', 'Tam Vakit (8)', '4 sünnet ve 4 farz sırasıyla tek akışta.', [ikindiSunnet, ikindiFarz]),
    ],
  },
  {
    id: 'aksam',
    name: 'Akşam Namazı',
    timeWindow: 'Güneş batışı – Yatsı',
    category: 'bes-vakit',
    totalRekat: 5,
    breakdown: '3 Farz + 2 Sünnet',
    summary: 'Akşam namazında önce üç rekât farz, ardından iki rekât müekkede sünnet kılınır.',
    simulatorSteps: aksamFarz.steps,
    sections: [
      aksamFarz,
      aksamSunnet,
      combineFullPrayer('aksam-tam', 'Tam Vakit (5)', '3 farz ve 2 sünnet sırasıyla tek akışta.', [aksamFarz, aksamSunnet]),
    ],
  },
  {
    id: 'yatsi',
    name: 'Yatsı Namazı',
    timeWindow: 'Yatsı – İmsak',
    category: 'bes-vakit',
    totalRekat: 13,
    breakdown: '4 İlk Sünnet + 4 Farz + 2 Son Sünnet + 3 Vitir (Vacip)',
    summary: 'Günün son farz namazıdır. Ardından kılınan üç rekâtlık Vitir namazında Hanefi mezhebinde 3. rekâtta rükûdan önce Kunut duaları okunur.',
    mezhepNote: 'Şafii mezhebinde vitir müekked sünnettir ve 2+1 rekât hâlinde de kılınabilir.',
    simulatorSteps: yatsiFarz.steps,
    sections: [
      yatsiIlk,
      yatsiFarz,
      yatsiSon,
      vitirVacip,
      combineFullPrayer('yatsi-tam', 'Tam Vakit (13)', 'İlk sünnet, farz, son sünnet ve vitir sırasıyla tek akışta.', [yatsiIlk, yatsiFarz, yatsiSon, vitirVacip]),
    ],
  },
  {
    id: 'vitir',
    name: 'Vitir Namazı',
    timeWindow: 'Yatsı namazından sonra – İmsak öncesi',
    category: 'bes-vakit',
    totalRekat: 3,
    breakdown: '3 Rekât Vacip (Kunut dualı)',
    summary: 'Günün son namazıdır; 3. rekâtta Fâtiha ve zamm-ı sûre sonrası tekbir alınarak Kunut 1 ve Kunut 2 duaları okunur.',
    mezhepNote: 'Hanefide vaciptir; diğer üç mezhepte sünnet-i müekkededir.',
    simulatorSteps: vitirVacip.steps,
    sections: [vitirVacip],
  },
  {
    id: 'cuma',
    name: 'Cuma Namazı',
    timeWindow: 'Cuma günü öğle vakti',
    category: 'cemaat-ozel',
    totalRekat: 10,
    breakdown: '4 İlk Sünnet + 2 Farz (Cemaat) + 4 Son Sünnet',
    summary: 'Hutbe ile birlikte cemaatle kılınan haftalık farz ibadettir. Hutbe sessizce dinlenir.',
    simulatorSteps: cumaFarz.steps,
    sections: [
      cumaIlk,
      cumaFarz,
      cumaSon,
      combineFullPrayer('cuma-tam', 'Tam Vakit (10)', 'İlk sünnet, 2 farz (cemaat) ve son sünnet tek akışta.', [cumaIlk, cumaFarz, cumaSon]),
    ],
  },
  {
    id: 'teravih',
    name: 'Teravih Namazı',
    timeWindow: 'Ramazan geceleri yatsı sonrası',
    category: 'nafile',
    totalRekat: 20,
    breakdown: '20 Rekât Müekked Sünnet (2 veya 4 rekâtta bir selam)',
    summary: 'Ramazan ayına özel sünnet namazıdır; cemaatle veya bireysel kılınabilir.',
    simulatorSteps: teravihTwo.steps,
    sections: [teravihTwo, teravihFour],
  },
  {
    id: 'bayram',
    name: 'Bayram Namazı',
    timeWindow: 'Ramazan ve Kurban Bayramı sabahı',
    category: 'cemaat-ozel',
    totalRekat: 2,
    breakdown: '2 Rekât Vacip (Zevâid tekbirli)',
    summary: 'Hanefide vacip olan bayram namazında her rekâtta üçer ilave (zevâid) tekbir alınır.',
    mezhepNote: 'Şafii mezhebinde birinci rekâtta 7, ikinci rekâtta 5 ilave tekbir alınır ve sünnet-i müekkededir.',
  },
  {
    id: 'cenaze',
    name: 'Cenaze Namazı',
    timeWindow: 'Vefat sonrası defin öncesi',
    category: 'cemaat-ozel',
    totalRekat: 0,
    breakdown: 'Rükû ve secdesiz, 4 tekbirli dua',
    summary: 'Farz-ı kifâye olan bu namaz ayakta dört tekbirle kılınır; rükû ve secde yoktur. Sübhaneke, salavat ve cenaze duası okunur.',
  },
  {
    id: 'teheccud',
    name: 'Teheccüd Namazı',
    timeWindow: 'Gece uyuyup kalktıktan sonra imsak öncesi',
    category: 'nafile',
    totalRekat: 2,
    breakdown: '2 ila 8 Rekât Nafile',
    summary: 'Gecenin son üçte birinde kılınması tavsiye edilen faziletli nafile namazdır.',
  },
];

export const NAMAZ_FUNDAMENTALS = [
  {
    title: 'Namazın Dışındaki Şartları (6)',
    items: [
      'Hadesten tahâret: Abdestsizlik veya cünüplük hâlinden temizlenmek.',
      'Necasetten tahâret: Bedenin, elbisenin ve namaz kılınacak yerin temiz olması.',
      'Setr-i avret: Vücudun örtülmesi gereken yerlerini örtmek.',
      'İstikbâl-i kıble: Yüzünü Kâbe yönüne dönmek.',
      'Vakit: Kılınacak namazın vaktinin girmiş olması.',
      'Niyet: Hangi namazı kılacağına kalben karar vermek.',
    ],
  },
  {
    title: 'Namazın İçindeki Rükünleri / Farzları (6)',
    items: [
      'İftitah tekbiri: Namaza "Allâhü Ekber" diyerek başlamak.',
      'Kıyam: Gücü yetenlerin namazı ayakta kılması.',
      'Kıraat: Kur’ân’dan belirlenen miktarda ayet okumak.',
      'Rükû: Elleri dizlere koyup sırtı düzleştirecek şekilde eğilmek.',
      'Secde: Her rekâtta iki kez alın, burun, eller, dizler ve ayak parmaklarını yere koymak.',
      'Ka’de-i âhire: Son rekâtın sonunda Ettehiyyâtü okuyacak kadar oturmak.',
    ],
  },
  {
    title: 'Namazı Bozan Başlıca Durumlar',
    items: [
      'Namazda konuşmak, yemek veya içmek.',
      'Kıbleden göğsü çevirmek.',
      'Abdestin bozulması.',
      'Amel-i kesîr (namaz dışından bakıldığında namazda değilmiş izlenimi veren sürekli hareket).',
      'Namazın farzlarından birini bilerek terk etmek.',
      'Kendi veya başkasının duyacağı şekilde sesli gülmek (kahkaha).',
    ],
  },
];

export const NAMAZ_FAQ = [
  {
    q: 'Secdeye giderken önce dizler mi yoksa eller mi yere konur?',
    a: 'Hanefi mezhebinde (ve çoğunluğa göre) ayakta iken önce dizler, sonra eller, ardından burun ve alın yere konur. Maliki mezhebinde ise önce ellerin yere konması tercih edilir. Animasyon stüdyomuzda Hanefi düzeni esas alınmış, fark notları eklenmiştir.',
  },
  {
    q: 'Namazı yeni öğreniyorum; duaları tam bilmiyorsam ne yapmalıyım?',
    a: 'Başlangıçta Sübhaneke, Fâtiha, bir kısa sûre (ör. İhlâs) ve Ettehiyyâtü ile başlayıp zamanla Salli-Bârik ve Rabbenâ dualarını ezberlemek süreci kolaylaştırır. Bu uygulama yalnızca öğrenme rehberidir; ezberlerken acele etmeden tekrar etmek en sağlıklı yöntemdir.',
  },
  {
    q: 'Bu uygulamadaki simülatör gerçek namazın yerine geçer mi?',
    a: 'Hayır. NÛRÂ’daki animasyon ve simülatör tamamen eğitim amaçlıdır. Gerçek namaz, abdestli olarak kıbleye dönüp bilinç ve huşû ile eda edilir.',
  },
  {
    q: 'Namaz vakitleri neden birkaç dakika farklılık gösterebilir?',
    a: 'Bu sürümde vakitler internet gerektirmeden astronomik güneş açılarıyla yaklaşık hesaplanır. Ramazan imsakiyesi ve kesin vakit takibi için resmî Diyanet İşleri Başkanlığı takvimini referans almanız önerilir.',
  },
];

export const ABDEST_STEPS: AbdestStep[] = [
  {
    order: 1,
    title: 'Niyet ve Besmele',
    type: 'niyet',
    description: 'Kalben "Allah rızası için abdest almaya" niyet edilir ve "Eûzü billâhi mine’ş-şeytâni’r-racîm, Bismillâhirrahmânirrahîm" denir.',
    mezhepNote: 'Hanefide niyet sünnet, Şafii mezhebinde ise yüzü yıkarken niyet etmek farzdır.',
  },
  {
    order: 2,
    title: 'Elleri Yıkamak',
    type: 'sunnet',
    count: '3 kez',
    description: 'Eller bileklere kadar parmak araları ovalanarak üç kez yıkanır.',
  },
  {
    order: 3,
    title: 'Ağza Su Vermek (Mazmaza)',
    type: 'sunnet',
    count: '3 kez',
    description: 'Sağ avuçla ağza üç kez su alınıp çalkalanır.',
  },
  {
    order: 4,
    title: 'Burna Su Vermek (İstinşâk)',
    type: 'sunnet',
    count: '3 kez',
    description: 'Sağ elle burna üç kez su çekilip sol elle temizlenir.',
  },
  {
    order: 5,
    title: 'Yüzü Yıkamak',
    type: 'farz',
    count: '3 kez',
    description: 'Alında saç bitiminden çene altına ve bir kulak yumuşağından diğerine kadar yüzün tamamı kuru yer kalmayacak şekilde yıkanır.',
  },
  {
    order: 6,
    title: 'Kolları Dirseklerle Beraber Yıkamak',
    type: 'farz',
    count: '3 kez',
    description: 'Önce sağ, sonra sol kol parmak uçlarından dirsekler de dâhil olacak şekilde üçer kez yıkanır.',
  },
  {
    order: 7,
    title: 'Başı Meshetmek',
    type: 'farz',
    count: '1 kez',
    description: 'Islak ellerle başın en az dörtte biri (sünnete uygun olarak tamamı) meshedilir.',
    mezhepNote: 'Hanefide başın dörtte biri farzdır; Şafiide az bir kısmı, Malikide ise tamamı farz kabul edilir.',
  },
  {
    order: 8,
    title: 'Kulakları ve Enseyi Meshetmek',
    type: 'sunnet',
    count: '1 kez',
    description: 'İşaret parmaklarıyla kulak içi, baş parmaklarla kulak arkası; kalan üç parmağın sırtıyla ense meshedilir.',
  },
  {
    order: 9,
    title: 'Ayakları Topuklarla Beraber Yıkamak',
    type: 'farz',
    count: '3 kez',
    description: 'Önce sağ, sonra sol ayak parmak araları ovalanarak topuklarla birlikte üçer kez yıkanır.',
  },
];

export const GUSUL_FARZLARI = [
  'Ağza bolca su alıp boğaza kadar çalkalamak (Mazmaza).',
  'Burna genze kadar su çekip temizlemek (İstinşâk).',
  'Bütün bedeni iğne ucu kadar kuru yer kalmayacak biçimde yıkamak.',
];

export const TEYEMMUM_STEPS = [
  'Su bulunamadığında veya kullanılması sağlığa zarar verdiğinde temiz toprak/tozlu yüzey üzerine niyet edilerek alınır.',
  'İki elin içi temiz toprağa vurulup hafifçe silkelenir ve yüzün tamamı meshedilir.',
  'Eller ikinci kez toprağa vurulur; sol elle sağ kol dirsekle beraber, sağ elle sol kol dirsekle beraber meshedilir.',
];

export const TESBIH_PRESETS: TesbihItem[] = [
  { id: 'subhanallah', name: 'Sübhânallâh', arabic: 'سُبْحَانَ اللَّهِ', meaning: 'Allah her türlü eksiklikten uzaktır.', defaultTarget: 33 },
  { id: 'elhamdulillah', name: 'Elhamdülillâh', arabic: 'الْحَمْدُ لِلَّهِ', meaning: 'Hamd Allah’a mahsustur.', defaultTarget: 33 },
  { id: 'allahuekber', name: 'Allâhü Ekber', arabic: 'اللَّهُ أَكْبَرُ', meaning: 'Allah en büyüktür.', defaultTarget: 33 },
  { id: 'estagfirullah', name: 'Estağfirullâh', arabic: 'أَسْتَغْفِرُ اللَّهَ', meaning: 'Allah’tan bağışlanma dilerim.', defaultTarget: 99 },
  { id: 'salavat', name: 'Salavât-ı Şerîfe', arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', meaning: 'Allah’ım, Muhammed’e salât eyle.', defaultTarget: 100 },
  { id: 'tevhid', name: 'Kelime-i Tevhîd', arabic: 'لَا إِلَهَ إِلَّا اللَّهُ', meaning: 'Allah’tan başka ilah yoktur.', defaultTarget: 100 },
];
