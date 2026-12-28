export interface QuranicWord {
  id: string;
  arabic: string;
  translit: string;
  uzbek: string;
  root?: string;
  category: string;
  approxFreq: string;
  phraseArabic: string;
  phraseUzbek: string;
}

export const QURANIC_CATEGORIES = [
  'Barchasi',
  'Tavhid va sifatlar',
  'Asosiy fe’llar',
  'Qalb va axloq',
  'Oxirat va hidoyat',
  'Tabiat va inson',
  'Olmosh va bog‘lovchilar',
] as const;

export const QURANIC_WORDS: QuranicWord[] = [
  // Tavhid va sifatlar
  { id: 'q-1', arabic: 'اللَّهُ', translit: 'Alloohu', uzbek: 'Alloh', category: 'Tavhid va sifatlar', approxFreq: '~2699 marta', phraseArabic: 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ', phraseUzbek: 'Mehribon va rahmli Alloh nomi bilan' },
  { id: 'q-2', arabic: 'رَبٌّ', translit: 'rabbun', uzbek: 'Robb, Parvardigor', root: 'ر ب ب', category: 'Tavhid va sifatlar', approxFreq: '~975 marta', phraseArabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', phraseUzbek: 'Olamlarning Robbi Allohga hamd bo‘lsin' },
  { id: 'q-3', arabic: 'رَحْمَةٌ', translit: 'rahmatun', uzbek: 'rahmat, marhamat', root: 'ر ح م', category: 'Tavhid va sifatlar', approxFreq: '~114 marta', phraseArabic: 'وَرَحْمَتِي وَسِعَتْ كُلَّ شَيْءٍ', phraseUzbek: 'Rahmatim hamma narsani qamrab olgan' },
  { id: 'q-4', arabic: 'عَلِيمٌ', translit: "'aliimun", uzbek: 'hamma narsani biluvchi', root: 'ع ل م', category: 'Tavhid va sifatlar', approxFreq: '~157 marta', phraseArabic: 'وَاللَّهُ وَاسِعٌ عَلِيمٌ', phraseUzbek: 'Alloh keng qamrovli, bilguvchidir' },
  { id: 'q-5', arabic: 'حَكِيمٌ', translit: 'hakiimun', uzbek: 'hikmatli, donishmand', root: 'ح ك م', category: 'Tavhid va sifatlar', approxFreq: '~97 marta', phraseArabic: 'وَهُوَ الْعَزِيزُ الْحَكِيمُ', phraseUzbek: 'U qudratli va hikmatlidir' },
  { id: 'q-6', arabic: 'غَفُورٌ', translit: 'ghafuurun', uzbek: 'ko‘p kechiruvchi', root: 'غ ف ر', category: 'Tavhid va sifatlar', approxFreq: '~91 marta', phraseArabic: 'إِنَّ اللَّهَ غَفُورٌ رَحِيمٌ', phraseUzbek: 'Albatta, Alloh mag‘firatli, rahmlidir' },
  { id: 'q-7', arabic: 'سَمِيعٌ', translit: "samii'un", uzbek: 'hamma narsani eshituvchi', root: 'س م ع', category: 'Tavhid va sifatlar', approxFreq: '~45 marta', phraseArabic: 'إِنَّهُ هُوَ السَّمِيعُ الْعَلِيمُ', phraseUzbek: 'Albatta, U eshituvchi va biluvchidir' },
  { id: 'q-8', arabic: 'بَصِيرٌ', translit: 'basiirun', uzbek: 'hamma narsani ko‘ruvchi', root: 'ب ص ر', category: 'Tavhid va sifatlar', approxFreq: '~51 marta', phraseArabic: 'وَاللَّهُ بَصِيرٌ بِمَا تَعْمَلُونَ', phraseUzbek: 'Alloh qilayotgan ishlaringizni ko‘rib turguvchidir' },
  { id: 'q-9', arabic: 'آيَةٌ', translit: 'aayatun', uzbek: 'oyat, alomat, mo‘jiza', root: 'أ ي ي', category: 'Tavhid va sifatlar', approxFreq: '~382 marta', phraseArabic: 'تِلْكَ آيَاتُ الْكِتَابِ', phraseUzbek: 'Bular Kitobning oyatlaridir' },
  { id: 'q-10', arabic: 'حَقٌّ', translit: 'haqqun', uzbek: 'haqiqat, haq', root: 'ح ق ق', category: 'Tavhid va sifatlar', approxFreq: '~287 marta', phraseArabic: 'وَقُلْ جَاءَ الْحَقُّ', phraseUzbek: 'Ayting: Haqiqat keldi' },
  { id: 'q-11', arabic: 'مُلْكٌ', translit: 'mulkun', uzbek: 'mulk, podshohlik', root: 'م ل ك', category: 'Tavhid va sifatlar', approxFreq: '~48 marta', phraseArabic: 'لَهُ مُلْكُ السَّمَاوَاتِ وَالْأَرْضِ', phraseUzbek: 'Osmonlar va yerning mulki Unikidir' },
  { id: 'q-12', arabic: 'عَزِيزٌ', translit: "'aziizun", uzbek: 'qudratli, aziz', root: 'ع ز ز', category: 'Tavhid va sifatlar', approxFreq: '~99 marta', phraseArabic: 'إِنَّ اللَّهَ عَزِيزٌ ذُو انْتِقَامٍ', phraseUzbek: 'Albatta, Alloh g‘olib va qudratlidir' },

  // Asosiy fe'llar
  { id: 'q-13', arabic: 'قَالَ', translit: 'qaala', uzbek: 'dedi, aytdi', root: 'ق و ل', category: 'Asosiy fe’llar', approxFreq: '~1618 marta', phraseArabic: 'قَالُوا سَمِعْنَا وَأَطَعْنَا', phraseUzbek: 'Eshitdik va itoat etdik, dedilar' },
  { id: 'q-14', arabic: 'كَانَ', translit: 'kaana', uzbek: 'edi, bo‘ldi', root: 'ك و ن', category: 'Asosiy fe’llar', approxFreq: '~1358 marta', phraseArabic: 'إِنَّ اللَّهَ كَانَ عَلِيمًا حَكِيمًا', phraseUzbek: 'Albatta, Alloh biluvchi va hikmatli zotdir' },
  { id: 'q-15', arabic: 'آمَنَ', translit: 'aamana', uzbek: 'imon keltirdi', root: 'أ م ن', category: 'Asosiy fe’llar', approxFreq: '~537 marta', phraseArabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا', phraseUzbek: 'Ey imon keltirganlar!' },
  { id: 'q-16', arabic: 'عَلِمَ', translit: "'alima", uzbek: 'bildi', root: 'ع ل م', category: 'Asosiy fe’llar', approxFreq: '~382 marta', phraseArabic: 'عَلَّمَ الْإِنْسَانَ مَا لَمْ يَعْلَمْ', phraseUzbek: 'Insonga bilmagan narsalarini o‘rgatdi' },
  { id: 'q-17', arabic: 'جَعَلَ', translit: "ja'ala", uzbek: 'qildi, yaratdi, aylantirdi', root: 'ج ع ل', category: 'Asosiy fe’llar', approxFreq: '~346 marta', phraseArabic: 'وَجَعَلْنَا مِنَ الْمَاءِ كُلَّ شَيْءٍ حَيٍّ', phraseUzbek: 'Har bir tirik mavjudotni suvdan yaratdik' },
  { id: 'q-18', arabic: 'عَمِلَ', translit: "'amila", uzbek: 'amal qildi, ishladi', root: 'ع م ل', category: 'Asosiy fe’llar', approxFreq: '~276 marta', phraseArabic: 'وَعَمِلُوا الصَّالِحَاتِ', phraseUzbek: 'Va solih amallar qildilar' },
  { id: 'q-19', arabic: 'رَأَى', translit: 'ra-aa', uzbek: 'ko‘rdi', root: 'ر أ ي', category: 'Asosiy fe’llar', approxFreq: '~271 marta', phraseArabic: 'أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ', phraseUzbek: 'Robbingiz qanday qilganini ko‘rmadingizmi?' },
  { id: 'q-20', arabic: 'جَاءَ', translit: 'jaa-a', uzbek: 'keldi', root: 'ج ي أ', category: 'Asosiy fe’llar', approxFreq: '~278 marta', phraseArabic: 'إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ', phraseUzbek: 'Allohning yordami va fath kelganda' },
  { id: 'q-21', arabic: 'خَلَقَ', translit: 'khalaqa', uzbek: 'yaratdi', root: 'خ ل ق', category: 'Asosiy fe’llar', approxFreq: '~184 marta', phraseArabic: 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ', phraseUzbek: 'Yaratgan Robbingiz nomi bilan o‘qing' },
  { id: 'q-22', arabic: 'أَنْزَلَ', translit: 'anzala', uzbek: 'nozil qildi, tushirdi', root: 'ن ز ل', category: 'Asosiy fe’llar', approxFreq: '~183 marta', phraseArabic: 'إِنَّا أَنْزَلْنَاهُ فِي لَيْلَةِ الْقَدْرِ', phraseUzbek: 'Biz uni Qadr kechasida nozil qildik' },
  { id: 'q-23', arabic: 'هَدَى', translit: 'hadaa', uzbek: 'hidoyat qildi', root: 'ه د ي', category: 'Asosiy fe’llar', approxFreq: '~144 marta', phraseArabic: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', phraseUzbek: 'Bizni to‘g‘ri yo‘lga hidoyat qil' },
  { id: 'q-24', arabic: 'سَمِعَ', translit: "sami'a", uzbek: 'eshitdi', root: 'س م ع', category: 'Asosiy fe’llar', approxFreq: '~100 marta', phraseArabic: 'قَدْ سَمِعَ اللَّهُ قَوْلَ الَّتِي', phraseUzbek: 'Alloh uning so‘zini eshitdi' },
  { id: 'q-25', arabic: 'رَزَقَ', translit: 'razaqa', uzbek: 'rizq berdi', root: 'ر ز ق', category: 'Asosiy fe’llar', approxFreq: '~112 marta', phraseArabic: 'وَمِمَّا رَزَقْنَاهُمْ يُنْفِقُونَ', phraseUzbek: 'Biz bergan rizqdan ehson qiladilar' },
  { id: 'q-26', arabic: 'تَوَكَّلَ', translit: 'tawakkala', uzbek: 'tavakkal qildi', root: 'و ك ل', category: 'Asosiy fe’llar', approxFreq: '~44 marta', phraseArabic: 'فَتَوَكَّلْ عَلَى اللَّهِ', phraseUzbek: 'Bas, Allohga tavakkal qiling' },

  // Qalb va axloq
  { id: 'q-27', arabic: 'قَلْبٌ', translit: 'qalbun', uzbek: 'qalb, yurak', root: 'ق ل ب', category: 'Qalb va axloq', approxFreq: '~132 marta', phraseArabic: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ', phraseUzbek: 'Ogoh bo‘ling, Alloh zikri bilan qalblar orom topadi' },
  { id: 'q-28', arabic: 'صَبْرٌ', translit: 'sabrun', uzbek: 'sabr, matonat', root: 'ص ب ر', category: 'Qalb va axloq', approxFreq: '~103 marta', phraseArabic: 'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ', phraseUzbek: 'Sabr va namoz bilan yordam so‘rang' },
  { id: 'q-29', arabic: 'تَقْوَى', translit: 'taqwaa', uzbek: 'taqvo, parhezkorlik', root: 'و ق ي', category: 'Qalb va axloq', approxFreq: '~258 marta', phraseArabic: 'إِنَّ أَكْرَمَكُمْ عِنْدَ اللَّهِ أَتْقَاكُمْ', phraseUzbek: 'Alloh huzurida eng hurmatlingiz eng taqvodoringizdir' },
  { id: 'q-30', arabic: 'شُكْرٌ', translit: 'shukrun', uzbek: 'shukr, minnatdorlik', root: 'ش ك ر', category: 'Qalb va axloq', approxFreq: '~75 marta', phraseArabic: 'لَئِنْ شَكَرْتُمْ لَأَزِيدَنَّكُمْ', phraseUzbek: 'Agar shukr qilsangiz, albatta ziyoda qilaman' },
  { id: 'q-31', arabic: 'صِدْقٌ', translit: 'sidqun', uzbek: 'rostgo‘ylik, sadoqat', root: 'ص د ق', category: 'Qalb va axloq', approxFreq: '~155 marta', phraseArabic: 'وَكُونُوا مَعَ الصَّادِقِينَ', phraseUzbek: 'Va rostgo‘ylar bilan birga bo‘ling' },
  { id: 'q-32', arabic: 'عَدْلٌ', translit: "'adlun", uzbek: 'adolat', root: 'ع د ل', category: 'Qalb va axloq', approxFreq: '~28 marta', phraseArabic: 'إِنَّ اللَّهَ يَأْمُرُ بِالْعَدْلِ وَالْإِحْسَانِ', phraseUzbek: 'Albatta, Alloh adolat va ehsonga buyuradi' },
  { id: 'q-33', arabic: 'إِحْسَانٌ', translit: 'ihsaanun', uzbek: 'yaxshilik, go‘zal amal', root: 'ح س ن', category: 'Qalb va axloq', approxFreq: '~194 marta', phraseArabic: 'هَلْ جَزَاءُ الْإِحْسَانِ إِلَّا الْإِحْسَانُ', phraseUzbek: 'Yaxshilikning mukofoti faqat yaxshilik emasmi?' },
  { id: 'q-34', arabic: 'تَوْبَةٌ', translit: 'tawbatun', uzbek: 'tavba, qaytish', root: 'ت و ب', category: 'Qalb va axloq', approxFreq: '~87 marta', phraseArabic: 'إِنَّ اللَّهَ يُحِبُّ التَّوَّابِينَ', phraseUzbek: 'Albatta, Alloh ko‘p tavba qiluvchilarni sevadi' },
  { id: 'q-35', arabic: 'ذِكْرٌ', translit: 'dhikrun', uzbek: 'zikr, eslatma', root: 'ذ ك ر', category: 'Qalb va axloq', approxFreq: '~292 marta', phraseArabic: 'فَاذْكُرُونِي أَذْكُرْكُمْ', phraseUzbek: 'Meni eslang, Men ham sizni eslayman' },
  { id: 'q-36', arabic: 'خَوْفٌ', translit: 'khawfun', uzbek: 'xavf, qo‘rquv', root: 'خ و ف', category: 'Qalb va axloq', approxFreq: '~124 marta', phraseArabic: 'لَا خَوْفٌ عَلَيْهِمْ وَلَا هُمْ يَحْزَنُونَ', phraseUzbek: 'Ularga xavf ham yo‘q va g‘amgin ham bo‘lmaydilar' },

  // Oxirat va hidoyat
  { id: 'q-37', arabic: 'هُدًى', translit: 'hudan', uzbek: 'hidoyat, to‘g‘ri yo‘l', root: 'ه د ي', category: 'Oxirat va hidoyat', approxFreq: '~316 marta', phraseArabic: 'هُدًى لِلْمُتَّقِينَ', phraseUzbek: 'Taqvodorlar uchun hidoyatdir' },
  { id: 'q-38', arabic: 'نُورٌ', translit: 'nuurun', uzbek: 'nur, yorug‘lik', root: 'ن و ر', category: 'Oxirat va hidoyat', approxFreq: '~43 marta', phraseArabic: 'اللَّهُ نُورُ السَّمَاوَاتِ وَالْأَرْضِ', phraseUzbek: 'Alloh osmonlar va yerning nuridir' },
  { id: 'q-39', arabic: 'صِرَاطٌ', translit: 'siraatun', uzbek: 'yo‘l, sirot', root: 'ص ر ط', category: 'Oxirat va hidoyat', approxFreq: '~45 marta', phraseArabic: 'وَيَهْدِي مَنْ يَشَاءُ إِلَى صِرَاطٍ مُسْتَقِيمٍ', phraseUzbek: 'Xohlaganini to‘g‘ri yo‘lga hidoyat qiladi' },
  { id: 'q-40', arabic: 'جَنَّةٌ', translit: 'jannatun', uzbek: 'jannat, bog‘', root: 'ج ن ن', category: 'Oxirat va hidoyat', approxFreq: '~147 marta', phraseArabic: 'جَنَّاتٍ تَجْرِي مِنْ تَحْتِهَا الْأَنْهَارُ', phraseUzbek: 'Ostidan anhorlar oqib turuvchi jannatlar' },
  { id: 'q-41', arabic: 'أَجْرٌ', translit: 'ajrun', uzbek: 'ajr, mukofot', root: 'أ ج ر', category: 'Oxirat va hidoyat', approxFreq: '~105 marta', phraseArabic: 'لَهُمْ أَجْرٌ غَيْرُ مَمْنُونٍ', phraseUzbek: 'Ularga tuganmas ajr bordir' },
  { id: 'q-42', arabic: 'يَوْمُ الْقِيَامَةِ', translit: 'yawmul-qiyaamah', uzbek: 'qiyomat kuni', root: 'ق و م', category: 'Oxirat va hidoyat', approxFreq: '~70 marta', phraseArabic: 'مَالِكِ يَوْمِ الدِّينِ', phraseUzbek: 'Jazo (qiyomat) kunining egasi' },
  { id: 'q-43', arabic: 'الْآخِرَةُ', translit: 'al-aakhiratu', uzbek: 'oxirat', root: 'أ خ ر', category: 'Oxirat va hidoyat', approxFreq: '~115 marta', phraseArabic: 'وَالْآخِرَةُ خَيْرٌ وَأَبْقَى', phraseUzbek: 'Oxirat yaxshiroq va boqiyroqdir' },
  { id: 'q-44', arabic: 'مَغْفِرَةٌ', translit: 'maghfiratun', uzbek: 'mag‘firat, kechirim', root: 'غ ف ر', category: 'Oxirat va hidoyat', approxFreq: '~28 marta', phraseArabic: 'وَسَارِعُوا إِلَى مَغْفِرَةٍ مِنْ رَبِّكُمْ', phraseUzbek: 'Robbingizdan bo‘ladigan mag‘firatga shoshiling' },
  { id: 'q-45', arabic: 'فَلَاحٌ', translit: 'falaahun', uzbek: 'najot, haqiqiy muvaffaqiyat', root: 'ف ل ح', category: 'Oxirat va hidoyat', approxFreq: '~40 marta', phraseArabic: 'وَأُولٰئِكَ هُمُ الْمُفْلِحُونَ', phraseUzbek: 'Ana o‘shalar najot topuvchilardir' },
  { id: 'q-46', arabic: 'سَلَامٌ', translit: 'salaamun', uzbek: 'tinchlik, salomatlik', root: 'س ل م', category: 'Oxirat va hidoyat', approxFreq: '~42 marta', phraseArabic: 'سَلَامٌ هِيَ حَتَّى مَطْلَعِ الْفَجْرِ', phraseUzbek: 'U tong otguncha salomatlikdir' },

  // Tabiat va inson
  { id: 'q-47', arabic: 'أَرْضٌ', translit: 'ardun', uzbek: 'yer', root: 'أ ر ض', category: 'Tabiat va inson', approxFreq: '~461 marta', phraseArabic: 'فِي السَّمَاوَاتِ وَالْأَرْضِ', phraseUzbek: 'Osmonlar va yerda' },
  { id: 'q-48', arabic: 'سَمَاءٌ', translit: 'samaa-un', uzbek: 'osmon', root: 'س م و', category: 'Tabiat va inson', approxFreq: '~310 marta', phraseArabic: 'وَرَفَعَ السَّمَاءَ', phraseUzbek: 'Va osmonni ko‘tarib qo‘ydi' },
  { id: 'q-49', arabic: 'نَفْسٌ', translit: 'nafsun', uzbek: 'nafs, jon, o‘zi', root: 'ن ف س', category: 'Tabiat va inson', approxFreq: '~295 marta', phraseArabic: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا', phraseUzbek: 'Alloh hech bir jonga toqatidan ortiqchasini yuklamaydi' },
  { id: 'q-50', arabic: 'نَاسٌ', translit: 'naasun', uzbek: 'odamlar, insonlar', root: 'أ ن س', category: 'Tabiat va inson', approxFreq: '~241 marta', phraseArabic: 'يَا أَيُّهَا النَّاسُ', phraseUzbek: 'Ey insonlar!' },
  { id: 'q-51', arabic: 'مَاءٌ', translit: 'maa-un', uzbek: 'suv', root: 'م و ه', category: 'Tabiat va inson', approxFreq: '~63 marta', phraseArabic: 'وَأَنْزَلَ مِنَ السَّمَاءِ مَاءً', phraseUzbek: 'Va osmondan suv yog‘dirdi' },
  { id: 'q-52', arabic: 'لَيْلٌ', translit: 'laylun', uzbek: 'tun, kecha', root: 'ل ي ل', category: 'Tabiat va inson', approxFreq: '~92 marta', phraseArabic: 'وَجَعَلْنَا اللَّيْلَ لِبَاسًا', phraseUzbek: 'Tunni libos (osoyishtalik) qildik' },
  { id: 'q-53', arabic: 'نَهَارٌ', translit: 'nahaarun', uzbek: 'kunduz', root: 'ن ه ر', category: 'Tabiat va inson', approxFreq: '~57 marta', phraseArabic: 'وَجَعَلْنَا النَّهَارَ مَعَاشًا', phraseUzbek: 'Kunduzni tirikchilik payti qildik' },
  { id: 'q-54', arabic: 'شَمْسٌ', translit: 'shamsun', uzbek: 'quyosh', root: 'ش م س', category: 'Tabiat va inson', approxFreq: '~33 marta', phraseArabic: 'وَالشَّمْسِ وَضُحَاهَا', phraseUzbek: 'Quyosh va uning yog‘dusiga qasam' },
  { id: 'q-55', arabic: 'قَمَرٌ', translit: 'qamarun', uzbek: 'oy', root: 'ق م ر', category: 'Tabiat va inson', approxFreq: '~27 marta', phraseArabic: 'وَالْقَمَرِ إِذَا تَلَاهَا', phraseUzbek: 'Unga ergashgan oyga qasam' },
  { id: 'q-56', arabic: 'كِتَابٌ', translit: 'kitaabun', uzbek: 'kitob, yozuv', root: 'ك ت ب', category: 'Tabiat va inson', approxFreq: '~261 marta', phraseArabic: 'ذٰلِكَ الْكِتَابُ لَا رَيْبَ فِيهِ', phraseUzbek: 'Bu shubhasiz Kitobdir' },

  // Olmosh va bog'lovchilar
  { id: 'q-57', arabic: 'مِنْ', translit: 'min', uzbek: '-dan', category: 'Olmosh va bog‘lovchilar', approxFreq: '~3226 marta', phraseArabic: 'مِنَ الظُّلُمَاتِ إِلَى النُّورِ', phraseUzbek: 'Zulmatlardan nurga' },
  { id: 'q-58', arabic: 'فِي', translit: 'fii', uzbek: '-da, ichida', category: 'Olmosh va bog‘lovchilar', approxFreq: '~1701 marta', phraseArabic: 'فِي قُلُوبِهِمْ', phraseUzbek: 'Ularning qalblarida' },
  { id: 'q-59', arabic: 'عَلَى', translit: "'alaa", uzbek: 'ustida, -ga', category: 'Olmosh va bog‘lovchilar', approxFreq: '~1445 marta', phraseArabic: 'عَلَى كُلِّ شَيْءٍ قَدِيرٌ', phraseUzbek: 'Har bir narsaga qodir' },
  { id: 'q-60', arabic: 'إِنَّ', translit: 'inna', uzbek: 'albatta', category: 'Olmosh va bog‘lovchilar', approxFreq: '~1682 marta', phraseArabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا', phraseUzbek: 'Albatta, qiyinchilik bilan yengillik bor' },
  { id: 'q-61', arabic: 'الَّذِي', translit: 'alladhii', uzbek: 'qaysiki, u ki (muzakkar)', category: 'Olmosh va bog‘lovchilar', approxFreq: '~304 marta', phraseArabic: 'الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ', phraseUzbek: 'O‘lim va hayotni yaratgan Zot' },
  { id: 'q-62', arabic: 'هُوَ', translit: 'huwa', uzbek: 'u (muzakkar)', category: 'Olmosh va bog‘lovchilar', approxFreq: '~481 marta', phraseArabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ', phraseUzbek: 'Ayting: U Alloh yagonadir' },
  { id: 'q-63', arabic: 'إِلَّا', translit: 'illaa', uzbek: 'faqat, -dan boshqa', category: 'Olmosh va bog‘lovchilar', approxFreq: '~663 marta', phraseArabic: 'لَا إِلٰهَ إِلَّا اللَّهُ', phraseUzbek: 'Allohdan o‘zga iloh yo‘q' },
  { id: 'q-64', arabic: 'كُلٌّ', translit: 'kullun', uzbek: 'hamma, har bir', category: 'Olmosh va bog‘lovchilar', approxFreq: '~356 marta', phraseArabic: 'كُلُّ نَفْسٍ ذَائِقَةُ الْمَوْتِ', phraseUzbek: 'Har bir jon o‘limni totuvchidir' },
];
