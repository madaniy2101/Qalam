import { CefrLevel, Lesson } from '../types';
import { shuffleArray } from '../utils/arabic';

export interface PlacementQuestion {
  id: string;
  level: CefrLevel;
  prompt: string;
  arabic?: string;
  options: string[];
  correctIndex: number;
  explanationUz: string;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  // ==================== A1 (12 ta) ====================
  {
    id: 'a1-1',
    level: 'A1',
    prompt: 'Bu so‘zning ma’nosi nima?',
    arabic: 'كِتَابٌ',
    options: ['Qalam', 'Kitob', 'Uy', 'Suv'],
    correctIndex: 1,
    explanationUz: 'كِتَابٌ — «kitob» degani (ildizi ك ت ب).',
  },
  {
    id: 'a1-2',
    level: 'A1',
    prompt: '«Rahmat» so‘zi arabcha qanday aytiladi?',
    options: ['عَفْوًا', 'مَرْحَبًا', 'شُكْرًا', 'نَعَمْ'],
    correctIndex: 2,
    explanationUz: 'شُكْرًا — «rahmat, tashakkur» degani.',
  },
  {
    id: 'a1-3',
    level: 'A1',
    prompt: '«مَاءٌ» so‘zining tarjimasini toping:',
    arabic: 'مَاءٌ',
    options: ['Non', 'Suv', 'Sut', 'Choy'],
    correctIndex: 1,
    explanationUz: 'مَاءٌ — «suv» degani.',
  },
  {
    id: 'a1-4',
    level: 'A1',
    prompt: '«Mening ismim Ali» gapi arabcha qaysi?',
    options: ['أَنَا مِنْ مِصْرَ', 'اِسْمِي عَلِيٌّ', 'أَيْنَ عَلِيٌّ؟', 'هٰذَا أَخِي'],
    correctIndex: 1,
    explanationUz: 'اِسْمِي — «mening ismim», ya’ni اِسْمِي عَلِيٌّ.',
  },
  {
    id: 'a1-5',
    level: 'A1',
    prompt: '«بَيْتٌ» so‘zi nimani anglatadi?',
    arabic: 'بَيْتٌ',
    options: ['Maktab', 'Bozor', 'Uy', 'Masjid'],
    correctIndex: 2,
    explanationUz: 'بَيْتٌ — «uy, xonadon» degani (ko‘pligi بُيُوتٌ).',
  },
  {
    id: 'a1-6',
    level: 'A1',
    prompt: '«Xayrli tong» iborasi qaysi?',
    options: ['مَسَاءُ الْخَيْرِ', 'صَبَاحُ الْخَيْرِ', 'تُصْبِحُ عَلَى خَيْرٍ', 'إِلَى اللِّقَاءِ'],
    correctIndex: 1,
    explanationUz: 'صَبَاحُ الْخَيْرِ — «xayrli tong». Javobi: صَبَاحُ النُّورِ.',
  },
  {
    id: 'a1-7',
    level: 'A1',
    prompt: '«خَمْسَةٌ» necha raqamini bildiradi?',
    arabic: 'خَمْسَةٌ',
    options: ['3', '4', '5', '6'],
    correctIndex: 2,
    explanationUz: 'خَمْسَةٌ — «besh» (5) raqami.',
  },
  {
    id: 'a1-8',
    level: 'A1',
    prompt: '«U (ayol kishi)» olmoshi arabcha qaysi?',
    options: ['هُوَ', 'هِيَ', 'أَنْتَ', 'نَحْنُ'],
    correctIndex: 1,
    explanationUz: 'هِيَ — muannas (ayol jinsi) III shaxs olmoshi.',
  },
  {
    id: 'a1-9',
    level: 'A1',
    prompt: '«شَمْسٌ» so‘zining ma’nosi nima?',
    arabic: 'شَمْسٌ',
    options: ['Oy', 'Yulduz', 'Quyosh', 'Bulut'],
    correctIndex: 2,
    explanationUz: 'شَمْسٌ — «quyosh» degani (ko‘pincha muannas sanaladi).',
  },
  {
    id: 'a1-10',
    level: 'A1',
    prompt: '«هٰذَا قَلَمٌ جَدِيدٌ» gapining ma’nosi qaysi?',
    arabic: 'هٰذَا قَلَمٌ جَدِيدٌ',
    options: [
      'Bu eski daftar',
      'Bu yangi qalam',
      'Bu katta kitob',
      'U chiroyli stol',
    ],
    correctIndex: 1,
    explanationUz: 'هٰذَا (bu) + قَلَمٌ (qalam) + جَدِيدٌ (yangi).',
  },
  {
    id: 'a1-11',
    level: 'A1',
    prompt: '«Ota» so‘zining arabchasi qaysi?',
    options: ['أُمٌّ', 'أَخٌ', 'أَبٌ', 'اِبْنٌ'],
    correctIndex: 2,
    explanationUz: 'أَبٌ — «ota», أُمٌّ — «ona», أَخٌ — «aka/uka».',
  },
  {
    id: 'a1-12',
    level: 'A1',
    prompt: '«كَبِيرٌ» sifatining zidi (antonimi) qaysi?',
    arabic: 'كَبِيرٌ',
    options: ['طَوِيلٌ', 'صَغِيرٌ', 'قَرِيبٌ', 'سَرِيعٌ'],
    correctIndex: 1,
    explanationUz: 'كَبِيرٌ (katta) ↔ صَغِيرٌ (kichik).',
  },

