export interface TarkibPart {
  arabic: string;
  role: string;
  arabicRole?: string;
  meaning?: string;
}

export interface BookExample {
  arabic: string;
  uzbek: string;
  tarkib: TarkibPart[];
  note?: string;
}

export interface BookTableRow {
  label: string;
  arabic: string;
  meaning: string;
}

export interface BookTable {
  title: string;
  rows: BookTableRow[];
}

export interface BookQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type BookGroupId = 'basics' | 'verbs' | 'numbers' | 'particles' | 'advanced';

export interface BookLesson {
  id: string;
  number: number;
  title: string;
  group: BookGroupId;
  pageStart: number;
  pageEnd: number;
  isIndependent?: boolean;
  summary: string;
  rules: string[];
  examples: BookExample[];
  tables?: BookTable[];
  quiz: BookQuizQuestion[];
}

export const MABDAUL_EROB_BOOK = {
  id: 'mabdaul-erob-1',
  title: "Mabdaul-e’rob 1",
  arabicTitle: 'مَبْدَأُ الْإِعْرَابِ ١',
  subtitle: "E’rob asoslari — 1-Mabdaul-qiroat asosida tarkib va qoidalar",
  author: 'Mahmudxon Usmon',
  totalPages: 95,
  totalLessons: 52,
  pdfUrl: '/api/books/Mabdaul_erob_1.pdf?view=1',
  pdfDownloadUrl: '/api/books/Mabdaul_erob_1.pdf',
  pdfFileName: 'Mabdaul_erob_1.pdf',
  pdfSizeLabel: '9.5 MB',
  pageImageBaseUrl: '/api/books/mabdaul-erob-1/page',
  introNote:
    "Muallif tavsiyasiga ko‘ra, uchta daftar tutish foydali: 1) lug‘at daftari, 2) qoida daftari, 3) tarkib daftari. Har bir jumlada avval arabcha o‘qiladi, so‘ng tarjima qilinadi, oxirida tarkibi aytiladi.",
};

export const BOOK_GROUP_LABELS: Record<BookGroupId, string> = {
  basics: '1–8: Asoslar',
  verbs: '9–19: Fe’l va tarkib',
  numbers: '20–27: Sonlar va muannas',
  particles: '28–37: Bog‘lovchi va fe’l turlari',
  advanced: '38–52: Murakkab tarkiblar',
};

export const BOOK_QUICK_PAGES = [
  { label: 'Muqova', page: 1 },
  { label: 'Taqriz', page: 3 },
  { label: 'Muqaddima', page: 5 },
  { label: '1-dars', page: 9 },
  { label: '6-dars: Zamirlar', page: 23 },
  { label: '9-dars: Fe’llar', page: 29 },
  { label: '12-dars: Jamlar', page: 38 },
  { label: '16-dars: Nahiy', page: 47 },
  { label: '21-dars: Sonlar', page: 55 },
  { label: '33-dars: Af’oli noqisa', page: 66 },
  { label: '43-dars: Jahd', page: 77 },
  { label: '48-dars: Mavsula', page: 83 },
  { label: '52-dars: Inna va xol', page: 90 },
  { label: 'Mundarija', page: 94 },
];

