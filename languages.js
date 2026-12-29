/**
 * Comprehensive 105+ language dataset for LinguaFlow Translator
 * Includes native names, Web Speech API locales, RTL flags, and script auto-detection.
 */
window.LINGUAFLOW_LANGUAGES = [
  { code: 'auto', name: 'Auto Detect', native: 'Automatic', speech: 'en-US', popular: true },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', speech: 'bn-IN', itc: 'bn-t-i0-und', popular: true },
  { code: 'en', name: 'English', native: 'English', speech: 'en-US', popular: true },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', speech: 'hi-IN', itc: 'hi-t-i0-und', popular: true },
  { code: 'es', name: 'Spanish', native: 'Español', speech: 'es-ES', popular: true },
  { code: 'fr', name: 'French', native: 'Français', speech: 'fr-FR', popular: true },
  { code: 'ar', name: 'Arabic', native: 'العربية', speech: 'ar-SA', itc: 'ar-t-i0-und', rtl: true, popular: true },
  { code: 'de', name: 'German', native: 'Deutsch', speech: 'de-DE', popular: true },
  { code: 'zh-CN', name: 'Chinese (Simplified)', native: '简体中文', speech: 'zh-CN', itc: 'zh-t-i0-pinyin', popular: true },
  { code: 'zh-TW', name: 'Chinese (Traditional)', native: '繁體中文', speech: 'zh-TW' },
  { code: 'ja', name: 'Japanese', native: '日本語', speech: 'ja-JP', popular: true },
  { code: 'ko', name: 'Korean', native: '한국어', speech: 'ko-KR', popular: true },
  { code: 'pt', name: 'Portuguese', native: 'Português', speech: 'pt-BR', popular: true },
  { code: 'ru', name: 'Russian', native: 'Русский', speech: 'ru-RU', itc: 'ru-t-i0-und', popular: true },
  { code: 'ur', name: 'Urdu', native: 'اردو', speech: 'ur-PK', itc: 'ur-t-i0-und', rtl: true, popular: true },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', speech: 'ta-IN', itc: 'ta-t-i0-und', popular: true },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', speech: 'te-IN', itc: 'te-t-i0-und' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', speech: 'mr-IN', itc: 'mr-t-i0-und' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', speech: 'gu-IN', itc: 'gu-t-i0-und' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', speech: 'pa-IN', itc: 'pa-t-i0-und' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', speech: 'ml-IN', itc: 'ml-t-i0-und' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', speech: 'kn-IN', itc: 'kn-t-i0-und' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', speech: 'or-IN', itc: 'or-t-i0-und' },
  { code: 'as', name: 'Assamese', native: 'অসমীয়া', speech: 'as-IN' },
  { code: 'ne', name: 'Nepali', native: 'नेपाली', speech: 'ne-NP', itc: 'ne-t-i0-und' },
  { code: 'si', name: 'Sinhala', native: 'සිංහල', speech: 'si-LK', itc: 'si-t-i0-und' },
  { code: 'it', name: 'Italian', native: 'Italiano', speech: 'it-IT', popular: true },
  { code: 'tr', name: 'Turkish', native: 'Türkçe', speech: 'tr-TR' },
  { code: 'nl', name: 'Dutch', native: 'Nederlands', speech: 'nl-NL' },
  { code: 'pl', name: 'Polish', native: 'Polski', speech: 'pl-PL' },
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia', speech: 'id-ID' },
  { code: 'ms', name: 'Malay', native: 'Bahasa Melayu', speech: 'ms-MY' },
  { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt', speech: 'vi-VN' },
  { code: 'th', name: 'Thai', native: 'ไทย', speech: 'th-TH' },
  { code: 'fa', name: 'Persian', native: 'فارسی', speech: 'fa-IR', itc: 'fa-t-i0-und', rtl: true },
  { code: 'he', name: 'Hebrew', native: 'עברית', speech: 'he-IL', itc: 'he-t-i0-und', rtl: true },
  { code: 'uk', name: 'Ukrainian', native: 'Українська', speech: 'uk-UA', itc: 'uk-t-i0-und' },
  { code: 'el', name: 'Greek', native: 'Ελληνικά', speech: 'el-GR', itc: 'el-t-i0-und' },
  { code: 'sv', name: 'Swedish', native: 'Svenska', speech: 'sv-SE' },
  { code: 'da', name: 'Danish', native: 'Dansk', speech: 'da-DK' },
  { code: 'no', name: 'Norwegian', native: 'Norsk', speech: 'nb-NO' },
  { code: 'fi', name: 'Finnish', native: 'Suomi', speech: 'fi-FI' },
  { code: 'cs', name: 'Czech', native: 'Čeština', speech: 'cs-CZ' },
  { code: 'sk', name: 'Slovak', native: 'Slovenčina', speech: 'sk-SK' },
  { code: 'hu', name: 'Hungarian', native: 'Magyar', speech: 'hu-HU' },
  { code: 'ro', name: 'Romanian', native: 'Română', speech: 'ro-RO' },
  { code: 'bg', name: 'Bulgarian', native: 'Български', speech: 'bg-BG' },
  { code: 'hr', name: 'Croatian', native: 'Hrvatski', speech: 'hr-HR' },
  { code: 'sr', name: 'Serbian', native: 'Српски', speech: 'sr-RS' },
  { code: 'sl', name: 'Slovenian', native: 'Slovenščina', speech: 'sl-SI' },
  { code: 'lt', name: 'Lithuanian', native: 'Lietuvių', speech: 'lt-LT' },
  { code: 'lv', name: 'Latvian', native: 'Latviešu', speech: 'lv-LV' },
  { code: 'et', name: 'Estonian', native: 'Eesti', speech: 'et-EE' },
  { code: 'tl', name: 'Filipino (Tagalog)', native: 'Tagalog', speech: 'fil-PH' },
  { code: 'sw', name: 'Swahili', native: 'Kiswahili', speech: 'sw-KE' },
  { code: 'af', name: 'Afrikaans', native: 'Afrikaans', speech: 'af-ZA' },
  { code: 'am', name: 'Amharic', native: 'አማርኛ', speech: 'am-ET' },
  { code: 'az', name: 'Azerbaijani', native: 'Azərbaycan', speech: 'az-AZ' },
  { code: 'eu', name: 'Basque', native: 'Euskara', speech: 'eu-ES' },
  { code: 'be', name: 'Belarusian', native: 'Беларуская', speech: 'be-BY' },
  { code: 'bs', name: 'Bosnian', native: 'Bosanski', speech: 'bs-BA' },
  { code: 'ca', name: 'Catalan', native: 'Català', speech: 'ca-ES' },
  { code: 'ceb', name: 'Cebuano', native: 'Cebuano' },
  { code: 'ny', name: 'Chichewa', native: 'Chichewa' },
  { code: 'co', name: 'Corsican', native: 'Corsu' },
  { code: 'eo', name: 'Esperanto', native: 'Esperanto' },
  { code: 'fy', name: 'Frisian', native: 'Frysk' },
  { code: 'gl', name: 'Galician', native: 'Galego', speech: 'gl-ES' },
  { code: 'ka', name: 'Georgian', native: 'ქართული', speech: 'ka-GE' },
  { code: 'ht', name: 'Haitian Creole', native: 'Kreyòl ayisyen' },
  { code: 'ha', name: 'Hausa', native: 'Hausa' },
  { code: 'haw', name: 'Hawaiian', native: 'ʻŌlelo Hawaiʻi' },
  { code: 'hmn', name: 'Hmong', native: 'Hmoob' },
  { code: 'is', name: 'Icelandic', native: 'Íslenska', speech: 'is-IS' },
  { code: 'ig', name: 'Igbo', native: 'Igbo' },
  { code: 'ga', name: 'Irish', native: 'Gaeilge', speech: 'ga-IE' },
  { code: 'jw', name: 'Javanese', native: 'Basa Jawa', speech: 'jv-ID' },
  { code: 'kk', name: 'Kazakh', native: 'Қазақ тілі', speech: 'kk-KZ' },
  { code: 'km', name: 'Khmer', native: 'ខ្មែរ', speech: 'km-KH' },
  { code: 'rw', name: 'Kinyarwanda', native: 'Kinyarwanda' },
  { code: 'ku', name: 'Kurdish (Kurmanji)', native: 'Kurdî', rtl: true },
  { code: 'ky', name: 'Kyrgyz', native: 'Кыргызча' },
  { code: 'lo', name: 'Lao', native: 'ລາວ', speech: 'lo-LA' },
  { code: 'la', name: 'Latin', native: 'Latina' },
  { code: 'lb', name: 'Luxembourgish', native: 'Lëtzebuergesch' },
  { code: 'mk', name: 'Macedonian', native: 'Македонски', speech: 'mk-MK' },
  { code: 'mg', name: 'Malagasy', native: 'Malagasy' },
  { code: 'mt', name: 'Maltese', native: 'Malti' },
  { code: 'mi', name: 'Maori', native: 'Māori' },
  { code: 'mn', name: 'Mongolian', native: 'Монгол', speech: 'mn-MN' },
  { code: 'my', name: 'Myanmar (Burmese)', native: 'မြန်မာ', speech: 'my-MM' },
  { code: 'ps', name: 'Pashto', native: 'پښتو', rtl: true },
  { code: 'sm', name: 'Samoan', native: 'Gagana Samoa' },
  { code: 'gd', name: 'Scots Gaelic', native: 'Gàidhlig' },
  { code: 'st', name: 'Sesotho', native: 'Sesotho' },
  { code: 'sn', name: 'Shona', native: 'ChiShona' },
  { code: 'sd', name: 'Sindhi', native: 'سنڌي', rtl: true },
  { code: 'so', name: 'Somali', native: 'Soomaali' },
  { code: 'su', name: 'Sundanese', native: 'Basa Sunda' },
  { code: 'tg', name: 'Tajik', native: 'Тоҷикӣ' },
  { code: 'tt', name: 'Tatar', native: 'Татар' },
  { code: 'uz', name: 'Uzbek', native: 'Oʻzbekcha', speech: 'uz-UZ' },
  { code: 'cy', name: 'Welsh', native: 'Cymraeg', speech: 'cy-GB' },
  { code: 'xh', name: 'Xhosa', native: 'isiXhosa' },
  { code: 'yi', name: 'Yiddish', native: 'ייִדיש', rtl: true },
  { code: 'yo', name: 'Yoruba', native: 'Yorùbá' },
  { code: 'zu', name: 'Zulu', native: 'isiZulu', speech: 'zu-ZA' },
  { code: 'sq', name: 'Albanian', native: 'Shqip', speech: 'sq-AL' },
  { code: 'hy', name: 'Armenian', native: 'Հայերեն', speech: 'hy-AM' }
];

