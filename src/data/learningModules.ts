// Structured data for Arabic Learning, Tajweed & Makharij, Islamic History, Islamic Arts, and 10 Games/Quizzes

export interface ArabicLetter {
  id: string;
  order: number;
  name: string;
  isolated: string;
  initial: string;
  medial: string;
  final: string;
  pronunciation: string;
  makhraj: string;
  connectsLeft: boolean;
  exampleWord: string;
  exampleReading: string;
  exampleMeaning: string;
}

export const ARABIC_ALPHABET: ArabicLetter[] = [
  { id: 'elif', order: 1, name: 'Elif', isolated: 'ا', initial: 'ا', medial: 'ـا', final: 'ـا', pronunciation: 'Uzatan a/e sesi (hareke alınca)', makhraj: 'Boğaz/ağız boşluğu', connectsLeft: false, exampleWord: 'أَب', exampleReading: 'eb', exampleMeaning: 'baba' },
  { id: 'ba', order: 2, name: 'Bâ', isolated: 'ب', initial: 'بـ', medial: 'ـبـ', final: 'ـب', pronunciation: 'Türkçedeki b', makhraj: 'İki dudağın kapanması', connectsLeft: true, exampleWord: 'بَاب', exampleReading: 'bâb', exampleMeaning: 'kapı' },
  { id: 'ta', order: 3, name: 'Tâ', isolated: 'ت', initial: 'تـ', medial: 'ـتـ', final: 'ـت', pronunciation: 'İnce t', makhraj: 'Dil ucu ve üst diş dipleri', connectsLeft: true, exampleWord: 'تَمْر', exampleReading: 'temr', exampleMeaning: 'hurma' },
  { id: 'sa', order: 4, name: 'Sâ (Peltek)', isolated: 'ث', initial: 'ثـ', medial: 'ـثـ', final: 'ـث', pronunciation: 'Peltek s (dil ucu dişler arasında)', makhraj: 'Dil ucu ve üst ön dişler', connectsLeft: true, exampleWord: 'ثَوْب', exampleReading: 'sevb', exampleMeaning: 'elbise' },
  { id: 'cim', order: 5, name: 'Cîm', isolated: 'ج', initial: 'جـ', medial: 'ـجـ', final: 'ـج', pronunciation: 'c (orta sertlikte)', makhraj: 'Dil ortası ve üst damak', connectsLeft: true, exampleWord: 'جَبَل', exampleReading: 'cebel', exampleMeaning: 'dağ' },
  { id: 'ha', order: 6, name: 'Hâ', isolated: 'ح', initial: 'حـ', medial: 'ـحـ', final: 'ـح', pronunciation: 'Boğazdan temiz ve hışırtılı h', makhraj: 'Orta boğaz', connectsLeft: true, exampleWord: 'حَمْد', exampleReading: 'hamd', exampleMeaning: 'övgü, şükür' },
  { id: 'hha', order: 7, name: 'Hı', isolated: 'خ', initial: 'خـ', medial: 'ـخـ', final: 'ـخ', pronunciation: 'Kalın ve hırıltılı h', makhraj: 'Boğazın ağza yakın kısmı', connectsLeft: true, exampleWord: 'خَيْر', exampleReading: 'hayr', exampleMeaning: 'iyilik' },
  { id: 'dal', order: 8, name: 'Dâl', isolated: 'د', initial: 'د', medial: 'ـد', final: 'ـد', pronunciation: 'İnce d', makhraj: 'Dil ucu ve üst diş dipleri', connectsLeft: false, exampleWord: 'دِين', exampleReading: 'dîn', exampleMeaning: 'din' },
  { id: 'zal', order: 9, name: 'Zâl (Peltek)', isolated: 'ذ', initial: 'ذ', medial: 'ـذ', final: 'ـذ', pronunciation: 'Peltek z', makhraj: 'Dil ucu ve üst ön dişler', connectsLeft: false, exampleWord: 'ذِكْر', exampleReading: 'zikr', exampleMeaning: 'anma, zikir' },
  { id: 'ra', order: 10, name: 'Râ', isolated: 'ر', initial: 'ر', medial: 'ـر', final: 'ـر', pronunciation: 'Harekesine göre kalın/ince r', makhraj: 'Dil ucu ve üst damak', connectsLeft: false, exampleWord: 'رَبّ', exampleReading: 'rabb', exampleMeaning: 'terbiye eden, Rab' },
  { id: 'zey', order: 11, name: 'Zey', isolated: 'ز', initial: 'ز', medial: 'ـز', final: 'ـز', pronunciation: 'Keskin z', makhraj: 'Dil ucu ve ön dişler', connectsLeft: false, exampleWord: 'زَيْت', exampleReading: 'zeyt', exampleMeaning: 'zeytinyağı' },
  { id: 'sin', order: 12, name: 'Sîn', isolated: 'س', initial: 'سـ', medial: 'ـسـ', final: 'ـس', pronunciation: 'İnce s', makhraj: 'Dil ucu ve alt-üst ön dişler', connectsLeft: true, exampleWord: 'سَلَام', exampleReading: 'selâm', exampleMeaning: 'esenlik, barış' },
  { id: 'sin2', order: 13, name: 'Şîn', isolated: 'ش', initial: 'شـ', medial: 'ـشـ', final: 'ـش', pronunciation: 'ş', makhraj: 'Dil ortası ve üst damak', connectsLeft: true, exampleWord: 'شَمْس', exampleReading: 'şems', exampleMeaning: 'güneş' },
  { id: 'sad', order: 14, name: 'Sâd', isolated: 'ص', initial: 'صـ', medial: 'ـصـ', final: 'ـص', pronunciation: 'Kalın s', makhraj: 'Dil ucu, alt dişler (kalın)', connectsLeft: true, exampleWord: 'صَبْر', exampleReading: 'sabr', exampleMeaning: 'sabır' },
  { id: 'dad', order: 15, name: 'Dâd', isolated: 'ض', initial: 'ضـ', medial: 'ـضـ', final: 'ـض', pronunciation: 'Kalın d/z arası özgün ses', makhraj: 'Dil kenarı ve üst azı dişleri', connectsLeft: true, exampleWord: 'ضِيَاء', exampleReading: 'diyâ', exampleMeaning: 'ışık' },
  { id: 'ti', order: 16, name: 'Tı', isolated: 'ط', initial: 'طـ', medial: 'ـطـ', final: 'ـط', pronunciation: 'Kalın t', makhraj: 'Dil ucu ve üst diş dipleri (kalın)', connectsLeft: true, exampleWord: 'طَرِيق', exampleReading: 'tarîk', exampleMeaning: 'yol' },
  { id: 'zi', order: 17, name: 'Zı (Peltek Kalın)', isolated: 'ظ', initial: 'ظـ', medial: 'ـظـ', final: 'ـظ', pronunciation: 'Kalın peltek z', makhraj: 'Dil ucu ve üst ön dişler (kalın)', connectsLeft: true, exampleWord: 'ظِلّ', exampleReading: 'zıll', exampleMeaning: 'gölge' },
  { id: 'ayn', order: 18, name: 'Ayn', isolated: 'ع', initial: 'عـ', medial: 'ـعـ', final: 'ـع', pronunciation: 'Orta boğazdan özgün ses', makhraj: 'Orta boğaz', connectsLeft: true, exampleWord: 'عِلْم', exampleReading: 'ilm', exampleMeaning: 'ilim, bilgi' },
  { id: 'gayn', order: 19, name: 'Gayn', isolated: 'غ', initial: 'غـ', medial: 'ـغـ', final: 'ـغ', pronunciation: 'Kalın yumuşak g/ğ', makhraj: 'Boğazın üst kısmı', connectsLeft: true, exampleWord: 'غَفُور', exampleReading: 'gafûr', exampleMeaning: 'çok bağışlayan' },
  { id: 'fe', order: 20, name: 'Fâ', isolated: 'ف', initial: 'فـ', medial: 'ـفـ', final: 'ـف', pronunciation: 'f', makhraj: 'Üst ön diş ve alt dudak', connectsLeft: true, exampleWord: 'فَجْر', exampleReading: 'fecr', exampleMeaning: 'tan vakti' },
  { id: 'kaf', order: 21, name: 'Kâf', isolated: 'ق', initial: 'قـ', medial: 'ـقـ', final: 'ـق', pronunciation: 'Kalın k', makhraj: 'Dil kökü ve yumuşak damak', connectsLeft: true, exampleWord: 'قَلْب', exampleReading: 'kalb', exampleMeaning: 'kalp' },
  { id: 'kef', order: 22, name: 'Kef', isolated: 'ك', initial: 'كـ', medial: 'ـكـ', final: 'ـك', pronunciation: 'İnce k', makhraj: 'Dil kökü önü ve sert damak', connectsLeft: true, exampleWord: 'كِتَاب', exampleReading: 'kitâb', exampleMeaning: 'kitap' },
  { id: 'lam', order: 23, name: 'Lâm', isolated: 'ل', initial: 'لـ', medial: 'ـلـ', final: 'ـل', pronunciation: 'l', makhraj: 'Dil ucu kenarı ve üst damak', connectsLeft: true, exampleWord: 'لَيْل', exampleReading: 'leyl', exampleMeaning: 'gece' },
  { id: 'mim', order: 24, name: 'Mîm', isolated: 'م', initial: 'مـ', medial: 'ـمـ', final: 'ـم', pronunciation: 'm', makhraj: 'İki dudak ve geniz', connectsLeft: true, exampleWord: 'مَاء', exampleReading: 'mâ', exampleMeaning: 'su' },
  { id: 'nun', order: 25, name: 'Nûn', isolated: 'ن', initial: 'نـ', medial: 'ـنـ', final: 'ـن', pronunciation: 'n', makhraj: 'Dil ucu ve geniz', connectsLeft: true, exampleWord: 'نُور', exampleReading: 'nûr', exampleMeaning: 'ışık, nur' },
  { id: 'vav', order: 26, name: 'Vâv', isolated: 'و', initial: 'و', medial: 'ـو', final: 'ـو', pronunciation: 'Dudaklar büzülerek v/u', makhraj: 'İki dudak', connectsLeft: false, exampleWord: 'وَقْت', exampleReading: 'vakt', exampleMeaning: 'vakit' },
  { id: 'he', order: 27, name: 'Hê', isolated: 'ه', initial: 'هـ', medial: 'ـهـ', final: 'ـه', pronunciation: 'Göğüsten yumuşak h', makhraj: 'Boğazın en alt kısmı', connectsLeft: true, exampleWord: 'هُدًى', exampleReading: 'hüden', exampleMeaning: 'hidayet' },
  { id: 'ye', order: 28, name: 'Yâ', isolated: 'ي', initial: 'يـ', medial: 'ـيـ', final: 'ـي', pronunciation: 'y / uzun i', makhraj: 'Dil ortası ve üst damak', connectsLeft: true, exampleWord: 'يَوْم', exampleReading: 'yevm', exampleMeaning: 'gün' },
];