  // ==================== A2 (12 ta) ====================
  {
    id: 'a2-1',
    level: 'A2',
    prompt: 'Bu gapni to‘g‘ri tarjima qiling:',
    arabic: 'أَذْهَبُ إِلَى الْمَدْرَسَةِ صَبَاحًا.',
    options: [
      'Men kechqurun uydaman.',
      'Ertalab maktabga boraman.',
      'Maktab juda katta.',
      'Kechasi kitob o‘qiyman.',
    ],
    correctIndex: 1,
    explanationUz: 'أَذْهَبُ (boraman) + إِلَى الْمَدْرَسَةِ (maktabga) + صَبَاحًا (ertalab).',
  },
  {
    id: 'a2-2',
    level: 'A2',
    prompt: '«Men kecha do‘stimni ko‘rdim» gapining to‘g‘ri shakli qaysi?',
    options: [
      'رَأَيْتُ صَدِيقِي أَمْسِ',
      'أَرَى صَدِيقِي غَدًا',
      'سَأَذْهَبُ مَعَ صَدِيقِي',
      'صَدِيقِي فِي الْبَيْتِ',
    ],
    correctIndex: 0,
    explanationUz: 'O‘tgan zamon: رَأَيْتُ (ko‘rdim) + أَمْسِ (kecha).',
  },
  {
    id: 'a2-3',
    level: 'A2',
    prompt: '«كَمِ السَّاعَةُ؟» savoli nimani so‘raydi?',
    arabic: 'كَمِ السَّاعَةُ؟',
    options: ['Narxi qancha?', 'Soat necha?', 'Qayerga ketyapsiz?', 'Necha yoshdasiz?'],
    correctIndex: 1,
    explanationUz: 'كَمِ السَّاعَةُ؟ — «Soat necha bo‘ldi?» degan savol.',
  },
  {
    id: 'a2-4',
    level: 'A2',
    prompt: '«طَالِبٌ» (talaba) so‘zining ko‘pligi qaysi?',
    arabic: 'طَالِبٌ',
    options: ['طَلَبَاتٌ', 'طُلَّابٌ', 'مَطْلَبٌ', 'مَطْلُوبٌ'],
    correctIndex: 1,
    explanationUz: 'طَالِبٌ so‘zining siniq ko‘pligi طُلَّابٌ (yoki طَلَبَةٌ).',
  },
  {
    id: 'a2-5',
    level: 'A2',
    prompt: 'Bo‘sh joyga mos ko‘makchini qo‘ying:',
    arabic: 'الْقَلَمُ ___ الطَّاوِلَةِ.',
    options: ['إِلَى', 'مِنْ', 'عَلَى', 'عَنْ'],
    correctIndex: 2,
    explanationUz: 'عَلَى الطَّاوِلَةِ — «stolning ustida».',
  },
  {
    id: 'a2-6',
    level: 'A2',
    prompt: '«يَكْتُبُونَ» fe’li qaysi shaxs va sonda?',
    arabic: 'يَكْتُبُونَ',
    options: [
      'Men yozaman',
      'Sen yozasan',
      'Ular (erkaklar) yozadilar',
      'Biz yozamiz',
    ],
    correctIndex: 2,
    explanationUz: 'يَـ...ـونَ — III shaxs ko‘plik (هُمْ يَكْتُبُونَ).',
  },
  {
    id: 'a2-7',
    level: 'A2',
    prompt: 'Bu gapning ma’nosi nima?',
    arabic: 'أَنَا مَرِيضٌ الْيَوْمَ.',
    options: ['Bugun xursandman', 'Bugun charchadim', 'Bugun kasalman', 'Bugun bandman'],
    correctIndex: 2,
    explanationUz: 'مَرِيضٌ — «kasal, bemor» degani.',
  },
  {
    id: 'a2-8',
    level: 'A2',
    prompt: '«أُحِبُّ أَنْ أَتَعَلَّمَ الْعَرَبِيَّةَ» gapining ma’nosi:',
    arabic: 'أُحِبُّ أَنْ أَتَعَلَّمَ الْعَرَبِيَّةَ',
    options: [
      'Arab tilini o‘rgatishni xohlayman',
      'Arab tilini o‘rganishni yaxshi ko‘raman',
      'Arab tili juda qiyin',
      'Men arab tilini bilmayman',
    ],
    correctIndex: 1,
    explanationUz: 'أَتَعَلَّمُ — «o‘rganaman», أُعَلِّمُ — «o‘rgataman».',
  },
  {
    id: 'a2-9',
    level: 'A2',
    prompt: '«لَمْ» yuklamasidan keyin fe’l qanday keladi?',
    arabic: 'لَمْ ___ أَحْمَدُ أَمْسِ.',
    options: ['يَحْضُرُ', 'يَحْضُرَ', 'يَحْضُرْ', 'حَضَرَ'],
    correctIndex: 2,
    explanationUz: 'لَمْ — jazm qiluvchi harf: muzori’ fe’l oxiri sukunli bo‘ladi (لَمْ يَحْضُرْ).',
  },
  {
    id: 'a2-10',
    level: 'A2',
    prompt: '«مَكْتَبَةٌ» so‘zining ma’nosi qaysi?',
    arabic: 'مَكْتَبَةٌ',
    options: ['Oshxona', 'Kutubxona', 'Mehmonxona', 'Shifoxona'],
    correctIndex: 1,
    explanationUz: 'مَكْتَبَةٌ — «kutubxona» yoki «kitob do‘koni».',
  },
  {
    id: 'a2-11',
    level: 'A2',
    prompt: '«غَدًا» so‘zi qaysi zamonni bildiradi?',
    arabic: 'غَدًا',
    options: ['Kecha', 'Bugun', 'Ertaga', 'Hozir'],
    correctIndex: 2,
    explanationUz: 'أَمْسِ (kecha), الْيَوْمَ (bugun), غَدًا (ertaga).',
  },
  {
    id: 'a2-12',
    level: 'A2',
    prompt: '«هٰذَانِ» ko‘rsatish olmoshi qachon ishlatiladi?',
    options: [
      'Birlik muannasda',
      'Ikkilik muzakkarda',
      'Ko‘plik jinsida',
      'Uzoq narsa uchun',
    ],
    correctIndex: 1,
    explanationUz: 'هٰذَانِ — yaqindagi ikkita muzakkar (erkak jinsi) uchun ishlatiladi.',
  },