/**
 * Lightweight Unicode script detector used as a fallback hint
 * when the secondary translation API needs an explicit source language.
 */
window.detectScriptLanguage = function detectScriptLanguage(text) {
  if (!text) return 'en';
  const rules = [
    { regex: /[\u0980-\u09FF]/, code: 'bn' },
    { regex: /[\u0900-\u097F]/, code: 'hi' },
    { regex: /[\u0600-\u06FF]/, code: 'ar' },
    { regex: /[\u0400-\u04FF]/, code: 'ru' },
    { regex: /[\u3040-\u30FF]/, code: 'ja' },
    { regex: /[\uAC00-\uD7AF]/, code: 'ko' },
    { regex: /[\u4E00-\u9FFF]/, code: 'zh-CN' },
    { regex: /[\u0E00-\u0E7F]/, code: 'th' },
    { regex: /[\u0B80-\u0BFF]/, code: 'ta' },
    { regex: /[\u0C00-\u0C7F]/, code: 'te' },
    { regex: /[\u0A80-\u0AFF]/, code: 'gu' },
    { regex: /[\u0A00-\u0A7F]/, code: 'pa' },
    { regex: /[\u0D00-\u0D7F]/, code: 'ml' },
    { regex: /[\u0C80-\u0CFF]/, code: 'kn' },
    { regex: /[\u0B00-\u0B7F]/, code: 'or' },
    { regex: /[\u0D80-\u0DFF]/, code: 'si' },
    { regex: /[\u0590-\u05FF]/, code: 'he' },
    { regex: /[\u0370-\u03FF]/, code: 'el' },
    { regex: /[\u10A0-\u10FF]/, code: 'ka' },
    { regex: /[\u1200-\u137F]/, code: 'am' },
    { regex: /[\u1780-\u17FF]/, code: 'km' },
    { regex: /[\u0E80-\u0EFF]/, code: 'lo' },
    { regex: /[\u1000-\u109F]/, code: 'my' }
  ];

  for (const rule of rules) {
    if (rule.regex.test(text)) return rule.code;
  }
  return 'en';
};