export const HARAKAT_GUIDE = [
  { id: 'ustun', name: 'Üstün (Fetha)', mark: 'بَ', sound: 'a / e', desc: 'Harfin üstüne çizilir; kalın harfleri "a", ince harfleri "e" sesiyle okutur.' },
  { id: 'esre', name: 'Esre (Kesra)', mark: 'بِ', sound: 'i / ı', desc: 'Harfin altına çizilir; ince harfleri "i", kalın harfleri hafif "ı"ya yakın okutur.' },
  { id: 'otre', name: 'Ötre (Damme)', mark: 'بُ', sound: 'u / ü', desc: 'Harfin üstüne küçük vav şeklinde çizilir; dudaklar toplanarak okunur.' },
  { id: 'cezm', name: 'Cezm (Sükûn)', mark: 'أَبْ', sound: 'sessiz bağ', desc: 'Harfin harekesiz olduğunu gösterir; bir önceki harekeli harfe bağlanır.' },
  { id: 'sedde', name: 'Şedde', mark: 'رَبّ', sound: 'çift okuma', desc: 'Harfin biri cezimli biri harekeli olmak üzere iki kez, baskılı okunacağını bildirir.' },
  { id: 'tenvin', name: 'Tenvin', mark: 'بً · بٍ · بٌ', sound: 'en/in/ün', desc: 'Çift üstün, çift esre veya çift ötre olup kelimenin sonuna "n" sesi ekler.' },
];