export const MABDAUL_EROB_LESSONS: BookLesson[] = [
  // ===================== 1–8: ASOSLAR =====================
  {
    id: 'me-1',
    number: 1,
    title: "Harfdan jumlagacha, mubtado-xabar, e’rob va maf’ul",
    group: 'basics',
    pageStart: 9,
    pageEnd: 15,
    summary:
      "Arab tilining poydevori: harf, kalima turlari (ism, fe’l, harf), ma’rifa-nakra, mubtado va xabar, rof-nasb-jor alomatlari, istifhom (أَيْنَ، مَا), fe’l-foil va maf’ul.",
    rules: [
      "Arab tilida 28 ta harf bor. Kalima 3 qismga bo‘linadi: ism, fe’l va harf.",
      "Ma’rifa (aniq) ism 6 turli: alam (atoqli ot), zamir (olmosh), ismi ishora (هٰذَا), ismi mavsula (الَّذِي), الْ li ism va ma’rifaga izofa qilingan ism.",
      "Mubtado va xabar jinsda (muzakkar/muannas) ham, sonda (mufrad/tasniya/jam) ham mos keladi va doimo rof (marfu’) bo‘ladi.",
      "Oxirgi harakat 3 xil: rof (ضمة / ٌ), nasb (فتحة / ً), jor (كسرة / ٍ). الْ bilan tanvin bir so‘zda jamlanmaydi.",
      "Istifhom (سؤال) doimo jumlaning boshida keladi; أَيْنَ xabari muqaddam bo‘ladi.",
      "Fe’l ikki asosiy zamonga bo‘linadi: moziy (o‘tgan) va muzore’ (hozirgi/kelasi). Harakat tushgan narsa — maf’ul (mansub).",
    ],
    examples: [
      {
        arabic: 'هٰذَا كِتَابٌ',
        uzbek: 'Bu kitob.',
        tarkib: [
          { arabic: 'هٰذَا', role: 'Mubtado (ismi ishora)', arabicRole: 'مُبْتَدَأٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ (اسْمُ إِشَارَةٍ)', meaning: 'Bu' },
          { arabic: 'كِتَابٌ', role: 'Xabar (marfu’)', arabicRole: 'خَبَرٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'kitob' },
        ],
      },
      {
        arabic: 'أَيْنَ اللَّوْحُ؟',
        uzbek: 'Doska qayerda?',
        tarkib: [
          { arabic: 'أَيْنَ', role: 'Xabari muqaddam (istifhom, zarf)', arabicRole: 'خَبَرٌ مُقَدَّمٌ مَبْنِيٌّ عَلَى الْفَتْحِ فِي مَحَلِّ رَفْعٍ (اسْمُ اسْتِفْهَامٍ، ظَرْفٌ)', meaning: 'qayerda' },
          { arabic: 'اللَّوْحُ', role: 'Mubtadoi muaxxar (marfu’)', arabicRole: 'مُبْتَدَأٌ مُؤَخَّرٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'doska' },
        ],
      },
      {
        arabic: 'خُذِ الْقَلَمَ',
        uzbek: 'Qalamni ol.',
        tarkib: [
          { arabic: 'خُذِ', role: 'Fe’li amr (أَنْتَ foili yashirin)', arabicRole: 'فِعْلُ أَمْرٍ مَبْنِيٌّ عَلَى السُّكُونِ وَحُرِّكَ بِالْكَسْرِ لِالْتِقَاءِ السَّاكِنَيْنِ، وَالْفَاعِلُ ضَمِيرٌ مُسْتَتِرٌ تَقْدِيرُهُ أَنْتَ', meaning: 'ol' },
          { arabic: 'الْقَلَمَ', role: 'Maf’ul (mansub)', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'qalamni' },
        ],
        note: "Sokinga harakat kerak bo‘lsa kasra beriladi (خُذْ الْقَلَمَ → خُذِ الْقَلَمَ).",
      },
      {
        arabic: 'مَا هٰذَا؟ — كُرَّاسٌ',
        uzbek: 'Bu nima? — (Bu) daftar.',
        tarkib: [
          { arabic: 'مَا', role: 'Xabari muqaddam (moi ismiya)', arabicRole: 'خَبَرٌ مُقَدَّمٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ (اسْمُ اسْتِفْهَامٍ)', meaning: 'nima' },
          { arabic: 'هٰذَا', role: 'Mubtadoi muaxxar', arabicRole: 'مُبْتَدَأٌ مُؤَخَّرٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ', meaning: 'bu' },
          { arabic: 'كُرَّاسٌ', role: 'Mahzuf هٰذَا mubtadosiga xabar', arabicRole: 'خَبَرٌ مَرْفُوعٌ لِمُبْتَدَأٍ مَحْذُوفٍ تَقْدِيرُهُ هٰذَا', meaning: 'daftar' },
        ],
      },
    ],
    tables: [
      {
        title: "E’rob holatlari va ishora olmoshlari",
        rows: [
          { label: 'Rof (marfu’)', arabic: 'مُحَمَّدٌ / الْقَلَمُ', meaning: 'Bosh kelishik (mubtado, xabar, foil)' },
          { label: 'Nasb (mansub)', arabic: 'مُحَمَّدًا / الْقَلَمَ', meaning: 'Tushum holati (maf’ul)' },
          { label: 'Jor (majrur)', arabic: 'مُحَمَّدٍ / الْقَلَمِ', meaning: 'Qaratqich / ko‘makchili holat' },
          { label: 'Ishora (muzakkar)', arabic: 'هٰذَا — هٰذَانِ — هٰؤُلَاءِ', meaning: 'Bu — bu ikkisi — bular' },
          { label: 'Ishora (muannas)', arabic: 'هٰذِهِ — هٰاتَانِ — هٰؤُلَاءِ', meaning: 'Bu — bu ikkisi — bular' },
        ],
      },
    ],
    quiz: [
      {
        question: "Mubtado va xabar qaysi e’rob holatida keladi?",
        options: ['Nasb (mansub)', 'Rof (marfu’)', 'Jor (majrur)'],
        correctIndex: 1,
        explanation: "Mubtado va xabar doimo rof (marfu’) bo‘ladi.",
      },
      {
        question: "«أَيْنَ اللَّوْحُ؟» jumlasida «أَيْنَ» qaysi bo‘lak?",
        options: ['Foil', 'Xabari muqaddam', 'Maf’ul'],
        correctIndex: 1,
        explanation: "أَيْنَ istifhom va zarf bo‘lgani uchun mubtadodan oldin kelib xabari muqaddam bo‘ladi.",
      },
    ],
  },
  {
    id: 'me-2',
    number: 2,
    title: "Izofa, zarf, oid zamir va jor-majrur",
    group: 'basics',
    pageStart: 16,
    pageEnd: 19,
    summary:
      "Ikki ismning birikishi (izofa), zarfning mutaallig‘i, jumla xabardagi oid zamir va ismni kasrali qiluvchi 17 ta harfi jor.",
    rules: [
      "Izofada birinchi ism «muzof» (hech qachon الْ va tanvin olmaydi), ikkinchi ism «muzofun ilayh» (doimo majrur/kasrali).",
      "Izofani tarjima qilganda muzofun ilayhdan boshlab «-ning» qo‘shimchasi bilan aytiladi.",
      "Mubtado bilan xabar o‘rtasida bog‘lanish (oid zamir) bo‘lishi shart.",
      "Zarf va jor-majrur biror fe’lga yoki taqdirdagi كَانَ ga mutaallaq (bog‘liq) bo‘ladi.",
    ],
    examples: [
      {
        arabic: 'مَقْعَدُ التِّلْمِيذِ',
        uzbek: 'O‘quvchining partasi (o‘rindig‘i).',
        tarkib: [
          { arabic: 'مَقْعَدُ', role: 'Muzof (الْ va tanvinsiz)', arabicRole: 'مُضَافٌ (بِلَا أَلْ وَبِلَا تَنْوِينٍ)', meaning: 'o‘rindiq' },
          { arabic: 'التِّلْمِيذِ', role: 'Muzofun ilayh (majrur)', arabicRole: 'مُضَافٌ إِلَيْهِ مَجْرُورٌ وَعَلَامَةُ جَرِّهِ الْكَسْرَةُ', meaning: 'o‘quvchining' },
        ],
      },
      {
        arabic: 'فَرِيدٌ يَقْرَأُ الدَّرْسَ',
        uzbek: 'Farid darsni o‘qiyapti.',
        tarkib: [
          { arabic: 'فَرِيدٌ', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'Farid' },
          { arabic: 'يَقْرَأُ', role: 'Muzore’ fe’l (هُوَ foili mubtadoga qaytadi)', arabicRole: 'فِعْلٌ مُضَارِعٌ مَرْفُوعٌ، وَالْفَاعِلُ ضَمِيرٌ مُسْتَتِرٌ تَقْدِيرُهُ هُوَ يَعُودُ إِلَى الْمُبْتَدَأِ', meaning: 'o‘qiyapti' },
          { arabic: 'الدَّرْسَ', role: 'Maf’ul (mansub)', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'darsni' },
        ],
      },
      {
        arabic: 'عُثْمَانُ يَقْرَأُ الدَّرْسَ فِي الْفَصْلِ',
        uzbek: 'Usmon darsni sinfda o‘qiyapti.',
        tarkib: [
          { arabic: 'عُثْمَانُ', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ (مَمْنُوعٌ مِنَ الصَّرْفِ)', meaning: 'Usmon' },
          { arabic: 'يَقْرَأُ', role: 'Muzore’ fe’l', arabicRole: 'فِعْلٌ مُضَارِعٌ مَرْفُوعٌ، وَالْفَاعِلُ مُسْتَتِرٌ تَقْدِيرُهُ هُوَ', meaning: 'o‘qiyapti' },
          { arabic: 'الدَّرْسَ', role: 'Maf’ul', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'darsni' },
          { arabic: 'فِي الْفَصْلِ', role: 'Jor-majrur (يَقْرَأُ ga mutaallaq)', arabicRole: 'جَارٌّ وَمَجْرُورٌ مُتَعَلِّقٌ بِالْفِعْلِ يَقْرَأُ', meaning: 'sinfda' },
        ],
      },
    ],
    tables: [
      {
        title: "Kitobdagi 17 ta harfi jor",
        rows: [
          { label: '1-qator', arabic: 'بِ — تَ — كَ — لِ', meaning: 'bilan, ga / qasam / kabi / uchun' },
          { label: '2-qator', arabic: 'وَ — مُنْذُ — مُذْ — خَلَا', meaning: 'qasam / dan beri / dan tashqari' },
          { label: '3-qator', arabic: 'رُبَّ — حَاشَا — فِي — عَدَا', meaning: 'ko‘pincha / dan tashqari / da' },
          { label: '4-qator', arabic: 'مِنْ — عَنْ — عَلَى — حَتَّى — إِلَى', meaning: 'dan / haqida / ustida / gacha / ga' },
        ],
      },
    ],
    quiz: [
      {
        question: "Izofada «muzof» qaysi belgilarni qabul qilmaydi?",
        options: ['Zamma va fatha', 'الْ va tanvin', 'Kasra va sukun'],
        correctIndex: 1,
        explanation: "Muzof hech qachon alif-lom (الْ) va tanvin qabul qilmaydi.",
      },
    ],
  },
  {
    id: 'me-3',
    number: 3,
    title: "«مَنْ» istifhomiyasi",
    group: 'basics',
    pageStart: 19,
    pageEnd: 20,
    summary:
      "Faqat oqil (inson) uchun ishlatiladigan «مَنْ» (kim?) so‘rog‘ining ismdan va fe’ldan oldin kelgandagi tarkibi.",
    rules: [
      "مَنْ ismi istifhom bo‘lib, faqat oqil kishiga ishlatiladi.",
      "مَنْ dan keyin ism kelsa, مَنْ mubtado, keyingi ism xabar bo‘ladi.",
      "مَنْ dan keyin fe’l kelsa, fe’lning holatiga qarab مَنْ mubtado yoki maf’ul bo‘lishi mumkin.",
    ],
    examples: [
      {
        arabic: 'مَنْ هٰذَا؟ — مُعَلِّمٌ',
        uzbek: 'Bu kim? — (Bu) muallim.',
        tarkib: [
          { arabic: 'مَنْ', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ (اسْمُ اسْتِفْهَامٍ)', meaning: 'kim' },
          { arabic: 'هٰذَا', role: 'Xabar', arabicRole: 'خَبَرٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ (اسْمُ إِشَارَةٍ)', meaning: 'bu' },
          { arabic: 'مُعَلِّمٌ', role: 'Mahzuf هٰذَا ga xabar', arabicRole: 'خَبَرٌ مَرْفُوعٌ لِمُبْتَدَأٍ مَحْذُوفٍ تَقْدِيرُهُ هٰذَا', meaning: 'muallim' },
        ],
      },
      {
        arabic: 'مَنْ يَحْفَظُ الدَّرْسَ؟',
        uzbek: 'Kim darsni yodlayapti?',
        tarkib: [
          { arabic: 'مَنْ', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ (اسْمُ اسْتِفْهَامٍ)', meaning: 'kim' },
          { arabic: 'يَحْفَظُ الدَّرْسَ', role: 'Jumla xabar', arabicRole: 'جُمْلَةٌ فِعْلِيَّةٌ فِي مَحَلِّ رَفْعٍ خَبَرٌ', meaning: 'darsni yodlayapti' },
        ],
      },
      {
        arabic: 'مَنْ تُرْسِلُهُ؟',
        uzbek: 'Kimni jo‘natyapsan?',
        tarkib: [
          { arabic: 'مَنْ', role: 'Maf’ul', arabicRole: 'مَفْعُولٌ بِهِ مُقَدَّمٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ نَصْبٍ', meaning: 'kimni' },
          { arabic: 'تُرْسِلُهُ', role: 'Muzore’ fe’l', arabicRole: 'فِعْلٌ مُضَارِعٌ مَرْفُوعٌ، وَالْفَاعِلُ مُسْتَتِرٌ تَقْدِيرُهُ أَنْتَ، وَالْهَاءُ ضَمِيرٌ فِي مَحَلِّ نَصْبٍ مَفْعُولٌ بِهِ', meaning: 'jo‘natyapsan' },
        ],
      },
    ],
    quiz: [
      {
        question: "«مَنْ» so‘roq olmoshi kimga nisbatan ishlatiladi?",
        options: ['Faqat jonsiz narsalarga', 'Faqat oqil (inson)larga', 'Faqat joy nomlariga'],
        correctIndex: 1,
        explanation: "مَنْ faqat oqil shaxs haqida so‘rash uchun ishlatiladi.",
      },
    ],
  },
  {
    id: 'me-4',
    number: 4,
    title: "Maf’ul, munodo (nido) va mavsuf-sifat",
    group: 'basics',
    pageStart: 20,
    pageEnd: 23,
    summary:
      "Alif-lomli va tanvinli maf’ul farqi, nido harflari (يَا) va munodoning harakati, hamda mavsuf-sifatning 4/10 moslik qoidasi.",
    rules: [
      "Maf’ul الْ li bo‘lsa o‘zbekchada «-ni» qo‘shimchasi bilan, tanvinli bo‘lsa «-ni» siz tarjima qilinadi.",
      "Yolg‘iz (izofasiz) munodo zamma bilan (يَا سَعِيدُ), izofali munodo esa fatha bilan o‘qiladi (يَا عَبْدَ اللَّهِ).",
      "Harfi nidolar: يَا، هَيَا، أَيَا، آيْ، أَ. Tarjima doimo nidodan boshlanadi.",
      "Mavsuf va sifat 10 narsaning 4 tasida bir xil bo‘lishi shart: 1) ma’rifa/nakra, 2) muzakkar/muannas, 3) mufrad/tasniya/jam, 4) rof/nasb/jor.",
    ],
    examples: [
      {
        arabic: 'عُثْمَانُ يَأْكُلُ الطَّبِيخَ',
        uzbek: 'Usmon ovqatni yeyapti.',
        tarkib: [
          { arabic: 'عُثْمَانُ', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ (مَمْنُوعٌ مِنَ الصَّرْفِ)', meaning: 'Usmon' },
          { arabic: 'يَأْكُلُ', role: 'Muzore’ fe’l', arabicRole: 'فِعْلٌ مُضَارِعٌ مَرْفُوعٌ، وَالْفَاعِلُ مُسْتَتِرٌ تَقْدِيرُهُ هُوَ', meaning: 'yeyapti' },
          { arabic: 'الطَّبِيخَ', role: 'Maf’ul (ma’rifa)', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ (مَعْرِفَةٌ)', meaning: 'ovqatni' },
        ],
      },
      {
        arabic: 'هَاتِ الْمِبْرَاةَ يَا سَعِيدُ',
        uzbek: 'Ey Said, qalamtaroshni ber.',
        tarkib: [
          { arabic: 'يَا', role: 'Harfi nido', arabicRole: 'حَرْفُ نِدَاءٍ مَبْنِيٌّ عَلَى السُّكُونِ', meaning: 'ey' },
          { arabic: 'سَعِيدُ', role: 'Munodo (mufrad)', arabicRole: 'مُنَادًى مُفْرَدٌ عَلَمٌ مَبْنِيٌّ عَلَى الضَّمِّ فِي مَحَلِّ نَصْبٍ', meaning: 'Said' },
          { arabic: 'هَاتِ', role: 'Fe’li amr', arabicRole: 'فِعْلُ أَمْرٍ مَبْنِيٌّ عَلَى حَذْفِ حَرْفِ الْعِلَّةِ، وَالْفَاعِلُ مُسْتَتِرٌ تَقْدِيرُهُ أَنْتَ', meaning: 'ber' },
          { arabic: 'الْمِبْرَاةَ', role: 'Maf’ul', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'qalamtaroshni' },
        ],
      },
      {
        arabic: 'قَلَمٌ جَمِيلٌ',
        uzbek: 'Chiroyli qalam.',
        tarkib: [
          { arabic: 'قَلَمٌ', role: 'Mavsuf (nakra, muzakkar, mufrad, rof)', arabicRole: 'مَوْصُوفٌ مَرْفُوعٌ (نَكِرَةٌ، مُذَكَّرٌ، مُفْرَدٌ)', meaning: 'qalam' },
          { arabic: 'جَمِيلٌ', role: 'Sifat (4 jihatda mos)', arabicRole: 'صِفَةٌ مَرْفُوعَةٌ مُطَابِقَةٌ لِلْمَوْصُوفِ فِي أَرْبَعَةٍ', meaning: 'chiroyli' },
        ],
      },
    ],
    quiz: [
      {
        question: "Izofali munodo qanday harakat bilan o‘qiladi?",
        options: ['Kasra bilan', 'Fatha bilan (يَا عَبْدَ اللَّهِ)', 'Sukun bilan'],
        correctIndex: 1,
        explanation: "Munodo izofali bo‘lsa, muzofi fathali (mansub) o‘qiladi.",
      },
    ],
  },
  {
    id: 'me-5',
    number: 5,
    title: "Mustaqil dars (1–4-darslarni mustahkamlash)",
    group: 'basics',
    pageStart: 23,
    pageEnd: 23,
    isIndependent: true,
    summary:
      "Bu darsda yangi qoida kiritilmagan — o‘quvchi 1–4-darslarda o‘tilgan mubtado-xabar, izofa, jor-majrur, nido va mavsuf-sifat qoidalarini mustaqil tarkib qilib mustahkamlaydi.",
    rules: [
      "Mabdaul-qiroatdagi 5-dars jumlalarini tarkib daftariga ko‘chirib tahlil qiling.",
      "Har bir jumlada avval ma’rifa-nakra va jins-son mosligini tekshiring.",
    ],
    examples: [
      {
        arabic: 'هٰذَا قَلَمُ الْمُعَلِّمِ',
        uzbek: 'Bu muallimning qalami.',
        tarkib: [
          { arabic: 'هٰذَا', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ (اسْمُ إِشَارَةٍ)', meaning: 'Bu' },
          { arabic: 'قَلَمُ الْمُعَلِّمِ', role: 'Izofa bo‘lib xabar', arabicRole: 'مُضَافٌ وَمُضَافٌ إِلَيْهِ فِي مَحَلِّ رَفْعٍ خَبَرٌ', meaning: 'muallimning qalami' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 'me-6',
    number: 6,
    title: "Zamirlar (munfasil va muttasil)",
    group: 'basics',
    pageStart: 23,
    pageEnd: 26,
    summary:
      "Shaxs olmoshlarining turlari: boriz (ko‘rinib turuvchi) va mustatir (yashirin), shuningdek alohida (munfasil) va qo‘shilgan (muttasil) 14 shakli.",
    rules: [
      "Zamirlar shaxsda 3 ga (g‘oyib, muxotab, mutakallim), jinsda 2 ga (muzakkar, muannas), sonda 3 ga (mufrad, tasniya, jam) bo‘linadi.",
      "Boriz zamir 2 xil: munfasil (alohida yoziladi: هُوَ، أَنْتَ، أَنَا) va muttasil (so‘zga qo‘shiladi: قَلَمُهُ، قَلَمُكَ، قَلَمِي).",
      "Zarfdan keyin fe’l kelsa, zarfning mutaallig‘i o‘sha fe’l bo‘ladi (مَتَى تَقْرَأُ؟).",
    ],
    examples: [
      {
        arabic: 'مَتَى تَقْرَأُ؟',
        uzbek: 'Qachon o‘qiysan?',
        tarkib: [
          { arabic: 'مَتَى', role: 'Zarf (mutaallig‘i تَقْرَأُ)', arabicRole: 'ظَرْفُ زَمَانٍ مَبْنِيٌّ عَلَى السُّكُونِ مُتَعَلِّقٌ بِتَقْرَأُ', meaning: 'qachon' },
          { arabic: 'تَقْرَأُ', role: 'Muzore’ fe’l (أَنْتَ foili yashirin)', arabicRole: 'فِعْلٌ مُضَارِعٌ مَرْفُوعٌ، وَالْفَاعِلُ مُسْتَتِرٌ تَقْدِيرُهُ أَنْتَ', meaning: 'o‘qiysan' },
        ],
      },
    ],
    tables: [
      {
        title: "Zamir munfasil (alohida shaxs olmoshlari)",
        rows: [
          { label: 'G‘oyib (muzakkar)', arabic: 'هُوَ — هُمَا — هُمْ', meaning: 'u — u ikkisi — ular (erkak)' },
          { label: 'G‘oyib (muannas)', arabic: 'هِيَ — هُمَا — هُنَّ', meaning: 'u — u ikkisi — ular (ayol)' },
          { label: 'Muxotab (muzakkar)', arabic: 'أَنْتَ — أَنْتُمَا — أَنْتُمْ', meaning: 'sen — siz ikkingiz — sizlar (erkak)' },
          { label: 'Muxotab (muannas)', arabic: 'أَنْتِ — أَنْتُمَا — أَنْتُنَّ', meaning: 'sen — siz ikkingiz — sizlar (ayol)' },
          { label: 'Mutakallim', arabic: 'أَنَا — نَحْنُ', meaning: 'men — bizlar' },
        ],
      },
      {
        title: "Zamir muttasil (ismga qo‘shilgan egalik)",
        rows: [
          { label: 'G‘oyib (muzakkar)', arabic: 'قَلَمُهُ — قَلَمُهُمَا — قَلَمُهُمْ', meaning: 'uning / ularning qalami' },
          { label: 'G‘oyib (muannas)', arabic: 'قَلَمُهَا — قَلَمُهُمَا — قَلَمُهُنَّ', meaning: 'uning / ularning qalami' },
          { label: 'Muxotab (muzakkar)', arabic: 'قَلَمُكَ — قَلَمُكُمَا — قَلَمُكُمْ', meaning: 'sening / sizning qalamingiz' },
          { label: 'Muxotab (muannas)', arabic: 'قَلَمُكِ — قَلَمُكُمَا — قَلَمُكُنَّ', meaning: 'sening / sizning qalamingiz' },
          { label: 'Mutakallim', arabic: 'قَلَمِي — قَلَمُنَا', meaning: 'qalamim — qalamimiz' },
        ],
      },
    ],
    quiz: [
      {
        question: "«قَلَمُكُمْ» tarkibidagi «كُمْ» qaysi zamir turiga kiradi?",
        options: ['Zamir munfasil', 'Zamir muttasil', 'Zamir mustatir'],
        correctIndex: 1,
        explanation: "So‘zga qo‘shilib yozilgan olmosh «zamir muttasil» deyiladi.",
      },
    ],
  },
  {
    id: 'me-7',
    number: 7,
    title: "«بَعْدَ / قَبْلَ», istifhom turlari va harfi otifalar",
    group: 'basics',
    pageStart: 26,
    pageEnd: 29,
    summary:
      "Zamon/makon zarflari بَعْدَ va قَبْلَ, mu’rob va mabniy tushunchasi, istifhomning ism va harfga bo‘linishi hamda otifa bog‘lovchilari.",
    rules: [
      "بَعْدَ va قَبْلَ ko‘pincha muzof bo‘ladi. Izofasiz yolg‘iz kelsa zamma oladi (مِنْ بَعْدُ، مِنْ قَبْلُ).",
      "Oxiri harakat qabul qiladigan so‘z — mu’rob, qabul qilmaydigan so‘z (هٰذَا) — mabniy.",
      "Istifhom 2 xil: ismi istifhom (مَنْ، مَا، مَاذَا، مَتَى، أَيْنَ، كَيْفَ، أَيُّ، كَمْ) va harfi istifhom (هَلْ، أَ).",
      "Harfi otifalar (و، ف، ثُمَّ، أَوْ، أَمْ، بَلْ، لَا، لٰكِنْ، حَتَّى) faqat o‘xshash bo‘laklarni bog‘laydi.",
    ],
    examples: [
      {
        arabic: 'أَنَا أَلْعَبُ بَعْدَ الدَّرْسِ',
        uzbek: 'Men darsdan keyin o‘ynayman.',
        tarkib: [
          { arabic: 'أَنَا', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ ضَمِيرٌ مُنْفَصِلٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ', meaning: 'men' },
          { arabic: 'أَلْعَبُ', role: 'Muzore’ fe’l (jumla xabar)', arabicRole: 'فِعْلٌ مُضَارِعٌ مَرْفُوعٌ (جُمْلَةٌ فِعْلِيَّةٌ فِي مَحَلِّ رَفْعٍ خَبَرٌ)', meaning: 'o‘ynayman' },
          { arabic: 'بَعْدَ الدَّرْسِ', role: 'Izofa bo‘lib zarf (أَلْعَبُ ga mutaallaq)', arabicRole: 'ظَرْفُ زَمَانٍ مُضَافٌ وَمُضَافٌ إِلَيْهِ مُتَعَلِّقٌ بِأَلْعَبُ', meaning: 'darsdan keyin' },
        ],
      },
      {
        arabic: 'قُمْ وَ اقْرَأِ الدَّرْسَ',
        uzbek: 'Tur va darsni o‘qi.',
        tarkib: [
          { arabic: 'قُمْ', role: 'Fe’li amr (ma’tufun alayh)', arabicRole: 'فِعْلُ أَمْرٍ مَبْنِيٌّ عَلَى السُّكُونِ (مَعْطُوفٌ عَلَيْهِ)', meaning: 'tur' },
          { arabic: 'وَ', role: 'Harfi otifa', arabicRole: 'حَرْفُ عَطْفٍ مَبْنِيٌّ عَلَى الْفَتْحِ', meaning: 'va' },
          { arabic: 'اقْرَأِ', role: 'Fe’li amr (ma’tuf)', arabicRole: 'فِعْلُ أَمْرٍ مَبْنِيٌّ عَلَى السُّكُونِ وَحُرِّكَ بِالْكَسْرِ (مَعْطُوفٌ)', meaning: 'o‘qi' },
          { arabic: 'الدَّرْسَ', role: 'Maf’ul', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'darsni' },
        ],
      },
    ],
    quiz: [
      {
        question: "Harfi istifhomga qaysilar kiradi?",
        options: ['مَنْ va مَا', 'هَلْ va أَ', 'أَيْنَ va كَيْفَ'],
        correctIndex: 1,
        explanation: "هَلْ va أَ harfi istifhom bo‘lib, qolganlari ismi istifhomdir.",
      },
    ],
  },
  {
    id: 'me-8',
    number: 8,
    title: "Mustaqil dars (6–7-darslarni takrorlash)",
    group: 'basics',
    pageStart: 29,
    pageEnd: 29,
    isIndependent: true,
    summary:
      "Zamirlar, بَعْدَ/قَبْلَ, istifhom va harfi otifalar bo‘yicha mustaqil mashq darsi.",
    rules: [
      "14 ta munfasil va muttasil zamirlarni yoddan sanab bering.",
      "Har bir otifa bog‘lovchisi qaysi ikki o‘xshash bo‘lakni bog‘layotganini belgilang.",
    ],
    examples: [
      {
        arabic: 'هٰذَا أَكْبَرُ مِنْ هٰذَا',
        uzbek: 'Bu bundan kattaroq.',
        tarkib: [
          { arabic: 'هٰذَا', role: 'Mubtado (mabniy, rof o‘rnida)', arabicRole: 'مُبْتَدَأٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ', meaning: 'bu' },
          { arabic: 'أَكْبَرُ', role: 'Xabar', arabicRole: 'خَبَرٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ (اسْمُ تَفْضِيلٍ)', meaning: 'kattaroq' },
          { arabic: 'مِنْ هٰذَا', role: 'Jor-majrur (mabniy)', arabicRole: 'جَارٌّ وَمَجْرُورٌ مَبْنِيٌّ فِي مَحَلِّ جَرٍّ مُتَعَلِّقٌ بِأَكْبَرَ', meaning: 'bundan' },
        ],
      },
    ],
    quiz: [],
  },

  // ===================== 9–19: FE’L VA TARKIB =====================
  {
    id: 'me-9',
    number: 9,
    title: "Masdar, moziy, muzore’, amr va majhul fe’llar",
    group: 'verbs',
    pageStart: 29,
    pageEnd: 36,
    summary:
      "Fe’l tizimining to‘liq asosi: masdar, moziy (فَتَحَ), muzore’ (يَفْتَحُ), amr yasash (افْتَحْ) va majhul nisbat (فُتِحَ / يُفْتَحُ).",
    rules: [
      "Masdar — zamonsiz ish-harakat nomi (فَتْحٌ — ochmoq).",
      "Muzore’ harflari 4 ta (أَتَيْنَ): أ، ت، ي، ن.",
      "Amr fe’li muzore’ning 6 muxotabidan yasaladi: oxiri sokin qilinadi (tasniya/jam/mufrad muannasda ن tushadi) va muzore’ harfi olib tashlanadi.",
      "Majhul moziy: oxiridan oldingi harf kasrali, oldingi harakatlilar zammali (كَتَبَ → كُتِبَ).",
      "Majhul muzore’: muzore’ harfi zammali, oxiridan oldingi harf fathali (يَكْتُبُ → يُكْتَبُ).",
      "Majhul fe’lda foil tushib qolib, maf’ul uning o‘rniga «noibi foil» (marfu’) bo‘ladi.",
    ],
    examples: [
      {
        arabic: 'كُتِبَ الْمَكْتُوبُ',
        uzbek: 'Xat yozildi.',
        tarkib: [
          { arabic: 'كُتِبَ', role: 'Majhul moziy fe’l', arabicRole: 'فِعْلٌ مَاضٍ مَجْهُولٌ مَبْنِيٌّ عَلَى الْفَتْحِ', meaning: 'yozildi' },
          { arabic: 'الْمَكْتُوبُ', role: 'Noibi foil (marfu’)', arabicRole: 'نَائِبُ فَاعِلٍ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'xat' },
        ],
      },
      {
        arabic: 'يُوجَدُ الذِّئْبُ فِي الْغَابِ',
        uzbek: 'Bo‘ri o‘rmonda topiladi.',
        tarkib: [
          { arabic: 'يُوجَدُ', role: 'Majhul muzore’ fe’l', arabicRole: 'فِعْلٌ مُضَارِعٌ مَجْهُولٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'topiladi' },
          { arabic: 'الذِّئْبُ', role: 'Noibi foil (marfu’)', arabicRole: 'نَائِبُ فَاعِلٍ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'bo‘ri' },
          { arabic: 'فِي الْغَابِ', role: 'Jor-majrur (يُوجَدُ ga mutaallaq)', arabicRole: 'جَارٌّ وَمَجْرُورٌ مُتَعَلِّقٌ بِالْفِعْلِ يُوجَدُ', meaning: 'o‘rmonda' },
        ],
      },
    ],
    tables: [
      {
        title: "فَتَحَ / يَفْتَحُ — asosiy shakllar",
        rows: [
          { label: 'Moziy (ma’lum)', arabic: 'فَتَحَ — فَتَحَا — فَتَحُوا — فَتَحْتُ — فَتَحْنَا', meaning: 'ochdi — ochdilar — ochdim — ochdik' },
          { label: 'Muzore’ (ma’lum)', arabic: 'يَفْتَحُ — يَفْتَحَانِ — يَفْتَحُونَ — أَفْتَحُ — نَفْتَحُ', meaning: 'ochadi — ochadilar — ochaman — ochamiz' },
          { label: 'Amr (6 shakl)', arabic: 'اِفْتَحْ — اِفْتَحَا — اِفْتَحُوا — اِفْتَحِي — اِفْتَحَا — اِفْتَحْنَ', meaning: 'och — ochinglar' },
          { label: 'Moziy (majhul)', arabic: 'فُتِحَ — فُتِحَا — فُتِحُوا — فُتِحْتُ — فُتِحْنَا', meaning: 'ochildi — ochildilar — ochildim' },
          { label: 'Muzore’ (majhul)', arabic: 'يُفْتَحُ — يُفْتَحَانِ — يُفْتَحُونَ — أُفْتَحُ — نُفْتَحُ', meaning: 'ochiladi — ochiladilar' },
        ],
      },
    ],
    quiz: [
      {
        question: "«كَتَبَ» fe’lining majhul moziy shakli qaysi?",
        options: ['كَتِبَ', 'كُتِبَ', 'يُكْتَبُ'],
        correctIndex: 1,
        explanation: "Majhul moziyda oxiridan oldingi harf kasrali, undan oldingilar zammali bo‘ladi: كُتِبَ.",
      },
      {
        question: "Majhul fe’ldan keyin kelgan marfu’ ism qanday ataladi?",
        options: ['Maf’ul', 'Noibi foil', 'Muzofun ilayh'],
        correctIndex: 1,
        explanation: "Foil mahzuf bo‘lib, uning o‘rniga kelgan maf’ul «noibi foil» deyiladi.",
      },
    ],
  },
  {
    id: 'me-10',
    number: 10,
    title: "Fosila va tamyiz",
    group: 'verbs',
    pageStart: 36,
    pageEnd: 37,
    summary:
      "Mubtado bilan xabarni ajratuvchi «fosila» zamiri va jumladagi noaniqlikni ketkazuvchi «tamyiz».",
    rules: [
      "Fosila — mubtado bilan xabar o‘rtasiga tushib, xabar sifat emasligini bildiruvchi zamir munfasil. Tarjimada unga alohida ma’no berilmaydi.",
      "Tamyiz — noaniq ism (mumayyaz)dan chigallikni ketkazuvchi nakra mansub ism.",
    ],
    examples: [
      {
        arabic: 'مَنْ هُوَ فِي الْجُنَيْنَةِ؟',
        uzbek: 'Kim bog‘chada?',
        tarkib: [
          { arabic: 'مَنْ', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ', meaning: 'kim' },
          { arabic: 'هُوَ', role: 'Fosila (tarjimada tushadi)', arabicRole: 'ضَمِيرُ الْفَصْلِ (فَاصِلَةٌ لَا مَحَلَّ لَهَا مِنَ الْإِعْرَابِ)', meaning: '—' },
          { arabic: 'فِي الْجُنَيْنَةِ', role: 'Jor-majrur, xabar', arabicRole: 'جَارٌّ وَمَجْرُورٌ مُتَعَلِّقٌ بِخَبَرٍ مَحْذُوفٍ', meaning: 'bog‘chada' },
        ],
      },
      {
        arabic: 'شَرِبَ مُحَمَّدٌ فِنْجَانًا شَايًا',
        uzbek: 'Muhammad bir piyola choy ichdi.',
        tarkib: [
          { arabic: 'شَرِبَ مُحَمَّدٌ', role: 'Fe’l va foil', arabicRole: 'فِعْلٌ مَاضٍ مَبْنِيٌّ عَلَى الْفَتْحِ وَفَاعِلٌ مَرْفُوعٌ', meaning: 'Muhammad ichdi' },
          { arabic: 'فِنْجَانًا', role: 'Maf’ul (mumayyaz)', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ (مُمَيَّزٌ)', meaning: 'bir piyola' },
          { arabic: 'شَايًا', role: 'Tamyiz (nakra, mansub)', arabicRole: 'تَمْيِيزٌ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'choy' },
        ],
      },
    ],
    quiz: [
      {
        question: "Tamyiz qaysi holatda keladi?",
        options: ['Ma’rifa va majrur', 'Nakra va mansub', 'Ma’rifa va marfu’'],
        correctIndex: 1,
        explanation: "Tamyiz ham, mumayyaz ham doimo nakra ism bo‘lib, tamyiz mansub keladi.",
      },
    ],
  },
  {
    id: 'me-11',
    number: 11,
    title: "Maf’uli mutlaq",
    group: 'verbs',
    pageStart: 37,
    pageEnd: 38,
    summary:
      "Fe’l ma’nosini kuchaytirish uchun shu fe’l o‘zagidan keladigan mansub masdar — maf’uli mutlaq.",
    rules: [
      "Maf’uli mutlaq fe’l ma’nosini ta’kidlaydi va mansub bo‘ladi.",
      "Ba’zan maf’uli mutlaq o‘zi mahzuf bo‘lib, uning sifati qoladi (عَطِشْتُ كَثِيرًا).",
    ],
    examples: [
      {
        arabic: 'عَطِشْتُ عَطَشًا كَثِيرًا',
        uzbek: 'Ko‘p chanqashlikda chanqadim.',
        tarkib: [
          { arabic: 'عَطِشْتُ', role: 'Moziy fe’l (أَنَا foil)', arabicRole: 'فِعْلٌ مَاضٍ مَبْنِيٌّ عَلَى السُّكُونِ، وَالتَّاءُ ضَمِيرٌ مُتَّصِلٌ فِي مَحَلِّ رَفْعٍ فَاعِلٌ', meaning: 'chanqadim' },
          { arabic: 'عَطَشًا', role: 'Maf’uli mutlaq (mansub)', arabicRole: 'مَفْعُولٌ مُطْلَقٌ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'chanqashlikda' },
          { arabic: 'كَثِيرًا', role: 'Maf’uli mutlaqqa sifat', arabicRole: 'صِفَةٌ مَنْصُوبَةٌ لِلْمَفْعُولِ الْمُطْلَقِ', meaning: 'ko‘p' },
        ],
      },
    ],
    quiz: [
      {
        question: "«عَطِشْتُ كَثِيرًا» jumlasida «كَثِيرًا» qanday tarkib qilinadi?",
        options: ['Mubtado', 'Mahzuf maf’uli mutlaqqa sifat', 'Harfi jor'],
        correctIndex: 1,
        explanation: "Asli «عَطِشْتُ عَطَشًا كَثِيرًا» bo‘lib, maf’uli mutlaq mahzuf qilingan.",
      },
    ],
  },
  {
    id: 'me-12',
    number: 12,
    title: "Jam turlari va g‘oyri munsoriflar",
    group: 'verbs',
    pageStart: 38,
    pageEnd: 40,
    summary:
      "Jami mukassar (siniq jam), jami muzakkar solim, jami muannas solim hamda kasra va tanvin olmaydigan g‘oyri munsorif ismlar.",
    rules: [
      "Jami mukassar — birlik shakli o‘zgarib yasaladi (دَرْسٌ → دُرُوسٌ، مِسْطَرٌ → مَسَاطِرُ).",
      "Jami muzakkar solim: rofda ـُونَ (مُحَمَّدُونَ), nasb va jorda ـِينَ (مُحَمَّدِينَ) — faqat oqil erkaklar uchun.",
      "Jami muannas solim: rofda ـَاتٌ (فَاطِمَاتٌ), nasb va jorda ـَاتٍ (فَاطِمَاتٍ).",
      "G‘oyri munsorif (كَرَارِيسُ، مَسَاطِيرُ) kasra va tanvin olmaydi; الْ kelsa kasra oladi (بِالْمَسَاطِيرِ).",
    ],
    examples: [
      {
        arabic: 'جَاءَ مُحَمَّدُونَ مُجْتَهِدُونَ',
        uzbek: 'Tirishqoq Muhammadlar keldilar.',
        tarkib: [
          { arabic: 'جَاءَ', role: 'Moziy fe’l', arabicRole: 'فِعْلٌ مَاضٍ مَبْنِيٌّ عَلَى الْفَتْحِ', meaning: 'keldilar' },
          { arabic: 'مُحَمَّدُونَ', role: 'Foil (jami muzakkar solim, rof)', arabicRole: 'فَاعِلٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الْوَاوُ لِأَنَّهُ جَمْعُ مُذَكَّرٍ سَالِمٌ', meaning: 'Muhammadlar' },
          { arabic: 'مُجْتَهِدُونَ', role: 'Sifat (rof)', arabicRole: 'صِفَةٌ مَرْفُوعَةٌ وَعَلَامَةُ رَفْعِهَا الْوَاوُ', meaning: 'tirishqoq' },
        ],
      },
      {
        arabic: 'رَأَيْتُ فَاطِمَاتٍ',
        uzbek: 'Fotimalarni ko‘rdim.',
        tarkib: [
          { arabic: 'رَأَيْتُ', role: 'Moziy fe’l', arabicRole: 'فِعْلٌ مَاضٍ مَبْنِيٌّ عَلَى السُّكُونِ، وَالتَّاءُ فَاعِلٌ', meaning: 'ko‘rdim' },
          { arabic: 'فَاطِمَاتٍ', role: 'Maf’ul (jami muannas solim, nasb kasra bilan)', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْكَسْرَةُ لِأَنَّهُ جَمْعُ مُؤَنَّثٍ سَالِمٌ', meaning: 'Fotimalarni' },
        ],
      },
    ],
    quiz: [
      {
        question: "Jami muannas solim nasb holatida qanday harakat oladi?",
        options: ['Fatha', 'Kasra (ـَاتٍ)', 'Sukun'],
        correctIndex: 1,
        explanation: "Jami muannas solim nasb va jor o‘rnida kasra bilan o‘qiladi.",
      },
    ],
  },
  {
    id: 'me-13',
    number: 13,
    title: "Badal va mubdal minhu, jam mukassar sifati",
    group: 'verbs',
    pageStart: 40,
    pageEnd: 41,
    summary:
      "O‘zidan keyingi so‘zga yo‘l ochib beruvchi mubdal minhu, asosiy maqsad bo‘lgan badal hamda siniq jam sifatining mufrad muannas kelishi.",
    rules: [
      "Badalning e’rob harakati mubdal minhu bilan bir xil bo‘ladi.",
      "Tarjimada mubdal minhudan boshlab ma’no beriladi.",
      "G‘oyri oqil jami mukassarning sifati mufrad muannas holda keladi (مَدَارِسُ كَثِيرَةٌ).",
    ],
    examples: [
      {
        arabic: 'أَيْنَ بِنْتِي فَاطِمَةُ؟',
        uzbek: 'Qizim Fotima qayerda?',
        tarkib: [
          { arabic: 'أَيْنَ', role: 'Xabari muqaddam', arabicRole: 'خَبَرٌ مُقَدَّمٌ مَبْنِيٌّ عَلَى الْفَتْحِ فِي مَحَلِّ رَفْعٍ', meaning: 'qayerda' },
          { arabic: 'بِنْتِي', role: 'Mubdal minhu (mubtadoi muaxxar)', arabicRole: 'مُبْدَلٌ مِنْهُ (مُبْتَدَأٌ مُؤَخَّرٌ مَرْفُوعٌ بِضَمَّةٍ مُقَدَّرَةٍ، وَالْيَاءُ مُضَافٌ إِلَيْهِ)', meaning: 'qizim' },
          { arabic: 'فَاطِمَةُ', role: 'Badal (marfu’)', arabicRole: 'بَدَلٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'Fotima' },
        ],
      },
      {
        arabic: 'مَدَارِسُ كَثِيرَةٌ',
        uzbek: 'Ko‘p madrasalar (maktablar).',
        tarkib: [
          { arabic: 'مَدَارِسُ', role: 'Mavsuf (jami mukassar)', arabicRole: 'مَوْصُوفٌ مَرْفُوعٌ (جَمْعُ تَكْسِيرٍ، مَمْنُوعٌ مِنَ الصَّرْفِ)', meaning: 'madrasalar' },
          { arabic: 'كَثِيرَةٌ', role: 'Sifat (mufrad muannas)', arabicRole: 'صِفَةٌ مَرْفُوعَةٌ (مُفْرَدَةٌ مُؤَنَّثَةٌ)', meaning: 'ko‘p' },
        ],
      },
    ],
    quiz: [
      {
        question: "«مَدَارِسُ» so‘ziga mos sifat qaysi shaklda keladi?",
        options: ['كَثِيرُونَ', 'كَثِيرَةٌ', 'كَثِيرٌ'],
        correctIndex: 1,
        explanation: "Jami mukassar sifati qoidaga ko‘ra mufrad muannas (كَثِيرَةٌ) keladi.",
      },
    ],
  },
  {
    id: 'me-14',
    number: 14,
    title: "Harfi shartiya (إِنْ) va mahzuf kalimalar",
    group: 'verbs',
    pageStart: 41,
    pageEnd: 44,
    summary:
      "Ikki muzore’ fe’lni sokin qiluvchi shartiya harflari (fe’li shart va javobi shart) hamda o‘zbekchada «-dagi, bor, bo‘lgan» deb tarjima qilinuvchi mahzuf kalimalar.",
    rules: [
      "إِنْ shartiyasi ikki muzore’ fe’lni sokin (jazm) qiladi: birinchisi «fe’li shart», ikkinchisi «javobi shart».",
      "Fe’li amrdan keyin kelgan muzore’ mahzuf إِنْ shartiyasiga javob bo‘lgani uchun sokin o‘qiladi.",
      "O‘zbekchada «-dagi, bo‘lgan, turibdi» ma’nolari ko‘pincha arabchadagi mahzuf كَائِنٌ / مَوْجُودٌ so‘zlaridan chiqadi.",
    ],
    examples: [
      {
        arabic: 'إِنْ تَذْهَبْ أَذْهَبْ',
        uzbek: 'Agar borsang, boraman.',
        tarkib: [
          { arabic: 'إِنْ', role: 'Harfi shartiya', arabicRole: 'حَرْفُ شَرْطٍ وَجَزْمٍ مَبْنِيٌّ عَلَى السُّكُونِ', meaning: 'agar' },
          { arabic: 'تَذْهَبْ', role: 'Fe’li shart (sokin)', arabicRole: 'فِعْلُ الشَّرْطِ مُضَارِعٌ مَجْزُومٌ وَعَلَامَةُ جَزْمِهِ السُّكُونُ', meaning: 'borsang' },
          { arabic: 'أَذْهَبْ', role: 'Javobi shart (sokin)', arabicRole: 'جَوَابُ الشَّرْطِ مُضَارِعٌ مَجْزُومٌ وَعَلَامَةُ جَزْمِهِ السُّكُونُ', meaning: 'boraman' },
        ],
      },
      {
        arabic: 'تَعَالَ يَا فَرِيدُ نَشْرَبِ الشَّايَ',
        uzbek: 'Ey Farid, kel, choy ichamiz.',
        tarkib: [
          { arabic: 'تَعَالَ', role: 'Fe’li amr', arabicRole: 'فِعْلُ أَمْرٍ مَبْنِيٌّ عَلَى الْفَتْحِ، وَالْفَاعِلُ مُسْتَتِرٌ تَقْدِيرُهُ أَنْتَ', meaning: 'kel' },
          { arabic: 'يَا فَرِيدُ', role: 'Nido va munodo', arabicRole: 'حَرْفُ نِدَاءٍ وَمُنَادًى مَبْنِيٌّ عَلَى الضَّمِّ فِي مَحَلِّ نَصْبٍ', meaning: 'ey Farid' },
          { arabic: 'نَشْرَبِ', role: 'Mahzuf إِنْ ga javobi shart', arabicRole: 'جَوَابُ الطَّلَبِ (جَوَابُ شَرْطٍ مُقَدَّرٍ) مَجْزُومٌ بِالسُّكُونِ وَحُرِّكَ بِالْكَسْرِ', meaning: 'ichamiz' },
          { arabic: 'الشَّايَ', role: 'Maf’ul', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'choyni' },
        ],
      },
    ],
    quiz: [
      {
        question: "«إِنْ» shartiyasi o‘zidan keyingi ikki muzore’ fe’lga nima qiladi?",
        options: ['Fatha beradi', 'Sokin (jazm) qiladi', 'Kasra beradi'],
        correctIndex: 1,
        explanation: "Shartiya harflari fe’li shart va javobi shartni sokin qiladi.",
      },
    ],
  },
  {
    id: 'me-15',
    number: 15,
    title: "Zarf, nakra ism, jumla turlari va hol",
    group: 'verbs',
    pageStart: 44,
    pageEnd: 47,
    summary:
      "الْآنَ فَقَطْ va مَعَ, jumlai fe’liya/ismiya farqi hamda foil yoki maf’ulning holatini bildiruvchi «hol».",
    rules: [
      "الْآنَ فَقَطْ birga kelganda «hozirgina» ma’nosini beradi. مَعَ izofasiz kelsa مَعًا (hol) bo‘ladi.",
      "Mufrad nakra ism tarjimasida «bitta» qo‘shimchasi bilan aytish mumkin (قَلَمًا — bitta qalam).",
      "Nakra ismdan keyin jumlai fe’liya kelsa sifat bo‘ladi («-gan»); ma’rifa ismdan keyin kelsa hol bo‘ladi.",
      "Hol كَيْفَ؟ (qanday holda?) savoliga javob beradi va odatda nakra mansub bo‘ladi.",
    ],
    examples: [
      {
        arabic: 'شَرِبْتُ الشَّايَ قَائِمًا',
        uzbek: 'Choyni turgan holda (turib) ichdim.',
        tarkib: [
          { arabic: 'شَرِبْتُ', role: 'Moziy fe’l', arabicRole: 'فِعْلٌ مَاضٍ مَبْنِيٌّ عَلَى السُّكُونِ، وَالتَّاءُ فَاعِلٌ', meaning: 'ichdim' },
          { arabic: 'الشَّايَ', role: 'Maf’ul', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'choyni' },
          { arabic: 'قَائِمًا', role: 'Foildan hol (nakra, mansub)', arabicRole: 'حَالٌ مِنَ الْفَاعِلِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'turgan holda' },
        ],
      },
      {
        arabic: 'شَرِبْتُ الْمَاءَ رَائِقًا',
        uzbek: 'Suvni tiniq holda ichdim.',
        tarkib: [
          { arabic: 'شَرِبْتُ الْمَاءَ', role: 'Fe’l va maf’ul', arabicRole: 'فِعْلٌ مَاضٍ وَفَاعِلُهُ (التَّاءُ) وَمَفْعُولٌ بِهِ مَنْصُوبٌ', meaning: 'suvni ichdim' },
          { arabic: 'رَائِقًا', role: 'Maf’uldan hol', arabicRole: 'حَالٌ مِنَ الْمَفْعُولِ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'tiniq holda' },
        ],
      },
    ],
    quiz: [
      {
        question: "Holni aniqlash uchun qaysi savol beriladi?",
        options: ['أَيْنَ؟ (qayerda?)', 'كَيْفَ؟ (qanday holda?)', 'مَتَى؟ (qachon?)'],
        correctIndex: 1,
        explanation: "كَيْفَ؟ savoliga javob bo‘lgan nakra mansub kalima hol bo‘ladi.",
      },
    ],
  },
  {
    id: 'me-16',
    number: 16,
    title: "Fe’li nahiy (لَا تَلْعَبْ) va maquli qavl",
    group: 'verbs',
    pageStart: 47,
    pageEnd: 49,
    summary:
      "Buyruqni inkor etuvchi fe’li nahiy (qaytarish) yasash qoidasi hamda قَالَ fe’lidan keyingi «maquli qavl».",
    rules: [
      "Fe’li nahiy muzore’ oldiga لَا qo‘yib, oxirini sokin qilish bilan yasaladi (تَلْعَبُ → لَا تَلْعَبْ).",
      "Tasniya, muzakkar jam va muannas mufradda sukun o‘rniga ن tushiriladi (لَا تَلْعَبَا، لَا تَلْعَبُوا، لَا تَلْعَبِي).",
      "Muannas jamda ن o‘z holicha qoladi (لَا يَلْعَبْنَ، لَا تَلْعَبْنَ).",
      "قَالَ dan keyin kelgan gap uning «maquli qavl»i deyiladi.",
    ],
    examples: [
      {
        arabic: 'يَقُولُ: لَا تَلْعَبُوا',
        uzbek: 'U aytadi: «O‘ynamanglar».',
        tarkib: [
          { arabic: 'يَقُولُ', role: 'Muzore’ fe’l', arabicRole: 'فِعْلٌ مُضَارِعٌ مَرْفُوعٌ، وَالْفَاعِلُ مُسْتَتِرٌ تَقْدِيرُهُ هُوَ', meaning: 'aytadi' },
          { arabic: 'لَا تَلْعَبُوا', role: 'Fe’li nahiy (maquli qavl)', arabicRole: 'فِعْلُ نَهْيٍ مَجْزُومٌ بِحَذْفِ النُّونِ، وَالْجُمْلَةُ فِي مَحَلِّ نَصْبٍ مَقُولُ الْقَوْلِ', meaning: 'o‘ynamanglar' },
        ],
      },
    ],
    tables: [
      {
        title: "لَا تَلْعَبْ — fe’li nahiy jadvali",
        rows: [
          { label: 'G‘oyib (muzakkar)', arabic: 'لَا يَلْعَبْ — لَا يَلْعَبَا — لَا يَلْعَبُوا', meaning: 'o‘ynamasin — o‘ynamasinlar' },
          { label: 'G‘oyib (muannas)', arabic: 'لَا تَلْعَبْ — لَا تَلْعَبَا — لَا يَلْعَبْنَ', meaning: 'o‘ynamasin — o‘ynamasinlar' },
          { label: 'Muxotab (muzakkar)', arabic: 'لَا تَلْعَبْ — لَا تَلْعَبَا — لَا تَلْعَبُوا', meaning: 'o‘ynama — o‘ynamanglar' },
          { label: 'Muxotab (muannas)', arabic: 'لَا تَلْعَبِي — لَا تَلْعَبَا — لَا تَلْعَبْنَ', meaning: 'o‘ynama — o‘ynamanglar' },
          { label: 'Mutakallim', arabic: 'لَا أَلْعَبْ — لَا نَلْعَبْ', meaning: 'o‘ynamay — o‘ynamaylik' },
        ],
      },
    ],
    quiz: [
      {
        question: "Fe’li nahiy qaysi fe’ldan yasaladi?",
        options: ['Moziydan', 'Muzore’dan (لَا + jazm)', 'Amrdan'],
        correctIndex: 1,
        explanation: "Muzore’ oldiga لَا qo‘yib, oxirini sokin (yoki ن tushirish) bilan nahiy yasaladi.",
      },
    ],
  },
  {
    id: 'me-17',
    number: 17,
    title: "Sifati mushabbaha va ismi foil",
    group: 'verbs',
    pageStart: 49,
    pageEnd: 50,
    summary:
      "Ixtiyoriy ish-harakatdan yasaluvchi ismi foil (كَاتِبٌ) bilan doimiy/tabiiy holatni bildiruvchi sifati mushabbaha (كَبِيرٌ، صَغِيرٌ) farqi.",
    rules: [
      "Ismi foil bajaruvchining ixtiyoriy amalidan yasaladi: كَتَبَ → كَاتِبٌ، قَرَأَ → قَارِئٌ، ذَهَبَ → ذَاهِبٌ.",
      "Sifati mushabbaha tabiiy/doimiy sifatni bildiradi: كَبُرَ → كَبِيرٌ، صَغُرَ → صَغِيرٌ، طَوُلَ → طَوِيلٌ، قَصُرَ → قَصِيرٌ.",
    ],
    examples: [
      {
        arabic: 'كَاتِبٌ — كَبِيرٌ — صَغِيرٌ',
        uzbek: 'Yozuvchi — katta — kichik.',
        tarkib: [
          { arabic: 'كَاتِبٌ', role: 'Ismi foil (harakatdan)', arabicRole: 'اسْمُ فَاعِلٍ (يَدُلُّ عَلَى الْحَدَثِ وَفَاعِلِهِ)', meaning: 'yozuvchi' },
          { arabic: 'كَبِيرٌ / صَغِيرٌ', role: 'Sifati mushabbaha (holatdan)', arabicRole: 'صِفَةٌ مُشَبَّهَةٌ (تَدُلُّ عَلَى الثُّبُوتِ)', meaning: 'katta / kichik' },
        ],
      },
    ],
    quiz: [
      {
        question: "Quyidagilardan qaysi biri sifati mushabbaha?",
        options: ['كَاتِبٌ', 'طَوِيلٌ', 'ذَاهِبٌ'],
        correctIndex: 1,
        explanation: "طَوِيلٌ tabiiy/doimiy holatni bildiruvchi sifati mushabbahadir.",
      },
    ],
  },
  {
    id: 'me-18',
    number: 18,
    title: "Maf’ul oid zamir, muzoaf fe’llar va fe’li nafiy",
    group: 'verbs',
    pageStart: 50,
    pageEnd: 52,
    summary:
      "Xabardagi maf’ul zamirning mubtadoga qaytishi, ikki bir xil harfli muzoaf fe’llar (أَحَبَّ / يُحِبُّ) va muzore’ni o‘zgartirmay inkor qiluvchi fe’li nafiy.",
    rules: [
      "Ba’zan mubtado bilan xabar o‘rtasini bog‘lovchi oid zamir maf’ul shaklida keladi (التِّلْمِيذُ يُحِبُّهُ مُعَلِّمُهُ).",
      "Muzoaf fe’lda ikki bir xil harf birlashtiriladi (idg‘om): أَحَبَّ / يُحِبُّ.",
      "Moziyda idg‘om g‘oyib muannas jamdan boshlab yechiladi (أَحْبَبْنَ، أَحْبَبْتُ); muzore’da faqat ikki muannas jamda (يُحْبِبْنَ، تُحْبِبْنَ).",
      "Fe’li nafiy: muzore’ oldiga لَا qo‘yiladi va fe’l oxiri o‘zgarmaydi (يَلْعَبُ → لَا يَلْعَبُ).",
    ],
    examples: [
      {
        arabic: 'التِّلْمِيذُ الْمُطِيعُ يُحِبُّهُ مُعَلِّمُهُ',
        uzbek: 'Itoatkor o‘quvchini muallimi yaxshi ko‘radi.',
        tarkib: [
          { arabic: 'التِّلْمِيذُ الْمُطِيعُ', role: 'Mavsuf-sifat, mubtado', arabicRole: 'مَوْصُوفٌ وَصِفَةٌ فِي مَحَلِّ رَفْعٍ مُبْتَدَأٌ', meaning: 'itoatkor o‘quvchini' },
          { arabic: 'يُحِبُّ', role: 'Muzoaf muzore’ fe’l', arabicRole: 'فِعْلٌ مُضَارِعٌ مُضَعَّفٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'yaxshi ko‘radi' },
          { arabic: 'هُ', role: 'Maf’ul zamir (mubtadoga qaytadi)', arabicRole: 'ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى الضَّمِّ فِي مَحَلِّ نَصْبٍ مَفْعُولٌ بِهِ', meaning: 'uni' },
          { arabic: 'مُعَلِّمُهُ', role: 'Foil (izofa)', arabicRole: 'فَاعِلٌ مَرْفُوعٌ وَهُوَ مُضَافٌ، وَالْهَاءُ مُضَافٌ إِلَيْهِ', meaning: 'muallimi' },
        ],
      },
    ],
    quiz: [
      {
        question: "Fe’li nafiy va fe’li nahiy o‘rtasidagi asosiy farq nima?",
        options: [
          "Fe’li nafiy fe’l oxirini o‘zgartirmaydi, nahiy sokin qiladi",
          "Ikkisi ham bir xil",
          "Nafiy faqat moziyga kiradi",
        ],
        correctIndex: 0,
        explanation: "لَا يَلْعَبُ (nafiy) — o‘ynamaydi (marfu’); لَا تَلْعَبْ (nahiy) — o‘ynama (sokin).",
      },
    ],
  },
  {
    id: 'me-19',
    number: 19,
    title: "Mustaqil dars (جَيِّدًا، بَاكِرًا، مُتَأَخِّرًا)",
    group: 'verbs',
    pageStart: 53,
    pageEnd: 53,
    isIndependent: true,
    summary:
      "Ta’kid va zamon zarflari: جَيِّدًا (yaxshilab), بَاكِرًا (erta), مُتَأَخِّرًا (kech) bo‘yicha mustaqil dars.",
    rules: [
      "جَيِّدًا tarkibda ta’kid bo‘lib, tarjimada «yaxshilab» ma’nosini beradi.",
      "بَاكِرًا va مُتَأَخِّرًا fatha bilan mansub zamon zarflaridir.",
    ],
    examples: [
      {
        arabic: 'اِحْفَظْ دَرْسَكَ جَيِّدًا',
        uzbek: 'Darsingni yaxshilab yod ol.',
        tarkib: [
          { arabic: 'اِحْفَظْ', role: 'Fe’li amr', arabicRole: 'فِعْلُ أَمْرٍ مَبْنِيٌّ عَلَى السُّكُونِ، وَالْفَاعِلُ مُسْتَتِرٌ تَقْدِيرُهُ أَنْتَ', meaning: 'yod ol' },
          { arabic: 'دَرْسَكَ', role: 'Maf’ul (izofa)', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَهُوَ مُضَافٌ، وَالْكَافُ مُضَافٌ إِلَيْهِ', meaning: 'darsingni' },
          { arabic: 'جَيِّدًا', role: 'Ta’kid', arabicRole: 'تَوْكِيدٌ لِلْمَصْدَرِ (نَائِبٌ عَنِ الْمَفْعُولِ الْمُطْلَقِ) مَنْصُوبٌ', meaning: 'yaxshilab' },
        ],
      },
    ],
    quiz: [],
  },

  // ===================== 20–27: SONLAR VA MUANNAS =====================
  {
    id: 'me-20',
    number: 20,
    title: "O‘nliklar jami (20–90) va yasama masdar (أَنْ)",
    group: 'numbers',
    pageStart: 53,
    pageEnd: 55,
    summary:
      "عِشْرُونَ..تِسْعُونَ sonlarining muzakkar solimdek e’roblanishi hamda أَنْ + muzore’ orqali yasama masdar hosil qilish.",
    rules: [
      "20–90 o‘nliklari rofda ـُونَ, nasb va jorda ـِينَ qo‘shimchasini oladi.",
      "أَنْ nosibasi muzore’ oldiga kirib oxirini fatha qiladi va masdar ma’nosini beradi (أَنْ يَكْتُبَ — yozmoqlik).",
      "لِ harfi joridan keyin أَنْ ko‘pincha mahzuf bo‘ladi (لِيَقْرَأَ = لِأَنْ يَقْرَأَ — o‘qimoqligi uchun).",
    ],
    examples: [
      {
        arabic: 'رَأَيْتُ عِشْرِينَ رَجُلًا',
        uzbek: 'Yigirmata kishini ko‘rdim.',
        tarkib: [
          { arabic: 'رَأَيْتُ', role: 'Moziy fe’l', arabicRole: 'فِعْلٌ مَاضٍ مَبْنِيٌّ عَلَى السُّكُونِ، وَالتَّاءُ فَاعِلٌ', meaning: 'ko‘rdim' },
          { arabic: 'عِشْرِينَ', role: 'Maf’ul (nasb ـِينَ bilan)', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْيَاءُ (مُلْحَقٌ بِجَمْعِ الْمُذَكَّرِ السَّالِمِ)', meaning: 'yigirmata' },
          { arabic: 'رَجُلًا', role: 'Tamyiz / ma’dud', arabicRole: 'تَمْيِيزٌ / مَعْدُودٌ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'kishi' },
        ],
      },
      {
        arabic: 'لِنَشْتَرِيَ',
        uzbek: 'Sotib olmoqligimiz uchun.',
        tarkib: [
          { arabic: 'لِ', role: 'Harfi jor', arabicRole: 'حَرْفُ جَرٍّ لِلتَّعْلِيلِ مَبْنِيٌّ عَلَى الْكَسْرِ', meaning: 'uchun' },
          { arabic: 'نَشْتَرِيَ', role: 'Mahzuf أَنْ bilan mansub muzore’', arabicRole: 'فِعْلٌ مُضَارِعٌ مَنْصُوبٌ بِأَنْ مُضْمَرَةٍ بَعْدَ لَامِ التَّعْلِيلِ', meaning: 'sotib olmoqligimiz' },
        ],
      },
    ],
    quiz: [
      {
        question: "«أَنْ» nosibasi muzore’ fe’liga qanday ta’sir qiladi?",
        options: ['Sokin qiladi', 'Nasb (fatha / ن tushishi) qiladi', 'Kasra beradi'],
        correctIndex: 1,
        explanation: "أَنْ muzore’ fe’lini nasb qilib, masdar ma’nosini beradi.",
      },
    ],
  },
  {
    id: 'me-21',
    number: 21,
    title: "Adad va ma’dud (3–10) hamda jumlai ismiya sifati",
    group: 'numbers',
    pageStart: 55,
    pageEnd: 57,
    summary:
      "3 dan 10 gacha bo‘lgan sonlarda jins teskariligi va ma’dudning jam-kasrali kelishi, hamda nakra ismdan keyingi jumlai ismiyaning sifat bo‘lishi.",
    rules: [
      "3–10 oralig‘idagi sonlarda ma’dud jam va majrur (kasrali) keladi (ثَلَاثَةُ كُتُبٍ).",
      "Ma’dud muzakkar bo‘lsa son muannas (ة li), ma’dud muannas bo‘lsa son muzakkar keladi (ثَلَاثُ نِسَاءٍ).",
      "Nakra ismdan keyin jumlai ismiya kelsa, tarjimada «-li» qo‘shimchasi bilan sifat bo‘ladi.",
    ],
    examples: [
      {
        arabic: 'ثَلَاثَةُ كُتُبٍ — ثَلَاثُ نِسَاءٍ',
        uzbek: 'Uchta kitob — uchta ayol.',
        tarkib: [
          { arabic: 'ثَلَاثَةُ / ثَلَاثُ', role: 'Adad (ma’dudga teskari jinsda)', arabicRole: 'عَدَدٌ مُضَافٌ (يُخَالِفُ الْمَعْدُودَ فِي التَّذْكِيرِ وَالتَّأْنِيثِ)', meaning: 'uchta' },
          { arabic: 'كُتُبٍ / نِسَاءٍ', role: 'Ma’dud (jam, majrur)', arabicRole: 'مَعْدُودٌ مُضَافٌ إِلَيْهِ مَجْرُورٌ (جَمْعٌ)', meaning: 'kitob / ayol' },
        ],
      },
      {
        arabic: 'اِشْتَرَى أَبِي فَرَسًا قِيمَتُهُ خَمْسُ جَنِيهَاتٍ',
        uzbek: 'Otam qiymati besh tillo tangali ot sotib oldi.',
        tarkib: [
          { arabic: 'فَرَسًا', role: 'Maf’ul (nakra)', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ (نَكِرَةٌ)', meaning: 'ot' },
          { arabic: 'قِيمَتُهُ خَمْسُ جَنِيهَاتٍ', role: 'Jumlai ismiya, sifat', arabicRole: 'جُمْلَةٌ اسْمِيَّةٌ فِي مَحَلِّ نَصْبٍ صِفَةٌ لِفَرَسًا', meaning: 'qiymati besh tangali' },
        ],
      },
    ],
    quiz: [
      {
        question: "3 dan 10 gacha bo‘lgan sonlarning ma’dudi qanday keladi?",
        options: ['Mufrad, mansub', 'Jam va kasrali (majrur)', 'Mufrad, marfu’'],
        correctIndex: 1,
        explanation: "3–10 sonlarida ma’dud jam va kasrali bo‘ladi (masalan: تِسْعَةُ أَقْلَامٍ).",
      },
    ],
  },
  {
    id: 'me-22',
    number: 22,
    title: "Adad va ma’dud (11–99) va «كَمْ»",
    group: 'numbers',
    pageStart: 57,
    pageEnd: 58,
    summary:
      "11 dan 99 gacha bo‘lgan sonlarda ma’dudning mufrad nakra mansub kelishi, murakkab o‘nliklarda jins mosligi va كَمْ ning ishlatilishi.",
    rules: [
      "11–99 sonlarida ma’dud mufrad, nakra va mansub (fathali) bo‘ladi (عِشْرُونَ كِتَابًا).",
      "20, 30..90 sonlari muzakkar va muannas uchun o‘zgarmaydi.",
      "Murakkab sonlarda (masalan 55) birlik qismi ma’dudga teskari jinsda keladi (بِخَمْسَةٍ وَ خَمْسِينَ تِلْمِيذًا).",
    ],
    examples: [
      {
        arabic: 'كَمْ يُسَاوِي هٰذَا الْفَرَسُ؟',
        uzbek: 'Bu ot qanchaga to‘g‘ri keladi?',
        tarkib: [
          { arabic: 'كَمْ', role: 'Maf’ul', arabicRole: 'مَفْعُولٌ بِهِ مُقَدَّمٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ نَصْبٍ', meaning: 'qancha' },
          { arabic: 'يُسَاوِي', role: 'Muzore’ fe’l', arabicRole: 'فِعْلٌ مُضَارِعٌ مَرْفُوعٌ بِضَمَّةٍ مُقَدَّرَةٍ', meaning: 'to‘g‘ri keladi' },
          { arabic: 'هٰذَا الْفَرَسُ', role: 'Foil', arabicRole: 'فَاعِلٌ مَرْفُوعٌ (اسْمُ إِشَارَةٍ وَبَدَلٌ مِنْهُ)', meaning: 'bu ot' },
        ],
      },
    ],
    quiz: [
      {
        question: "«عِشْرُونَ كِتَابًا» birikmasida ma’dud qanday shaklda?",
        options: ['Jam, majrur', 'Mufrad, mansub', 'Mufrad, majrur'],
        correctIndex: 1,
        explanation: "11–99 oralig‘ida ma’dud doimo mufrad nakra mansub keladi.",
      },
    ],
  },
  {
    id: 'me-23',
    number: 23,
    title: "Adad va ma’dudga to‘liq xulosa",
    group: 'numbers',
    pageStart: 58,
    pageEnd: 59,
    summary:
      "Barcha arab sonlarini 3 asosiy guruhga ajratib eslab qolish jadvali: 3–10, 11–99 va 100+.",
    rules: [
      "11–19 sonlarining ikki qismi ham mabniy fatha bilan o‘qiladi (خَمْسَةَ عَشَرَ).",
      "100 va undan yuqori sonlarning ma’dudi mufrad nakra majrur (izofa) bo‘ladi (مِئَةُ كُرَّاسٍ، أَلْفُ رِيشَةٍ).",
    ],
    examples: [
      {
        arabic: 'فِي الْيَوْمِ أَرْبَعٌ وَ عِشْرُونَ سَاعَةً',
        uzbek: 'Bir kecha-kunduzda yigirma to‘rt soat bor.',
        tarkib: [
          { arabic: 'فِي الْيَوْمِ', role: 'Xabari muqaddam (jor-majrur)', arabicRole: 'جَارٌّ وَمَجْرُورٌ مُتَعَلِّقٌ بِخَبَرٍ مُقَدَّمٍ مَحْذُوفٍ', meaning: 'bir kunda' },
          { arabic: 'أَرْبَعٌ وَ عِشْرُونَ', role: 'Mubtadoi muaxxar', arabicRole: 'مُبْتَدَأٌ مُؤَخَّرٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ وَالْوَاوُ عَاطِفَةٌ', meaning: 'yigirma to‘rt' },
          { arabic: 'سَاعَةً', role: 'Ma’dud (mufrad mansub)', arabicRole: 'تَمْيِيزٌ / مَعْدُودٌ مُفْرَدٌ مَنْصُوبٌ', meaning: 'soat' },
        ],
      },
    ],
    tables: [
      {
        title: "Adad va ma’dud xulosasi",
        rows: [
          { label: '3–10', arabic: 'ثَلَاثَةُ كُتُبٍ', meaning: 'Jam, majrur (kasrali)' },
          { label: '11–99', arabic: 'عِشْرُونَ كِتَابًا', meaning: 'Mufrad, mansub (fathali)' },
          { label: '100 va 1000+', arabic: 'مِئَةُ كُرَّاسٍ / أَلْفُ رِيشَةٍ', meaning: 'Mufrad, majrur (izofa)' },
        ],
      },
    ],
    quiz: [
      {
        question: "100 va undan yuqori sonlarda ma’dud qanday keladi?",
        options: ['Jam, majrur', 'Mufrad, mansub', 'Mufrad, majrur (izofa)'],
        correctIndex: 2,
        explanation: "مِئَةُ كُرَّاسٍ va أَلْفُ رِيشَةٍ kabi mufrad majrur bo‘ladi.",
      },
    ],
  },
  {
    id: 'me-24',
    number: 24,
    title: "Mustaqil dars (sonlarni mustahkamlash)",
    group: 'numbers',
    pageStart: 59,
    pageEnd: 59,
    isIndependent: true,
    summary:
      "20–23-darslardagi barcha adad-ma’dud qoidalarini mustaqil amaliy mashq orqali mustahkamlash.",
    rules: [
      "Uchta guruhdan (3–10, 11–99, 100+) har biriga 3 tadan misol yozing.",
    ],
    examples: [
      {
        arabic: 'سَبْعَةُ أَيَّامٍ — ثَلَاثُونَ تِلْمِيذًا',
        uzbek: 'Yetti kun — o‘ttiz o‘quvchi.',
        tarkib: [
          { arabic: 'سَبْعَةُ أَيَّامٍ', role: '3–10: jam majrur', arabicRole: 'عَدَدٌ مُضَافٌ وَمَعْدُودٌ جَمْعٌ مُضَافٌ إِلَيْهِ مَجْرُورٌ', meaning: 'yetti kun' },
          { arabic: 'ثَلَاثُونَ تِلْمِيذًا', role: '11–99: mufrad mansub', arabicRole: 'عَدَدٌ (أَلْفَاظُ الْعُقُودِ) وَتَمْيِيزٌ مُفْرَدٌ مَنْصُوبٌ', meaning: 'o‘ttiz o‘quvchi' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 'me-25',
    number: 25,
    title: "«لِ» harfi jorining ma’nolari",
    group: 'numbers',
    pageStart: 59,
    pageEnd: 59,
    summary:
      "Harfi jorlar gapning ma’nosiga qarab tarjima qilinadi — لِ nafaqat «uchun», balki «-da / ega» ma’nosini ham beradi.",
    rules: [
      "لِ harfi jori egalik jumlalarida o‘zbekchada «-da ... bor» deb tarjima qilinadi.",
    ],
    examples: [
      {
        arabic: 'لِلْإِنْسَانِ رَأْسٌ وَاحِدٌ',
        uzbek: 'Bir insonda bitta bosh bor.',
        tarkib: [
          { arabic: 'لِلْإِنْسَانِ', role: 'Xabari muqaddam (jor-majrur)', arabicRole: 'جَارٌّ وَمَجْرُورٌ مُتَعَلِّقٌ بِخَبَرٍ مُقَدَّمٍ مَحْذُوفٍ', meaning: 'insonda' },
          { arabic: 'رَأْسٌ وَاحِدٌ', role: 'Mubtadoi muaxxar', arabicRole: 'مُبْتَدَأٌ مُؤَخَّرٌ مَرْفُوعٌ وَصِفَةٌ مَرْفُوعَةٌ', meaning: 'bitta bosh' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 'me-26',
    number: 26,
    title: "«لَا» harfi raddiya (rad javobi)",
    group: 'numbers',
    pageStart: 60,
    pageEnd: 60,
    summary:
      "Savolga «yo‘q» deb rad javobi beruvchi birinchi لَا ning nomi — harfi raddiya.",
    rules: [
      "«لَا، لَا أُحِبُّهُ» jumlasidagi birinchi لَا — harfi raddiya («yo‘q»), ikkinchisi — fe’li nafiy.",
    ],
    examples: [
      {
        arabic: 'لَا، لَا أُحِبُّهُ',
        uzbek: 'Yo‘q, uni yaxshi ko‘rmayman.',
        tarkib: [
          { arabic: 'لَا', role: 'Harfi raddiya', arabicRole: 'حَرْفُ جَوَابٍ وَرَدْعٍ مَبْنِيٌّ عَلَى السُّكُونِ', meaning: 'yo‘q' },
          { arabic: 'لَا أُحِبُّهُ', role: 'Fe’li nafiy va maf’ul', arabicRole: 'حَرْفُ نَفْيٍ وَفِعْلٌ مُضَارِعٌ وَالْهَاءُ مَفْعُولٌ بِهِ', meaning: 'uni yaxshi ko‘rmayman' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 'me-27',
    number: 27,
    title: "Muannas ism turlari, «مَا» nafiyasi va «كُلُّ»",
    group: 'numbers',
    pageStart: 60,
    pageEnd: 62,
    summary:
      "Muannaslikning 3 alomati (ة، ى، اء), juft a’zolarning muannasligi, مَا nafiyasining xususiyatlari va كُلُّ so‘zining tarkibi.",
    rules: [
      "Muannas alomatlari 3 ta: 1) toi ta’nis (ة: اِمْرَأَةٌ), 2) alifi maqsura (ى: يُسْرَى، يُمْنَى), 3) alifi mamduda (اء: بَيْضَاءُ، صَحْرَاءُ).",
      "Insonning toq a’zolari muzakkar (رَأْسٌ وَاحِدٌ), juft a’zolari muannas (يَدٌ يُمْنَى، رِجْلٌ يُسْرَى).",
      "مَا nafiyasi moziy va muzore’ga o‘zgartirishsiz kiradi va fe’l bilan uning orasiga so‘z tushishi mumkin (مَا هٰذَا ضَرَبْتُ).",
      "كُلُّ jumla boshida mubtado, ichida kelsa oldingi ism/zamirga ta’kid bo‘ladi.",
    ],
    examples: [
      {
        arabic: 'كُلُّكُمْ مُجْتَهِدُونَ',
        uzbek: 'Har biringiz g‘ayratlisizlar.',
        tarkib: [
          { arabic: 'كُلُّكُمْ', role: 'Izofa bo‘lib mubtado', arabicRole: 'مُبْتَدَأٌ مَرْفُوعٌ وَهُوَ مُضَافٌ، وَالضَّمِيرُ مُضَافٌ إِلَيْهِ', meaning: 'har biringiz' },
          { arabic: 'مُجْتَهِدُونَ', role: 'Xabar (marfu’)', arabicRole: 'خَبَرٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الْوَاوُ (جَمْعُ مُذَكَّرٍ سَالِمٌ)', meaning: 'g‘ayratlisizlar' },
        ],
      },
      {
        arabic: 'هَلْ فَهِمْتُمُ الدَّرْسَ كُلُّكُمْ؟',
        uzbek: 'Har biringiz darsni tushundingizlarmi?',
        tarkib: [
          { arabic: 'هَلْ', role: 'Harfi istifhom', arabicRole: 'حَرْفُ اسْتِفْهَامٍ مَبْنِيٌّ عَلَى السُّكُونِ لَا مَحَلَّ لَهُ', meaning: '-mi' },
          { arabic: 'فَهِمْتُمُ الدَّرْسَ', role: 'Fe’l va maf’ul', arabicRole: 'فِعْلٌ مَاضٍ وَفَاعِلٌ (تُمْ) وَمَفْعُولٌ بِهِ مَنْصُوبٌ', meaning: 'darsni tushundingiz' },
          { arabic: 'كُلُّكُمْ', role: 'أَنْتُمْ foiliga ta’kid', arabicRole: 'تَوْكِيدٌ مَعْنَوِيٌّ مَرْفُوعٌ لِضَمِيرِ الْفَاعِلِ، وَالضَّمِيرُ مُضَافٌ إِلَيْهِ', meaning: 'barchangiz' },
        ],
      },
    ],
    quiz: [
      {
        question: "Insonning juft a’zolari arab tilida qaysi jinsda keladi?",
        options: ['Muzakkar', 'Muannas', 'Ikkisi ham emas'],
        correctIndex: 1,
        explanation: "Juft a’zolar (يَدٌ، رِجْلٌ) muannas hisoblanadi: يَدٌ يُمْنَى.",
      },
    ],
  },

  // ===================== 28–37: BOG‘LOVCHI VA FE’L TURLARI =====================
  {
    id: 'me-28',
    number: 28,
    title: "«كَيْفَ», «عِنْدَ» va duoiyya jumla",
    group: 'particles',
    pageStart: 62,
    pageEnd: 63,
    summary:
      "كَيْفَ va عِنْدَ zarflarining tarkibi hamda duo jumlalarning moziy shaklida yozilib, tilak ma’nosida tarjima qilinishi.",
    rules: [
      "كَيْفَ ismdan oldin kelsa xabari muqaddam (كَيْفَ حَالُكَ؟), fe’ldan oldin kelsa hol yoki maf’ul bo‘ladi.",
      "عِنْدَ izofasiz kelmaydi; zamon zarfi, makon zarfi yoki majrur (مِنْ عِنْدِ مُعَلِّمِي) bo‘lib keladi.",
      "Jumlai duoiyya moziy fe’lida yoziladi, ammo duo/tilak ma’nosini beradi (حَفِظَكَ اللَّهُ).",
    ],
    examples: [
      {
        arabic: 'عِنْدَكَ مَالٌ كَثِيرٌ',
        uzbek: 'Senda ko‘p mol bor.',
        tarkib: [
          { arabic: 'عِنْدَكَ', role: 'Zarf, xabari muqaddam', arabicRole: 'ظَرْفُ مَكَانٍ مُتَعَلِّقٌ بِخَبَرٍ مُقَدَّمٍ مَحْذُوفٍ', meaning: 'senda' },
          { arabic: 'مَالٌ كَثِيرٌ', role: 'Mavsuf-sifat, mubtadoi muaxxar', arabicRole: 'مَوْصُوفٌ وَصِفَةٌ مَرْفُوعَانِ (مُبْتَدَأٌ مُؤَخَّرٌ)', meaning: 'ko‘p mol' },
        ],
      },
      {
        arabic: 'حَفِظَكَ اللَّهُ',
        uzbek: 'Alloh seni saqlasin.',
        tarkib: [
          { arabic: 'حَفِظَ', role: 'Moziy fe’l (duo ma’nosida)', arabicRole: 'فِعْلٌ مَاضٍ مَبْنِيٌّ عَلَى الْفَتْحِ (لِلدُّعَاءِ)', meaning: 'saqlasin' },
          { arabic: 'كَ', role: 'Zamir maf’ul', arabicRole: 'ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى الْفَتْحِ فِي مَحَلِّ نَصْبٍ مَفْعُولٌ بِهِ', meaning: 'seni' },
          { arabic: 'اللَّهُ', role: 'Foil', arabicRole: 'فَاعِلٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ (لَفْظُ الْجَلَالَةِ)', meaning: 'Alloh' },
        ],
      },
    ],
    quiz: [
      {
        question: "«حَفِظَكَ اللَّهُ» qaysi turdagi jumla?",
        options: ['Jumlai istifhomiya', 'Jumlai duoiyya', 'Fe’li nahiy'],
        correctIndex: 1,
        explanation: "Moziy shaklida kelib duo/tilak bildiruvchi jumla «jumlai duoiyya» deyiladi.",
      },
    ],
  },
  {
    id: 'me-29',
    number: 29,
    title: "Zoida «لَا» va nuni viqoya (ن)",
    group: 'particles',
    pageStart: 63,
    pageEnd: 64,
    summary:
      "Ikki otifa/inkor birga kelgandagi zoida لَا hamda fe’lni kasradan saqlovchi «nuni viqoya» (يَشْكُرُنِي).",
    rules: [
      "«وَ لَا أَبَوَاهُ» da و — harfi otifa, لَا — zoida («na» ma’nosida).",
      "Mutakallim ي fe’lga qo‘shilganda fe’l oxirini kasradan himoya qilish uchun «نِ» (nuni viqoya — saqlash nuni) keltiriladi: يَشْكُرُنِي.",
    ],
    examples: [
      {
        arabic: 'يَشْكُرُنِي',
        uzbek: 'U menga rahmat aytadi.',
        tarkib: [
          { arabic: 'يَشْكُرُ', role: 'Muzore’ fe’l', arabicRole: 'فِعْلٌ مُضَارِعٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'rahmat aytadi' },
          { arabic: 'نِ', role: 'Nuni viqoya (saqlash nuni)', arabicRole: 'نُونُ الْوِقَايَةِ حَرْفٌ مَبْنِيٌّ عَلَى الْكَسْرِ لَا مَحَلَّ لَهُ', meaning: '—' },
          { arabic: 'ي', role: 'Zamir maf’ul', arabicRole: 'ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ نَصْبٍ مَفْعُولٌ بِهِ', meaning: 'menga' },
        ],
      },
    ],
    quiz: [
      {
        question: "«يَشْكُرُنِي» dagi «ن» nima deb ataladi?",
        options: ['Nuni ta’kid', 'Nuni viqoya (saqlash nuni)', 'Tanvin'],
        correctIndex: 1,
        explanation: "Bu nun fe’lning oxirgi harakatini kasra bo‘lib o‘zgarishdan saqlaydi.",
      },
    ],
  },
  {
    id: 'me-30',
    number: 30,
    title: "Mustaqil dars (28–29-darslarni takrorlash)",
    group: 'particles',
    pageStart: 64,
    pageEnd: 64,
    isIndependent: true,
    summary:
      "كَيْفَ, عِنْدَ, duoiyya jumla va nuni viqoya bo‘yicha mustaqil amaliyot.",
    rules: [
      "5 ta fe’lga nuni viqoya va mutakallim ي qo‘shib yozing (مَثَلًا: يَسْمَعُنِي، يُسَاعِدُنِي).",
    ],
    examples: [
      {
        arabic: 'يُعَلِّمُنِي الْمُعَلِّمُ',
        uzbek: 'Muallim menga o‘rgatadi.',
        tarkib: [
          { arabic: 'يُعَلِّمُنِي', role: 'Fe’l + nuni viqoya + maf’ul', arabicRole: 'فِعْلٌ مُضَارِعٌ مَرْفُوعٌ وَنُونُ الْوِقَايَةِ وَيَاءُ الْمُتَكَلِّمِ مَفْعُولٌ بِهِ', meaning: 'menga o‘rgatadi' },
          { arabic: 'الْمُعَلِّمُ', role: 'Foil', arabicRole: 'فَاعِلٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'muallim' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 'me-31',
    number: 31,
    title: "Mustaqil dars (mustahkamlash)",
    group: 'particles',
    pageStart: 65,
    pageEnd: 65,
    isIndependent: true,
    summary:
      "Oldingi darslardagi barcha tarkib ko‘nikmalarini birlashtiruvchi mustaqil o‘qish va tahlil darsi.",
    rules: [
      "Kitobdagi 31-dars matnini lug‘at va tarkib daftari bilan tayyorlang.",
    ],
    examples: [],
    quiz: [],
  },
  {
    id: 'me-32',
    number: 32,
    title: "Bitta mubtadoga bir nechta xabar",
    group: 'particles',
    pageStart: 65,
    pageEnd: 65,
    summary:
      "Arab tilida bitta mubtadodan keyin birinchi, ikkinchi va undan ko‘p xabarlar ketma-ket kelishi mumkin.",
    rules: [
      "Har bir xabar mubtado bilan jins va sonda mos kelishi yoki o‘zida mubtadoga qaytuvchi zamir saqlashi kerak.",
    ],
    examples: [
      {
        arabic: 'عَائِشَةُ تِلْمِيذَةٌ مُجْتَهِدَةٌ مُؤَدَّبَةٌ تُحِبُّهَا مُعَلِّمَتُهَا كَثِيرًا',
        uzbek: 'Oisha odobli, tirishqoq o‘quvchi qiz. Uni muallimasi ko‘p yaxshi ko‘radi.',
        tarkib: [
          { arabic: 'عَائِشَةُ', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ (مَمْنُوعٌ مِنَ الصَّرْفِ)', meaning: 'Oisha' },
          { arabic: 'تِلْمِيذَةٌ مُجْتَهِدَةٌ مُؤَدَّبَةٌ', role: '1-xabar (mavsuf-sifat)', arabicRole: 'خَبَرٌ أَوَّلُ مَرْفُوعٌ مَعَ صِفَتَيْهِ', meaning: 'odobli tirishqoq o‘quvchi' },
          { arabic: 'تُحِبُّهَا مُعَلِّمَتُهَا كَثِيرًا', role: '2-xabar (jumla)', arabicRole: 'جُمْلَةٌ فِعْلِيَّةٌ فِي مَحَلِّ رَفْعٍ خَبَرٌ ثَانٍ', meaning: 'uni muallimasi ko‘p sevadi' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 'me-33',
    number: 33,
    title: "Af’oli noqisa (كَانَ va sheriklari) hamda «أَمَّا»",
    group: 'particles',
    pageStart: 66,
    pageEnd: 68,
    summary:
      "Mubtado-xabarga kirib mubtadoni rof («ismi»), xabarni nasb («xabari») qiluvchi noqis fe’llar va أَمَّا .. فَ konstruksiyasi.",
    rules: [
      "Af’oli noqisa: كَانَ، أَصْبَحَ، أَضْحَى، ظَلَّ، بَاتَ، أَمْسَى، مَا زَالَ، مَا بَرِحَ، مَا انْفَكَّ، مَا فَتِئَ، مَا دَامَ، صَارَ، لَيْسَ.",
      "Ular mubtadoni rof (ism), xabarni nasb (xabar) qiladi; muzore’si ham shunday amal qiladi (يَكُونُ الْبَرْدُ شَدِيدًا).",
      "أَمَّا ikki xil: shartiya/ta’kidiya (أَمَّا خَالِدٌ فَمُسَافِرٌ) va tafsiliya (qarama-qarshi solishtirish). Javobiga «فَ» keladi.",
    ],
    examples: [
      {
        arabic: 'كَانَ الْبَرْدُ شَدِيدًا',
        uzbek: 'Sovuq qattiq bo‘ldi.',
        tarkib: [
          { arabic: 'كَانَ', role: 'Af’oli noqisa', arabicRole: 'فِعْلٌ مَاضٍ نَاقِصٌ مَبْنِيٌّ عَلَى الْفَتْحِ (يَرْفَعُ الِاسْمَ وَيَنْصِبُ الْخَبَرَ)', meaning: 'bo‘ldi' },
          { arabic: 'الْبَرْدُ', role: 'كَانَ ning ismi (marfu’)', arabicRole: 'اسْمُ كَانَ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'sovuq' },
          { arabic: 'شَدِيدًا', role: 'كَانَ ning xabari (mansub)', arabicRole: 'خَبَرُ كَانَ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'qattiq' },
        ],
      },
      {
        arabic: 'كُرَّاسِي نَظِيفٌ وَ أَمَّا كُرَّاسُكَ فَوَسِخٌ',
        uzbek: 'Daftarim toza, ammo sening daftaring kir.',
        tarkib: [
          { arabic: 'أَمَّا', role: 'Tafsiliya', arabicRole: 'حَرْفُ شَرْطٍ وَتَفْصِيلٍ مَبْنِيٌّ عَلَى السُّكُونِ', meaning: 'ammo' },
          { arabic: 'كُرَّاسُكَ', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ مَرْفُوعٌ وَهُوَ مُضَافٌ، وَالْكَافُ مُضَافٌ إِلَيْهِ', meaning: 'daftaring' },
          { arabic: 'فَ', role: 'Javobiya', arabicRole: 'فَاءٌ رَابِطَةٌ لِجَوَابِ أَمَّا مَبْنِيَّةٌ عَلَى الْفَتْحِ', meaning: '—' },
          { arabic: 'وَسِخٌ', role: 'Xabar', arabicRole: 'خَبَرٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'kir' },
        ],
      },
    ],
    quiz: [
      {
        question: "«كَانَ» fe’li mubtado va xabarning harakatini qanday o‘zgartiradi?",
        options: [
          "Mubtado rof, xabar nasb",
          "Mubtado nasb, xabar rof",
          "Ikkisi ham majrur",
        ],
        correctIndex: 0,
        explanation: "Af’oli noqisa ismini rof (marfu’), xabarini nasb (mansub) qiladi.",
      },
    ],
  },
  {
    id: 'me-34',
    number: 34,
    title: "Majrur oid zamir",
    group: 'particles',
    pageStart: 68,
    pageEnd: 68,
    summary:
      "Mubtado bilan xabarni bog‘lovchi oid zamir harfi jor bilan majrur holda ham kelishi mumkin.",
    rules: [
      "«الْحَجَرُ يَبْنُونَ مِنْهُ الْبُيُوتَ» jumlasida مِنْهُ dagi «هُ» majrur zamiri mubtado الْحَجَرُ ga qaytadi.",
    ],
    examples: [
      {
        arabic: 'الْحَجَرُ يَبْنُونَ مِنْهُ الْبُيُوتَ',
        uzbek: 'Toshdan uylarni quradilar.',
        tarkib: [
          { arabic: 'الْحَجَرُ', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'tosh' },
          { arabic: 'يَبْنُونَ', role: 'Muzore’ fe’l (هُمْ foil)', arabicRole: 'فِعْلٌ مُضَارِعٌ مَرْفُوعٌ بِثُبُوتِ النُّونِ، وَالْوَاوُ ضَمِيرٌ فِي مَحَلِّ رَفْعٍ فَاعِلٌ', meaning: 'quradilar' },
          { arabic: 'مِنْهُ', role: 'Jor-majrur (هُ mubtadoga qaytadi)', arabicRole: 'جَارٌّ وَمَجْرُورٌ مُتَعَلِّقٌ بِيَبْنُونَ (وَالْهَاءُ تَعُودُ لِلْمُبْتَدَأِ)', meaning: 'undan' },
          { arabic: 'الْبُيُوتَ', role: 'Maf’ul', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'uylarni' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 'me-35',
    number: 35,
    title: "Lozim va mutaaddiy fe’llar, «مَاذَا تَصْنَعُ»",
    group: 'particles',
    pageStart: 68,
    pageEnd: 70,
    summary:
      "O‘timsiz (lozim) va o‘timli (mutaaddiy — 1, 2, 3 maf’ulli) fe’llar farqi.",
    rules: [
      "Lozim (o‘timsiz) fe’l maf’ul talab qilmaydi: نَامَ الْوَلَدُ.",
      "Mutaaddiy (o‘timli) fe’l 1, 2 yoki 3 ta maf’ul oladi: قَطَعَ (1), أَعْطِ (2), أَعْلَمْتُ (3).",
    ],
    examples: [
      {
        arabic: 'قَطَعَ الْخَادِمُ الْخُبْزَ',
        uzbek: 'Xizmatchi nonni kesdi.',
        tarkib: [
          { arabic: 'قَطَعَ', role: 'Mutaaddiy fe’l (1 maf’ulli)', arabicRole: 'فِعْلٌ مَاضٍ مُتَعَدٍّ لِمَفْعُولٍ وَاحِدٍ مَبْنِيٌّ عَلَى السُّكُونِ/الْفَتْحِ', meaning: 'kesdi' },
          { arabic: 'الْخَادِمُ', role: 'Foil', arabicRole: 'فَاعِلٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'xizmatchi' },
          { arabic: 'الْخُبْزَ', role: 'Maf’ul', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'nonni' },
        ],
      },
      {
        arabic: 'أَعْطِ الْهِرَّ اللَّحْمَ',
        uzbek: 'Mushukka go‘shtni ber.',
        tarkib: [
          { arabic: 'أَعْطِ', role: '2 maf’ulli amr fe’l', arabicRole: 'فِعْلُ أَمْرٍ مُتَعَدٍّ لِمَفْعُولَيْنِ مَبْنِيٌّ عَلَى حَذْفِ حَرْفِ الْعِلَّةِ', meaning: 'ber' },
          { arabic: 'الْهِرَّ', role: '1-maf’ul', arabicRole: 'مَفْعُولٌ بِهِ أَوَّلُ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'mushukka' },
          { arabic: 'اللَّحْمَ', role: '2-maf’ul', arabicRole: 'مَفْعُولٌ بِهِ ثَانٍ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'go‘shtni' },
        ],
      },
    ],
    quiz: [
      {
        question: "«نَامَ الْوَلَدُ» (bola uxladi) qaysi turdagi fe’l?",
        options: ['Lozim (o‘timsiz)', 'Ikki maf’ulli', 'Uch maf’ulli'],
        correctIndex: 0,
        explanation: "Harakat foilda qolgani uchun «نَامَ» lozim (o‘timsiz) fe’ldir.",
      },
    ],
  },
  {
    id: 'me-36',
    number: 36,
    title: "Ismi tafzil va «لَمَّا» ning ikki turi",
    group: 'particles',
    pageStart: 70,
    pageEnd: 72,
    summary:
      "Qiyosiy sifat (أَكْبَرُ، أَصْغَرُ — ...roq) va لَمَّا ning moziy (zarf: «-gach») hamda muzore’ (inkor: «hech ham») oldidagi ma’nolari.",
    rules: [
      "Ismi tafzil أَفْعَلُ vaznida keladi va ko‘pincha مِنْ bilan ishlatiladi (هُوَ أَكْبَرُ مِنِّي).",
      "لَمَّا moziy oldida zarf bo‘ladi («-gach»): لَمَّا أَكَلْنَا — biz yeb bo‘lgach.",
      "لَمَّا muzore’ oldida kuchaytirilgan inkor (jahd) bo‘ladi: لَمَّا يَضْرِبْ — hech ham urmadi.",
    ],
    examples: [
      {
        arabic: 'لَمَّا أَكَلْنَا خَرَجْتُ أَنَا مَعَ أَبِي إِلَى السُّوقِ',
        uzbek: 'Biz yeb bo‘lgach, men otam bilan bozorga chiqdim.',
        tarkib: [
          { arabic: 'لَمَّا أَكَلْنَا', role: 'Zarf (muzof + muzofun ilayh)', arabicRole: 'ظَرْفُ زَمَانٍ مُضَافٌ وَجُمْلَةُ أَكَلْنَا مُضَافٌ إِلَيْهِ', meaning: 'biz yeb bo‘lgach' },
          { arabic: 'خَرَجْتُ أَنَا', role: 'Moziy fe’l + ta’kid', arabicRole: 'فِعْلٌ مَاضٍ وَفَاعِلُهُ (التَّاءُ) وَأَنَا تَوْكِيدٌ لَفْظِيٌّ', meaning: 'men chiqdim' },
          { arabic: 'مَعَ أَبِي إِلَى السُّوقِ', role: 'Zarf va jor-majrur', arabicRole: 'ظَرْفُ مَكَانٍ مُضَافٌ إِلَى أَبِي وَجَارٌّ وَمَجْرُورٌ مُتَعَلِّقَانِ بِخَرَجْتُ', meaning: 'otam bilan bozorga' },
        ],
      },
    ],
    quiz: [
      {
        question: "Moziy fe’lidan oldin kelgan «لَمَّا» qanday ma’no beradi?",
        options: ['Hech ham', '«-gach» (zarf)', 'Uchun'],
        correctIndex: 1,
        explanation: "Moziy oldidagi لَمَّا zamon zarfi bo‘lib «-gach» deb tarjima qilinadi.",
      },
    ],
  },
  {
    id: 'me-37',
    number: 37,
    title: "«عِنْدَ مَا» va «سَمْعًا وَ طَاعَةً»",
    group: 'particles',
    pageStart: 72,
    pageEnd: 73,
    summary:
      "مَا masdariyasi bilan عِنْدَ مَا («...gan vaqtda») birikmasi va mahzuf fe’lli «سَمْعًا وَ طَاعَةً» («xo‘p bo‘ladi») iborasi.",
    rules: [
      "عِنْدَ مَا dagi مَا fe’lni masdarga aylantiradi (عِنْدَ مَا أَذْهَبُ = عِنْدَ ذَهَابِي — borayotgan vaqtimda).",
      "سَمْعًا وَ طَاعَةً iborasida fe’llari mahzuf bo‘lgan maf’uli mutlaqlar bor (أَسْمَعُ سَمْعًا وَ أُطِيعُ طَاعَةً).",
    ],
    examples: [
      {
        arabic: 'أَلْبَسُهَا عِنْدَ مَا أَذْهَبُ إِلَى الْمَدْرَسَةِ',
        uzbek: 'Men uni madrasaga borayotgan vaqtda kiyaman.',
        tarkib: [
          { arabic: 'أَلْبَسُهَا', role: 'Muzore’ fe’l va maf’ul', arabicRole: 'فِعْلٌ مُضَارِعٌ مَرْفُوعٌ، وَالْفَاعِلُ أَنَا، وَالْهَاءُ مَفْعُولٌ بِهِ', meaning: 'uni kiyaman' },
          { arabic: 'عِنْدَ مَا أَذْهَبُ', role: 'Zarf + masdar muavval', arabicRole: 'ظَرْفُ زَمَانٍ مُضَافٌ وَمَا مَصْدَرِيَّةٌ ظَرْفِيَّةٌ مَعَ أَذْهَبُ', meaning: 'borayotgan vaqtda' },
          { arabic: 'إِلَى الْمَدْرَسَةِ', role: 'Jor-majrur', arabicRole: 'جَارٌّ وَمَجْرُورٌ مُتَعَلِّقٌ بِأَذْهَبُ', meaning: 'madrasaga' },
        ],
      },
    ],
    quiz: [],
  },

  // ===================== 38–52: MURAKKAB TARKIBLAR =====================
  {
    id: 'me-38',
    number: 38,
    title: "Mustaqil dars (majhul fe’llarga ma’no berish)",
    group: 'advanced',
    pageStart: 73,
    pageEnd: 73,
    isIndependent: true,
    summary:
      "Majhul moziy va muzore’ fe’llariga to‘g‘ri o‘zbekcha ma’no berish bo‘yicha mustaqil amaliyot.",
    rules: [
      "Majhul fe’llarda ishni bajaruvchi aytilmaydi: «yozildi», «ochiladi», «o‘qiladi».",
    ],
    examples: [],
    quiz: [],
  },
  {
    id: 'me-39',
    number: 39,
    title: "Harfi istifhom (أَ) ning tarjimadagi o‘rni",
    group: 'advanced',
    pageStart: 73,
    pageEnd: 74,
    summary:
      "Harfi istifhom jumlada ismdan oldin kelsa ham, o‘zbekcha tarjimada «-mi?» qo‘shimchasi fe’lga qo‘shiladi.",
    rules: [
      "أَ harfi istifhomi boshda keladi, ammo tarjimada so‘roq ohangi fe’lda bo‘ladi.",
    ],
    examples: [
      {
        arabic: 'أَ أَنْتَ وَسَّخْتَ هٰذَا الْكُرَّاسَ؟',
        uzbek: 'Sen bu daftarni kir qildingmi?',
        tarkib: [
          { arabic: 'أَ', role: 'Harfi istifhom', arabicRole: 'حَرْفُ اسْتِفْهَامٍ مَبْنِيٌّ عَلَى الْفَتْحِ لَا مَحَلَّ لَهُ', meaning: '-mi' },
          { arabic: 'أَنْتَ', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ ضَمِيرٌ مُنْفَصِلٌ مَبْنِيٌّ عَلَى الْفَتْحِ فِي مَحَلِّ رَفْعٍ', meaning: 'sen' },
          { arabic: 'وَسَّخْتَ', role: 'Moziy fe’l', arabicRole: 'فِعْلٌ مَاضٍ مَبْنِيٌّ عَلَى السُّكُونِ، وَالتَّاءُ فَاعِلٌ', meaning: 'kir qilding' },
          { arabic: 'هٰذَا الْكُرَّاسَ', role: 'Maf’ul', arabicRole: 'مَفْعُولٌ بِهِ مَنْصُوبٌ (اسْمُ إِشَارَةٍ وَبَدَلٌ مِنْهُ مَنْصُوبٌ)', meaning: 'bu daftarni' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 'me-40',
    number: 40,
    title: "«كَ» harfi tashbeh (o‘xshatish)",
    group: 'advanced',
    pageStart: 74,
    pageEnd: 74,
    summary:
      "O‘xshatish ma’nosini beruvchi كَ harfi jorining («kabi, -ga o‘xshash») sifat sifatida tarkib qilinishi.",
    rules: [
      "كَ harfi jori ismga yuzlanganda mutaallig‘i mahzuf يُشْبِهُ («o‘xshaydi») fe’li bo‘ladi.",
    ],
    examples: [
      {
        arabic: 'يَنْضَجُ الْأَثْمَارُ كَالْبُرْتُقَالِ',
        uzbek: 'Apelsinga o‘xshash mevalar pishadi.',
        tarkib: [
          { arabic: 'يَنْضَجُ', role: 'Muzore’ fe’l', arabicRole: 'فِعْلٌ مُضَارِعٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'pishadi' },
          { arabic: 'الْأَثْمَارُ', role: 'Foil', arabicRole: 'فَاعِلٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'mevalar' },
          { arabic: 'كَالْبُرْتُقَالِ', role: 'Jor-majrur (sifat)', arabicRole: 'جَارٌّ وَمَجْرُورٌ فِي مَحَلِّ رَفْعٍ صِفَةٌ لِلْأَثْمَارِ', meaning: 'apelsinga o‘xshash' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 'me-41',
    number: 41,
    title: "«إِذَا» shartiya va zarfiya, «قَطُّ» va «قَرِيبٌ مِنْ»",
    group: 'advanced',
    pageStart: 74,
    pageEnd: 75,
    summary:
      "إِذَا javobida فَ kelsa shartiya, kelmasa zarf bo‘ladi; قَطُّ («hech ham») va قَرِيبٌ مِنْ («-ga yaqin»).",
    rules: [
      "إِذَا ning javobida فَ bo‘lsa shartiya («agar»), bo‘lmasa zamon zarfi («...gan vaqtda»).",
      "قَطُّ zamon zarfi bo‘lib «hech ham» ma’nosini beradi.",
      "قَرِيبٌ dan keyingi مِنْ «-dan» emas, «-ga» deb tarjima qilinadi (قَرِيبٌ مِنَ السُّوقِ — bozorga yaqin).",
    ],
    examples: [
      {
        arabic: 'بَيْتِي قَرِيبٌ مِنَ السُّوقِ',
        uzbek: 'Uyim bozorga yaqin.',
        tarkib: [
          { arabic: 'بَيْتِي', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ مَرْفُوعٌ بِضَمَّةٍ مُقَدَّرَةٍ، وَالْيَاءُ مُضَافٌ إِلَيْهِ', meaning: 'uyim' },
          { arabic: 'قَرِيبٌ', role: 'Xabar', arabicRole: 'خَبَرٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'yaqin' },
          { arabic: 'مِنَ السُّوقِ', role: 'Jor-majrur («-ga»)', arabicRole: 'جَارٌّ وَمَجْرُورٌ مُتَعَلِّقٌ بِقَرِيبٍ', meaning: 'bozorga' },
        ],
      },
    ],
    quiz: [
      {
        question: "«قَرِيبٌ مِنَ السُّوقِ» da «مِنْ» qanday tarjima qilinadi?",
        options: ['dan', 'ga (bozorga yaqin)', 'bilan'],
        correctIndex: 1,
        explanation: "قَرِيبٌ dan keyin kelgan مِنْ «-ga» deb tarjima qilinadi.",
      },
    ],
  },
  {
    id: 'me-42',
    number: 42,
    title: "Ma’rifa hol (وَحْدِي) va ikki maf’ulli majhul",
    group: 'advanced',
    pageStart: 76,
    pageEnd: 76,
    summary:
      "Ba’zan hol ma’rifa bo‘lib kelishi (وَحْدِي، وَحْدَكَ، وَحْدَهُ) hamda ikki maf’ulli fe’l majhul bo‘lganda 1-maf’ul noibi foilga aylanishi.",
    rules: [
      "وَحْدِي، وَحْدَكَ، وَحْدَهُ izofali ma’rifa hollaridir («yolg‘iz o‘zim / o‘zing / o‘zi»).",
      "Ikki maf’ulli fe’l majhul bo‘lsa, 1-maf’ul noibi foil (marfu’), 2-maf’ul mansubligicha qoladi.",
    ],
    examples: [
      {
        arabic: 'هٰذَا التِّلْمِيذُ يُسَمَّى مَحْمُودًا',
        uzbek: 'Bu o‘quvchi Mahmud deb nomlanadi.',
        tarkib: [
          { arabic: 'هٰذَا التِّلْمِيذُ', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ (اسْمُ إِشَارَةٍ وَبَدَلٌ مِنْهُ مَرْفُوعٌ)', meaning: 'bu o‘quvchi' },
          { arabic: 'يُسَمَّى', role: 'Majhul muzore’', arabicRole: 'فِعْلٌ مُضَارِعٌ مَجْهُولٌ، وَنَائِبُ الْفَاعِلِ مُسْتَتِرٌ تَقْدِيرُهُ هُوَ', meaning: 'nomlanadi' },
          { arabic: 'مَحْمُودًا', role: '2-maf’ul (mansub)', arabicRole: 'مَفْعُولٌ بِهِ ثَانٍ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'Mahmud deb' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 'me-43',
    number: 43,
    title: "Fe’li jahd (لَمْ يَكْتُبْ)",
    group: 'advanced',
    pageStart: 77,
    pageEnd: 78,
    summary:
      "Muzore’ fe’lidan yasalib, moziy (o‘tgan zamon) ma’nosini inkor etuvchi fe’li jahd va uning 14 shakli.",
    rules: [
      "Muzore’ oldiga لَمْ qo‘yilib, oxiri sokin (tasniya/jam/muannas mufradda ن tushishi) qilinadi.",
      "Ma’nosi o‘tgan zamonda bo‘ladi: لَمْ يَكْتُبْ — yozmadi.",
    ],
    examples: [
      {
        arabic: 'لَمْ يَكْتُبْ — كَتَبَ',
        uzbek: 'Yozmadi — yozdi.',
        tarkib: [
          { arabic: 'لَمْ', role: 'Inkor va jazm harfi', arabicRole: 'حَرْفُ نَفْيٍ وَجَزْمٍ وَقَلْبٍ مَبْنِيٌّ عَلَى السُّكُونِ', meaning: '—' },
          { arabic: 'يَكْتُبْ', role: 'Majzum muzore’ (moziy ma’nosida)', arabicRole: 'فِعْلٌ مُضَارِعٌ مَجْزُومٌ بِلَمْ وَعَلَامَةُ جَزْمِهِ السُّكُونُ', meaning: 'yozmadi' },
        ],
      },
    ],
    tables: [
      {
        title: "لَمْ يَكْتُبْ — fe’li jahd jadvali",
        rows: [
          { label: 'G‘oyib (muzakkar)', arabic: 'لَمْ يَكْتُبْ — لَمْ يَكْتُبَا — لَمْ يَكْتُبُوا', meaning: 'yozmadi — yozmadilar' },
          { label: 'G‘oyib (muannas)', arabic: 'لَمْ تَكْتُبْ — لَمْ تَكْتُبَا — لَمْ يَكْتُبْنَ', meaning: 'yozmadi — yozmadilar' },
          { label: 'Muxotab (muzakkar)', arabic: 'لَمْ تَكْتُبْ — لَمْ تَكْتُبَا — لَمْ تَكْتُبُوا', meaning: 'yozmading — yozmadinglar' },
          { label: 'Muxotab (muannas)', arabic: 'لَمْ تَكْتُبِي — لَمْ تَكْتُبَا — لَمْ تَكْتُبْنَ', meaning: 'yozmading — yozmadinglar' },
          { label: 'Mutakallim', arabic: 'لَمْ أَكْتُبْ — لَمْ نَكْتُبْ', meaning: 'yozmadim — yozmadik' },
        ],
      },
    ],
    quiz: [
      {
        question: "«لَمْ يَكْتُبْ» qaysi zamon ma’nosini inkor qiladi?",
        options: ['Kelasi zamon', 'O‘tgan zamon (yozmadi)', 'Buyruq'],
        correctIndex: 1,
        explanation: "Fe’li jahd muzore’dan yasalsa ham, o‘tgan zamonni inkor etadi.",
      },
    ],
  },
  {
    id: 'me-44',
    number: 44,
    title: "«لَيْسَ» va zoida «بِ»",
    group: 'advanced',
    pageStart: 78,
    pageEnd: 78,
    summary:
      "لَيْسَ ning xabariga manfiylikni kuchaytirish uchun qo‘shiluvchi zoida «بِ» harfi jori.",
    rules: [
      "لَيْسَ xabariga بِ kirsa, tarkibda zoida bo‘ladi, tarjimada esa inkorni kuchaytiradi («hech ham ... emas»).",
    ],
    examples: [
      {
        arabic: 'هُوَ لَيْسَ بِغَنِيٍّ',
        uzbek: 'U hech ham boy emas.',
        tarkib: [
          { arabic: 'هُوَ', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ ضَمِيرٌ مُنْفَصِلٌ مَبْنِيٌّ عَلَى الْفَتْحِ فِي مَحَلِّ رَفْعٍ', meaning: 'u' },
          { arabic: 'لَيْسَ', role: 'Af’oli noqisa (هُوَ ismi yashirin)', arabicRole: 'فِعْلٌ مَاضٍ نَاقِصٌ، وَاسْمُهُ ضَمِيرٌ مُسْتَتِرٌ تَقْدِيرُهُ هُوَ', meaning: 'emas' },
          { arabic: 'بِ', role: 'Zoida harfi jor (ta’kid)', arabicRole: 'حَرْفُ جَرٍّ زَائِدٌ لِلتَّوْكِيدِ مَبْنِيٌّ عَلَى الْكَسْرِ', meaning: 'hech ham' },
          { arabic: 'غَنِيٍّ', role: 'Xabar (mahallan mansub)', arabicRole: 'خَبَرُ لَيْسَ مَجْرُورٌ لَفْظًا مَنْصُوبٌ مَحَلًّا', meaning: 'boy' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 'me-45',
    number: 45,
    title: "«أَظُنُّ» (af’oli qulub)",
    group: 'advanced',
    pageStart: 79,
    pageEnd: 79,
    summary:
      "Qalb fe’llaridan (af’oli qulub) bo‘lgan أَظُنُّ ikki maf’ul olishi va mubtado-xabarga kirishi.",
    rules: [
      "Af’oli qulub mubtadoni 1-maf’ul, xabarni 2-maf’ul qilib oladi.",
    ],
    examples: [
      {
        arabic: 'أَظُنُّ فِي الْخِزَانَةِ',
        uzbek: '(Uni) shkafda deb o‘ylayman.',
        tarkib: [
          { arabic: 'أَظُنُّ', role: 'Af’oli qulub (أَنَا foil)', arabicRole: 'فِعْلٌ مُضَارِعٌ مِنْ أَفْعَالِ الْقُلُوبِ، وَالْفَاعِلُ أَنَا', meaning: 'o‘ylayman' },
          { arabic: 'فِي الْخِزَانَةِ', role: 'Mahzuf هُوَ mubtadosi bilan 2 maf’ul o‘rnida', arabicRole: 'جَارٌّ وَمَجْرُورٌ خَبَرٌ لِمُبْتَدَأٍ مَحْذُوفٍ (هُوَ)، وَالْجُمْلَةُ سَدَّتْ مَسَدَّ الْمَفْعُولَيْنِ', meaning: 'shkafda' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 'me-46',
    number: 46,
    title: "«كَمْ» ning 8 xil tarkibi va «مِنْ فَضْلِكَ»",
    group: 'advanced',
    pageStart: 79,
    pageEnd: 82,
    summary:
      "مِنْ فَضْلِكَ («iltimos, marhamat qilib») iborasi hamda كَمْ istifhomining tamyiz va keyingi so‘zga qarab 8 xil tarkibda kelishi.",
    rules: [
      "كَمْ ning tamyizi mufrad mansub bo‘ladi (كَمْ كِتَابًا قَرَأْتَ؟).",
      "Keyin lozim fe’l yoki zarf/jor-majrur kelsa — mubtado; mutaaddiy fe’l kelsa — maf’ul.",
      "Tamyizi masofa/vaqt bo‘lsa — zarfi makon/zamon (كَمْ مِيلًا، كَمْ سَاعَةً).",
      "Harfi jor bilan kelsa — majrur (بِكَمِ اشْتَرَيْتَ؟).",
    ],
    examples: [
      {
        arabic: 'كَمْ كِتَابًا قَرَأْتَ؟',
        uzbek: 'Qancha kitob o‘qiding?',
        tarkib: [
          { arabic: 'كَمْ', role: 'Maf’ul', arabicRole: 'مَفْعُولٌ بِهِ مُقَدَّمٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ نَصْبٍ', meaning: 'qancha' },
          { arabic: 'كِتَابًا', role: 'Tamyiz', arabicRole: 'تَمْيِيزُ كَمْ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'kitob' },
          { arabic: 'قَرَأْتَ', role: 'Moziy fe’l', arabicRole: 'فِعْلٌ مَاضٍ مَبْنِيٌّ عَلَى السُّكُونِ، وَالتَّاءُ فَاعِلٌ', meaning: 'o‘qiding' },
        ],
      },
      {
        arabic: 'بِكَمِ اشْتَرَيْتَ؟',
        uzbek: 'Qanchaga sotib olding?',
        tarkib: [
          { arabic: 'بِكَمِ', role: 'Jor-majrur', arabicRole: 'جَارٌّ وَمَجْرُورٌ مَبْنِيٌّ فِي مَحَلِّ جَرٍّ مُتَعَلِّقٌ بِاشْتَرَيْتَ', meaning: 'qanchaga' },
          { arabic: 'اشْتَرَيْتَ', role: 'Moziy fe’l', arabicRole: 'فِعْلٌ مَاضٍ مَبْنِيٌّ عَلَى السُّكُونِ، وَالتَّاءُ فَاعِلٌ', meaning: 'sotib olding' },
        ],
      },
    ],
    quiz: [
      {
        question: "«كَمْ طَالِبًا حَضَرَ؟» da «كَمْ» nima bo‘ladi?",
        options: ['Mubtado', 'Maf’ul', 'Majrur'],
        correctIndex: 0,
        explanation: "Keyin lozim fe’l (حَضَرَ) kelgani uchun كَمْ mubtado bo‘ladi.",
      },
    ],
  },
  {
    id: 'me-47',
    number: 47,
    title: "Mustaqil dars (46-darsni takrorlash)",
    group: 'advanced',
    pageStart: 82,
    pageEnd: 82,
    isIndependent: true,
    summary: "كَمْ ning barcha 8 holatini mustaqil misollar bilan mustahkamlash darsi.",
    rules: ["Har bir holat uchun bittadan jumla tuzib tarkib qiling."],
    examples: [],
    quiz: [],
  },
  {
    id: 'me-48',
    number: 48,
    title: "Mavsula (الَّذِي، الَّتِي، مَا، مَنْ) va af’oli noqisada tartib",
    group: 'advanced',
    pageStart: 83,
    pageEnd: 85,
    summary:
      "Bog‘lovchi ismi mavsulalar va ularning silasi hamda af’oli noqisaning xabari ismidan oldin kelishi.",
    rules: [
      "Umumiy mavsula: مَا (barcha narsaga). Xususiy mavsula: الَّذِي (oqil, jins/sonli) va مَنْ (oqil).",
      "Mavsuladan keyingi jumla «sila» deyiladi va tarjimada «-gan» qo‘shimchasi beriladi.",
      "Af’oli noqisaning xabari jor-majrur yoki zarf bo‘lsa ismidan oldin keladi (لَيْسَ لَهُ زَوْجَةٌ).",
    ],
    examples: [
      {
        arabic: 'أَنَا الَّذِي أُعَلِّمُ هٰذَا التِّلْمِيذَ',
        uzbek: 'Men bu o‘quvchiga ta’lim beradigan kishiman.',
        tarkib: [
          { arabic: 'أَنَا', role: 'Mubtado', arabicRole: 'مُبْتَدَأٌ ضَمِيرٌ مُنْفَصِلٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ', meaning: 'men' },
          { arabic: 'الَّذِي', role: 'Mavsula (xabar)', arabicRole: 'اسْمٌ مَوْصُولٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ خَبَرٌ', meaning: '-digan kishi' },
          { arabic: 'أُعَلِّمُ هٰذَا التِّلْمِيذَ', role: 'Sila', arabicRole: 'جُمْلَةُ صِلَةِ الْمَوْصُولِ لَا مَحَلَّ لَهَا مِنَ الْإِعْرَابِ', meaning: 'bu o‘quvchiga ta’lim beraman' },
        ],
      },
    ],
    tables: [
      {
        title: "الَّذِي — mavsula shakllari",
        rows: [
          { label: 'Mufrad', arabic: 'الَّذِي (muz.) / الَّتِي (muan.)', meaning: '-gan (birlik)' },
          { label: 'Tasniya', arabic: 'اللَّذَانِ (muz.) / اللَّتَانِ (muan.)', meaning: '-gan (ikkilik)' },
          { label: 'Jam', arabic: 'الَّذِينَ (muz.) / اللَّوَاتِي (muan.)', meaning: '-gan (ko‘plik)' },
        ],
      },
    ],
    quiz: [
      {
        question: "Mavsuladan keyin kelgan jumla nima deb ataladi?",
        options: ['Sila', 'Badal', 'Tamyiz'],
        correctIndex: 0,
        explanation: "Mavsula bilan birga keladigan jumla «sila» deyiladi.",
      },
    ],
  },
  {
    id: 'me-49',
    number: 49,
    title: "Mubtado-xabarning silaga aylanishi",
    group: 'advanced',
    pageStart: 86,
    pageEnd: 86,
    summary:
      "مَا mavsulasining silasi faqat fe’liy jumla emas, balki mubtado va xabar jumlasi ham bo‘lishi mumkin.",
    rules: [
      "«مِنَ الْحَيَوَانَاتِ مَا هُوَ أَهْلِيٌّ» — bu yerda هُوَ أَهْلِيٌّ jumlasi مَا ga sila.",
    ],
    examples: [
      {
        arabic: 'مِنَ الْحَيَوَانَاتِ مَا هُوَ أَهْلِيٌّ',
        uzbek: 'Hayvonlardan xonakisi bor.',
        tarkib: [
          { arabic: 'مِنَ الْحَيَوَانَاتِ', role: 'Xabari muqaddam', arabicRole: 'جَارٌّ وَمَجْرُورٌ مُتَعَلِّقٌ بِخَبَرٍ مُقَدَّمٍ مَحْذُوفٍ', meaning: 'hayvonlardan' },
          { arabic: 'مَا', role: 'Mavsula (mubtadoi muaxxar)', arabicRole: 'اسْمٌ مَوْصُولٌ مَبْنِيٌّ عَلَى السُّكُونِ فِي مَحَلِّ رَفْعٍ مُبْتَدَأٌ مُؤَخَّرٌ', meaning: 'shundayi borki' },
          { arabic: 'هُوَ أَهْلِيٌّ', role: 'Mubtado-xabar (sila)', arabicRole: 'مُبْتَدَأٌ وَخَبَرٌ (جُمْلَةُ صِلَةِ الْمَوْصُولِ لَا مَحَلَّ لَهَا)', meaning: 'u xonaki' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 'me-50',
    number: 50,
    title: "Murakkab mavsula-sila jumlalarini tarkib qilish",
    group: 'advanced',
    pageStart: 86,
    pageEnd: 87,
    summary:
      "Bir jumla ichida ikki mavsula (الَّتِي va مَا) kelganda bosqichma-bosqich tarkib qilish usuli.",
    rules: [
      "Avval bosh mubtadoni va unga sifat bo‘lgan birinchi mavsula-silani ajrating, so‘ng xabardagi ikkinchi mavsula-silani tahlil qiling.",
    ],
    examples: [
      {
        arabic: 'الْفَوَاكِهُ الَّتِي تُؤْكَلُ مِنْهَا مَا هُوَ حُلْوٌ كَالتُّفَّاحِ وَ الْعِنَبِ',
        uzbek: 'Yeyiladigan ho‘l mevalardan olma va uzumga o‘xshagan shirini bor.',
        tarkib: [
          { arabic: 'الْفَوَاكِهُ', role: 'Mavsuf (mubtado)', arabicRole: 'مَوْصُوفٌ مُبْتَدَأٌ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'mevalar' },
          { arabic: 'الَّتِي تُؤْكَلُ', role: 'Mavsula + sila (sifat)', arabicRole: 'اسْمٌ مَوْصُولٌ وَصِلَتُهُ فِي مَحَلِّ رَفْعٍ صِفَةٌ', meaning: 'yeyiladigan' },
          { arabic: 'مِنْهَا', role: 'Xabari muqaddam', arabicRole: 'جَارٌّ وَمَجْرُورٌ مُتَعَلِّقٌ بِخَبَرٍ مُقَدَّمٍ مَحْذُوفٍ', meaning: 'ulardan' },
          { arabic: 'مَا هُوَ حُلْوٌ', role: 'Mavsula + sila (mubtadoi muaxxar)', arabicRole: 'اسْمٌ مَوْصُولٌ وَصِلَتُهُ فِي مَحَلِّ رَفْعٍ مُبْتَدَأٌ مُؤَخَّرٌ', meaning: 'shirini' },
        ],
      },
    ],
    quiz: [],
  },
  {
    id: 'me-51',
    number: 51,
    title: "Af’oli shuru’ va «إِذَنْ» ning 3 holati",
    group: 'advanced',
    pageStart: 87,
    pageEnd: 90,
    summary:
      "Ish-harakat boshlanganini bildiruvchi fe’llar (أَخَذَ، جَعَلَ، شَرَعَ، طَفِقَ) va إِذَنْ («unday bo‘lsa / demak») harfining amali.",
    rules: [
      "Af’oli shuru’ xabari doimo muzore’ fe’li bo‘ladi: أَخَذَ يَقْرَأُ — o‘qiy boshladi.",
      "إِذَنْ jumla boshida kelsa muzore’ni nasb qiladi (إِذَنْ أُكْرِمَكَ).",
      "Jumla o‘rtasida kelsa nasb qilmaydi (أَنَا إِذَنْ أُكْرِمُكَ) yoki ismdan oldin keladi.",
    ],
    examples: [
      {
        arabic: 'أَخَذَ يَقْرَأُ',
        uzbek: 'O‘qiy boshladi.',
        tarkib: [
          { arabic: 'أَخَذَ', role: 'Af’oli shuru’ (هُوَ ismi)', arabicRole: 'فِعْلٌ مَاضٍ مِنْ أَفْعَالِ الشُّرُوعِ، وَاسْمُهُ مُسْتَتِرٌ تَقْدِيرُهُ هُوَ', meaning: 'boshladi' },
          { arabic: 'يَقْرَأُ', role: 'Muzore’ fe’l (xabar)', arabicRole: 'فِعْلٌ مُضَارِعٌ مَرْفُوعٌ، وَالْجُمْلَةُ فِي مَحَلِّ نَصْبٍ خَبَرُ أَخَذَ', meaning: 'o‘qiy' },
        ],
      },
      {
        arabic: 'إِذَنْ أُكْرِمَكَ',
        uzbek: 'Unday bo‘lsa, seni mehmon qilaman.',
        tarkib: [
          { arabic: 'إِذَنْ', role: 'Harfi ijob (nosiba)', arabicRole: 'حَرْفُ جَوَابٍ وَجَزَاءٍ وَنَصْبٍ مَبْنِيٌّ عَلَى السُّكُونِ', meaning: 'unday bo‘lsa' },
          { arabic: 'أُكْرِمَ', role: 'Mansub muzore’', arabicRole: 'فِعْلٌ مُضَارِعٌ مَنْصُوبٌ بِإِذَنْ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'hurmat qilaman' },
          { arabic: 'كَ', role: 'Maf’ul zamir', arabicRole: 'ضَمِيرٌ مُتَّصِلٌ مَبْنِيٌّ عَلَى الْفَتْحِ فِي مَحَلِّ نَصْبٍ مَفْعُولٌ بِهِ', meaning: 'seni' },
        ],
      },
    ],
    quiz: [
      {
        question: "Af’oli shuru’ ning xabari qanday shaklda keladi?",
        options: ['Moziy fe’l', 'Doimo muzore’ fe’li', 'Majrur ism'],
        correctIndex: 1,
        explanation: "أَخَذَ يَقْرَأُ kabi af’oli shuru’ xabari doimo muzore’ fe’li bo‘ladi.",
      },
    ],
  },
  {
    id: 'me-52',
    number: 52,
    title: "«أَيُّ», «إِنَّ» va sheriklari hamda holga xulosa",
    group: 'advanced',
    pageStart: 90,
    pageEnd: 93,
    summary:
      "Kitobning yakunlovchi darsi: أَيُّ ning 3 holati, hurufi mushabbahati bil-fe’l (إِنَّ va sheriklari) va vovi holiya bilan keluvchi jumlai ismiya holi.",
    rules: [
      "Hurufi mushabbahati bil-fe’l: إِنَّ، أَنَّ، كَأَنَّ، لَيْتَ، لَعَلَّ — mubtadoni nasb («ismi»), xabarni rof («xabari») qiladi (كَانَ ning teskarisi).",
      "إِنَّ jumla boshida, أَنَّ esa jumla o‘rtasida keladi.",
      "Holning 4 ko‘rinishi: 1) mufrad nakra mansub (رَائِقًا), 2) jumlai fe’liya (يَلْعَبُ), 3) izofali ma’rifa (وَحْدِي), 4) vovi holiya bilan jumlai ismiya (وَ فِي فَمِهِ قِطْعَةُ لَحْمٍ).",
    ],
    examples: [
      {
        arabic: 'إِنَّ زَيْدًا عَالِمٌ',
        uzbek: 'Albatta, Zayd olimdir.',
        tarkib: [
          { arabic: 'إِنَّ', role: 'Hurufi mushabbahati bil-fe’l', arabicRole: 'حَرْفُ تَوْكِيدٍ وَنَصْبٍ (مِنَ الْحُرُوفِ الْمُشَبَّهَةِ بِالْفِعْلِ)', meaning: 'albatta' },
          { arabic: 'زَيْدًا', role: 'إِنَّ ning ismi (mansub)', arabicRole: 'اسْمُ إِنَّ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'Zayd' },
          { arabic: 'عَالِمٌ', role: 'إِنَّ ning xabari (marfu’)', arabicRole: 'خَبَرُ إِنَّ مَرْفُوعٌ وَعَلَامَةُ رَفْعِهِ الضَّمَّةُ', meaning: 'olimdir' },
        ],
      },
      {
        arabic: 'وَ فِي فَمِهِ قِطْعَةُ لَحْمٍ',
        uzbek: 'Og‘zida go‘shtning bir parchasi bo‘lgan holda.',
        tarkib: [
          { arabic: 'وَ', role: 'Vovi holiya', arabicRole: 'الْوَاوُ الْحَالِيَّةُ حَرْفٌ مَبْنِيٌّ عَلَى الْفَتْحِ', meaning: 'holda' },
          { arabic: 'فِي فَمِهِ', role: 'Xabari muqaddam', arabicRole: 'جَارٌّ وَمَجْرُورٌ مُتَعَلِّقٌ بِخَبَرٍ مُقَدَّمٍ مَحْذُوفٍ', meaning: 'og‘zida' },
          { arabic: 'قِطْعَةُ لَحْمٍ', role: 'Mubtadoi muaxxar (izofa)', arabicRole: 'مُبْتَدَأٌ مُؤَخَّرٌ مَرْفُوعٌ وَهُوَ مُضَافٌ، وَمُضَافٌ إِلَيْهِ مَجْرُورٌ', meaning: 'bir parcha go‘sht' },
        ],
      },
    ],
    quiz: [
      {
        question: "«إِنَّ» kirgan jumlada ism va xabarning harakati qanday bo‘ladi?",
        options: [
          "Ismi rof, xabari nasb",
          "Ismi nasb, xabari rof",
          "Ikkisi ham majrur",
        ],
        correctIndex: 1,
        explanation: "إِنَّ va sheriklari ismini nasb (mansub), xabarini rof (marfu’) qiladi.",
      },
      {
        question: "Jumlai ismiya hol bo‘lib kelganda oldida nima bo‘lishi shart?",
        options: ['Harfi jor', 'Vovi holiya (وَ)', 'Harfi istifhom'],
        correctIndex: 1,
        explanation: "Jumlai ismiya hol bo‘lib kelganda uning oldida «vovi holiya» (وَ) keladi.",
      },
    ],
  },
];