  // ==================== B1 (12 ta) ====================
  {
    id: 'b1-1',
    level: 'B1',
    prompt: '«عَلَى الرَّغْمِ مِنْ» iborasi qanday ma’noni bildiradi?',
    options: ['Shuning uchun', 'Qaramay, -sa ham', 'Bundan oldin', 'Masalan'],
    correctIndex: 1,
    explanationUz: 'عَلَى الرَّغْمِ مِنْ — «…ga qaramay» degan ziddiyat bog‘lovchisidir.',
  },
  {
    id: 'b1-2',
    level: 'B1',
    prompt: '«اِسْتَفَادَ» (X bob) fe’li odatda qaysi harf bilan keladi?',
    arabic: 'اِسْتَفَادَ الطَّالِبُ ___ الدَّرْسِ.',
    options: ['إِلَى', 'عَلَى', 'مِنْ', 'عَنْ'],
    correctIndex: 2,
    explanationUz: 'اِسْتَفَادَ مِنْ — «…dan foydalandi / manfaat oldi» degan ma’noni beradi.',
  },
  {
    id: 'b1-3',
    level: 'B1',
    prompt: '«عَلَّمَ» fe’li qaysi bobga kiradi?',
    arabic: 'عَلَّمَ - يُعَلِّمُ',
    options: ['I bob', 'II bob (فَعَّلَ)', 'IV bob (أَفْعَلَ)', 'X bob (اِسْتَفْعَلَ)'],
    correctIndex: 1,
    explanationUz: 'O‘zak o‘rta harfi tashdidli bo‘lsa — II bob (فَعَّلَ — يُفَعِّلُ).',
  },
  {
    id: 'b1-4',
    level: 'B1',
    prompt: '«إِنَّ» kirgan gapda mubtado (ism) qanday holatda bo‘ladi?',
    arabic: 'إِنَّ ___ نَافِعٌ.',
    options: ['الْعِلْمُ', 'الْعِلْمَ', 'الْعِلْمِ', 'الْعِلْمْ'],
    correctIndex: 1,
    explanationUz: 'إِنَّ ismini nasb (fatha) qiladi, xabarini raf (zamma) qiladi.',
  },
  {
    id: 'b1-5',
    level: 'B1',
    prompt: '«يَتِمُّ» fe’li bilan yasalgan quyidagi iboraning ma’nosi nima?',
    arabic: 'تَمَّ تَوْقِيعُ الِاتِّفَاقِيَّةِ',
    options: [
      'Shartnoma bekor qilindi',
      'Shartnoma imzolandi',
      'Shartnoma kechiktirildi',
      'Shartnoma qidirilmoqda',
    ],
    correctIndex: 1,
    explanationUz: 'تَمَّ + masdar zamonaviy arab tilida majhul (passiv) ma’no beradi.',
  },
  {
    id: 'b1-6',
    level: 'B1',
    prompt: '«مُتَخَصِّصٌ» so‘zining aniq ma’nosi qaysi?',
    arabic: 'مُتَخَصِّصٌ',
    options: ['Sayohatchi', 'Mutaxassis', 'Tarjimon', 'Xaridor'],
    correctIndex: 1,
    explanationUz: 'مُتَخَصِّصٌ — biror soha bo‘yicha «mutaxassis, ixtisoslashgan kishi».',
  },
  {
    id: 'b1-7',
    level: 'B1',
    prompt: '«لِأَنَّ» bog‘lovchisi nimani bildiradi?',
    options: ['Chunki / sababi', 'Lekin / ammo', 'Yoki', 'Agar'],
    correctIndex: 0,
    explanationUz: 'لِأَنَّ — sababni ko‘rsatish uchun ishlatiladi («chunki»).',
  },
  {
    id: 'b1-8',
    level: 'B1',
    prompt: 'Qaysi so‘z «مُعَامَلَةٌ»ning ko‘pligi?',
    arabic: 'مُعَامَلَةٌ',
    options: ['مُعَامِلٌ', 'مُعَامَلَاتٌ', 'عُمَّالٌ', 'مَعَالِمُ'],
    correctIndex: 1,
    explanationUz: 'مُعَامَلَةٌ — to‘g‘ri muannas ko‘pligi مُعَامَلَاتٌ (muomalalar).',
  },
  {
    id: 'b1-9',
    level: 'B1',
    prompt: '«فَتَحَ» fe’lining majhul (o‘tgan zamon) shakli qaysi?',
    arabic: 'فَتَحَ',
    options: ['فَتِحَ', 'فُتِحَ', 'يُفْتَحُ', 'فَاتِحٌ'],
    correctIndex: 1,
    explanationUz: 'O‘tgan zamon majhul: birinchi harf zammali, oxiridan oldingisi kasrali — فُتِحَ.',
  },
  {
    id: 'b1-10',
    level: 'B1',
    prompt: '«لَوْ» shart yuklamasining ma’nosi nima?',
    arabic: 'لَوْ اجْتَهَدْتَ لَنَجَحْتَ.',
    options: [
      'Qachonki harakat qilsang',
      'Agar harakat qilganingda edi, muvaffaq bo‘larding',
      'Harakat qilmasang ham',
      'Harakat qilganingdan keyin',
    ],
    correctIndex: 1,
    explanationUz: 'لَوْ — amalga oshmagan shartni bildiradi («agar … bo‘lganda edi»).',
  },
  {
    id: 'b1-11',
    level: 'B1',
    prompt: '«أَصْبَحَ» fe’li gapda qanday ishlaydi?',
    arabic: 'أَصْبَحَ الْجَوُّ بَارِدًا.',
    options: [
      'Ikkisini ham raf qiladi',
      'Ismini raf, xabarini nasb qiladi',
      'Ismini nasb, xabarini raf qiladi',
      'Ikkisini ham jar qiladi',
    ],
    correctIndex: 1,
    explanationUz: 'أَصْبَحَ — كَانَ ning opa-singillaridan: ismi raf (الْجَوُّ), xabari nasb (بَارِدًا).',
  },
  {
    id: 'b1-12',
    level: 'B1',
    prompt: '«بِالْإِضَافَةِ إِلَى» iborasi nimani bildiradi?',
    options: [
      'Bunga qarama-qarshi',
      'Bundan tashqari, qo‘shimcha ravishda',
      'Xulosa qilib aytganda',
      'Faqat shu sababli',
    ],
    correctIndex: 1,
    explanationUz: 'بِالْإِضَافَةِ إِلَى — fikr qo‘shish uchun ishlatiladi («…dan tashqari»).',
  },

