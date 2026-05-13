// Oddiy ildiz so‘zlar (kengaytirib borasan)
const BASE_WORDS = [
  // uz (lotin)
  'ahmoq',
  'soqov',
  'tentak',
  'itvachcha',
  'eshak',
  'lanati',
  'harom',
  'bezbet',
  'jinni',
  // ru/eng ko‘p uchraydiganlar (misol)
  'idiot',
  'stupid',
];

// Kirill ↔ Lotin normalize (minimal)
function normalize(text: string): string {
  const map: Record<string, string> = {
    // кирилл → latin (minimal set)
    'қ': 'q', 'ў': 'o', 'ғ': 'g', 'ҳ': 'h',
    'ё': 'yo','ю': 'yu','я': 'ya',
    'ч': 'ch','ш': 'sh','ж': 'j',
    'а': 'a','б': 'b','в': 'v','г': 'g','д': 'd','е': 'e','з': 'z','и': 'i',
    'й': 'y','к': 'k','л': 'l','м': 'm','н': 'n','о': 'o','п': 'p','р': 'r',
    'с': 's','т': 't','у': 'u','ф': 'f','х': 'x','ц': 's',
  };

  return text
    .toLowerCase()
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    // ko‘p ishlatiladigan “masking” belgilarni olib tashlash
    .replace(/[\s\.\-_*!@#\$%\^&\(\)\[\]\{\},]/g, '');
}

// Regex generator (so‘z ichida ham topadi)
function buildRegex(words: string[]): RegExp {
  // masalan: ahmoq → a+h+m+o+q+ (cho‘zib yozishlarni ham ushlaydi)
  const patterns = words.map(w =>
    w.split('').map(ch => `${ch}+`).join('')
  );
  return new RegExp(`(${patterns.join('|')})`, 'i');
}

const BAD_WORDS_REGEX = buildRegex(BASE_WORDS);

export function containsBadWords(text: string): boolean {
  const n = normalize(text);
  return BAD_WORDS_REGEX.test(n);
}