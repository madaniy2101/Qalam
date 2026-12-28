import type { BookExample } from './mabdaulErob';

export interface LessonEnrichment {
  explanation: string[];
  tip?: string;
  extraExamples?: BookExample[];
}

/**
 * Balanced, teacher-style Uzbek explanations faithful to Mahmudxon Usmon's
 * Mabdaul-e'rob 1 (pages 9–93). Neither overly brief nor bloated walls of text.
 */
export const MABDAUL_EROB_ENRICHMENTS: Record<string, LessonEnrichment> = {
  'me-1': {
    explanation: [
      "Arab tilini o‘rganishda eng kichik tovush birligi «hijo» (harfning og‘izdan chiqqan ohangi), uning yozuvdagi shakli esa «harf» deb ataladi. Bir yoki bir nechta harfdan tuzilgan so‘z arab tilida «kalima» deyiladi va u uchga bo‘linadi: ism (mustaqil ma’noli, zamonsiz so‘z: kitob, qalam), fe’l (mustaqil ma’no bilan birga zamonni bildiradi: o‘qidim, o‘qiyapman) va harf (mustaqil ma’nosi bo‘lmagan ko‘makchi-bog‘lovchilar: فِي، عَلَى، إِلَى).",
      "Ism bilan boshlangan gap «jumlai ismiya» bo‘lib, uning birinchi bo‘lagi «mubtado» (ega), ikkinchi bo‘lagi «xabar» (kesim) deyiladi. Mubtado faqat aniq — ya’ni ma’rifa (6 turidan biri) bo‘lishi kerak; noaniq (nakra) ismdan mubtado yasalmaydi. Mubtado va xabar doimo jinsda (muzakkar/muannas), sonda (mufrad/tasniya/jam) mos keladi va oxiri rof (marfu’) bo‘ladi.",
      "Gapdagi so‘zlarning vazifasini oxirgi harakat (e’rob) belgilaydi: rof (ٌ / ُ) — asosiy ega/kesim holati, nasb (ً / َ) — harakat tushgan narsa (maf’ul), jor (ٍ / ِ) — ko‘makchi va izofadagi qaratqich holati. أَيْنَ (qayerda) va مَا (nima) kabi so‘roq so‘zlar doimo gap boshiga chiqib, xabari muqaddam bo‘ladi.",
    ],
    tip: "Bir so‘zda الْ (alif-lom) bilan tanvin (ٌ ً ٍ) hech qachon birga kelmaydi: «كِتَابٌ» yoki «الْكِتَابُ».",
  },
  'me-2': {
    explanation: [
      "O‘zbek tilidagi «o‘quvchining partasi» kabi egalik birikmasi arab tilida «izofa» deyiladi. Birinchi so‘z (nima? — parta) «muzof», ikkinchi so‘z (kimning? — o‘quvchining) «muzofun ilayh» bo‘ladi. Muzof hech qachon الْ va tanvin olmaydi, lekin gapdagi o‘rniga qarab rof, nasb yoki jor bo‘lishi mumkin. Muzofun ilayh esa doimo kasrali (majrur) turadi.",
      "Izofani tarjima qilishda teskari tartibda — ya’ni ikkinchi so‘zdan boshlab «-ning» qo‘shimchasi bilan o‘qiladi: مَقْعَدُ التِّلْمِيذِ → o‘quvchining o‘rindig‘i. Shuningdek, zarf (هُنَا، أَيْنَ) va jor-majrur (فِي الْفَصْلِ) havoda osilib qolmaydi — ular albatta ko‘rinib turgan fe’lga yoki taqdirdagi كَانَ ga bog‘lanadi (mutaallaq bo‘ladi).",
      "Mubtadodan keyin fe’l kelsa, u «jumla xabar» bo‘ladi. Bunday paytda fe’l ichidagi yashirin zamir (masalan, يَقْرَأُ ichidagi هُوَ) mubtadoga qaytib, gapning ikki qismini bir-biriga bog‘lab turadi — bu bog‘lovchi zamir «oid zamir» deb ataladi.",
    ],
    tip: "«فِي الْفَصْلِ» kabi 17 ta harfi jor o‘zidan keyin kelgan ismning oxirini har doim kasrali (majrur) qiladi.",
  },
  'me-3': {
    explanation: [
      "Arab tilida «kim?» degan savol «مَنْ» bilan beriladi va u faqat oqil (aql egasi — insonlar) uchun ishlatiladi. «مَنْ» so‘roq so‘zlarining eng muhim qoidasi shundaki, undan keyingi so‘z ismmi yoki fe’lmi ekaniga qarab tarkibi o‘zgaradi.",
      "Agar «مَنْ» dan keyin ism kelsa (مَنْ هٰذَا؟), «مَنْ» mubtado, keyingi ism xabar bo‘ladi. Javobda esa ko‘pincha mubtado tushib qolib, faqat xabar aytiladi: مُعَلِّمٌ (asli: هٰذَا مُعَلِّمٌ). Agar «مَنْ» dan keyin fe’l kelsa va fe’l o‘zida zamir-maf’ul olsa (مَنْ تُرْسِلُهُ؟), «مَنْ» maf’ul bo‘lishi mumkin.",
    ],
    tip: "«مَنْ» (kim?) bilan «مِنْ» (-dan) harakatiga qarab farqlanadi — fatha bo‘lsa so‘roq, kasra bo‘lsa harfi jor.",
  },
  'me-4': {
    explanation: [
      "Gapdagi maf’ul (to‘ldiruvchi) aniq (الْ li) bo‘lsa, o‘zbekchada «-ni» qo‘shimchasi bilan aniq aytiladi: يَأْكُلُ الطَّبِيخَ (ovqatni yeyapti). Agar maf’ul noaniq (tanvinli) bo‘lsa, «-ni» qo‘shilmaydi: يَأْكُلُ طَبِيخًا (ovqat yeyapti).",
      "Birovni chaqirish «nido» (يَا), chaqirilgan shaxs esa «munodo» deyiladi. Yolg‘iz ism kelsa munodo zammani saqlaydi (يَا سَعِيدُ), lekin izofali ism kelsa muzofi fatha bilan o‘qiladi (يَا عَبْدَ اللَّهِ). Tarjima qilganda gapni har doim nidodan boshlash qulayroq.",
      "Mavsuf va sifat birikmasida sifat o‘zidan oldingi ismni (mavsufni) tavsiflaydi. Bu ikki so‘z 10 ta belgidan 4 guruhda to‘liq mos kelishi shart: ma’rifa/nakra, muzakkar/muannas, birlik/ikkilik/ko‘plik va rof/nasb/jor. O‘zbekchada esa teskari — avval sifat, keyin ot aytiladi (قَلَمٌ جَمِيلٌ → chiroyli qalam).",
    ],
    tip: "«هٰذَا الْوَلَدُ» birikmasini urfda «badal va mubdal minhu» deb tarkib qilish eng quvvatli qarashdir.",
  },
  'me-5': {
    explanation: [
      "Mabdaul-e’rob kitobining o‘ziga xos uslubi — bir necha yangi qoidadan keyin «mustaqil dars» berib, o‘quvchining o‘zini mustaqil tarkib qilishga o‘rgatishidir. Bu darsda yangi qoida yo‘q; maqsad — 1–4-darslardagi barcha bilimlarni amalda mustahkamlash.",
      "Har bir jumla bilan ishlaganda 3 qadamli tartibga amal qiling: 1) arabcha jumlani harakatlari bilan to‘g‘ri o‘qing, 2) o‘zbekcha ma’nosini chiqaring, 3) har bir so‘zning tarkibdagi vazifasini (mubtado, xabar, izofa, mavsuf-sifat, foil, maf’ul) ayting.",
    ],
    tip: "Kitobning 23-betidan 5-darsni ochib, kamida 5 ta jumlani tarkib daftaringizga yozib ko‘ring.",
  },
  'me-6': {
    explanation: [
      "Arab tilidagi shaxs olmoshlari («zamir») o‘zbek tilidagidan ancha boyroq: ular shaxsda uchga (g‘oyib — u/ular, muxotab — sen/sizlar, mutakallim — men/biz), jinsda ikkiga (muzakkar/muannas) va sonda uchga (mufrad — 1, tasniya — 2, jam — 3+) bo‘linadi.",
      "Zamir ikki turli bo‘ladi: «boriz» (ko‘rinib, yozilib turadigan) va «mustatir» (fe’l ichida yashiringan, faqat ma’nodan bilinadigan). Boriz zamirning o‘zi ham «munfasil» (alohida turadigan: هُوَ، أَنْتَ، أَنَا) va «muttasil» (ism yoki fe’lga qo‘shilib yoziladigan: قَلَمُهُ، قَلَمُكَ، قَلَمِي) ga bo‘linadi.",
      "Jadvaldagi 14 shaklni tartib bilan yodlasangiz, keyingi barcha fe’l tuslanishlari (moziy, muzore’, amr, nahiy, jahd) xuddi shu qolipga tushganini darrov payqaysiz.",
    ],
    tip: "«مَتَى تَقْرَأُ؟» kabi savolda zarfdan keyin fe’l kelsa, zarf to‘g‘ridan-to‘g‘ri o‘sha fe’lga bog‘lanadi.",
  },
  'me-7': {
    explanation: [
      "بَعْدَ (keyin) va قَبْلَ (oldin) so‘zlari o‘zidan keyingi ismga qarab yo zamon zarfi (بَعْدَ الدَّرْسِ — darsdan keyin), yo makon zarfi (بَعْدَ الْمَدْرَسَةِ — madrasadan keyin) bo‘ladi. Ular izofasiz yolg‘iz kelsa, mahzuf muzofun ilayh evaziga zamma oladi (مِنْ بَعْدُ).",
      "So‘zlar oxiri o‘zgarishi yoki o‘zgarmasligiga ko‘ra ikkiga bo‘linadi: harakat oladigan so‘z — «mu’rob» (مُحَمَّدٌ، مُحَمَّدًا، مُحَمَّدٍ), doim bir xil turadigan so‘z — «mabniy» (هٰذَا). So‘roq (istifhom) ham ism (مَنْ، مَا، كَيْفَ...) va harf (هَلْ، أَ) ga bo‘linadi: ismi istifhom gapda mubtado/xabar/maf’ul vazifasini bajaradi, harfi istifhom esa faqat so‘roq ohangini beradi.",
      "Harfi otifalar (و، ف، ثُمَّ، أَوْ...) o‘zbekchadagi «va, so‘ng, yoki» bog‘lovchilaridir. Ular faqat o‘xshash bo‘laklarni bog‘laydi: mubtadoni mubtadoga, amrni amrga, moziyni moziyga.",
    ],
    tip: "«قُمْ وَ اقْرَأْ» da و ikkita buyruq fe’lini bog‘lamoqda; bunday bog‘lanishda oldingi so‘z «ma’tufun alayh», keyingisi «ma’tuf» deyiladi.",
  },
  'me-8': {
    explanation: [
      "Ushbu mustaqil darsda 6-darsdagi zamirlar jadvali va 7-darsdagi بَعْدَ/قَبْلَ, mu’rob-mabniy, istifhom hamda otifa bog‘lovchilari birgalikda takrorlanadi.",
      "Matn o‘qiyotganda har bir mabniy so‘zni (masalan, هٰذَا yoki مَنْ) ko‘rganda uning tashqi harakatiga emas, balki gapdagi o‘rniga (rof/nasb/jor mahalliga) qarab tarkib qilishga odatlaning.",
    ],
    tip: "«مَاذَا، مَتَى، أَيْنَ، كَيْفَ، كَمْ» so‘roqlari bilan o‘zingiz 5 ta qisqa savol-javob tuzing.",
  },
  'me-9': {
    explanation: [
      "Arab fe’l tizimining ildizi — «masdar» (ish-harakat nomi: فَتْحٌ — ochmoq). Masdarda zamon yo‘q, lekin undan o‘tgan zamon («moziy»: فَتَحَ — ochdi) va hozirgi/kelasi zamon («muzore’»: يَفْتَحُ — ochadi/ochyapti) yasaladi. Muzore’ fe’lining boshida doim أَتَيْنَ harflaridan biri (أ، ت، ي، ن) turadi.",
      "Buyruq fe’li («amr») muzore’ning faqat 6 muxotab shaklidan yasaladi: 1) oxiri sokin qilinadi (tasniya, jam va mufrad muannasda ن tushadi), 2) muzore’ harfi olib tashlanadi. Agar undan keyingi harf sokin bo‘lib qolsa, o‘qish uchun boshiga kasrali yoki zammali alif qo‘shiladi (اِفْتَحْ، اِضْرِبْ، اُكْتُبْ).",
      "Bajaruvchisi noma’lum bo‘lgan fe’l «majhul» deyiladi. Moziyni majhul qilish uchun oxiridan oldingi harf kasrali, oldingi harakatlilar zammali qilinadi (كَتَبَ → كُتِبَ). Muzore’da esa muzore’ harfi zammali, oxiridan oldingi harf fathali bo‘ladi (يَكْتُبُ → يُكْتَبُ). Bunda foil tushib qolib, maf’ul uning o‘rniga «noibi foil» (marfu’) bo‘ladi.",
    ],
    tip: "Amr boshidagi alif harakati o‘zakning o‘rta harfiga qaraydi: zammali bo‘lsa «اُ» (اُكْتُبْ), fatha/kasrali bo‘lsa «اِ» (اِفْتَحْ، اِضْرِبْ).",
  },
  'me-10': {
    explanation: [
      "Ba’zan mubtado bilan xabar yonma-yon kelganda o‘quvchi xabarni mubtadoning sifati deb o‘ylab qolishi mumkin. Shunday chigallikni yo‘qotish uchun o‘rtasiga munfasil zamir kiritiladi — u «fosila» (ajratuvchi) deyiladi. Tarkibda fosila deb aytiladi, ammo o‘zbekcha tarjimada unga alohida so‘z berilmaydi.",
      "«Tamyiz» esa gapdagi miqdor yoki idish so‘zidan keyingi noaniqlikni ochib beradi. Masalan, «Muhammad bir piyola ichdi» desak, nima ichgani noma’lum qoladi. «شَايًا» (choy) qo‘shilsa ma’no to‘liq bo‘ladi: noaniq so‘z (فِنْجَانًا) — «mumayyaz», aniqlovchi so‘z (شَايًا) — «tamyiz».",
    ],
    tip: "Mumayyaz ham, tamyiz ham doimo nakra ism bo‘ladi; tarkibda avval tamyiz, so‘ng mumayyaz tilga olinadi.",
  },
  'me-11': {
    explanation: [
      "Biror ish-harakatning qattiq, kuchli yoki takroriy bajarilganini ta’kidlash uchun arab tilida shu fe’lning o‘z masdari mansub holda qo‘shiladi — bu «maf’uli mutlaq» deyiladi. O‘zbekchada buni ko‘pincha «juda, qattiq, rossa» yoki ikki takror so‘z bilan beramiz.",
      "Ba’zan gap qisqarib, maf’uli mutlaqning o‘zi tushib qoladi (mahzuf bo‘ladi), uning o‘rniga faqat sifati qoladi: عَطِشْتُ كَثِيرًا (asli: عَطِشْتُ عَطَشًا كَثِيرًا — ko‘p chanqadim).",
    ],
    tip: "«كَثِيرًا، جَيِّدًا» kabi sifatlar fe’ldan keyin kelsa, ko‘pincha mahzuf maf’uli mutlaqning sifatidir.",
    extraExamples: [
      {
        arabic: 'فَرِحْتُ فَرَحًا عَظِيمًا',
        uzbek: 'Ulkan xursandchilikda xursand bo‘ldim.',
        tarkib: [
          { arabic: 'فَرِحْتُ', role: 'Moziy fe’l', arabicRole: 'فِعْلٌ مَاضٍ مَبْنِيٌّ عَلَى السُّكُونِ، وَالتَّاءُ ضَمِيرٌ مُتَّصِلٌ فِي مَحَلِّ رَفْعٍ فَاعِلٌ', meaning: 'xursand bo‘ldim' },
          { arabic: 'فَرَحًا', role: 'Maf’uli mutlaq', arabicRole: 'مَفْعُولٌ مُطْلَقٌ مَنْصُوبٌ وَعَلَامَةُ نَصْبِهِ الْفَتْحَةُ', meaning: 'xursandchilikda' },
          { arabic: 'عَظِيمًا', role: 'Sifat', arabicRole: 'صِفَةٌ مَنْصُوبَةٌ وَعَلَامَةُ نَصْبِهَا الْفَتْحَةُ', meaning: 'ulkan' },
        ],
      },
    ],
  },
  'me-12': {
    explanation: [
      "Arab tilida ko‘plik («jam») ikki asosiy turga bo‘linadi: 1) birlik shakli ichidan o‘zgarib yasaluvchi «jami mukassar» (siniq jam: كِتَابٌ → كُتُبٌ، دَرْسٌ → دُرُوسٌ), 2) birlik shaklini buzmasdan oxiriga qo‘shimcha qo‘shiluvchi «jami solim» (sog‘ jam).",
      "Jami solimning o‘zi ikkiga bo‘linadi: muzakkar solim (faqat oqil erkaklar uchun: rofda ـُونَ, nasb va jorda ـِينَ) va muannas solim (oqil ayollar hamda jonsiz narsalar uchun: rofda ـَاتٌ, nasb va jorda ـَاتٍ — e’tibor bering, fatha emas kasra!).",
      "Ba’zi siniq jamlar (مَسَاطِيرُ، كَرَارِيسُ) kasra va tanvin olmaydi — ular «g‘oyri munsorif» deyiladi. Ammo oldiga الْ qo‘shilsa yoki izofada muzof bo‘lsa, kasrani qabul qiladi (بِالْمَسَاطِيرِ).",
    ],
    tip: "Jami muannas solimda nasb holatida fatha bo‘lmaydi — «رَأَيْتُ فَاطِمَاتٍ» kabi kasra bilan o‘qiladi.",
  },
  'me-13': {
    explanation: [
      "«Qizim Fotima qayerda?» gapida asosiy maqsad «Fotima», lekin undan oldin «qizim» so‘zi unga yo‘l ochib beryapti. Arab tilida bu yo‘l ochuvchi so‘z «mubdal minhu», asosiy maqsad bo‘lgan so‘z esa «badal» deyiladi. Badal e’robda mubdal minhuga to‘liq ergashadi.",
      "Ikkinchi muhim qoida — jami mukassar (siniq jam) sifatiga oid istisno: odatda mavsuf va sifat sonda mos kelishi kerak, lekin g‘oyri oqil siniq jamning sifati mufrad muannas holda keladi: مَدَارِسُ كَثِيرَةٌ (ko‘p maktablar).",
    ],
    tip: "«أَيُّهَا الْأَوْلَادُ!» iborasida أَيُّ mahzuf يَا ga munodo, هَا tanbeh, الْأَوْلَادُ esa sifatdir.",
  },
  'me-14': {
    explanation: [
      "Shart gaplarda (agar ... bo‘lsa, ... bo‘ladi) «إِنْ» kabi shartiya harflari o‘zidan keyingi ikkita muzore’ fe’lning ikkisini ham sokin (jazm) qiladi: birinchisi «fe’li shart» (shart fe’li), ikkinchisi «javobi shart» (natija fe’li).",
      "Qiziq noziklik: buyruq fe’lidan (amr) keyin kelgan muzore’ fe’li ham sokin o‘qiladi, chunki u yerda إِنْ shartiyasi yashirin (mahzuf) turadi: تَعَالَ نَشْرَبْ (asli: تَعَالَ إِنْ تَأْتِ نَشْرَبْ — kel, agar kelsang ichamiz). Sokinga harakat kerak bo‘lganda kasra beriladi.",
      "Shuningdek, o‘zbekchada tabiiy aytadigan «-dagi, bor, bo‘lgan» so‘zlari arabchada ko‘pincha yashirin (mahzuf) كَائِنٌ yoki مَوْجُودٌ sifatlaridan tarjimaga chiqadi.",
    ],
    tip: "«نَعَمْ» — harfi ijob (tasdiq javobi); «أَيْضًا» — «ham, yana» ma’nosini beruvchi mahzuf fe’lli maf’uli mutlaq.",
  },
  'me-15': {
    explanation: [
      "Arab tilida gaplar ikkiga bo‘linadi: fe’l bilan boshlangan — «jumlai fe’liya» (نَامَ الْوَلَدُ) va ism bilan boshlangan — «jumlai ismiya» (هٰذَا كِتَابٌ). Bu farq keyingi qoidani tushunishda juda muhim.",
      "Agar nakra (noaniq) ismdan keyin fe’liy jumla kelsa, u o‘sha ismga sifat bo‘ladi va o‘zbekchada «-gan» qo‘shimchasi bilan o‘qiladi. Agar ma’rifa (aniq) ismdan keyin fe’liy jumla kelsa, u «hol» bo‘lib, «...ayotgan holda / -ib» deb tarjima qilinadi.",
      "Hol — foil (ish qiluvchi) yoki maf’ulning (narsaning) holatini bildiruvchi nakra mansub so‘z. Uni topish uchun gapga كَيْفَ؟ (qanday holda?) savolini berasiz: suvni qanday holda ichdim? — رَائِقًا (tiniq holda).",
    ],
    tip: "«الْآنَ فَقَطْ» birga kelganda «hozirgina», «مَعَ» izofasiz yolg‘iz kelsa «مَعًا» (birga — hol) bo‘ladi.",
  },
  'me-16': {
    explanation: [
      "Buyruqning inkor shakli («o‘ynama!, borma!») arab tilida «fe’li nahiy» deyiladi. Uni yasash juda oson: muzore’ fe’lining oldiga «لَا» qo‘yiladi va oxiri sokin qilinadi (تَلْعَبُ → لَا تَلْعَبْ).",
      "Tasniya, muzakkar jam va muannas mufradda sukun o‘rniga oxiridagi «ن» harfi tushiriladi (لَا تَلْعَبَا، لَا تَلْعَبُوا، لَا تَلْعَبِي). Faqat ikki muannas jamda (غويب va مخاطب) «ن» saqlanib qoladi: لَا يَلْعَبْنَ، لَا تَلْعَبْنَ.",
      "«قَالَ» (aytdi) yoki «يَقُولُ» (aytadi) fe’lidan keyin keltirilgan butun gap uning aytgan gapi bo‘lgani uchun tarkibda «maquli qavl» deb ataladi.",
    ],
    tip: "Fe’li nahiy (لَا تَلْعَبْ — o‘ynama) bilan fe’li nafiyni (لَا تَلْعَبُ — o‘ynamaysan) oxirgi harakatidan ajrating!",
  },
  'me-17': {
    explanation: [
      "Arab tilida sifat bildiruvchi ikki xil ismni ajratish juda foydali. Agar fe’l bajaruvchining o‘z ixtiyori bilan qiladigan harakatidan yasalgan bo‘lsa — «ismi foil» (كَتَبَ → كَاتِبٌ — yozuvchi, قَرَأَ → قَارِئٌ — o‘quvchi).",
      "Agar sifat inson irodasiga bog‘liq bo‘lmagan tabiiy, doimiy holatni bildirsa — «sifati mushabbaha» (كَبُرَ → كَبِيرٌ — katta, صَغُرَ → صَغِيرٌ — kichik, طَوُلَ → طَوِيلٌ — uzun, قَصُرَ → قَصِيرٌ — qisqa).",
    ],
    tip: "Ko‘pgina sifati mushabbahalar فَعِيلٌ qolipida keladi: كَبِيرٌ، صَغِيرٌ، جَمِيلٌ، قَصِيرٌ.",
    extraExamples: [
      {
        arabic: 'قَارِئٌ — قَصِيرٌ',
        uzbek: 'O‘quvchi — qisqa.',
        tarkib: [
          { arabic: 'قَارِئٌ', role: 'Ismi foil (فَاعِلٌ)', arabicRole: 'اسْمُ فَاعِلٍ (عَلَى وَزْنِ فَاعِلٍ)', meaning: 'o‘quvchi' },
          { arabic: 'قَصِيرٌ', role: 'Sifati mushabbaha (فَعِيلٌ)', arabicRole: 'صِفَةٌ مُشَبَّهَةٌ (عَلَى وَزْنِ فَعِيلٍ)', meaning: 'qisqa' },
        ],
      },
    ],
  },
  'me-18': {
    explanation: [
      "2-darsda xabardagi foil zamir mubtadoga qaytishini ko‘rgandik. Ba’zan esa xabardagi maf’ul zamir (masalan, يُحِبُّهُ dagi «هُ») mubtadoga qaytib, ikki qismni bog‘laydi.",
      "O‘zagida ikki bir xil harf ketma-ket kelgan fe’l «muzoaf» deyiladi (مَثَلًا: أَحَبَّ / يُحِبُّ — asli يُحْبِبُ). Talaffuz yengil bo‘lishi uchun bir xil harflar tashdid bilan birlashtiriladi («idg‘om»). Moziyda g‘oyib muannas jamdan (أَحْبَبْنَ) boshlab idg‘om yechiladi; muzore’da esa faqat ikkita muannas jamda (يُحْبِبْنَ، تُحْبِبْنَ) yechiladi.",
      "Fe’li nafiy — hozirgi/kelasi zamonni inkor qiluvchi fe’l. Muzore’ oldiga لَا qo‘yiladi va fe’lning oxirgi harakati mutlaqo o‘zgarmaydi (يُحِبُّ → لَا يُحِبُّ).",
    ],
    tip: "Tashdidli fe’lni tuslaganda «ن» bilan tugaydigan muannas jam shakllariga e’tibor bering — idg‘om aynan o‘sha yerda yechiladi.",
  },
  'me-19': {
    explanation: [
      "Bu mustaqil darsda kundalik o‘qish matnlarida juda ko‘p uchraydigan uchta foydali mansub so‘z eslatilgan: جَيِّدًا (yaxshilab), بَاكِرًا (erta/barvaqt) va مُتَأَخِّرًا (kech).",
      "Ularni fe’l bilan birga ishlatib ko‘ring: erta turdim (قُمْتُ بَاكِرًا), kech keldim (جِئْتُ مُتَأَخِّرًا), darsni yaxshilab tayyorladim (حَضَّرْتُ الدَّرْسَ جَيِّدًا).",
    ],
    tip: "Bu uchala so‘z ham oxirida tanvin fatha (ـًا) bilan o‘zgarmas ravishda keladi.",
  },
  'me-20': {
    explanation: [
      "20, 30, 40 dan 90 gacha bo‘lgan o‘nlik sonlar (عِشْرُونَ..تِسْعُونَ) aslida oqil erkaklar jami bo‘lmasa ham, gapda jami muzakkar solimdek o‘zgaradi: rofda ـُونَ, nasb va jorda ـِينَ (رَأَيْتُ عِشْرِينَ رَجُلًا، مَرَرْتُ بِعِشْرِينَ رَجُلًا).",
      "Yasama masdar esa «أَنْ» nosiba harfini muzore’ fe’lidan oldin qo‘yish bilan yasaladi. أَنْ fe’lning oxirini fatha qiladi (أَنْ يَكْتُبَ — yozmoqlik). Agar «لِ» (uchun) harfi jori kelsa, أَنْ ko‘pincha yashirin qoladi, lekin baribir fe’lni mansub qilib turadi: لِيَقْرَأَ (o‘qimoqligi uchun).",
    ],
    tip: "«أَنْ» nosibasi tasniya, muzakkar jam va muannas mufraddagi ن ni tushiradi (أَنْ يَكْتُبُوا).",
  },
  'me-21': {
    explanation: [
      "Arab sonlari («adad») va sanalayotgan narsa («ma’dud») o‘ziga xos qoidaga bo‘ysunadi. 3 dan 10 gacha bo‘lgan sonlarda ikki muhim qoida bor: 1) ma’dud doimo ko‘plikda (jam) va kasrali (majrur) keladi; 2) jins teskari bo‘ladi — sanalayotgan narsa muzakkar bo‘lsa son ة li (ثَلَاثَةُ كُتُبٍ), muannas bo‘lsa ة siz (ثَلَاثُ نِسَاءٍ).",
      "15-darsda nakra ismdan keyin fe’liy jumla kelsa «-gan» bilan sifat bo‘lishini ko‘rgandik. Agar nakra ismdan keyin ismiya jumla kelsa, o‘zbekchada «-li» qo‘shimchasi bilan sifat bo‘ladi: فَرَسًا قِيمَتُهُ خَمْسُ جَنِيهَاتٍ (qiymati besh tangali ot).",
    ],
    tip: "Jins teskariligini tekshirish uchun ma’dudning jam shakliga emas, birlik shakliga qarang (كُتُبٌ → كِتَابٌ — muzakkar, demak ثَلَاثَةُ).",
  },
  'me-22': {
    explanation: [
      "11 dan 99 gacha bo‘lgan sonlarda ma’dud butunlay boshqacha keladi: u ko‘plikda emas, balki mufrad (birlik), nakra va mansub (fathali) bo‘ladi: عِشْرُونَ كِتَابًا (20 ta kitob), ثَلَاثُونَ تِلْمِيذًا (30 ta o‘quvchi).",
      "O‘nliklarning o‘zi (عِشْرُونَ، ثَلَاثُونَ، سِتُّونَ) muzakkar va muannas uchun bir xil ishlatiladi. Lekin «وَ» bilan bog‘langan murakkab sonlarda (masalan 55) birlik soni ma’dudga teskari jinsda bo‘ladi: بِخَمْسَةٍ وَ خَمْسِينَ تِلْمِيذًا.",
    ],
    tip: "«كَمْ يُسَاوِي؟» (qancha turadi?) savoli bozor va kundalik suhbatlarda eng ko‘p ishlatiladigan foydali iboradir.",
  },
  'me-23': {
    explanation: [
      "Arab sonlarini 3 ta sodda jadval qilib yodlab olish eng oson usul: 1) 3–10 oralig‘i — ma’dud jam va majrur (ثَلَاثَةُ كُتُبٍ); 2) 11–99 oralig‘i — ma’dud mufrad va mansub (عِشْرُونَ كِتَابًا); 3) 100 va undan yuqori — ma’dud mufrad va majrur (مِئَةُ كُرَّاسٍ، أَلْفُ رِيشَةٍ).",
      "Shuningdek, 11–19 sonlari (12 dan tashqari) ikki qismi ham doimo fatha bilan o‘qiladi: خَمْسَةَ عَشَرَ (hatto katta son ichida kelsa ham).",
    ],
    tip: "Shu 3 ta qisqa qoliplarni eslab qolsangiz, barcha arab sonlarini xatosiz o‘qiy olasiz.",
  },
  'me-24': {
    explanation: [
      "20–23-darslarda o‘rganilgan sonlar tizimini mustahkamlash uchun mustaqil mashq darsi. Har bir son guruhini o‘qiganda avval birlik-ko‘plik va kasra-fatha holatini tekshiring.",
      "Masalan, «7 ta kitob», «15 ta daftar», «100 ta qalam» kabi birikmalarni o‘zingiz mustaqil yozib, harakatlarini qo‘yib ko‘ring.",
    ],
    tip: "Kitobning 59-betidagi mashqlarni ovoz chiqarib o‘qing — sonlar tezroq yodda qoladi.",
  },
  'me-25': {
    explanation: [
      "Harfi jorlarni birgina lug‘at ma’nosiga bog‘lab qo‘ymaslik kerak — ular gapning ma’nosiga qarab mos tarjima qilinadi. Masalan, «لِ» harfi ko‘pincha «uchun» deb tarjima qilinadi, lekin egalik ifodalaganda o‘zbekchada «-da ... bor» ma’nosini beradi.",
      "«لِلْإِنْسَانِ رَأْسٌ وَاحِدٌ» jumlasini «inson uchun bitta bosh» emas, balki tabiiy o‘zbek tilida «bir insonda bitta bosh bor» deb tarjima qilish to‘g‘ri bo‘ladi.",
    ],
    tip: "«لِي كِتَابٌ» — menda kitob bor; «لَكَ قَلَمٌ» — senda qalam bor.",
  },
  'me-26': {
    explanation: [
      "Arab tilida «لَا» harfi bir necha vazifada keladi: biz bungacha fe’li nahiy (لَا تَلْعَبْ) va fe’li nafiy (لَا يَلْعَبُ) ni ko‘rdik. Savolga to‘g‘ridan-to‘g‘ri «yo‘q» deb rad javobi beruvchi «لَا» esa «harfi raddiya» deyiladi.",
      "Shuning uchun «لَا، لَا أُحِبُّهُ» jumlasidagi birinchi لَا «yo‘q» (raddiya), ikkinchisi esa fe’lning inkori (nafiy) bo‘ladi.",
    ],
    tip: "«هَلْ تُحِبُّهُ؟ — لَا، لَا أُحِبُّهُ» (Uni yoqtirasanmi? — Yo‘q, uni yoqtirmayman).",
  },
  'me-27': {
    explanation: [
      "Arab tilida muannas (ayol jinsidagi) ismni 3 ta asosiy alomatdan tanib olamiz: 1) oxirida toi ta’nis (ة: اِمْرَأَةٌ، مِحْبَرَةٌ), 2) alifi maqsura (ى: يُسْرَى، يُمْنَى), 3) alifi mamduda (اء: بَيْضَاءُ، صَحْرَاءُ). Bundan tashqari, insonning juft a’zolari (qo‘l, oyoq, ko‘z, quloq) alomatsiz ham muannas sanaladi.",
      "«مَا» nafiyasi boshqa inkor harflaridan ikki xususiyati bilan farq qiladi: u moziy va muzore’ga o‘zgartirishsiz kiradi va «مَا» bilan fe’l orasiga boshqa so‘z tushishi mumkin (مَا هٰذَا ضَرَبْتُ — men buni urmadim).",
      "«كُلُّ» so‘zi gap boshida kelsa mubtado bo‘ladi (كُلُّكُمْ مُجْتَهِدُونَ — har biringiz g‘ayratlisiz). Gap ichida kelsa esa o‘zidan oldingi ism yoki zamirni ta’kidlab keladi.",
    ],
    tip: "Toq a’zolar muzakkar (رَأْسٌ وَاحِدٌ), juft a’zolar muannas (يَدٌ يُمْنَى — o‘ng qo‘l) bo‘ladi.",
  },
  'me-28': {
    explanation: [
      "«كَيْفَ» (qanday?) so‘roq olmoshi ismdan oldin kelsa xabari muqaddam bo‘ladi (كَيْفَ حَالُكَ؟ — ahvoling qanday?). Agar fe’ldan oldin kelsa, o‘rniga qarab hol yoki maf’ul vazifasini bajaradi.",
      "«عِنْدَ» (oldida / -da) so‘zi hech qachon izofasiz yolg‘iz uchramaydi: u makon zarfi (عِنْدَكَ — senda), zamon zarfi (عِنْدَ وَقْتِ الْخُطْبَةِ — xutba vaqtida) yoki harfi jor bilan majrur (مِنْ عِنْدِ مُعَلِّمِي — muallimimning oldidan) bo‘ladi.",
      "Arab tilidagi duo va tilak jumlalari («jumlai duoiyya») yozuvda moziy shaklida keladi, ammo tarjimada tilak/buyruq ma’nosini beradi: حَفِظَكَ اللَّهُ (Alloh seni saqlasin!).",
    ],
    tip: "«رَحِمَهُ اللَّهُ» (Alloh rahmat qilsin) va «جَزَاكَ اللَّهُ خَيْرًا» ham jumlai duoiyyalardir.",
  },
  'me-29': {
    explanation: [
      "Ba’zan «وَ» va «لَا» ketma-ket keladi (وَ لَا أَبَوَاهُ). Tarkibda birinchisi harfi otifa, ikkinchisi «zoida» deb aytilsa ham, tarjimada «na» ma’nosini beradi («va na ota-onasi»).",
      "Fe’lga mutakallim «ي» (meni/menga) qo‘shilganda, fe’l oxirini kasraga aylanib qolishdan saqlash uchun o‘rtaga «نِ» qo‘shiladi. Bu «nuni viqoya» (saqlash nuni) deyiladi: يَشْكُرُ + ي → يَشْكُرُنِي.",
    ],
    tip: "Nuni viqoya ma’no o‘zgartirmaydi — u faqat fe’lning oxirgi harakatini himoya qiladi.",
  },
  'me-30': {
    explanation: [
      "Ushbu mustaqil darsda 28–29-darslarda o‘rganilgan كَيْفَ, عِنْدَ, duoiyya jumla hamda nuni viqoyani amalda mustahkamlash ko‘zda tutilgan.",
      "O‘zingiz bilgan fe’llarga ـنِي (meni/menga) qo‘shib, nuni viqoyani to‘g‘ri talaffuz qilishni mashq qiling.",
    ],
    tip: "Masalan: يَسْمَعُنِي (meni eshitadi), يُسَاعِدُنِي (menga yordam beradi), ضَرَبَنِي (meni urdi).",
  },
  'me-31': {
    explanation: [
      "31-dars — murakkabroq tarkiblarga (32–37-darslarga) o‘tishdan oldingi umumiy takrorlash darsi. Shu paytgacha o‘tilgan barcha qoidalarni bir ko‘zdan kechirib olish tavsiya etiladi.",
      "Ayniqsa mubtado-xabar, izofa, mavsuf-sifat, adad-ma’dud, zamirlar va fe’l turlarini tez ajrata olishingiz keyingi darslarni osonlashtiradi.",
    ],
    tip: "Kitobning 65-betiga o‘tib, matndagi har bir fe’lning zamoni va foilini aniqlab chiqing.",
  },
  'me-32': {
    explanation: [
      "O‘zbek tilida ham, arab tilida ham bitta ega (mubtado) haqida bir nechta xabar berish mumkin. Birinchi xabar oddiy ism yoki mavsuf-sifat bo‘lishi, ikkinchi xabar esa butun bir jumla bo‘lishi mumkin.",
      "Bunday paytda har bir xabar mubtadoga bog‘lanishini tekshiring: jumla xabardagi zamir (masalan, تُحِبُّهَا dagi «هَا») albatta bosh mubtadoga (عَائِشَةُ) qaytadi.",
    ],
    tip: "«عَائِشَةُ تِلْمِيذَةٌ مُجْتَهِدَةٌ» — 1-xabar; «تُحِبُّهَا مُعَلِّمَتُهَا» — 2-xabar.",
  },
  'me-33': {
    explanation: [
      "Mubtado va xabarning oldiga kirib, mubtadoni rof («ismi»), xabarni esa nasb («xabari») qiluvchi maxsus fe’llar «af’oli noqisa» (كَانَ va sheriklari) deyiladi. Bu qoida nafaqat moziyda (كَانَ الْبَرْدُ شَدِيدًا), balki muzore’da ham (يَكُونُ الْبَرْدُ شَدِيدًا) bir xil ishlaydi.",
      "«أَمَّا» bog‘lovchisi ikki holatda keladi: 1) gap ma’nosini ta’kidlab (shartiya/ta’kidiya: أَمَّا خَالِدٌ فَمُسَافِرٌ — ammo Xolid albatta safarda), 2) ikki qarama-qarshi holatni solishtirib (tafsiliya: daftarim toza, ammo daftaring kir). Ikkala holatda ham javobiga «فَ» keladi.",
    ],
    tip: "Af’oli noqisa ro‘yxatidan eng ko‘p uchraydiganlari: كَانَ (edi), صَارَ (bo‘ldi), لَيْسَ (emas), أَصْبَحَ (tong otganda bo‘ldi).",
  },
  'me-34': {
    explanation: [
      "Mubtado bilan xabarni bog‘lovchi «oid zamir» 3 xil ko‘rinishda keladi: foil zamir (2-dars), maf’ul zamir (18-dars) va harfi jor bilan majrur zamir (shu 34-dars).",
      "«الْحَجَرُ يَبْنُونَ مِنْهُ الْبُيُوتَ» jumlasida «مِنْهُ» dagi «هُ» majrur zamiri mubtado «الْحَجَرُ» ga qaytadi va tarjimada «toshdan» deb mubtadoni zamir o‘rniga qo‘yib tushunamiz.",
    ],
    tip: "Oid zamirni topish uchun xabar ichidan mubtado bilan jins va sonda mos keluvchi olmoshni qidiring.",
  },
  'me-35': {
    explanation: [
      "Fe’lning ta’siri faqat bajaruvchining o‘zida qolsa — «lozim» (o‘timsiz) fe’l (نَامَ الْوَلَدُ — bola uxladi; maf’ul kerak emas). Ta’siri boshqa narsaga o‘tsa — «mutaaddiy» (o‘timli) fe’l.",
      "Mutaaddiy fe’llar 1, 2 yoki 3 ta maf’ul olishi mumkin: قَطَعَ (kesdi — 1 maf’ul), أَعْطِ (ber — 2 maf’ul: kimga? nimani?), أَعْلَمْتُ (bildirdim — 3 maf’ul).",
      "«مَاذَا تَصْنَعُ؟» (nima qilyapsan?) jumlasida sodda usul sifatida مَاذَا ni mutaaddiy fe’lga maf’ul, تَصْنَعُ ni أَنْتَ foili yashirin muzore’ deb tarkib qilamiz.",
    ],
    tip: "Fe’l lozim yoki mutaaddiy ekanini «nimani?» savoli bilan darhol bilib olishingiz mumkin.",
  },
  'me-36': {
    explanation: [
      "O‘zbek tilidagi «kattaroq, kichikroq» kabi qiyosiy sifat arab tilida «ismi tafzil» deyiladi va أَفْعَلُ vaznida keladi (أَكْبَرُ، أَصْغَرُ). Ko‘pincha «مِنْ» harfi jori bilan qo‘llanadi: هُوَ أَكْبَرُ مِنِّي (u mendan kattaroq).",
      "«لَمَّا» so‘zi qaysi zamondagi fe’ldan oldin kelishiga qarab butunlay boshqa ma’no beradi: moziy oldida zarf bo‘lib «-gach» ma’nosini beradi (لَمَّا أَكَلْنَا — yeb bo‘lgach), muzore’ oldida esa kuchli inkor (jahd) bo‘ladi (لَمَّا يَضْرِبْ — hech ham urmadi).",
    ],
    tip: "«لَمَّا» dan keyin moziy ko‘rsangiz — «-gach», muzore’ ko‘rsangiz — «hech ham» deb tarjima qiling.",
  },
  'me-37': {
    explanation: [
      "«عِنْدَ مَا» birikmasidagi «مَا» masdariya bo‘lib, o‘zidan keyingi fe’lni masdar ma’nosiga aylantiradi. Masalan, «عِنْدَ مَا أَذْهَبُ» aslida «عِنْدَ ذَهَابِي» (borayotgan vaqtimda) demakdir.",
      "«سَمْعًا وَ طَاعَةً» iborasining so‘zma-so‘z ma’nosi «eshitish va itoat qilish», ammo jonli o‘zbek tilida uni «xo‘p bo‘ladi!» deb tarjima qilamiz. Tarkibda ikkala so‘z ham mahzuf fe’llarining (أَسْمَعُ، أُطِيعُ) maf’uli mutlaqidir.",
    ],
    tip: "«عِنْدَ مَا» vaqt bildiruvchi bog‘lovchi gaplarni qurishda kundalik arab tilida ham keng qo‘llanadi.",
  },
  'me-38': {
    explanation: [
      "Bu mustaqil dars majhul fe’llarga (9-dars) tabiiy o‘zbekcha ma’no berishni mashq qildiradi. Eslab qoling: majhulda bajaruvchi aytilmaydi, balki ishning o‘zi bajarilgani aytiladi.",
      "Masalan: كُتِبَ (yozildi), يُكْتَبُ (yoziladi), فُتِحَ (ochildi), يُفْتَحُ (ochiladi), قُرِئَ (o‘qildi), يُقْرَأُ (o‘qiladi).",
    ],
    tip: "Noibi foilni gapdagi asosiy ega sifatida tarjima qiling: كُتِبَ الدَّرْسُ → dars yozildi.",
  },
  'me-39': {
    explanation: [
      "Arab tilida so‘roq harfi (أَ / هَلْ) doimo jumlaning boshida tursa ham, o‘zbekchada «-mi?» qo‘shimchasi gapning oxiridagi fe’lga qo‘shilib tarjima qilinadi.",
      "Masalan, «أَ أَنْتَ وَسَّخْتَ هٰذَا الْكُرَّاسَ؟» jumlasida «أَ» boshda أَنْتَ yonida turibdi, lekin tarjimada «Sen bu daftarni kir qildingmi?» deb aytamiz.",
    ],
    tip: "So‘roq ma’nosi ko‘proq fe’lga yoki urg‘u berilgan so‘zga tushadi.",
  },
  'me-40': {
    explanation: [
      "«كَ» harfi jori o‘xshatish («kabi, -ga o‘xshash») ma’nosini bergani uchun «harfi tashbeh» deyiladi. O‘zidan keyingi ismni majrur qiladi.",
      "Tarkibda «كَ» bilan ism (كَالْبُرْتُقَالِ) jor-majrur bo‘lib, mahzuf يُشْبِهُ («o‘xshaydi») fe’liga mutaallaq bo‘ladi va oldingi ismga sifat vazifasini bajaradi.",
    ],
    tip: "كَالْقَمَرِ (oy kabi), كَالْأَسَدِ (sher kabi) — juda ko‘p ishlatiladigan tashbeh birikmalaridir.",
  },
  'me-41': {
    explanation: [
      "«إِذَا» ning ikki vazifasini javobidan ajratish juda oson: agar javobida «فَ» kelsa — shartiya («agar»), kelmasa — zamon zarfi («...gan vaqtda»). Masalan: إِذَا أَرَدْتَ ... فَاجْتَهِدْ (agar xohlasang ... g‘ayrat qil).",
      "«قَطُّ» zamon zarfi bo‘lib, inkor gaplarda «hech ham» degan ma’noni kuchaytiradi. Shuningdek, «قَرِيبٌ» (yaqin) so‘zidan keyin keladigan «مِنْ» o‘zbekchaga «-dan» emas, «-ga» deb tarjima qilinadi (قَرِيبٌ مِنَ السُّوقِ — bozorga yaqin).",
    ],
    tip: "Xuddi shunday «بَعِيدٌ عَنْ» esa «-dan uzoq» ma’nosini beradi.",
  },
  'me-42': {
    explanation: [
      "15-darsda hol odatda nakra mansub bo‘lishini o‘tgandik. Ba’zan esa u istisno tarzida ma’rifa izofali holda ham uchraydi: وَحْدِي (yolg‘iz o‘zim), وَحْدَكَ (yolg‘iz o‘zing), وَحْدَهُ (yolg‘iz o‘zi).",
      "Ikkinchi qoida: ikki maf’ul oladigan fe’l (masalan, سَمَّى — nomladi) majhulga aylantirilsa (يُسَمَّى — nomlanadi), 1-maf’ul noibi foil bo‘lib marfu’ga aylanadi, 2-maf’ul esa mansubligicha qoladi.",
    ],
    tip: "«ذَهَبْتُ وَحْدِي» (men yolg‘iz o‘zim ketdim) — kundalik nutqda juda kerakli ibora.",
  },
  'me-43': {
    explanation: [
      "O‘tgan zamondagi inkorni («yozmadi, bormadi») ifodalashning eng ko‘p uchraydigan usuli — «fe’li jahd». U muzore’ fe’lidan yasaladi (لَمْ + jazm), ammo ma’nosi moziy (o‘tgan) zamonda bo‘ladi!",
      "Sokin qilish qoidasi fe’li nahiy (16-dars) bilan bir xil: mufradlarda oxiri sokin bo‘ladi, tasniya/muzakkar jam/muannas mufradda «ن» tushiriladi (لَمْ يَكْتُبَا، لَمْ يَكْتُبُوا، لَمْ تَكْتُبِي), ikki muannas jamda esa «ن» qoladi (لَمْ يَكْتُبْنَ، لَمْ تَكْتُبْنَ).",
    ],
    tip: "«لَمْ يَكْتُبْ» — yozmadi (o‘tgan); «لَا يَكْتُبُ» — yozmaydi (hozirgi/kelasi); «لَا تَكْتُبْ» — yozma (buyruq inkori).",
  },
  'me-44': {
    explanation: [
      "«لَيْسَ» af’oli noqisalardan bo‘lib, «emas» ma’nosini beradi. Ko‘pincha uning xabariga «بِ» harfi jori qo‘shilib keladi: هُوَ لَيْسَ بِغَنِيٍّ.",
      "Bu yerda «بِ» tarkibda zoida (ortiqcha) deyilsa ham, ma’noda inkorni kuchaytiradi: «U hech ham boy emas». Xabar tashqi ko‘rinishda kasrali bo‘ladi, ammo mahallan (o‘rni jihatidan) mansubdir.",
    ],
    tip: "«لَسْتُ بِعَالِمٍ» — men hech ham olim emasman.",
  },
  'me-45': {
    explanation: [
      "Qalb (aql va gumon) bilan bog‘liq fe’llar «af’oli qulub» deyiladi (مَثَلًا: ظَنَّ — o‘yladi/gumon qildi, عَلِمَ — bildi). Ular ikki maf’ulli fe’llar bo‘lib, mubtado va xabar oldiga kirib, mubtadoni 1-maf’ul, xabarni 2-maf’ul qilib oladi.",
      "Ba’zan «أَظُنُّ فِي الْخِزَانَةِ» kabi qisqa gaplarda 1-maf’ul (هُوَ) mahzuf bo‘lib keladi.",
    ],
    tip: "«أَظُنُّ أَنَّهُ فِي الْبَيْتِ» shaklida أَنَّ bilan ham keng qo‘llaniladi.",
  },
  'me-46': {
    explanation: [
      "«مِنْ فَضْلِكَ» — muloyim iltimos iborasi («iltimos, marhamat qilib»). «كَمْ» (qancha?) esa o‘ta noaniq so‘roq so‘zi bo‘lgani uchun o‘zidan keyin mufrad mansub «tamyiz» talab qiladi (كَمْ كِتَابًا؟).",
      "كَمْ ning gapdagi vazifasi tamyiziga va undan keyingi so‘zga qarab 8 xil bo‘ladi: lozim fe’l yoki zarf/jor-majrurdan oldin — mubtado; mutaaddiy fe’ldan oldin — maf’ul; masofa/vaqt tamyizi bilan — zarfi makon/zamon; fe’l o‘zagidan tamyiz bilan — maf’uli mutlaq; ma’rifa ismdan oldin — xabari muqaddam; harfi jor bilan (بِكَمْ) — majrur.",
    ],
    tip: "«بِكَمْ هٰذَا؟» (Bu qancha turadi?) — savdo-sotiqda eng muhim savollardan biri.",
  },
  'me-47': {
    explanation: [
      "47-dars — «كَمْ» ning barcha 8 holatini o‘zlashtirish uchun mustaqil mashq darsi. Har bir jumlada avval tamyizni, so‘ng undan keyingi so‘zning turini (lozim/mutaaddiy/zarf/ma’rifa) aniqlang.",
      "Bu usul bilan كَمْ ning tarkibini adashtirmasdan tez topasiz.",
    ],
    tip: "Kitobning 80–82-betlaridagi 8 ta misolni birma-bir daftar bilan solishtirib ko‘ring.",
  },
  'me-48': {
    explanation: [
      "Ikki bo‘lakni bir-biriga bog‘lab «-gan / -digan» ma’nosini beruvchi so‘z «ismi mavsula» deyiladi. «مَا» — umumiy mavsula (hamma narsaga), «مَنْ» — oqil kishilarga, «الَّذِي / الَّتِي» esa jins va sonda o‘zgaruvchi xususiy mavsula. Mavsuladan keyin kelgan tushuntiruvchi jumla «sila» deyiladi.",
      "Af’oli noqisalarning xabari jor-majrur yoki zarf bo‘lsa, ismidan oldin kelishi mumkin: لَيْسَ لَهُ زَوْجَةٌ (unda ayoli yo‘q). Ismi o‘z o‘rnidan kech qolgani uchun muannas (زَوْجَةٌ) bo‘lsa ham, لَيْسَ muzakkar holda kelaveradi.",
    ],
    tip: "Mavsula jadvalidagi 6 ta asosiy shaklni yodlang: الَّذِي، الَّتِي، اللَّذَانِ، اللَّتَانِ، الَّذِينَ، اللَّوَاتِي.",
  },
  'me-49': {
    explanation: [
      "Odatda mavsulaning silasi fe’liy jumla bo‘ladi (48-dars). Lekin bu darsda mubtado va xabar (jumlai ismiya) ham sila bo‘lib kelishini ko‘ramiz.",
      "Masalan, «مِنَ الْحَيَوَانَاتِ مَا هُوَ أَهْلِيٌّ» (hayvonlardan xonakisi bor) jumlasida «هُوَ أَهْلِيٌّ» (mubtado-xabar) butunligicha «مَا» mavsulasiga sila bo‘lib kelmoqda.",
    ],
    tip: "Sila ichida albatta mavsulaga qaytuvchi zamir (masalan, هُوَ) bo‘ladi.",
  },
  'me-50': {
    explanation: [
      "Bu darsda bitta uzun jumla ichida ikkita mavsula ketma-ket kelgandagi tarkib usuli ko‘rsatilgan. Sir — jumlani bo‘laklarga bo‘lib o‘qishda!",
      "1-bo‘lak: الْفَوَاكِهُ الَّتِي تُؤْكَلُ (yeyiladigan mevalar — bosh mubtado). 2-bo‘lak: مِنْهَا مَا هُوَ حُلْوٌ (ulardan shirini bor — xabar). 3-bo‘lak: كَالتُّفَّاحِ وَ الْعِنَبِ (olma va uzumga o‘xshash — sifat).",
    ],
    tip: "Uzun arabcha jumlalarni qo‘rqmasdan mubtado + sifat + xabar qismlariga ajratib o‘qing.",
  },
  'me-51': {
    explanation: [
      "Biror ish-harakatning boshlanganini («boshladi, kirishdi») bildiruvchi fe’llar «af’oli shuru’» deyiladi: أَخَذَ، جَعَلَ، شَرَعَ، طَفِقَ. Ularning xabari doimo muzore’ fe’li bo‘ladi: أَخَذَ يَقْرَأُ (o‘qiy boshladi).",
      "«إِذَنْ» (unday bo‘lsa / demak) harfi uch xil keladi: 1) gap boshida kelsa va keyin muzore’ tursa — muzore’ni nasb qiladi (إِذَنْ أُكْرِمَكَ); 2) gap o‘rtasida kelsa — nasb qilmaydi (أَنَا إِذَنْ أُكْرِمُكَ); 3) ismdan oldin kelsa ham amal qilmaydi.",
    ],
    tip: "أَخَذَ so‘zi yolg‘iz kelsa «oldi», muzore’ bilan kelsa «boshladi» ma’nosini beradi.",
  },
  'me-52': {
    explanation: [
      "«إِنَّ» va uning sheriklari (أَنَّ، كَأَنَّ، لَيْتَ، لَعَلَّ) «hurufi mushabbahati bil-fe’l» deyiladi. Ular كَانَ ning teskarisi kabi amal qiladi: mubtadoni nasb («ismi»), xabarni rof («xabari») qiladi (إِنَّ زَيْدًا عَالِمٌ). إِنَّ gap boshida, أَنَّ gap o‘rtasida keladi.",
      "«أَيُّ» (qaysi?) so‘roq, shart yoki nido uchun ishlatiluvchi moslashuvchan so‘z bo‘lib, muannasi «أَيَّةُ» dir. Ko‘pincha biror ism yoki zamirga muzof bo‘lib keladi (أَيُّ الْحَيَوَانَاتِ؟).",
      "Kitobning so‘nggi xulosasi — holning 4 ko‘rinishi: 1) mufrad nakra mansub (رَائِقًا), 2) jumlai fe’liya (يَلْعَبُ), 3) izofali ma’rifa (وَحْدِي), 4) oldida «vovi holiya» (وَ) bilan keladigan jumlai ismiya (وَ فِي فَمِهِ قِطْعَةُ لَحْمٍ).",
    ],
    tip: "كَانَ = ism rof, xabar nasb · إِنَّ = ism nasb, xabar rof. Bu ikki qarama-qarshi qoidani juft holda yodlang!",
  },
};