/**
 * Checks whether a string contains primarily Latin letters (English alphabet),
 * useful for detecting romanized input like Banglish or Hinglish.
 */
window.isMostlyLatinScript = function isMostlyLatinScript(text) {
  if (!text) return false;
  const letters = text.match(/\p{L}/gu) || [];
  if (letters.length === 0) return false;
  const latin = text.match(/[A-Za-z]/g) || [];
  return latin.length / letters.length >= 0.75;
};

/**
 * High-precision Banglish (romanized Bengali) & Hinglish detector for Auto Detect mode.
 * Avoids false positives on ordinary English sentences.
 */
const BANGLISH_STRONG_WORDS = new Set([
  'ami', 'tumi', 'apni', 'amake', 'tomake', 'apnake', 'amader', 'tomader', 'apnader',
  'amar', 'tomar', 'apnar', 'tader', 'oder', 'bhalo', 'valo', 'bhalobashi', 'valobashi',
  'bhalobasi', 'valobasi', 'kemon', 'acho', 'achen', 'achi', 'achhi', 'achho', 'ache',
  'achhe', 'chilo', 'chhilo', 'chilam', 'hobe', 'hocche', 'hochhe', 'hoye', 'hoyeche',
  'houa', 'korte', 'korbo', 'korchi', 'korchhi', 'korcho', 'korchho', 'koren', 'kore',
  'korechi', 'korechhi', 'koreche', 'kora', 'jabo', 'jacchi', 'jachhi', 'jacche', 'geche',
  'gechhe', 'asbo', 'ashbo', 'aschi', 'asche', 'asbe', 'ashbe', 'thakbo', 'thaki', 'thake',
  'khabar', 'khide', 'bhat', 'bhaat', 'pani', 'jol', 'kotha', 'kothai', 'kothay', 'kivabe',
  'kibhabe', 'kobe', 'keno', 'kintu', 'jodi', 'tobe', 'tai', 'emon', 'jemon', 'temon',
  'jekono', 'ekta', 'duita', 'tinta', 'onek', 'khub', 'ekhon', 'akhon', 'ajke', 'aajke',
  'kaal', 'shokal', 'sokal', 'dupur', 'bikal', 'raat', 'rat', 'taka', 'bari', 'ghore',
  'baba', 'bhai', 'bon', 'bondhu', 'bujhte', 'bujhlam', 'bujhi', 'bujhcho', 'bujhso',
  'parbo', 'parchi', 'parchhi', 'pare', 'paren', 'parina', 'lagbe', 'lagche', 'lagchhe',
  'chai', 'chao', 'chan', 'dekhbo', 'dekhte', 'dekhi', 'dekhlam', 'debo', 'dibo', 'deou',
  'dao', 'din', 'shotti', 'sotti', 'kharap', 'sundor', 'darun', 'khusi', 'khushi',
  'bhishon', 'vishon', 'shudhu', 'sudhu', 'shob', 'sob', 'somoy', 'shomoy', 'kono',
  'cholo', 'eso', 'asho', 'darao', 'jante', 'jani', 'janina', 'jana', 'sikhte', 'porashona',
  'chakri', 'khela', 'vasa', 'bhasha', 'vasate', 'bhashate', 'banai', 'banano', 'banate',
  'likhbo', 'likhle', 'likhe', 'pore', 'porbo', 'porchi', 'noi', 'noy', 'nei', 'ney',
  'thik', 'shei', 'ota', 'eta', 'amra', 'tomra', 'apnara', 'tara', 'bolte', 'bolo',
  'bolchi', 'bolchhi', 'bolen', 'bollam', 'bole', 'sune', 'shune', 'shunbo', 'sunlam',
  'mon', 'ghuma', 'ghum', 'jaowa', 'asha', 'paoa', 'paowa', 'howa', 'vabe', 'bhabe',
  'duita', 'niye', 'diye', 'theke', 'sate', 'sathe', 'shathe', 'kache', 'kachhe',
  'jonno', 'jonyo', 'ekhane', 'okhane', 'shekhane', 'sekhane', 'abar', 'barbar',
  'chobi', 'chhobi', 'gaan', 'gola', 'chokh', 'haat', 'matha', 'gorom', 'thanda',
  'bristi', 'brishti', 'megh', 'akash', 'shohor', 'sohor', 'gram', 'desh', 'manush',
  'chele', 'chhele', 'meye', 'bachcha', 'scul', 'kaj', 'korar', 'jabe', 'hoye',
  'khawa', 'khete', 'khelo', 'khelam', 'khai', 'khao', 'ekdom', 'ekebare', 'nijer',
  'nije', 'porichoi', 'porichoy', 'bistarito', 'sohoj', 'kothin', 'bujha', 'dekhai'
]);

