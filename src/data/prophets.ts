import type { ProphetProfile } from '../types';
import { PROPHETS_PART_1 } from './prophetsPart1';
import { PROPHETS_PART_2 } from './prophetsPart2';

export const PROPHETS_DATA: ProphetProfile[] = [...PROPHETS_PART_1, ...PROPHETS_PART_2];

export interface ProphetMapRegion {
  id: string;
  name: string;
  shortLabel: string;
  x: number; // SVG map coordinate 0..840
  y: number; // SVG map coordinate 0..480
  labelAlign?: 'left' | 'right' | 'top' | 'bottom';
  certainty: 'kesin' | 'yaklasik' | 'tartismali';
  certaintyNote: string;
  description: string;
  highlightFact: string;
  relatedProphetIds: string[];
}

export interface JourneyStop {
  order: number;
  label: string;
  subLabel: string;
  x: number;
  y: number;
  note: string;
  verseRef: string;
}

export interface ProphetJourney {
  id: string;
  prophetId: string;
  title: string;
  subtitle: string;
  color: string;
  certaintyNote: string;
  stops: JourneyStop[];
  /** Smooth SVG path d attribute tracing the route */
  pathD: string;
}

export const PROPHET_MAP_REGIONS: ProphetMapRegion[] = [
  {
    id: 'egypt',
    name: 'Mısır (Nil Havzası)',
    shortLabel: 'Mısır',
    x: 198,
    y: 294,
    labelAlign: 'left',
    certainty: 'yaklasik',
    certaintyNote: 'Bölgesel konum genel kabul görür; kesin antik kent noktaları tartışmalıdır.',
    description: 'Hz. Yusuf’un hazine yönetimi ve ailesiyle buluşması, Hz. Musa ile Hz. Harun’un Firavun’a karşı mücadelesi bu bereketli Nil havzasında geçmiştir.',
    highlightFact: 'Nil Nehri’nin bereketli vadisi hem kıtlıkta erzak merkezi hem de sabır imtihanının mekânı olmuştur.',
    relatedProphetIds: ['yusuf', 'musa', 'harun', 'yakup', 'ibrahim'],
  },
  {
    id: 'sinai',
    name: 'Sînâ Yarımadası (Tûr-i Sînâ)',
    shortLabel: 'Tûr-i Sînâ',
    x: 278,
    y: 314,
    labelAlign: 'bottom',
    certainty: 'yaklasik',
    certaintyNote: 'Sina bölgesi genel kabul görür; kesin zirve hakkında farklı tarihî görüşler vardır.',
    description: 'Hz. Musa’nın Medyen dönüşünde ilk vahye ve ilahî hitaba mazhar olduğu, ardından Tevrat’ı aldığı mukaddes dağ bölgesi.',
    highlightFact: 'Tûr-i Sînâ, Kur’an’da üzerine yemin edilen mübarek beldeler arasında anılır (Tîn Suresi).',
    relatedProphetIds: ['musa', 'harun'],
  },
  {
    id: 'palestine',
    name: 'Filistin / Kenan',
    shortLabel: 'Kenan / Filistin',
    x: 294,
    y: 198,
    labelAlign: 'left',
    certainty: 'yaklasik',
    certaintyNote: 'Yaklaşık tarihî bölge olarak işaretlenmiştir.',
    description: 'Hz. İbrahim, Hz. İshak, Hz. Yakup, Hz. Lût ve Hz. İsa’nın hayat, hicret ve davetinde merkezi yer tutan bereketli coğrafya.',
    highlightFact: 'İbrahimî tevhid mirasının nesilden nesile aktarıldığı kadim kavşak noktasıdır.',
    relatedProphetIds: ['ibrahim', 'ishak', 'yakup', 'lut', 'yusuf', 'isa'],
  },
  {
    id: 'jerusalem',
    name: 'Kudüs (Beytü’l-Makdis)',
    shortLabel: 'Kudüs',
    x: 334,
    y: 228,
    labelAlign: 'right',
    certainty: 'kesin',
    certaintyNote: 'Tarihî şehir konumu kesin olarak bilinmektedir.',
    description: 'Hz. Davud, Hz. Süleyman, Hz. Zekeriyya, Hz. Yahya ve Hz. İsa’nın hatıralarını barındıran mübarek şehir.',
    highlightFact: 'Mescid-i Aksâ, İslam’da ilk kıble ve üç büyük mukaddes mescitten biridir.',
    relatedProphetIds: ['davud', 'suleyman', 'zekeriyya', 'yahya', 'isa', 'muhammed'],
  },
  {
    id: 'levant',
    name: 'Şam / Levant Havzası',
    shortLabel: 'Şam / Levant',
    x: 356,
    y: 152,
    labelAlign: 'right',
    certainty: 'tartismali',
    certaintyNote: 'Bazı kıssalarda tam şehir kesin olmayıp genel bölge olarak aktarılır.',
    description: 'Hz. İbrahim’in hicret güzergâhı ile tarihî rivayetlerde Hz. Eyyub, Hz. İlyas, Hz. Elyesa ve Hz. Zülkifl ile ilişkilendirilen coğrafya.',
    highlightFact: 'Tarih boyunca Anadolu, Mezopotamya ve Hicaz arasındaki en önemli ticaret ve ilim koridorudur.',
    relatedProphetIds: ['ibrahim', 'eyyub', 'ilyas', 'elyesa', 'zulkifl'],
  },
  {
    id: 'cudi',
    name: 'Cûdî ve Yukarı Havza',
    shortLabel: 'Cûdî',
    x: 462,
    y: 102,
    labelAlign: 'top',
    certainty: 'yaklasik',
    certaintyNote: 'Kur’an’da Cûdî adı geçer; coğrafi konum Güneydoğu Anadolu/Kuzey Mezopotamya çevresiyle ilişkilendirilir.',
    description: 'Tufan sularının çekilmesinin ardından Hz. Nuh’un gemisinin üzerine oturduğu bildirilen Cûdî dağı çevresi.',
    highlightFact: 'Hûd Suresi 44. ayette geminin Cûdî’ye oturduğu ve esenlikle karaya çıkıldığı bildirilir.',
    relatedProphetIds: ['nuh'],
  },
  {
    id: 'mesopotamia',
    name: 'Mezopotamya (Dicle-Fırat)',
    shortLabel: 'Mezopotamya',
    x: 562,
    y: 184,
    labelAlign: 'right',
    certainty: 'yaklasik',
    certaintyNote: 'Tarihî havza genel kabul görür; kesin doğum noktaları rivayettir.',
    description: 'Hz. İbrahim’in gençlik yıllarının geçtiği rivayet edilen Babil/Ur çevresi, Hz. Yunus’un şehri Ninova ve ilk dönem peygamberlik hatıraları.',
    highlightFact: 'Dicle ve Fırat nehirleri arasındaki bu topraklarda insanlığın en eski şehirleri kurulmuştur.',
    relatedProphetIds: ['nuh', 'yunus', 'ibrahim', 'idris', 'zulkifl'],
  },
  {
    id: 'arabia-north',
    name: 'Kuzey Arabistan (Medyen / Hicr)',
    shortLabel: 'Medyen / Hicr',
    x: 354,
    y: 296,
    labelAlign: 'right',
    certainty: 'yaklasik',
    certaintyNote: 'Arkeolojik kalıntılar ve tarihî kaynaklara göre yaklaşık konumdur.',
    description: 'Hz. Sâlih’in gönderildiği kayalara oyulu Hicr (Semûd) ve Hz. Şuayb’ın ticarette dürüstlüğü öğütlediği Medyen ve Eyke bölgeleri.',
    highlightFact: 'Hz. Musa’nın Mısır’dan ayrılıp yaklaşık 8-10 yıl huzur içinde yaşadığı diyar da Medyen’dir.',
    relatedProphetIds: ['salih', 'suayb', 'musa'],
  },
  {
    id: 'arabia-hejaz',
    name: 'Hicaz (Mekke ve Medine)',
    shortLabel: 'Hicaz',
    x: 424,
    y: 368,
    labelAlign: 'right',
    certainty: 'kesin',
    certaintyNote: 'Mekke ve Medine şehir konumları kesin olarak bilinmektedir.',
    description: 'Hz. İbrahim ile Hz. İsmail’in Kâbe’nin temellerini yükselttiği, son peygamber Hz. Muhammed’in (s.a.v.) vahiy ve hicret coğrafyası.',
    highlightFact: 'Mekke-Medine arası hicret güzergâhı, İslam tarihinin ve takviminin başlangıcıdır.',
    relatedProphetIds: ['muhammed', 'ibrahim', 'ismail', 'adem'],
  },
  {
    id: 'yemen',
    name: 'Güney Arabistan (Ahkâf / Yemen)',
    shortLabel: 'Ahkâf / Yemen',
    x: 526,
    y: 434,
    labelAlign: 'top',
    certainty: 'yaklasik',
    certaintyNote: 'Yaklaşık coğrafi bölgedir; eski kumul yerleşimleri araştırmalara konu olmuştur.',
    description: 'Tarihî tefsirlerde Hz. Hûd’un gönderildiği ve görkemli yapılar kuran Âd kavminin yaşadığı Ahkâf bölgesi.',
    highlightFact: 'Güney Arabistan’ın kadim kervan yolları ve yüksek dağları Kur’an kıssalarında ibretle anılır.',
    relatedProphetIds: ['hud', 'suleyman'],
  },
];

