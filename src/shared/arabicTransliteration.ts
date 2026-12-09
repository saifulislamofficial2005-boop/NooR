/**
 * Pure Offline Arabic-to-Bengali & Arabic-to-Latin Phonetic Transliteration Engine
 * for canonical Uthmani Quranic script.
 *
 * Helps non-Arabic readers follow Quranic recitation phonetically in Bengali or Latin
 * script alongside authentic translations and audio recitation.
 */

const FATHA = '\u064E';
const DAMMA = '\u064F';
const KASRA = '\u0650';
const FATHATAN = '\u064B';
const DAMMATAN = '\u064C';
const KASRATAN = '\u064D';
const SHADDA = '\u0651';
const SUKUN = '\u0652';
const SUPERSCRIPT_ALIF = '\u0670';
const MADDA_ABOVE = '\u0653';
const SMALL_HIGH_ROUNDED_ZERO = '\u06DF';
const SMALL_HIGH_UPRIGHT_ZERO = '\u06E0';
const ALIF_WASLA = '\u0671';

const DIACRITICS = new Set([
  FATHA,
  DAMMA,
  KASRA,
  FATHATAN,
  DAMMATAN,
  KASRATAN,
  SHADDA,
  SUKUN,
  SUPERSCRIPT_ALIF,
  MADDA_ABOVE,
  SMALL_HIGH_ROUNDED_ZERO,
  SMALL_HIGH_UPRIGHT_ZERO,
  '\u0654',
  '\u0655',
  '\u0656',
  '\u0657',
  '\u065E',
  '\u06E1',
  '\u06E2',
  '\u06E3',
  '\u06E4',
  '\u06E5',
  '\u06E6',
  '\u06E7',
  '\u06E8',
  '\u06EA',
  '\u06EB',
  '\u06EC',
  '\u06ED',
  '\u0640', // Tatweel
]);

// Quranic pause / waqf / rub-el-hizb marks ignored during phonetic output
const SKIP_MARKS = new Set([
  '\u06D6',
  '\u06D7',
  '\u06D8',
  '\u06D9',
  '\u06DA',
  '\u06DB',
  '\u06DC',
  '\u06DD',
  '\u06DE',
  '\u06E9',
]);

const SUN_LETTERS = new Set([
  'ت',
  'ث',
  'د',
  'ذ',
  'ر',
  'ز',
  'س',
  'ش',
  'ص',
  'ض',
  'ط',
  'ظ',
  'ل',
  'ن',
]);

interface ConsonantMap {
  bn: string;
  la: string;
}

const CONSONANTS: Record<string, ConsonantMap> = {
  'ا': { bn: 'আ', la: 'a' },
  [ALIF_WASLA]: { bn: 'আ', la: 'a' },
  'أ': { bn: 'আ', la: 'a' },
  'إ': { bn: 'ই', la: 'i' },
  'آ': { bn: 'আ', la: 'aa' },
  'ء': { bn: 'আ', la: "'" },
  'ؤ': { bn: 'উ', la: "'" },
  'ئ': { bn: 'ই', la: "'" },
  'ب': { bn: 'ব', la: 'b' },
  'ت': { bn: 'ত', la: 't' },
  'ة': { bn: 'ত', la: 't' },
  'ث': { bn: 'ছ', la: 'th' },
  'ج': { bn: 'জ', la: 'j' },
  'ح': { bn: 'হ', la: 'h' },
  'خ': { bn: 'খ', la: 'kh' },
  'د': { bn: 'দ', la: 'd' },
  'ذ': { bn: 'য', la: 'dh' },
  'ر': { bn: 'র', la: 'r' },
  'ز': { bn: 'য', la: 'z' },
  'س': { bn: 'স', la: 's' },
  'ش': { bn: 'শ', la: 'sh' },
  'ص': { bn: 'স', la: 's' },
  'ض': { bn: 'দ', la: 'd' },
  'ط': { bn: 'ত', la: 't' },
  'ظ': { bn: 'য', la: 'z' },
  'ع': { bn: 'আ', la: "'" },
  'غ': { bn: 'গ', la: 'gh' },
  'ف': { bn: 'ফ', la: 'f' },
  'ق': { bn: 'ক', la: 'q' },
  'ك': { bn: 'ক', la: 'k' },
  'ل': { bn: 'ল', la: 'l' },
  'م': { bn: 'ম', la: 'm' },
  'ن': { bn: 'ন', la: 'n' },
  'ه': { bn: 'হ', la: 'h' },
  'و': { bn: 'ও', la: 'w' },
  'ي': { bn: 'ই', la: 'y' },
  'ى': { bn: 'আ', la: 'a' },
};