const HINGLISH_STRONG_WORDS = new Set([
  'kaise', 'kaisi', 'kaisa', 'kya', 'kyun', 'kyu', 'kab', 'kaha', 'kahan', 'kaun',
  'aap', 'mujhe', 'tumhe', 'tumhara', 'aapka', 'aapki', 'mera', 'meri', 'mere',
  'tera', 'teri', 'hum', 'humara', 'hamara', 'mera', 'nahi', 'nahin', 'hai', 'hain',
  'tha', 'thi', 'the', 'hoga', 'hogi', 'honge', 'karna', 'karni', 'karo', 'karunga',
  'karungi', 'raha', 'rahi', 'rahe', 'hoon', 'hun', 'accha', 'achha', 'theek', 'thik',
  'bahut', 'bohot', 'bada', 'badi', 'chota', 'choti', 'pyar', 'yaar', 'dost', 'ghar',
  'khana', 'paani', 'samajh', 'samjha', 'batao', 'bataiye', 'sunna', 'suno', 'dekho',
  'dekhna', 'jana', 'jao', 'aao', 'chalo', 'lekin', 'magar', 'agar', 'phir', 'abhi',
  'aaj', 'kal', 'subah', 'shaam', 'raat', 'waqt', 'samay', 'paisa', 'paise', 'zindagi',
  'khush', 'dukhi', 'sundar', 'bura', 'buri', 'sab', 'kuch', 'koi', 'yahan', 'wahan',
  'idhar', 'udhar', 'matlab', 'zaroori', 'jaruri', 'shukriya', 'dhanyavad', 'namaste',
  'bhai', 'behen', 'mummy', 'papa', 'dil', 'baat', 'kaam', 'sath', 'saath', 'liye'
]);