  // ==================== B2 (12 ta) ====================
  {
    id: 'b2-1',
    level: 'B2',
    prompt: 'Bu so‘zning eng aniq tarjimasi qaysi?',
    arabic: 'حُجَّةٌ دَامِغَةٌ',
    options: [
      'Shubhali xabar',
      'Rad etib bo‘lmaydigan dalil',
      'Qisqa hikoya',
      'Eski odat',
    ],
    correctIndex: 1,
    explanationUz: 'حُجَّةٌ دَامِغَةٌ — «qat’iy, inkor etib bo‘lmaydigan dalil».',
  },
  {
    id: 'b2-2',
    level: 'B2',
    prompt: '«مَوْضُوعِيَّةٌ» tushunchasi nimani anglatadi?',
    options: ['Shoshqaloqlik', 'Xolislik (obyektivlik)', 'Saxiylik', 'Kamtarlik'],
    correctIndex: 1,
    explanationUz: 'مَوْضُوعِيَّةٌ — ilmiy va tanqidiy xolislik, tarafkashliksiz qarash.',
  },
  {
    id: 'b2-3',
    level: 'B2',
    prompt: '«تَضَخُّمٌ مَالِيٌّ» iqtisodiy atamasining ma’nosi nima?',
    arabic: 'تَضَخُّمٌ مَالِيٌّ',
    options: ['Soliq imtiyozi', 'Inflyatsiya', 'Kredit shartnomasi', 'Eksport'],
    correctIndex: 1,
    explanationUz: 'تَضَخُّمٌ مَالِيٌّ — narxlarning oshishi va pul qadrsizlanishi (inflyatsiya).',
  },
  {
    id: 'b2-4',
    level: 'B2',
    prompt: '«تَكَافُلٌ اجْتِمَاعِيٌّ» iborasi nimani bildiradi?',
    arabic: 'تَكَافُلٌ اجْتِمَاعِيٌّ',
    options: [
      'Ijtimoiy birdamlik va o‘zaro kafillik',
      'Siyosiy raqobat',
      'Shaxsiy daromad',
      'Tijoriy shartnoma',
    ],
    correctIndex: 0,
    explanationUz: 'تَكَافُلٌ — o‘zaro yordam, birdamlik va mas’uliyatni bo‘lishish.',
  },
  {
    id: 'b2-5',
    level: 'B2',
    prompt: 'Quyidagi gapda «جَاهِدًا» so‘zi qanday tarkibiy vazifada?',
    arabic: 'يَعْمَلُ الطَّالِبُ جَاهِدًا لِيَنْجَحَ.',
    options: ['Mubtado', 'Hol (الْحَالُ)', 'Muzofun ilayh', 'Na’t (sifat)'],
    correctIndex: 1,
    explanationUz: 'جَاهِدًا — «astoydil harakat qilgan holda» ma’nosidagi hol (mansub).',
  },
  {
    id: 'b2-6',
    level: 'B2',
    prompt: '«بَيْنَمَا» bog‘lovchisi qanday ma’no ifodalaydi?',
    arabic: 'بَيْنَمَا كُنْتُ أَقْرَأُ، رَنَّ الْهَاتِفُ.',
    options: [
      '…shartida',
      '…paytda / …holatda (bir vaqtning o‘zida)',
      '…sababli',
      '…uchun',
    ],
    correctIndex: 1,
    explanationUz: 'بَيْنَمَا — ikki hodisa bir paytda yoki qiyosan yuz berganini bildiradi.',
  },
  {
    id: 'b2-7',
    level: 'B2',
    prompt: '«اِسْتِدَامَةٌ» so‘zi matbuot va iqtisodiyotda nimani anglatadi?',
    arabic: 'تَنْمِيَةٌ مُسْتَدَامَةٌ',
    options: ['Barqaror (davomli) rivojlanish', 'Tezkor pasayish', 'Vaqtinchalik foyda', 'Qattiq cheklov'],
    correctIndex: 0,
    explanationUz: 'مُسْتَدَامٌ / اِسْتِدَامَةٌ — uzoq muddatli barqarorlik (sustainability).',
  },
  {
    id: 'b2-8',
    level: 'B2',
    prompt: '«مِصْدَاقِيَّةُ الْخَبَرِ» birikmasini tarjima qiling:',
    arabic: 'مِصْدَاقِيَّةُ الْخَبَرِ',
    options: ['Xabar uzunligi', 'Xabarning ishonchliligi', 'Xabar sarlavhasi', 'Xabar tarjimasi'],
    correctIndex: 1,
    explanationUz: 'مِصْدَاقِيَّةٌ — ishonchlilik, haqqoniylik darajasi.',
  },
  {
    id: 'b2-9',
    level: 'B2',
    prompt: '«أَعْجَبَنِي أُسْلُوبُ الْكَاتِبِ» gapida fo‘il (ega) qaysi?',
    arabic: 'أَعْجَبَنِي أُسْلُوبُ الْكَاتِبِ',
    options: ['أَعْجَبَ', 'ي (men)', 'أُسْلُوبُ', 'الْكَاتِبِ'],
    correctIndex: 2,
    explanationUz: '«Meni yozuvchining uslubi qoyil qoldirdi»: fo‘il — أُسْلُوبُ (marfu’).',
  },
  {
    id: 'b2-10',
    level: 'B2',
    prompt: '«مَفْهُومٌ» so‘zi qaysi so‘z turkumiga kiradi?',
    arabic: 'مَفْهُومٌ',
    options: ['Ismi fo‘il', 'Ismi maf’ul', 'Ismi makon', 'Sifati mushabbaha'],
    correctIndex: 1,
    explanationUz: 'مَفْعُولٌ vaznidagi so‘z — ismi maf’ul (فَهِمَ dan «tushunilgan narsa / tushuncha»).',
  },
  {
    id: 'b2-11',
    level: 'B2',
    prompt: '«تَحَلَّى بِالصَّبْرِ» iborasi nimani bildiradi?',
    arabic: 'تَحَلَّى بِالصَّبْرِ',
    options: [
      'Sabrni yo‘qotdi',
      'Sabr bilan bezandi (sabrli bo‘ldi)',
      'Boshqalarga sabr o‘rgatdi',
      'Sabr haqida kitob yozdi',
    ],
    correctIndex: 1,
    explanationUz: 'تَحَلَّى بِـ — biror yaxshi sifatga ega bo‘lmoq, bezanmoq.',
  },
  {
    id: 'b2-12',
    level: 'B2',
    prompt: '«تَعَذَّرَ حُضُورُهُ» gapining ma’nosi nima?',
    arabic: 'تَعَذَّرَ حُضُورُهُ بِسَبَبِ السَّفَرِ.',
    options: [
      'Safar sababli uning kelishi imkonsiz bo‘ldi',
      'Safardan keyin darhol keldi',
      'Safarga ketishni xohlamadi',
      'Safarda uchrashishdi',
    ],
    correctIndex: 0,
    explanationUz: 'تَعَذَّرَ — «amalga oshishi imkonsiz yoki uzrli bo‘lmoq».',
  },