interface ParsedToken {
  base: string;
  marks: string;
  hasShadda: boolean;
  hasSukun: boolean;
  hasLongA: boolean;
  vowel: 'a' | 'i' | 'u' | 'an' | 'in' | 'un' | null;
}

function tokenizeArabicWord(raw: string): ParsedToken[] {
  const tokens: ParsedToken[] = [];
  for (const ch of raw) {
    if (SKIP_MARKS.has(ch)) continue;
    if (DIACRITICS.has(ch)) {
      const prev = tokens[tokens.length - 1];
      if (!prev) continue;
      prev.marks += ch;
      if (ch === SHADDA) prev.hasShadda = true;
      if (ch === SUKUN || ch === '\u06E1') prev.hasSukun = true;
      if (ch === SUPERSCRIPT_ALIF || ch === MADDA_ABOVE) prev.hasLongA = true;
      if (ch === FATHA) prev.vowel = 'a';
      else if (ch === KASRA) prev.vowel = 'i';
      else if (ch === DAMMA) prev.vowel = 'u';
      else if (ch === FATHATAN) prev.vowel = 'an';
      else if (ch === KASRATAN) prev.vowel = 'in';
      else if (ch === DAMMATAN) prev.vowel = 'un';
    } else if (CONSONANTS[ch]) {
      tokens.push({
        base: ch,
        marks: '',
        hasShadda: false,
        hasSukun: false,
        hasLongA: ch === 'آ',
        vowel: ch === 'آ' ? 'a' : null,
      });
    }
  }
  return tokens;
}

const KNOWN_WORDS_BN: Record<string, string> = {
  'بِسْمِ': 'বিসমি',
  'اللَّهِ': 'ল্লাহি',
  'ٱللَّهِ': 'ল্লাহি',
  'اللَّهُ': 'আল্লাহু',
  'ٱللَّهُ': 'আল্লাহু',
  'اللَّهَ': 'আল্লাহা',
  'ٱللَّهَ': 'আল্লাহা',
  'ٱلرَّحْمَٰنِ': 'র-রহমানি',
  'الرَّحْمَٰنِ': 'র-রহমানি',
  'ٱلرَّحِيمِ': 'র-রহীম',
  'الرَّحِيمِ': 'র-রহীম',
  'ٱلْحَمْدُ': 'আলহামদু',
  'لِلَّهِ': 'লিল্লাহি',
  'رَبِّ': 'রব্বি',
  'ٱلْعَٰلَمِينَ': 'ল-আলামীন',
  'مَٰلِكِ': 'মালিকি',
  'يَوْمِ': 'ইয়াওমি',
  'ٱلدِّينِ': 'দ-দীন',
  'إِيَّاكَ': 'ইয়্যাকা',
  'نَعْبُدُ': 'না’বুদু',
  'وَإِيَّاكَ': 'ওয়া ইয়্যাকা',
  'نَسْتَعِينُ': 'নাসতাঈন',
  'ٱهْدِنَا': 'ইহদিনা',
  'ٱلصِّرَٰطَ': 'স-সিরাতা',
  'ٱلْمُسْتَقِيمَ': 'ল-মুসতাকীম',
  'قُلْ': 'কুল',
  'هُوَ': 'হুওয়া',
  'أَحَدٌ': 'আহাদ',
  'ٱلصَّمَدُ': 'স-সমাদ',
  'وَلَا': 'ওয়ালা',
  'إِلَّا': 'ইল্লা',
  'فِى': 'ফী',
  'فِي': 'ফী',
  'عَلَىٰ': 'আলা',
  'إِلَىٰ': 'ইলা',
  'مِنَ': 'মিনা',
  'مِن': 'মিন',
  'عَن': 'আন',
  'ذَٰلِكَ': 'যালিকা',
  'هَٰذَا': 'হাযা',
};