export interface TajweedLesson {
  id: string;
  category: 'mahrec' | 'nun-tenvin' | 'med' | 'diger';
  title: string;
  level: 'Başlangıç' | 'Orta' | 'İleri';
  summary: string;
  rule: string;
  examples: { arabic: string; reading: string; note: string }[];
  duaIdForAudio?: string;
}

export const TAJWEED_LESSONS: TajweedLesson[] = [
  {
    id: 'mahrec-giris',
    category: 'mahrec',
    title: 'Mahreç Bölgeleri (5 Ana Bölge)',
    level: 'Başlangıç',
    summary: 'Harflerin ağız ve boğazda doğru çıkış yerlerini öğrenme.',
    rule: 'Arapça harflerin mahreçleri beş ana bölgede toplanır: Boğaz boşluğu (Cevf), Boğaz (Halk), Dil (Lisân), İki dudak (Şefetân) ve Geniz (Hayşûm).',
    examples: [
      { arabic: 'ء ه · ع ح · غ خ', reading: 'Boğaz harfleri', note: 'Alt, orta ve üst boğazdan çıkar.' },
      { arabic: 'ب م و ف', reading: 'Dudak harfleri', note: 'Dudaklar ve üst diş yardımıyla çıkar.' },
    ],
  },
  {
    id: 'izhar',
    category: 'nun-tenvin',
    title: 'İzhar (Açık ve Net Okuma)',
    level: 'Başlangıç',
    summary: 'Sakin nun ve tenvinden sonra boğaz harflerinden biri geldiğinde.',
    rule: 'Cezimli nûn (نْ) veya tenvinden sonra 6 boğaz harfinden (ء ه ع ح غ خ) biri gelirse nun sesi genizden tutulmadan açık ve net okunur.',
    examples: [
      { arabic: 'مِنْ خَوْفٍ', reading: 'min havfin', note: 'Sakin nundan sonra "hı" geldiği için net okunur.' },
      { arabic: 'عَلِيمٌ حَكِيمٌ', reading: 'alîmün hakîm', note: 'Tenvinden sonra "ha" geldiği için izhar yapılır.' },
    ],
  },
  {
    id: 'ihfa',
    category: 'nun-tenvin',
    title: 'İhfa (Gizleyerek Tutma)',
    level: 'Orta',
    summary: '15 ihfa harfi önünde nun sesini yumuşatıp gunne ile tutmak.',
    rule: 'Sakin nun veya tenvinden sonra 15 ihfa harfinden biri gelirse nun sesi tamamen kaybolmadan ve tamamen açıklanmadan genizden (yaklaşık 1.5 elif miktarı) tutulur.',
    examples: [
      { arabic: 'مِنْ قَبْلُ', reading: 'min(g) kablu', note: 'Kâf öncesi kalın tonda gizli gunne.' },
      { arabic: 'إِنسَان', reading: 'in(g)sân', note: 'Sîn öncesi ince tonda yumuşak geçiş.' },
    ],
  },
  {
    id: 'idgam',
    category: 'nun-tenvin',
    title: 'İdgam (Birleştirerek Okuma)',
    level: 'Orta',
    summary: 'İdgam-ı maal gunne (ي م ن و) ve bilâ gunne (ل ر).',
    rule: 'Sakin nun veya tenvinden sonra "ye-mim-nun-vav" gelirse gunneli (genizden tutarak), "lam-ra" gelirse gunnesiz olarak birbirine katılıp şeddeli okunur.',
    examples: [
      { arabic: 'مِنْ يَعْمَلْ', reading: 'mey-ya’mel', note: 'Gunneli idgam.' },
      { arabic: 'مِنْ رَبِّهِمْ', reading: 'mir-rabbihim', note: 'Gunnesiz idgam.' },
    ],
  },
  {
    id: 'iklab',
    category: 'nun-tenvin',
    title: 'İklab (Mime Çevirme)',
    level: 'Orta',
    summary: 'Sakin nun ve tenvinden sonra "Bâ" (ب) harfi gelmesi.',
    rule: 'Cezimli nun veya tenvinden sonra ب harfi gelirse, nun sesi gunneli bir mim (م) sesine dönüştürülerek dudaklar hafifçe yaklaştırılarak okunur.',
    examples: [
      { arabic: 'مِنْ بَعْدِ', reading: 'mim ba’di', note: 'Nun sesi mime çevrilir ve yaklaşık 1.5 elif tutulur.' },
      { arabic: 'سَمِيعٌ بَصِيرٌ', reading: 'semîum basîr', note: 'Tenvin mim sesine döner.' },
    ],
  },
  {
    id: 'med-cesitleri',
    category: 'med',
    title: 'Med Çeşitleri (Uzatma Kuralları)',
    level: 'İleri',
    summary: 'Medd-i tabiî, muttasıl, munfasıl ve lâzım temelleri.',
    rule: 'Harf-i med (ا و ي) ile yapılan 1 elif miktarı uzatmaya medd-i tabiî denir. Ardından hemze veya sükûn geldiğinde uzatma miktarı kurala göre 2–4 elif arasında uzar.',
    examples: [
      { arabic: 'قَالَ · يَقُولُ · قِيلَ', reading: 'kâle · yekûlu · kîle', note: 'Medd-i tabiî (1 elif).' },
      { arabic: 'جَاءَ', reading: 'câe (4 elif)', note: 'Aynı kelimede hemze: medd-i muttasıl.' },
    ],
    duaIdForAudio: 'fatiha',
  },
];