  // ==================== C1 (12 ta) ====================
  {
    id: 'c1-1',
    level: 'C1',
    prompt: '«يُعْرَبُ الِاسْمُ الْمَقْصُورُ بِإِعْرَابٍ تَقْدِيرِيٍّ لِـ...» jumlasini to‘ldiring:',
    options: ['لِلتَّنْوِينِ', 'لِلتَّعَذُّرِ', 'لِلْجَزْمِ', 'لِلتَّأْنِيثِ'],
    correctIndex: 1,
    explanationUz: 'Maqsur ism oxiridagi alifda harakat ko‘rinishi imkonsiz (تَعَذُّرٌ) bo‘lgani uchun taqdiriy e’rob qilinadi.',
  },
  {
    id: 'c1-2',
    level: 'C1',
    prompt: 'Mumtoz arab maqolining ma’nosi nima?',
    arabic: 'رُبَّ ضَارَّةٍ نَافِعَةٌ',
    options: [
      'Har bir qiyinchilik tugamaydi',
      'Zarar ko‘ringan ishda ham foyda bo‘lishi mumkin',
      'Vaqt — oltindan qimmat',
      'Ko‘p gapirgan ko‘p xato qiladi',
    ],
    correctIndex: 1,
    explanationUz: 'رُبَّ ضَارَّةٍ نَافِعَةٌ — «Qanchadan-qancha zarar ko‘ringan ishda foyda bordir».',
  },
  {
    id: 'c1-3',
    level: 'C1',
    prompt: 'Balog‘at ilmida «كِنَايَةٌ» (kinoya) nimani bildiradi?',
    options: [
      'So‘zni to‘g‘ridan-to‘g‘ri lug‘aviy ma’nosida ishlatish',
      'Bir ibora bilan uning yashirin/lazimiy ma’nosini nazarda tutish',
      'Bir xil tovushli so‘zlarni takrorlash',
      'Qarama-qarshi ma’noli so‘zlarni yonma-yon qo‘yish',
    ],
    correctIndex: 1,
    explanationUz: 'Kinoya — asl ma’nosini ham tushunish mumkin bo‘lgan holda, ko‘zlangan ma’noni ishora bilan ifodalash.',
  },
  {
    id: 'c1-4',
    level: 'C1',
    prompt: '«لَا سِيَّمَا» iborasi qaysi ma’noda qo‘llaniladi?',
    arabic: 'أُحِبُّ الْعُلُومَ، لَا سِيَّمَا اللُّغَةَ الْعَرَبِيَّةَ.',
    options: ['Jumladan / ayniqsa', 'Umuman emas', 'Aks holda', 'Shundan so‘ng'],
    correctIndex: 0,
    explanationUz: 'لَا سِيَّمَا — biror narsani boshqalaridan alohida ajratib ta’kidlash («ayniqsa»).',
  },
  {
    id: 'c1-5',
    level: 'C1',
    prompt: '«الممنوع من الصرف» (tanvinsiz ism) jar holatida nimani qabul qiladi?',
    arabic: 'مَرَرْتُ بِـ(مَسَاجِدَ).',
    options: ['Kasra bilan jar', 'Fatha bilan jar', 'Alif bilan jar', 'Sukun bilan jar'],
    correctIndex: 1,
    explanationUz: 'Tanvinsiz ism (mamnu’ minas-sarf) al-siz va izofasiz kelsa, jar holatida kasra o‘rniga fatha oladi.',
  },
  {
    id: 'c1-6',
    level: 'C1',
    prompt: '«إِيَّاكَ وَالْكَسَلَ» tarkibidagi «إِيَّاكَ» qaysi uslubga kiradi?',
    arabic: 'إِيَّاكَ وَالْكَسَلَ!',
    options: ['Ig‘ro (undash)', 'Tahzir (ogohlantirish)', 'Istisno', 'Nido'],
    correctIndex: 1,
    explanationUz: 'إِيَّاكَ — «saqlan, ehtiyot bo‘l» ma’nosidagi tahzir uslubidir (mansub).',
  },
  {
    id: 'c1-7',
    level: 'C1',
    prompt: '«اسْتِقْرَاءٌ» ilmiy atamasining ma’nosi nima?',
    arabic: 'مَنْهَجُ الِاسْتِقْرَاءِ',
    options: [
      'Xususiy misollardan umumiy qoida chiqarish (induksiya)',
      'Matnni yodlash',
      'Qisqa xulosa yozish',
      'Taqlid qilish',
    ],
    correctIndex: 0,
    explanationUz: 'اِسْتِقْرَاءٌ — induktiv tadqiqot usuli (juz’iy holatlardan kulliy qoidaga o‘tish).',
  },
  {
    id: 'c1-8',
    level: 'C1',
    prompt: '«قَاطِعُ الْبُرْهَانِ» va «مُتَوَاتِرٌ» tushunchalaridan «مُتَوَاتِرٌ» nimani anglatadi?',
    arabic: 'خَبَرٌ مُتَوَاتِرٌ',
    options: [
      'Yolg‘onligi gumon qilingan xabar',
      'Shubha qilib bo‘lmaydigan darajada ko‘pchilik naql qilgan xabar',
      'Yakka shaxs aytgan xabar',
      'Eskirib qolgan rivoyat',
    ],
    correctIndex: 1,
    explanationUz: 'مُتَوَاتِرٌ — yolg‘onga kelishib olishi imkonsiz ko‘p sanadli naql.',
  },
  {
    id: 'c1-9',
    level: 'C1',
    prompt: '«جِنَاسٌ» badiiy san’ati qanday hosil bo‘ladi?',
    options: [
      'Ikki so‘z shaklan o‘xshash, ammo ma’nosida farq bo‘lsa',
      'Gap oxirida so‘z takrorlanmasa',
      'Ikki zid ma’no birlashsa',
      'Mubolag‘a ishlatilsa',
    ],
    correctIndex: 0,
    explanationUz: 'Jinos — lafzi bir xil yoki yaqin bo‘lib, ma’nosi har xil ikki so‘zni keltirish.',
  },
  {
    id: 'c1-10',
    level: 'C1',
    prompt: '«لَمَّا» yuklamasi o‘tgan zamon fe’li oldida kelsa nima bildiradi?',
    arabic: 'لَمَّا حَضَرَ الْأُسْتَاذُ سَكَتَ الطُّلَّابُ.',
    options: ['Inkor (hali)', 'Zamon bog‘lovchisi (…ganda)', 'Buyruq', 'Savol'],
    correctIndex: 1,
    explanationUz: 'O‘tgan zamon fe’li bilan لَمَّا — «…gan paytda» (hiniya) ma’nosini beradi.',
  },
  {
    id: 'c1-11',
    level: 'C1',
    prompt: '«الِاسْمُ الْمَنْقُوصُ» (masalan: الْقَاضِي) da qaysi holatda harakat ochiq ko‘rinadi?',
    arabic: 'رَأَيْتُ الْقَاضِيَ.',
    options: ['Raf holatida', 'Nasb holatida', 'Jar holatida', 'Hech qachon'],
    correctIndex: 1,
    explanationUz: 'Manqus ismda yengil bo‘lgani uchun faqat nasb holatida fatha ochiq ko‘rinadi.',
  },
  {
    id: 'c1-12',
    level: 'C1',
    prompt: '«تَبَصَّرَ فِي الْعَوَاقِبِ» iborasining ma’nosi nima?',
    arabic: 'تَبَصَّرَ فِي الْعَوَاقِبِ',
    options: [
      'Oqibatlarni chuqur o‘ylab, fahmlab ish qildi',
      'Oqibatlarga e’tibor bermadi',
      'Shoshilinch qaror chiqardi',
      'O‘tmishni unutdi',
    ],
    correctIndex: 0,
    explanationUz: 'تَبَصَّرَ — sinchiklab qaramoq, fahm-farosat bilan o‘ylab ko‘rmoq.',
  },
];