const KNOWN_WORDS_LA: Record<string, string> = {
  'بِسْمِ': 'Bismi',
  'اللَّهِ': 'llahi',
  'ٱللَّهِ': 'llahi',
  'اللَّهُ': 'Allahu',
  'ٱللَّهُ': 'Allahu',
  'اللَّهَ': 'Allaha',
  'ٱللَّهَ': 'Allaha',
  'ٱلرَّحْمَٰنِ': 'r-Rahmani',
  'الرَّحْمَٰنِ': 'r-Rahmani',
  'ٱلرَّحِيمِ': 'r-Rahim',
  'الرَّحِيمِ': 'r-Rahim',
  'ٱلْحَمْدُ': 'Alhamdu',
  'لِلَّهِ': 'lillahi',
  'رَبِّ': 'Rabbi',
  'ٱلْعَٰلَمِينَ': 'l-‘Alamin',
  'إِيَّاكَ': 'Iyyaka',
  'نَعْبُدُ': 'na‘budu',
  'نَسْتَعِينُ': 'nasta‘in',
  'قُلْ': 'Qul',
  'هُوَ': 'Huwa',
  'أَحَدٌ': 'Ahad',
  'فِى': 'fi',
  'فِي': 'fi',
  'عَلَىٰ': '‘ala',
  'إِلَىٰ': 'ila',
  'ذَٰلِكَ': 'dhalika',
  'هَٰذَا': 'hadha',
};

function applyBengaliVowel(
  consonantBn: string,
  vowel: ParsedToken['vowel'],
  isLong: boolean,
  isInitialAlif: boolean
): string {
  // Independent Bengali vowel forms when the base letter is Alif/Hamza/Ayn-initial
  if (isInitialAlif) {
    if (vowel === 'a') return isLong ? 'আ' : 'আ';
    if (vowel === 'i') return isLong ? 'ঈ' : 'ই';
    if (vowel === 'u') return isLong ? 'ঊ' : 'উ';
    if (vowel === 'an') return 'আন';
    if (vowel === 'in') return 'ইন';
    if (vowel === 'un') return 'উন';
    return 'আ';
  }
  if (vowel === 'a') return isLong ? `${consonantBn}া` : `${consonantBn}া`;
  if (vowel === 'i') return isLong ? `${consonantBn}ী` : `${consonantBn}ি`;
  if (vowel === 'u') return isLong ? `${consonantBn}ূ` : `${consonantBn}ু`;
  if (vowel === 'an') return `${consonantBn}ান`;
  if (vowel === 'in') return `${consonantBn}িন`;
  if (vowel === 'un') return `${consonantBn}ুন`;
  return consonantBn;
}