export const PROPHET_JOURNEYS: ProphetJourney[] = [
  {
    id: 'journey-ibrahim',
    prophetId: 'ibrahim',
    title: 'Hz. İbrahim’in Hicret Yolu',
    subtitle: 'Mezopotamya → Şam → Kenan → Mısır → Mekke',
    color: '#c4973c',
    certaintyNote: 'Güzergâh genel tarihî kaynaklara göre yaklaşık olarak çizilmiştir.',
    pathD: 'M 556 205 Q 470 155 356 152 Q 315 170 294 198 Q 245 245 198 294 Q 310 340 424 368',
    stops: [
      { order: 1, label: 'Mezopotamya (Ur / Babil)', subLabel: 'Çıkış', x: 556, y: 205, note: 'Tevhid mücadelesi ve ateş imtihanı.', verseRef: 'Enbiyâ 21:68-71' },
      { order: 2, label: 'Şam / Harran Çevresi', subLabel: 'Durak', x: 356, y: 152, note: 'Hicret güzergâhında tebliğ durağı.', verseRef: 'Enbiyâ 21:71' },
      { order: 3, label: 'Kenan (Filistin)', subLabel: 'Yerleşim', x: 294, y: 198, note: 'Hz. İshak ve ailesinin bereketli yurdu.', verseRef: 'Hûd 11:71' },
      { order: 4, label: 'Mısır', subLabel: 'Yolculuk', x: 198, y: 294, note: 'Hz. Hacer ile dönüş yolculuğu rivayet edilir.', verseRef: 'Tarihî Siyer' },
      { order: 5, label: 'Mekke (Hicaz)', subLabel: 'Kâbe', x: 424, y: 368, note: 'Hz. İsmail ile Kâbe’nin temellerinin yükseltilişi.', verseRef: 'Bakara 2:125-127' },
    ],
  },
  {
    id: 'journey-musa',
    prophetId: 'musa',
    title: 'Hz. Musa’nın Yürüyüşü',
    subtitle: 'Mısır → Medyen → Tûr-i Sînâ → Kızıldeniz',
    color: '#0f7a61',
    certaintyNote: 'Kesin güzergâh çizgisi tartışmalıdır; genel coğrafi yönü gösterir.',
    pathD: 'M 198 294 Q 275 268 354 296 Q 318 320 278 314 Q 238 308 214 278',
    stops: [
      { order: 1, label: 'Mısır (Nil)', subLabel: 'Gençlik', x: 198, y: 294, note: 'Bebekliğinde Nil’de korunması ve saray yılları.', verseRef: 'Kasas 28:7-14' },
      { order: 2, label: 'Medyen', subLabel: 'Sığınak', x: 354, y: 296, note: 'İki genç kadına iyilik ve yıllar süren sükûnet.', verseRef: 'Kasas 28:22-28' },
      { order: 3, label: 'Tûr-i Sînâ', subLabel: 'İlk Vahiy', x: 278, y: 314, note: 'Kutsal vadide ilahî hitap ve görevlendirme.', verseRef: 'Tâhâ 20:9-24' },
      { order: 4, label: 'Mısır ve Kurtuluş', subLabel: 'Hicret', x: 214, y: 278, note: 'Firavun’a yumuşak sözle davet ve denizin yarılması.', verseRef: 'Şuarâ 26:61-66' },
    ],
  },
  {
    id: 'journey-yusuf',
    prophetId: 'yusuf',
    title: 'Hz. Yusuf’un Kıssası',
    subtitle: 'Kenan (Filistin) → Kervan Yolu → Mısır (Nil)',
    color: '#b87d3b',
    certaintyNote: 'Kuyunun tam konumu bilinmemekle birlikte Kenan-Mısır hattı kesindir.',
    pathD: 'M 294 198 Q 256 232 238 260 Q 218 278 198 294',
    stops: [
      { order: 1, label: 'Kenan Diyarı', subLabel: 'Çocukluk', x: 294, y: 198, note: 'On bir yıldız, güneş ve ay rüyası.', verseRef: 'Yûsuf 12:4-6' },
      { order: 2, label: 'Kervan Yolu', subLabel: 'İmtihan', x: 238, y: 260, note: 'Kuyudan kervan tarafından kurtarılıp götürülüş.', verseRef: 'Yûsuf 12:19-20' },
      { order: 3, label: 'Mısır', subLabel: 'Vuslat', x: 198, y: 294, note: 'İffet, zindan, hazine yönetimi ve aileyle buluşma.', verseRef: 'Yûsuf 12:54-100' },
    ],
  },
  {
    id: 'journey-muhammed',
    prophetId: 'muhammed',
    title: 'Hicret Yolu (622)',
    subtitle: 'Mekke → Medine (Hicaz)',
    color: '#0b5d47',
    certaintyNote: 'Mekke ve Medine arasındaki tarihî güzergâh kesin olarak bilinmektedir.',
    pathD: 'M 432 390 Q 408 362 414 334',
    stops: [
      { order: 1, label: 'Mekke (Hira & Kâbe)', subLabel: 'İlk Vahiy', x: 432, y: 390, note: '610’da ilk vahiy ve 13 yıl süren sabırlı davet.', verseRef: 'Alak 96:1-5' },
      { order: 2, label: 'Medine (Yesrib)', subLabel: 'Hicret', x: 414, y: 334, note: '622’de kardeşlik, adalet ve Mescid-i Nebevî.', verseRef: 'Tevbe 9:40' },
    ],
  },
  {
    id: 'journey-yunus',
    prophetId: 'yunus',
    title: 'Hz. Yunus’un Yolculuğu',
    subtitle: 'Ninova (Dicle) → Akdeniz Kıyısı',
    color: '#2e6f8e',
    certaintyNote: 'Ninova konumu bilinir; denize açıldığı kıyı noktası yaklaşık olarak çizilmiştir.',
    pathD: 'M 520 132 Q 422 142 326 168',
    stops: [
      { order: 1, label: 'Ninova (Dicle)', subLabel: 'Tebliğ', x: 520, y: 132, note: 'Yüz binin üzerindeki şehrin tövbe edip kurtuluşu.', verseRef: 'Yûnus 10:98' },
      { order: 2, label: 'Akdeniz Kıyısı', subLabel: 'Dua', x: 326, y: 168, note: 'Balığın karnında ümit ve tesbih duası.', verseRef: 'Enbiyâ 21:87-88' },
    ],
  },
];

export function getProphetById(id: string): ProphetProfile {
  return PROPHETS_DATA.find((p) => p.id === id) ?? PROPHETS_DATA[0];
}
