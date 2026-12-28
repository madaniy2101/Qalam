import { ReadingPassage } from '../types';

export const EXTRA_READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'read-5',
    order: 5,
    title: 'Restoranda buyurtma',
    level: "Boshlang'ich",
    contextUz: "Taom va ichimlik so'rashga oid jonli dialog. Har bir so'zni bosib tarjimasini ko'ring.",
    lines: [
      {
        speaker: 'النَّادِلُ',
        tokens: [
          { arabic: 'أَهْلًا', translit: 'ahlan', uzbek: 'xush kelibsiz' },
          { arabic: 'وَسَهْلًا،', translit: 'wa sahlan', uzbek: 'marhamat' },
          { arabic: 'مَاذَا', translit: 'mādhā', uzbek: 'nima' },
          { arabic: 'تُرِيدُ', translit: 'turīdu', uzbek: 'xohlaysiz' },
          { arabic: 'أَنْ', translit: 'an', uzbek: '(bog‘lovchi)' },
          { arabic: 'تَطْلُبَ؟', translit: 'taṭluba', uzbek: 'buyurtma qilmoq' },
        ],
        translationUz: 'Xush kelibsiz, nima buyurtma qilmoqchisiz?',
      },
      {
        speaker: 'الضَّيْفُ',
        tokens: [
          { arabic: 'أُرِيدُ', translit: 'urīdu', uzbek: 'xohlayman' },
          { arabic: 'طَبَقَ', translit: 'ṭabaqa', uzbek: 'tarelka / porsiya' },
          { arabic: 'أُرُزٍّ', translit: 'uruzzin', uzbek: 'guruch' },
          { arabic: 'مَعَ', translit: 'maʿa', uzbek: 'bilan' },
          { arabic: 'اللَّحْمِ', translit: 'al-laḥmi', uzbek: "go'sht" },
          { arabic: 'وَالْخُبْزِ.', translit: 'wal-khubzi', uzbek: 'va non' },
        ],
        translationUz: "Go'shtli guruch va non xohlayman.",
      },
      {
        speaker: 'النَّادِلُ',
        tokens: [
          { arabic: 'وَمَاذَا', translit: 'wa mādhā', uzbek: 'va nima' },
          { arabic: 'تَشْرَبُ؟', translit: 'tashrabu', uzbek: 'ichasiz' },
          { arabic: 'عِنْدَنَا', translit: 'ʿindanā', uzbek: 'bizda bor' },
          { arabic: 'شَايٌ', translit: 'shāyun', uzbek: 'choy' },
          { arabic: 'وَقَهْوَةٌ', translit: 'wa qahwatun', uzbek: 'va qahva' },
          { arabic: 'وَمَاءٌ.', translit: 'wa māʾun', uzbek: 'va suv' },
        ],
        translationUz: 'Nima ichasiz? Bizda choy, qahva va suv bor.',
      },
      {
        speaker: 'الضَّيْفُ',
        tokens: [
          { arabic: 'شَايًا', translit: 'shāyan', uzbek: 'choy' },
          { arabic: 'أَخْضَرَ', translit: 'akhḍara', uzbek: "ko'k / yashil" },
          { arabic: 'وَمَاءً', translit: 'wa māʾan', uzbek: 'va suv' },
          { arabic: 'بَارِدًا', translit: 'bāridan', uzbek: 'sovuq' },
          { arabic: 'مِنْ', translit: 'min', uzbek: 'dan' },
          { arabic: 'فَضْلِكَ.', translit: 'faḍlika', uzbek: 'iltimos' },
        ],
        translationUz: "Iltimos, ko'k choy va sovuq suv bering.",
      },
    ],
  },
  {
    id: 'read-6',
    order: 6,
    title: 'Oilam haqida',
    level: "Boshlang'ich",
    contextUz: "Oila a'zolari va ularning kasblari haqida sodda matn.",
    lines: [
      {
        tokens: [
          { arabic: 'عَائِلَتِي', translit: 'ʿāʾilatī', uzbek: 'mening oilam' },
          { arabic: 'تَتَكَوَّنُ', translit: 'tatakawwanu', uzbek: 'tashkil topgan' },
          { arabic: 'مِنْ', translit: 'min', uzbek: 'dan' },
          { arabic: 'خَمْسَةِ', translit: 'khamsati', uzbek: 'besh' },
          { arabic: 'أَشْخَاصٍ.', translit: 'ashkhāṣin', uzbek: 'kishi' },
        ],
        translationUz: 'Mening oilam besh kishidan iborat.',
      },
      {
        tokens: [
          { arabic: 'أَبِي', translit: 'abī', uzbek: 'otam' },
          { arabic: 'مُهَنْدِسٌ', translit: 'muhandisun', uzbek: 'muhandis' },
          { arabic: 'وَأُمِّي', translit: 'wa ummī', uzbek: 'va onam' },
          { arabic: 'طَبِيبَةٌ', translit: 'ṭabībatun', uzbek: 'shifokor (ayol)' },
          { arabic: 'فِي', translit: 'fī', uzbek: 'da' },
          { arabic: 'الْمُسْتَشْفَى.', translit: 'al-mustashfā', uzbek: 'kasalxona' },
        ],
        translationUz: 'Otam muhandis, onam esa kasalxonada shifokor.',
      },
      {
        tokens: [
          { arabic: 'أَخِي', translit: 'akhī', uzbek: 'akam' },
          { arabic: 'الْكَبِيرُ', translit: 'al-kabīru', uzbek: 'katta' },
          { arabic: 'يَدْرُسُ', translit: 'yadrusu', uzbek: "o'qiydi" },
          { arabic: 'اللُّغَةَ', translit: 'al-lughata', uzbek: 'til' },
          { arabic: 'الْعَرَبِيَّةَ', translit: 'al-ʿarabiyyata', uzbek: 'arab' },
          { arabic: 'وَأُخْتِي', translit: 'wa ukhtī', uzbek: 'va singlim' },
          { arabic: 'تَلْمِيذَةٌ.', translit: 'tilmīdhatun', uzbek: "o'quvchi qiz" },
        ],
        translationUz: "Katta akam arab tilini o'qiydi, singlim esa o'quvchi.",
      },
      {
        tokens: [
          { arabic: 'نَجْتَمِعُ', translit: 'najtamiʿu', uzbek: "yig'ilamiz" },
          { arabic: 'كُلَّ', translit: 'kulla', uzbek: 'har' },
          { arabic: 'مَسَاءٍ', translit: 'masāʾin', uzbek: 'kechqurun' },
          { arabic: 'وَنَتَحَدَّثُ', translit: 'wa nataḥaddathu', uzbek: 'va suhbatlashamiz' },
          { arabic: 'بِسَعَادَةٍ.', translit: 'bisaʿādatin', uzbek: 'baxt bilan' },
        ],
        translationUz: "Biz har kechqurun birga yig'ilib quvonch bilan suhbatlashamiz.",
      },
    ],
  },
  {
    id: 'read-7',
    order: 7,
    title: 'Shahar va safar',
    level: "O'rta",
    contextUz: "Samarqand va Toshkent kabi shaharlar haqida safar matni.",
    lines: [
      {
        tokens: [
          { arabic: 'سَافَرْتُ', translit: 'sāfartu', uzbek: 'safar qildim' },
          { arabic: 'أَمْسِ', translit: 'amsi', uzbek: 'kecha' },
          { arabic: 'بِالْقِطَارِ', translit: 'bil-qiṭāri', uzbek: 'poyezd bilan' },
          { arabic: 'السَّرِيعِ', translit: 'as-sarīʿi', uzbek: 'tez' },
          { arabic: 'إِلَى', translit: 'ilā', uzbek: 'ga' },
          { arabic: 'مَدِينَةِ', translit: 'madīnati', uzbek: 'shahar' },
          { arabic: 'سَمَرْقَنْدَ.', translit: 'Samarqanda', uzbek: 'Samarqand' },
        ],
        translationUz: 'Kecha tezyurar poyezd bilan Samarqand shahriga safar qildim.',
      },
      {
        tokens: [
          { arabic: 'هِيَ', translit: 'hiya', uzbek: 'u (shahar)' },
          { arabic: 'مَدِينَةٌ', translit: 'madīnatun', uzbek: 'shahar' },
          { arabic: 'قَدِيمَةٌ', translit: 'qadīmatun', uzbek: 'qadimiy' },
          { arabic: 'تَارِيخُهَا', translit: 'tārīkhuhā', uzbek: 'uning tarixi' },
          { arabic: 'عَظِيمٌ', translit: 'ʿaẓīmun', uzbek: 'buyuk' },
          { arabic: 'وَشَوَارِعُهَا', translit: 'wa shawāriʿuhā', uzbek: "va ko'chalari" },
          { arabic: 'نَظِيفَةٌ.', translit: 'naẓīfatun', uzbek: 'toza' },
        ],
        translationUz: "U tarixi buyuk, ko'chalari toza qadimiy shahar.",
      },
      {
        tokens: [
          { arabic: 'زُرْتُ', translit: 'zurtu', uzbek: 'ziyorat qildim' },
          { arabic: 'الْمَسَاجِدَ', translit: 'al-masājida', uzbek: 'masjidlarni' },
          { arabic: 'وَالْأَسْوَاقَ', translit: 'wal-aswāqa', uzbek: 'va bozorlarni' },
          { arabic: 'وَالْتَقَطْتُ', translit: 'waltaqaṭtu', uzbek: 'va oldim' },
          { arabic: 'صُوَرًا', translit: 'ṣuwaran', uzbek: 'suratlar' },
          { arabic: 'جَمِيلَةً.', translit: 'jamīlatan', uzbek: 'chiroyli' },
        ],
        translationUz: "Masjidlar va bozorlarni ko'rdim hamda chiroyli suratlar oldim.",
      },
    ],
  },
  {
    id: 'read-8',
    order: 8,
    title: 'Til o‘rganish odobi',
    level: "O'rta",
    contextUz: "Arab tilini samarali o'rganish haqida qisqa va foydali matn.",
    lines: [
      {
        tokens: [
          { arabic: 'مَنْ', translit: 'man', uzbek: 'kimki' },
          { arabic: 'أَرَادَ', translit: 'arāda', uzbek: 'xohlasa' },
          { arabic: 'أَنْ', translit: 'an', uzbek: '(bog‘lovchi)' },
          { arabic: 'يَتَعَلَّمَ', translit: 'yataʿallama', uzbek: "o'rganishni" },
          { arabic: 'لُغَةً', translit: 'lughatan', uzbek: 'til' },
          { arabic: 'جَدِيدَةً', translit: 'jadīdatan', uzbek: 'yangi' },
          { arabic: 'فَلْيَصْبِرْ.', translit: 'fal-yaṣbir', uzbek: 'sabr qilsin' },
        ],
        translationUz: "Kimki yangi til o'rganmoqchi bo'lsa, sabr qilsin.",
      },
      {
        tokens: [
          { arabic: 'قَلِيلٌ', translit: 'qalīlun', uzbek: 'ozgina' },
          { arabic: 'دَائِمٌ', translit: 'dāʾimun', uzbek: 'davomli' },
          { arabic: 'خَيْرٌ', translit: 'khayrun', uzbek: 'yaxshiroq' },
          { arabic: 'مِنْ', translit: 'min', uzbek: 'dan' },
          { arabic: 'كَثِيرٍ', translit: 'kathīrin', uzbek: "ko'p" },
          { arabic: 'مُنْقَطِعٍ.', translit: 'munqaṭiʿin', uzbek: 'uzilib qoladigan' },
        ],
        translationUz: "Davomli oz narsa uzilib qoladigan ko'p narsadan yaxshiroqdir.",
      },
      {
        tokens: [
          { arabic: 'اِسْتَمِعْ', translit: 'istamiʿ', uzbek: 'tingla' },
          { arabic: 'وَاقْرَأْ', translit: 'waqraʾ', uzbek: "va o'qi" },
          { arabic: 'وَتَكَلَّمْ', translit: 'wa takallam', uzbek: 'va gapir' },
          { arabic: 'كُلَّ', translit: 'kulla', uzbek: 'har' },
          { arabic: 'يَوْمٍ', translit: 'yawmin', uzbek: 'kun' },
          { arabic: 'وَلَوْ', translit: 'wa law', uzbek: 'hatto' },
          { arabic: 'عَشْرَ', translit: 'ʿashra', uzbek: "o'n" },
          { arabic: 'دَقَائِقَ.', translit: 'daqāʾiqa', uzbek: 'daqiqa' },
        ],
        translationUz: "Hatto kuniga o'n daqiqa bo'lsa ham tinglang, o'qing va gapiring.",
      },
    ],
  },
];