export interface HistoryStop {
  id: string;
  year: string;
  title: string;
  category: 'siyer' | 'halifeler' | 'medeniyet' | 'alim' | 'cami';
  region: string;
  x: number;
  y: number;
  summary: string;
  importance: string;
  sourceNote: string;
}

export const HISTORY_STOPS: HistoryStop[] = [
  { id: 'mekke', year: '610', title: 'Mekke ve İlk Vahiy', category: 'siyer', region: 'Hicaz', x: 332, y: 244, summary: 'Hira mağarasında Alak Suresi’nin ilk ayetleriyle İslam daveti başladı. Kâbe, tevhidin yeryüzündeki ilk mabedi olarak tüm Müslümanların kıblesidir.', importance: 'Kıble ve İslam’ın doğuş şehri.', sourceNote: 'Buhârî, Bed’ü’l-vahy, 3' },
  { id: 'medine', year: '622', title: 'Medine’ye Hicret ve Mescid-i Nebevî', category: 'siyer', region: 'Hicaz', x: 318, y: 214, summary: 'Hicret, Hicri takvimin başlangıcı oldu. Mescid-i Nebevî hem ibadet hem eğitim ve kardeşlik merkezi hâline geldi.', importance: 'İslam toplumunun kurucu merkezi.', sourceNote: 'İbn Hişâm, es-Sîre' },
  { id: 'dort-halife', year: '632–661', title: 'Dört Halife Dönemi (Hulefâ-yi Râşidîn)', category: 'halifeler', region: 'Medine / Kûfe', x: 378, y: 146, summary: 'Hz. Ebû Bekir (Kur’an’ın cem edilmesi), Hz. Ömer (adalet ve divan teşkilatı), Hz. Osman (Mushaf’ın çoğaltılması) ve Hz. Ali (ilim ve adalet mirası) dönemidir.', importance: 'Kur’an’ın yazılı korunması ve adalet kurumları.', sourceNote: 'Buhârî, Fezâilü’l-Kur’ân, 3' },
  { id: 'kudus', year: '638', title: 'Kudüs ve Mescid-i Aksâ', category: 'cami', region: 'Filistin', x: 288, y: 146, summary: 'İlk kıble olan Mescid-i Aksâ, İsrâ ve Mirac hadisesinin hatırasını ve pek çok peygamberin mirasını taşır. Hz. Ömer’in emannâmesi farklı inançların güvenliğini teminat altına almıştır.', importance: 'İlk kıble ve üçüncü harem.', sourceNote: 'İsrâ Suresi, 17:1' },
  { id: 'bagdat', year: '9. yy', title: 'Bağdat ve Beytü’l-Hikme', category: 'medeniyet', region: 'Mezopotamya', x: 430, y: 118, summary: 'Harizmî (cebir), Kindî ve pek çok bilginin tercüme ve özgün araştırma yaptığı büyük ilim akademisi; astronomi, tıp ve matematikte dünyaya yön verdi.', importance: 'İslam bilim ve medeniyet altın çağı.', sourceNote: 'İslam Tarihi Araştırmaları (TDV İA)' },
  { id: 'buhara', year: '9–11. yy', title: 'Buhara ve Semerkant — İlim Ocakları', category: 'alim', region: 'Mâverâünnehir', x: 540, y: 80, summary: 'Büyük muhaddis İmam Buhârî ve tıp öncüsü İbn Sînâ gibi dünyaca tanınan âlimlerin yetiştiği kadim ilim şehirleridir.', importance: 'Hadis ve tıp mirasının zirvesi.', sourceNote: 'TDV İslâm Ansiklopedisi' },
  { id: 'endulus', year: '8–15. yy', title: 'Kurtuba ve Endülüs Medeniyeti', category: 'medeniyet', region: 'İber Yarımadası', x: 74, y: 102, summary: 'Kurtuba Camii, kütüphaneleri, İbn Rüşd ve Zehrâvî gibi âlimleriyle Avrupa’da bilim ve sanatın gelişmesine köprü olmuştur.', importance: 'Doğu-Batı ilim ve sanat köprüsü.', sourceNote: 'TDV İslâm Ansiklopedisi' },
  { id: 'istanbul', year: '1453+', title: 'İstanbul — Süleymaniye ve Vakıf Kültürü', category: 'cami', region: 'Anadolu', x: 256, y: 68, summary: 'Mimar Sinan’ın mühendislik şaheserleri, külliye ve vakıf sistemiyle eğitim, sağlık, aşevi ve sanatın iç içe yaşadığı şehir.', importance: 'Osmanlı mimari ve vakıf zirvesi.', sourceNote: 'TDV İslâm Ansiklopedisi' },
];