const CEFR_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

function shuffleQuestionOptions(q: PlacementQuestion): PlacementQuestion {
  const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
  const shuffled = shuffleArray(indexed);
  return {
    ...q,
    options: shuffled.map((o) => o.text),
    correctIndex: shuffled.findIndex((o) => o.isCorrect),
  };
}

function buildDynamicVocabQuestion(
  level: CefrLevel,
  allLessons: Lesson[],
  excludeWords: Set<string>,
  uidSuffix: string
): PlacementQuestion | null {
  const levelWords = allLessons
    .filter((l) => l.cefr === level)
    .flatMap((l) => l.words)
    .filter((w) => !excludeWords.has(w.id));

  if (levelWords.length < 4) return null;

  const target = shuffleArray(levelWords)[0];
  excludeWords.add(target.id);

  const sameLevelDistractors = levelWords.filter(
    (w) => w.id !== target.id && w.uzbek.toLowerCase() !== target.uzbek.toLowerCase()
  );
  const distractors = shuffleArray(sameLevelDistractors).slice(0, 3);
  if (distractors.length < 3) return null;

  const askUzToAr = Math.random() < 0.45;
  if (askUzToAr) {
    return shuffleQuestionOptions({
      id: `dyn-${level}-${target.id}-${uidSuffix}`,
      level,
      prompt: `«${target.uzbek}» so‘zining arabcha shakli qaysi?`,
      options: [target.arabic, ...distractors.map((d) => d.arabic)],
      correctIndex: 0,
      explanationUz: `${target.uzbek} — ${target.arabic} (${target.translit}).`,
    });
  }

  return shuffleQuestionOptions({
    id: `dyn-${level}-${target.id}-${uidSuffix}`,
    level,
    prompt: 'Bu arabcha so‘zning ma’nosi nima?',
    arabic: target.arabic,
    options: [target.uzbek, ...distractors.map((d) => d.uzbek)],
    correctIndex: 0,
    explanationUz: `${target.arabic} (${target.translit}) — «${target.uzbek}».`,
  });
}