function transliterateWordBn(rawWord: string): string {
  const cleaned = rawWord.replace(/[\u06D6-\u06DE\u06E9]/g, '').trim();
  if (!cleaned) return '';
  if (KNOWN_WORDS_BN[cleaned]) return KNOWN_WORDS_BN[cleaned];

  const tokens = tokenizeArabicWord(cleaned);
  if (tokens.length === 0) return '';

  let out = '';
  for (let i = 0; i < tokens.length; i += 1) {
    const tk = tokens[i];
    const next = tokens[i + 1];
    const prev = tokens[i - 1];
    const isLast = i === tokens.length - 1;

    // Definite article Al- (ال / ٱل)
    if (
      i === 0 &&
      (tk.base === 'ا' || tk.base === ALIF_WASLA) &&
      next?.base === 'ل' &&
      tokens[i + 2]
    ) {
      const third = tokens[i + 2];
      if (SUN_LETTERS.has(third.base) && third.hasShadda) {
        const sunC = CONSONANTS[third.base]?.bn ?? '';
        out += `আ${sunC}`;
        i += 1; // skip Lam; sun letter will emit next
        continue;
      }
      out += 'আল-';
      i += 1;
      continue;
    }

    // Silent Alif after plural Waw (وا) or small high zero
    if (
      tk.base === 'ا' &&
      (tk.marks.includes(SMALL_HIGH_ROUNDED_ZERO) ||
        (isLast && prev?.base === 'و' && !tk.vowel))
    ) {
      continue;
    }

    // Long vowel carriers (Alif / Alif Maqsura / Waw / Ya without vowel)
    if (
      (tk.base === 'ا' || tk.base === 'ى') &&
      !tk.vowel &&
      !tk.hasShadda &&
      prev &&
      prev.vowel === 'a'
    ) {
      if (!out.endsWith('া') && !out.endsWith('আ')) out += 'া';
      continue;
    }
    if (tk.base === 'و' && !tk.vowel && !tk.hasShadda && prev?.vowel === 'u') {
      continue;
    }
    if ((tk.base === 'ي' || tk.base === 'ى') && !tk.vowel && !tk.hasShadda && prev?.vowel === 'i') {
      continue;
    }

    // Taa Marbuta at end of word
    if (tk.base === 'ة' && isLast) {
      if (tk.vowel) {
        out += applyBengaliVowel('ত', tk.vowel, false, false);
      } else {
        out += 'হ';
      }
      continue;
    }

    const mapped = CONSONANTS[tk.base];
    if (!mapped) continue;

    // Vowel-carrier Alif / Hamza / Ayn
    const isPureVowelBase =
      tk.base === 'ا' ||
      tk.base === ALIF_WASLA ||
      tk.base === 'أ' ||
      tk.base === 'إ' ||
      tk.base === 'آ' ||
      tk.base === 'ء' ||
      tk.base === 'ؤ' ||
      tk.base === 'ئ';

    if (isPureVowelBase) {
      const v =
        tk.vowel ??
        (tk.base === 'إ' || tk.base === 'ئ' ? 'i' : tk.base === 'ؤ' ? 'u' : 'a');
      out += applyBengaliVowel(mapped.bn, v, tk.hasLongA, true);
      continue;
    }

    // Special consonant Waw / Ya with vowels vs consonant sound
    let consBn = mapped.bn;
    if (tk.base === 'و') {
      consBn = tk.vowel ? 'ওয়' : 'ও';
    } else if (tk.base === 'ي') {
      consBn = tk.vowel ? 'ইয়' : 'ই';
    } else if (tk.base === 'ع') {
      if (tk.vowel === 'i') {
        out += 'ঈ';
        continue;
      }
      if (tk.vowel === 'u') {
        out += 'উ';
        continue;
      }
      if (tk.vowel === 'a') {
        out += tk.hasLongA ? 'আ' : 'আ';
        continue;
      }
      out += '’';
      continue;
    }

    const isLongNext =
      tk.hasLongA ||
      (tk.vowel === 'a' && (next?.base === 'ا' || next?.base === 'ى') && !next.vowel) ||
      (tk.vowel === 'i' && next?.base === 'ي' && !next.vowel) ||
      (tk.vowel === 'u' && next?.base === 'و' && !next.vowel);

    // Shadda doubles the consonant gently
    const prefixDouble = tk.hasShadda && consBn.length === 1 ? `${consBn}্` : '';

    if (tk.vowel === 'a' && !isLongNext && !tk.hasLongA) {
      // Bengali inherent 'অ/আ' sound for short Fatha keeps words natural (e.g., রব্বি, হামদু)
      out += `${prefixDouble}${consBn}`;
      if (tk.base === 'و' || tk.base === 'ي') out += 'া';
    } else if (tk.vowel) {
      out += `${prefixDouble}${applyBengaliVowel(consBn, tk.vowel, isLongNext, false)}`;
    } else {
      out += `${prefixDouble}${consBn}`;
    }
  }

  return out;
}