const ENGLISH_COMMON_STOPWORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
  'do', 'does', 'did', 'will', 'would', 'shall', 'should', 'can', 'could', 'may',
  'might', 'must', 'this', 'that', 'these', 'those', 'with', 'from', 'into', 'about',
  'for', 'and', 'but', 'not', 'you', 'your', 'they', 'their', 'our', 'we', 'she',
  'he', 'his', 'her', 'its', 'what', 'when', 'where', 'which', 'who', 'why', 'how',
  'very', 'good', 'well', 'today', 'tomorrow', 'yesterday', 'please', 'thank', 'thanks',
  'hello', 'welcome', 'help', 'translate', 'translator', 'language', 'text', 'meaning',
  'there', 'here', 'just', 'like', 'know', 'want', 'need', 'make', 'time', 'day'
]);

window.detectRomanizedLanguage = function detectRomanizedLanguage(text) {
  if (!text || !window.isMostlyLatinScript(text)) return null;
  const words = text.toLowerCase().match(/[a-z]+/g) || [];
  if (words.length < 1) return null;

  let bnHits = 0;
  let hiHits = 0;
  let enHits = 0;
  const bnUnique = new Set();
  const hiUnique = new Set();

  for (const w of words) {
    if (BANGLISH_STRONG_WORDS.has(w)) { bnHits++; bnUnique.add(w); }
    if (HINGLISH_STRONG_WORDS.has(w)) { hiHits++; hiUnique.add(w); }
    if (ENGLISH_COMMON_STOPWORDS.has(w)) enHits++;
  }

  // Require clear signal so ordinary English isn't misclassified
  const bnRatio = bnHits / words.length;
  const hiRatio = hiHits / words.length;

  // Single unambiguous Banglish word (e.g., "bhalobashi", "kemon", "kothai")
  if (words.length === 1 && bnHits === 1 && enHits === 0 && !['on', 'as', 'ar', 'ma', 'in', 'to', 'so', 'no', 'be'].includes(words[0])) {
    return 'bn';
  }
  if (bnHits > 0 && bnHits >= hiHits && enHits <= bnHits && (bnUnique.size >= 2 || bnRatio >= 0.4)) {
    return 'bn';
  }
  if (hiHits > 0 && hiHits > bnHits && enHits <= hiHits && (hiUnique.size >= 2 || hiRatio >= 0.45)) {
    return 'hi';
  }
  return null;
};