/**
 * Generates a unique 20-question placement exam (4 questions per CEFR level: A1..C1).
 * Prioritizes curated questions not seen by recent test-takers, mixes in dynamic
 * vocabulary questions from the curriculum, and shuffles all answer options.
 */
export function generateUniquePlacementTest(
  recentQuestionIds: string[],
  allLessons: Lesson[]
): { questions: PlacementQuestion[]; usedCuratedIds: string[] } {
  const recentSet = new Set(recentQuestionIds);
  const chosen: PlacementQuestion[] = [];
  const usedCuratedIds: string[] = [];
  const usedDynamicWordIds = new Set<string>();
  const stamp = Date.now().toString(36);

  for (const lvl of CEFR_LEVELS) {
    const levelBank = PLACEMENT_QUESTIONS.filter((q) => q.level === lvl);
    const unseen = shuffleArray(levelBank.filter((q) => !recentSet.has(q.id)));
    const seen = shuffleArray(levelBank.filter((q) => recentSet.has(q.id)));
    const orderedPool = [...unseen, ...seen];

    const dynQ = buildDynamicVocabQuestion(lvl, allLessons, usedDynamicWordIds, stamp);
    const curatedNeeded = dynQ ? 3 : 4;
    const pickedCurated = orderedPool.slice(0, curatedNeeded).map(shuffleQuestionOptions);

    for (const q of pickedCurated) {
      usedCuratedIds.push(q.id);
    }

    const levelSlice = dynQ ? shuffleArray([...pickedCurated, dynQ]) : pickedCurated;
    chosen.push(...levelSlice);
  }

  return { questions: chosen, usedCuratedIds };
}

export function evaluatePlacementLevel(
  correctByLevel: Record<CefrLevel, number>
): CefrLevel {
  const total = Object.values(correctByLevel).reduce((s, v) => s + v, 0);

  if ((correctByLevel.C1 ?? 0) >= 3 && total >= 16) return 'C1';
  if ((correctByLevel.B2 ?? 0) >= 3 && total >= 12) return 'B2';
  if ((correctByLevel.B1 ?? 0) >= 3 && total >= 8) return 'B1';
  if ((correctByLevel.A2 ?? 0) >= 3 && total >= 5) return 'A2';

  if (total >= 17) return 'C1';
  if (total >= 13) return 'B2';
  if (total >= 9) return 'B1';
  if (total >= 5) return 'A2';
  return 'A1';
}