export const ISLAMIC_ARTS_ITEMS = [
  { id: 'hat', title: 'Hat Sanatı', era: 'Hicri 1. yüzyıldan günümüze', summary: 'Arap harflerini kamış kalem ve is mürekkebiyle estetik oranlarda yazma sanatıdır. Kûfî, Nesih, Sülüs ve Ta‘lîk başlıca yazı türleridir.', highlight: '“Kur’an Mekke’de indi, Mısır’da okundu, İstanbul’da yazıldı.”', media: 'calligraphy' as const },
  { id: 'tezhip', title: 'Tezhip (Altınlama Sanatı)', era: 'Selçuklu ve Osmanlı’da zirve', summary: 'Yazma eserlerin ve levhaların kenarlarını ezilmiş altın ve doğal boyalarla, rûmî ve hatâyî motiflerle süsleme sanatıdır.', highlight: 'Hafızalara ışık tutan ince sabır ve denge sanatı.', media: 'calligraphy' as const },
  { id: 'ebru', title: 'Ebru Sanatı', era: 'Orta Asya ve Osmanlı geleneği', summary: 'Kitreli su yüzeyinde doğal boyaların öd yardımıyla açılıp kâğıda aktarılmasıyla oluşan, her baskısı tek ve benzersiz olan geleneksel sanattır.', highlight: 'Su üzerindeki sabır ve teslimiyet estetiği.', media: 'calligraphy' as const },
  { id: 'cini', title: 'Çini ve Geometrik Desenler', era: 'Karahanlı, Selçuklu, İznik', summary: 'Turkuaz, lacivert ve zümrüt sırlarıyla fırınlanan seramiklerin yıldız ve çokgen simetrilerle mimariyi süslemesidir.', highlight: 'Sonsuzluğu çağrıştıran matematiksel uyum.', media: 'architecture' as const },
  { id: 'osmanli', title: 'Osmanlı Mimarisi', era: '14–18. yüzyıl', summary: 'Bursa, Edirne ve İstanbul’da gelişen, merkezi kubbe, yarım kubbe ve aydınlık iç mekân dengesiyle Mimar Sinan’da zirveye ulaşan mimari anlayıştır.', highlight: 'Süleymaniye ve Selimiye külliyeleri.', media: 'architecture' as const },
  { id: 'endulus-selcuklu', title: 'Selçuklu ve Endülüs Mimarisi', era: '10–15. yüzyıl', summary: 'Selçukluların taş oymacılığı ve taçkapıları ile Endülüs’ün at nalı kemerleri ve avlu havuzları sanat tarihinin başyapıtları arasındadır.', highlight: 'Elhamra Sarayı ve Divriği Ulu Camii.', media: 'architecture' as const },
];