/**
 * Normalizes common informal Banglish spellings before sending to Google Input Tools
 * so phonetic conversion produces natural Bengali script (e.g., "vasa" -> "bhasha").
 */
const BANGLISH_NORMALIZATIONS = {
  valo: 'bhalo',
  valobashi: 'bhalobashi',
  valobasi: 'bhalobasi',
  valobasha: 'bhalobasha',
  vasa: 'bhasha',
  vasate: 'bhashate',
  vabe: 'bhabe',
  kivabe: 'kibhabe',
  vabo: 'bhabo',
  vabchi: 'bhabchi',
  vule: 'bhule',
  vul: 'bhul',
  voi: 'bhoy',
  voy: 'bhoy',
  vishon: 'bhishon',
  deou: 'dao',
  dou: 'dao',
  houa: 'howa',
  noi: 'noy',
  porichoi: 'porichoy',
  kothai: 'kothay',
  sudhu: 'shudhu',
  sob: 'shob',
  somoy: 'shomoy',
  sotti: 'shotti',
  sohoj: 'shohoj',
  sundor: 'shundor',
  skul: 'school',
  scul: 'school',
  achhe: 'ache',
  hochhe: 'hocche',
  korchhi: 'korchi',
  bujhso: 'bujhecho',
  korso: 'korecho',
  bolso: 'bolecho',
  gecho: 'gecho',
  jaitesi: 'jacchi',
  kortesi: 'korchi',
  khaitesi: 'khacchi',
  boltesi: 'bolchi',
  astesi: 'aschi',
  dekhtesi: 'dekhchi',
  dite: 'dite',
  khusi: 'khushi',
  asbe: 'ashbe',
  asbo: 'ashbo'
};

window.normalizeBanglish = function normalizeBanglish(text) {
  return text.replace(/\b([A-Za-z]+)\b/g, (match) => {
    const lower = match.toLowerCase();
    return BANGLISH_NORMALIZATIONS[lower] || match;
  });
};