function transliterateWordLatin(rawWord: string): string {
  const cleaned = rawWord.replace(/[\u06D6-\u06DE\u06E9]/g, '').trim();
  if (!cleaned) return '';
  if (KNOWN_WORDS_LA[cleaned]) return KNOWN_WORDS_LA[cleaned];

  const tokens = tokenizeArabicWord(cleaned);
  if (tokens.length === 0) return '';

  let out = '';
  for (let i = 0; i < tokens.length; i += 1) {
    const tk = tokens[i];
    const next = tokens[i + 1];
    const prev = tokens[i - 1];
    const isLast = i === tokens.length - 1;

    if (
      i === 0 &&
      (tk.base === 'ا' || tk.base === ALIF_WASLA) &&
      next?.base === 'ل' &&
      tokens[i + 2]
    ) {
      const third = tokens[i + 2];
      if (SUN_LETTERS.has(third.base) && third.hasShadda) {
        out += `a${CONSONANTS[third.base]?.la ?? ''}-`;
        i += 1;
        continue;
      }
      out += 'al-';
      i += 1;
      continue;
    }

    if (
      tk.base === 'ا' &&
      (tk.marks.includes(SMALL_HIGH_ROUNDED_ZERO) ||
        (isLast && prev?.base === 'و' && !tk.vowel))
    ) {
      continue;
    }

    if (
      (tk.base === 'ا' || tk.base === 'ى') &&
      !tk.vowel &&
      !tk.hasShadda &&
      prev?.vowel === 'a'
    ) {
      out += 'a';
      continue;
    }
    if (tk.base === 'و' && !tk.vowel && !tk.hasShadda && prev?.vowel === 'u') {
      out += 'u';
      continue;
    }
    if ((tk.base === 'ي' || tk.base === 'ى') && !tk.vowel && !tk.hasShadda && prev?.vowel === 'i') {
      out += 'i';
      continue;
    }

    const mapped = CONSONANTS[tk.base];
    if (!mapped) continue;

    const isPureVowelBase =
      tk.base === 'ا' ||
      tk.base === ALIF_WASLA ||
      tk.base === 'أ' ||
      tk.base === 'إ' ||
      tk.base === 'آ' ||
      tk.base === 'ء' ||
      tk.base === 'ؤ' ||
      tk.base === 'ئ';

    if (isPureVowelBase) {
      const v =
        tk.vowel ??
        (tk.base === 'إ' || tk.base === 'ئ' ? 'i' : tk.base === 'ؤ' ? 'u' : 'a');
      out += tk.hasLongA && v === 'a' ? 'aa' : v;
      continue;
    }

    const baseLa = tk.base === 'ة' && isLast && !tk.vowel ? 'h' : mapped.la;
    out += tk.hasShadda ? `${baseLa}${baseLa}` : baseLa;

    if (tk.vowel === 'a') out += tk.hasLongA ? 'aa' : 'a';
    else if (tk.vowel === 'i') out += 'i';
    else if (tk.vowel === 'u') out += 'u';
    else if (tk.vowel === 'an') out += 'an';
    else if (tk.vowel === 'in') out += 'in';
    else if (tk.vowel === 'un') out += 'un';
  }

  return out;
}

/**
 * Converts a canonical Arabic Uthmani Ayah into phonetic Bengali pronunciation
 * for readers who cannot read Arabic script fluently yet.
 */
export function transliterateArabicToBengali(arabicText: string): string {
  if (!arabicText.trim()) return '';
  return arabicText
    .trim()
    .split(/\s+/)
    .map(transliterateWordBn)
    .filter(Boolean)
    .join(' ');
}

/**
 * Converts a canonical Arabic Uthmani Ayah into readable Latin phonetic transliteration.
 */
export function transliterateArabicToLatin(arabicText: string): string {
  if (!arabicText.trim()) return '';
  return arabicText
    .trim()
    .split(/\s+/)
    .map(transliterateWordLatin)
    .filter(Boolean)
    .join(' ');
}