export interface QuizQuestion {
  id: string;
  mode: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: string;
}

export const QUIZ_GAME_MODES = [
  { id: 'daily5', title: 'Günlük 5 Soruluk Mini Yarışma', desc: 'Her gün yenilenen karma temel bilgiler.', points: 50 },
  { id: 'islam-genel', title: 'İslami Bilgi Yarışması', desc: 'İnanç, ibadet ve temel kavramlar.', points: 40 },
  { id: 'true-false', title: 'Doğru / Yanlış Oyunu', desc: 'Hızlı kavrama ve yanlış düzeltme.', points: 30 },
  { id: 'peygamberler', title: 'Peygamberler Tarihi Testi', desc: '25 peygamberin hayatından sorular.', points: 40 },
  { id: 'islam-tarihi', title: 'İslam Tarihi Bilgi Yarışması', desc: 'Siyer, Dört Halife ve medeniyet.', points: 40 },
  { id: 'dua-tamamla', title: 'Dua Tamamlama Oyunu', desc: 'Namaz dualarındaki boşlukları tamamla.', points: 35 },
  { id: 'sure-siralama', title: 'Sure Sıralama Oyunu', desc: 'Mushaf sırasına göre doğru sırayı bul.', points: 35 },
  { id: 'kelime-eslestirme', title: 'Arapça–Türkçe Kelime Eşleştirme', desc: 'Temel Kur’an kelimelerini eşleştir.', points: 40 },
  { id: 'harf-oyunu', title: 'Arapça Harf Tanıma Oyunu', desc: 'Harf şekillerini ve isimlerini tanı.', points: 30 },
  { id: 'coktan-secmeli', title: 'Namaz ve Abdest Karma Testi', desc: 'Hareketler, rükünler ve mezhep notları.', points: 45 },
];

