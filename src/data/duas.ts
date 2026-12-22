import type { DuaItem } from '../types';

export const DUAS_DATA: DuaItem[] = [
  {
    id: 'tekbir',
    title: 'İftitah ve Geçiş Tekbiri',
    category: 'zikir',
    categoryLabel: 'Zikir',
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allâhü Ekber',
    meaning: 'Allah en büyüktür.',
    source: 'Müslim, Salât, 25; Buhârî, Ezân, 117',
    whereUsed: 'Namaza başlarken ve rükün geçişlerinde okunur.',
    mezhepNote: 'Hanefi ve Şafii mezheplerinde namaza başlarken iftitah tekbiri farzdır.',
  },
  {
    id: 'ruku-tesbih',
    title: 'Rükû Tesbihi',
    category: 'zikir',
    categoryLabel: 'Zikir',
    arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
    transliteration: 'Sübhâne Rabbiye’l-Azîm',
    meaning: 'Yüce Rabbim her türlü eksiklikten uzaktır.',
    source: 'Müslim, Salâtü’l-Müsâfirîn, 203',
    whereUsed: 'Rükûda en az üç kez okunur.',
    mezhepNote: 'Hanefi ve Şafii mezheplerinde rükûda üç defa okumak sünnettir.',
  },
  {
    id: 'kavme-tesbih',
    title: 'Rükûdan Doğrulma Zikri',
    category: 'zikir',
    categoryLabel: 'Zikir',
    arabic: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ — رَبَّنَا لَكَ الْحَمْدُ',
    transliteration: 'Semiallâhü limen hamideh — Rabbenâ leke’l-hamd',
    meaning: 'Allah kendisine hamd edeni işitir. Rabbimiz, hamd Sana mahsustur.',
    source: 'Buhârî, Ezân, 126',
    whereUsed: 'Rükûdan kalkarken ve tam doğrulunca okunur.',
    mezhepNote: 'İmam ve tek başına kılan ikisini de okur; Hanefide cemaat yalnızca "Rabbenâ leke’l-hamd" der.',
  },
  {
    id: 'secde-tesbih',
    title: 'Secde Tesbihi',
    category: 'zikir',
    categoryLabel: 'Zikir',
    arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَى',
    transliteration: 'Sübhâne Rabbiye’l-A‘lâ',
    meaning: 'En yüce olan Rabbim her türlü eksiklikten uzaktır.',
    source: 'Müslim, Salâtü’l-Müsâfirîn, 203',
    whereUsed: 'Her iki secdede en az üç kez okunur.',
    mezhepNote: 'Dört mezhepte de secdede üç defa tesbih sünnet kabul edilir.',
  },
  {
    id: 'celse-dua',
    title: 'İki Secde Arası Duası',
    category: 'zikir',
    categoryLabel: 'Zikir',
    arabic: 'رَبِّ اغْفِرْ لِي',
    transliteration: 'Rabbiğfirlî',
    meaning: 'Rabbim, beni bağışla.',
    source: 'Ebû Dâvûd, Salât, 145',
    whereUsed: 'Birinci secdeden doğrulup ara oturuşta (celse) beklenirken okunur.',
    mezhepNote: 'Hanefide en az "Sübhânallâh" diyecek kadar oturmak vacip; dua okumak sünnettir.',
  },
  {
    id: 'selam',
    title: 'Selam Lafzı',
    category: 'zikir',
    categoryLabel: 'Zikir',
    arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
    transliteration: 'Es-selâmü aleyküm ve rahmetullâh',
    meaning: 'Allah’ın selamı ve rahmeti üzerinize olsun.',
    source: 'Müslim, Mesâcid, 135',
    whereUsed: 'Son oturuşun ardından önce sağa, sonra sola baş çevrilerek söylenir.',
    mezhepNote: 'Hanefide selam vermek vacip, Şafii ve Maliki mezheplerinde birinci selam farzdır.',
  },
  {
    id: 'subhaneke',
    title: 'Sübhaneke Duası',
    category: 'namaz-icinde',
    categoryLabel: 'Namaz Duası',
    arabic:
      'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالَى جَدُّكَ وَلَا إِلَهَ غَيْرُكَ',
    transliteration:
      'Sübhânekellâhümme ve bihamdike ve tebârekesmüke ve teâlâ ceddüke ve lâ ilâhe ğayrük.',
    meaning:
      'Allah’ım, Seni her türlü eksiklikten tenzih eder, Sana hamd ederim. Adın mübarektir, şanın yücedir ve Senden başka ilah yoktur.',
    source: 'Ebû Dâvûd, Salât, 121; Tirmizî, Mevâkît, 65',
    whereUsed: 'İlk rekâtta iftitah tekbirinden sonra sessizce okunur.',
    mezhepNote: 'Hanefide Sübhaneke okunur; Şafii mezhebinde ise genellikle Veccehtü duası tercih edilir.',
  },
  {
    id: 'rabbena-atina',
    title: 'Rabbenâ Âtinâ',
    category: 'oturus',
    categoryLabel: 'Oturuş Duası',
    arabic:
      'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    transliteration:
      'Rabbenâ âtinâ fi’d-dünyâ haseneten ve fi’l-âhirati haseneten ve kınâ azâbe’n-nâr.',
    meaning:
      'Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver ve bizi ateş azabından koru.',
    source: 'Bakara Sûresi, 2/201',
    whereUsed: 'Son oturuşta Salli-Barik dualarından sonra okunur.',
  },
  {
    id: 'rabbenagfirli',
    title: 'Rabbenağfirlî',
    category: 'oturus',
    categoryLabel: 'Oturuş Duası',
    arabic:
      'رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ',
    transliteration:
      'Rabbenağfirlî ve li-vâlideyye ve li’l-mü’minîne yevme yekûmü’l-hisâb.',
    meaning:
      'Rabbimiz! Hesap görüleceği günde beni, anne babamı ve bütün müminleri bağışla.',
    source: 'İbrâhîm Sûresi, 14/41',
    whereUsed: 'Son oturuşta Rabbenâ Âtinâ’nın ardından okunur.',
  },
  {
    id: 'ettehiyyatu',
    title: 'Ettehiyyâtü (Tahiyyat)',
    category: 'oturus',
    categoryLabel: 'Oturuş Duası',
    arabic:
      'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    transliteration:
      'Ettehiyyâtü lillâhi ve’s-salavâtü ve’t-tayyibât. Es-selâmü aleyke eyyühe’n-nebiyyü ve rahmetullâhi ve berakâtüh. Es-selâmü aleynâ ve alâ ibâdillâhi’s-sâlihîn. Eşhedü en lâ ilâhe illallâh ve eşhedü enne Muhammeden abdühû ve rasûlüh.',
    meaning:
      'Bütün hürmetler, dualar ve temiz işler Allah içindir. Ey Peygamber! Allah’ın selamı, rahmeti ve bereketi senin üzerine olsun. Selam bize ve Allah’ın salih kullarının üzerine olsun. Şahitlik ederim ki Allah’tan başka ilah yoktur ve yine şahitlik ederim ki Muhammed O’nun kulu ve elçisidir.',
    source: 'Buhârî, Ezân, 148; Müslim, Salât, 55',
    whereUsed: 'İlk ve son oturuşta okunur.',
    mezhepNote: 'Hanefide Tahiyyat okumak vacip, Şafiide son oturuşta farzdır. Şehadet cümlesinde sağ işaret parmağı hafifçe kaldırılır.',
  },
  {
    id: 'salli',
    title: 'Allâhümme Salli',
    category: 'oturus',
    categoryLabel: 'Oturuş Duası',
    arabic:
      'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    transliteration:
      'Allâhümme salli alâ Muhammedin ve alâ âli Muhammed. Kemâ salleyte alâ İbrâhîme ve alâ âli İbrâhîm. İnneke hamîdün mecîd.',
    meaning:
      'Allah’ım! İbrahim’e ve İbrahim’in ailesine rahmet ettiğin gibi Muhammed’e ve Muhammed’in ailesine de rahmet eyle. Şüphesiz Sen övülmeye layık ve çok yücesin.',
    source: 'Buhârî, Enbiyâ, 10; Müslim, Salât, 66',
    whereUsed: 'Son oturuşta Ettehiyyâtü’den sonra okunur.',
    mezhepNote: 'Hanefide son oturuşta salavat okumak sünnet, Şafiide farzdır.',
  },
  {
    id: 'barik',
    title: 'Allâhümme Bârik',
    category: 'oturus',
    categoryLabel: 'Oturuş Duası',
    arabic:
      'اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    transliteration:
      'Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed. Kemâ bârekte alâ İbrâhîme ve alâ âli İbrâhîm. İnneke hamîdün mecîd.',
    meaning:
      'Allah’ım! İbrahim’e ve İbrahim’in ailesine bereket verdiğin gibi Muhammed’e ve Muhammed’in ailesine de bereket ver. Şüphesiz Sen övülmeye layık ve çok yücesin.',
    source: 'Buhârî, Enbiyâ, 10',
    whereUsed: 'Son oturuşta Allâhümme Salli’nin ardından okunur.',
  },
  {
    id: 'fatiha',
    title: 'Fâtiha Sûresi',
    category: 'kisa-sure',
    categoryLabel: 'Sûre',
    arabic:
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    transliteration:
      'Bismillâhirrahmânirrahîm. Elhamdü lillâhi Rabbi’l-âlemîn. Er-rahmâni’r-rahîm. Mâliki yevmi’d-dîn. İyyâke na‘büdü ve iyyâke neste‘în. İhdine’s-sırâta’l-müstakîm. Sırâta’l-lezîne en‘amte aleyhim ğayri’l-mağdûbi aleyhim ve le’d-dâllîn.',
    meaning:
      'Rahmân ve Rahîm olan Allah’ın adıyla. Hamd, âlemlerin Rabbi Allah’a mahsustur. O, Rahmân’dır, Rahîm’dir. Din (hesap) gününün sahibidir. Yalnız Sana kulluk eder ve yalnız Senden yardım dileriz. Bizi dosdoğru yola ilet; kendilerine nimet verdiklerinin yoluna, gazaba uğramışların ve sapmışların yoluna değil.',
    source: 'Kur’ân-ı Kerîm, Fâtiha Sûresi, 1/1-7',
    whereUsed: 'Her rekâtın kıyamında okunur.',
    mezhepNote: 'Hanefide Fâtiha okumak vacip, Şafii mezhebinde ise her rekâtta farzdır. Hanefide besmele sessiz okunur.',
  },
  {
    id: 'ihlas',
    title: 'İhlâs Sûresi',
    category: 'kisa-sure',
    categoryLabel: 'Sûre',
    arabic:
      'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
    transliteration:
      'Kul hüvallâhü ehad. Allâhü’s-samed. Lem yelid ve lem yûled. Ve lem yekün lehû küfüven ehad.',
    meaning:
      'De ki: O, Allah’tır, tektir. Allah sameddir (her şey O’na muhtaç, O hiçbir şeye muhtaç değildir). Doğurmamış ve doğurulmamıştır. Hiçbir şey O’na denk değildir.',
    source: 'Kur’ân-ı Kerîm, İhlâs Sûresi, 112/1-4',
    whereUsed: 'Farzların ilk iki rekâtında ve sünnet/nafile rekâtlarda zamm-ı sûre olarak okunabilir.',
  },
  {
    id: 'kevser',
    title: 'Kevser Sûresi',
    category: 'kisa-sure',
    categoryLabel: 'Sûre',
    arabic:
      'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ ۝ فَصَلِّ لِرَبِّكَ وَانْحَرْ ۝ إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ',
    transliteration:
      'İnnâ a‘taynâke’l-kevser. Fesalli li-rabbike venhar. İnne şânieke hüve’l-ebter.',
    meaning:
      'Şüphesiz biz sana Kevser’i verdik. O hâlde Rabbin için namaz kıl ve kurban kes. Doğrusu sana kin besleyen asıl soyu kesik olanın kendisidir.',
    source: 'Kur’ân-ı Kerîm, Kevser Sûresi, 108/1-3',
    whereUsed: 'Kıyamda Fâtiha’dan sonra zamm-ı sûre olarak sıkça okunur.',
  },
  {
    id: 'felak',
    title: 'Felak Sûresi',
    category: 'kisa-sure',
    categoryLabel: 'Sûre',
    arabic:
      'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ',
    transliteration:
      'Kul eûzü bi-rabbi’l-felak. Min şerri mâ halak. Ve min şerri ğâsikın izâ vekab. Ve min şerri’n-neffâsâti fi’l-ukad. Ve min şerri hâsidin izâ hased.',
    meaning:
      'De ki: Yarattığı şeylerin şerrinden, karanlığı çöktüğü zaman gecenin şerrinden, düğümlere üfleyenlerin şerrinden ve haset ettiği zaman hasetçinin şerrinden sabahın Rabbine sığınırım.',
    source: 'Kur’ân-ı Kerîm, Felak Sûresi, 113/1-5',
    whereUsed: 'Kıyamda zamm-ı sûre olarak ve günlük koruma zikirlerinde okunur.',
  },
  {
    id: 'nas',
    title: 'Nâs Sûresi',
    category: 'kisa-sure',
    categoryLabel: 'Sûre',
    arabic:
      'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
    transliteration:
      'Kul eûzü bi-rabbi’n-nâs. Meliki’n-nâs. İlâhi’n-nâs. Min şerri’l-vesvâsi’l-hannâs. Ellezî yüvesvisü fî sudûri’n-nâs. Mine’l-cinneti ve’n-nâs.',
    meaning:
      'De ki: Cinlerden ve insanlardan olup insanların kalplerine vesvese veren o sinsi vesvesecinin şerrinden, insanların Rabbine, insanların Melikine, insanların İlahına sığınırım.',
    source: 'Kur’ân-ı Kerîm, Nâs Sûresi, 114/1-6',
    whereUsed: 'Kıyamda zamm-ı sûre olarak ve günlük dualarda okunur.',
  },
  {
    id: 'kunut-1',
    title: 'Kunut Duası 1',
    category: 'kunut',
    categoryLabel: 'Vitir Duası',
    arabic:
      'اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنَسْتَهْدِيكَ وَنُؤْمِنُ بِكَ وَنَتُوبُ إِلَيْكَ وَنَتَوَكَّلُ عَلَيْكَ وَنُثْنِي عَلَيْكَ الْخَيْرَ كُلَّهُ نَشْكُرُكَ وَلَا نَكْفُرُكَ وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ',
    transliteration:
      'Allâhümme innâ neste‘înüke ve nestağfirüke ve nestehdîke ve nü’minü bike ve netûbü ileyke ve netevekkelü aleyke ve nüsnî aleyke’l-hayra küllehû neşkürüke ve lâ nekfürüke ve nahla‘u ve netrükü men yefcürük.',
    meaning:
      'Allah’ım! Senden yardım ister, günahlarımızı bağışlamanı dileriz. Senden hidayet ister, Sana inanır, Sana tövbe eder ve Sana güveniriz. Bütün hayırları Sana nispet eder, Sana şükrederiz; nankörlük etmeyiz ve Sana karşı geleni terk ederiz.',
    source: 'Beyhakî, es-Sünenü’l-Kübrâ, 2/210',
    whereUsed: 'Hanefi mezhebinde yatsı namazının ardından kılınan vitir namazının 3. rekâtında rükûdan önce okunur.',
    mezhepNote: 'Hanefide vitir vaciptir ve Kunut rükûdan önce okunur. Şafiide vitir sünnettir; Kunut Ramazan’ın ikinci yarısında rükûdan sonra okunur.',
  },
  {
    id: 'kunut-2',
    title: 'Kunut Duası 2',
    category: 'kunut',
    categoryLabel: 'Vitir Duası',
    arabic:
      'اللَّهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ وَإِلَيْكَ نَسْعَى وَنَحْفِدُ نَرْجُو رَحْمَتَكَ وَنَخْشَى عَذَابَكَ إِنَّ عَذَابَكَ بِالْكَافِرِينَ مُلْحِقٌ',
    transliteration:
      'Allâhümme iyyâke na‘büdü ve leke nüsallî ve nescüdü ve ileyke nes‘â ve nahfidü nercû rahmeteke ve nahşâ azâbeke inne azâbeke bi’l-kâfirîne mülhık.',
    meaning:
      'Allah’ım! Yalnız Sana kulluk ederiz, yalnız Senin için namaz kılar ve secde ederiz. Yalnız Sana yönelir ve hizmete koşarız. Rahmetini umar, azabından korkarız. Şüphesiz Senin azabın inkârcılara ulaşacaktır.',
    source: 'Beyhakî, es-Sünenü’l-Kübrâ, 2/210',
    whereUsed: 'Vitir namazının 3. rekâtında birinci Kunut duasının hemen ardından okunur.',
  },
];

export function getDuaById(id: string): DuaItem | undefined {
  return DUAS_DATA.find((d) => d.id === id);
}