export const QUIZ_QUESTION_BANK: QuizQuestion[] = [
  { id: 'q1', mode: 'islam-genel', question: 'İslam’ın beş temel şartından biri aşağıdakilerden hangisidir?', options: ['Tefekkür', 'Zekât', 'Seyahat', 'Ticaret'], correctIndex: 1, explanation: 'İslam’ın şartları kelime-i şehadet, namaz, oruç, zekât ve hacdır.', source: 'Buhârî, Îmân, 2' },
  { id: 'q2', mode: 'islam-genel', question: 'Sabah namazının farzı kaç rekâttır?', options: ['2 rekât', '3 rekât', '4 rekât', '6 rekât'], correctIndex: 0, explanation: 'Sabah namazı 2 rekât sünnet ve 2 rekât farz olmak üzere toplam 4 rekâttır.', source: 'İlmihal' },
  { id: 'q3', mode: 'islam-genel', question: 'Kur’an-ı Kerim’deki en kısa sure hangisidir?', options: ['Fâtiha', 'İhlâs', 'Kevser', 'Asr'], correctIndex: 2, explanation: 'Kevser Suresi 3 ayetle Kur’an’ın en kısa suresidir.', source: 'Mushaf-ı Şerif' },
  { id: 'q4', mode: 'true-false', question: 'Doğru mu Yanlış mı: Abdestin farzları Hanefi mezhebinde dört tanedir.', options: ['Doğru', 'Yanlış'], correctIndex: 0, explanation: 'Hanefi mezhebine göre abdestin farzları yüzü yıkamak, kolları dirseklerle yıkamak, başın dörtte birini meshetmek ve ayakları topuklarla yıkamaktır.', source: 'Mâide 5:6; Hanefi fıkhı' },
  { id: 'q5', mode: 'true-false', question: 'Doğru mu Yanlış mı: Rükûya eğilince "Sübhâne Rabbiye’l-a‘lâ" denir.', options: ['Doğru', 'Yanlış'], correctIndex: 1, explanation: 'Rükûda "Sübhâne Rabbiye’l-azîm", secdede ise "Sübhâne Rabbiye’l-a‘lâ" denir.', source: 'Müslim, Salât, 217' },
  { id: 'q6', mode: 'true-false', question: 'Doğru mu Yanlış mı: Hicri takvim ayın hareketlerine göre hesaplanır.', options: ['Doğru', 'Yanlış'], correctIndex: 0, explanation: 'Hicri (kamerî) takvim ay esaslıdır ve miladi yıldan yaklaşık 10–11 gün kısadır.', source: 'Tevbe 9:36' },
  { id: 'q7', mode: 'peygamberler', question: 'Zebur hangi peygambere indirilmiştir?', options: ['Hz. Musa', 'Hz. Davud', 'Hz. İsa', 'Hz. İbrahim'], correctIndex: 1, explanation: 'Zebur Hz. Davud’a indirilmiştir.', source: 'Nisâ 4:163' },
  { id: 'q8', mode: 'peygamberler', question: 'Balığın karnında tesbih duasıyla kurtulan peygamber kimdir?', options: ['Hz. Yunus', 'Hz. Eyyub', 'Hz. Lût', 'Hz. Nuh'], correctIndex: 0, explanation: 'Hz. Yunus “Lâ ilâhe illâ ente sübhâneke...” duasıyla kurtulmuştur.', source: 'Enbiyâ 21:87-88' },
  { id: 'q9', mode: 'peygamberler', question: 'Kâbe’nin temellerini Hz. İbrahim ile birlikte hangi peygamber yükseltmiştir?', options: ['Hz. İshak', 'Hz. İsmail', 'Hz. Yakup', 'Hz. Harun'], correctIndex: 1, explanation: 'Hz. İbrahim ve oğlu Hz. İsmail birlikte inşa etmiştir.', source: 'Bakara 2:127' },
  { id: 'q10', mode: 'islam-tarihi', question: 'Hicri takvimin başlangıcı hangi tarihî olaya dayanır?', options: ['Bedir Savaşı', 'Mekke’nin Fethi', 'Mekke’den Medine’ye Hicret', 'Veda Hutbesi'], correctIndex: 2, explanation: 'Hz. Ömer döneminde 622 Hicret yılı takvim başlangıcı kabul edilmiştir.', source: 'İslam Tarihi' },
  { id: 'q11', mode: 'islam-tarihi', question: 'Bağdat’ta 9. yüzyılda kurulan ünlü ilim ve tercüme merkezi hangisidir?', options: ['Beytü’l-Hikme', 'Dârülfünun', 'Nizamiye Medresesi', 'Bimaristan'], correctIndex: 0, explanation: 'Beytü’l-Hikme Abbasi döneminde bilim çalışmalarının merkezi olmuştur.', source: 'TDV İA' },
  { id: 'q12', mode: 'islam-tarihi', question: 'Kur’an’ı kitap hâlinde (Mushaf) ilk kez toplatıp bir araya getiren halife kimdir?', options: ['Hz. Ebû Bekir', 'Hz. Ömer', 'Hz. Ali', 'Ömer b. Abdülazîz'], correctIndex: 0, explanation: 'Hz. Ebû Bekir döneminde Zeyd b. Sâbit başkanlığındaki heyet Kur’an’ı tek mushafta toplamıştır.', source: 'Buhârî, Fezâilü’l-Kur’ân, 3' },
  { id: 'q13', mode: 'dua-tamamla', question: '“Sübhânekellâhümme ve bi-hamdike ve tebârekesmüke ve teâlâ ...”', options: ['ceddüke', 'hamdüke', 'nûruke', 'rahmetüke'], correctIndex: 0, explanation: 'Sübhaneke duasında “ve teâlâ ceddüke” (şan ve azametin yücedir) denir.', source: 'Namaz Duaları' },
  { id: 'q14', mode: 'dua-tamamla', question: '“Rabbenâ âtinâ fi’d-dünyâ haseneten ve fi’l-âhirati ...”', options: ['rahmeten', 'haseneten', 'hidayeten', 'selâmen'], correctIndex: 1, explanation: 'Bakara Suresi 201. ayetteki bu duada dünya ve ahirette iyilik (hasene) istenir.', source: 'Bakara 2:201' },
  { id: 'q15', mode: 'coktan-secmeli', question: 'Rükûdan doğrulurken söylenen tesbih hangisidir?', options: ['Allâhü ekber', 'Semiallâhü limen hamideh', 'Sübhâne Rabbiye’l-a‘lâ', 'Esselâmü aleyküm'], correctIndex: 1, explanation: 'Kavme (rükûdan doğrulma) anında “Semiallâhü limen hamideh” denir.', source: 'Buhârî, Ezân, 125' },
  { id: 'q16', mode: 'coktan-secmeli', question: 'Hanefi mezhebine göre namazda selam verirken önce hangi tarafa dönülür?', options: ['Sola', 'Sağa', 'Yukarı', 'Yalnız öne'], correctIndex: 1, explanation: 'Önce sağ omuza, ardından sol omuza “Esselâmü aleyküm ve rahmetullâh” diyerek selam verilir.', source: 'Hanefi fıkhı' },
];

export const SURAH_ORDER_ROUNDS = [
  { items: ['Fâtiha (1)', 'Bakara (2)', 'Âl-i İmrân (3)'], correct: [0, 1, 2], note: 'Mushaf’ın ilk üç suresi.' },
  { items: ['Nâs (114)', 'İhlâs (112)', 'Felak (113)'], correct: [1, 2, 0], note: 'Mushaf’ın son üç suresi: İhlâs, Felak, Nâs.' },
  { items: ['Kevser (108)', 'Asr (103)', 'Fîl (105)'], correct: [1, 2, 0], note: 'Asr (103), Fîl (105), Kevser (108).' },
];

export const WORD_MATCH_PAIRS = [
  { ar: 'سَلَام', tr: 'Esenlik, Barış' },
  { ar: 'نُور', tr: 'Işık, Aydınlık' },
  { ar: 'عِلْم', tr: 'Bilgi, İlim' },
  { ar: 'صَبْر', tr: 'Sabır' },
  { ar: 'حَمْد', tr: 'Övgü, Şükür' },
  { ar: 'قَلْب', tr: 'Kalp, Gönül' },
];
