/**
 * Arabic letter shaping data.
 * Each entry: base → 'isolfinalinitmed' (4 shaped forms as one string).
 * 2-form letters repeat isolated/final for initial/medial positions.
 */

const FORMS_DATA = {
  'ٱ': 'ﭐﭑﭐﭑ', 'ٻ': 'ﭒﭓﭔﭕ', 'پ': 'ﭖﭗﭘﭙ', 'ڀ': 'ﭚﭛﭜﭝ',
  'ٺ': 'ﭞﭟﭠﭡ', 'ٿ': 'ﭢﭣﭤﭥ', 'ٹ': 'ﭦﭧﭨﭩ', 'ڤ': 'ﭪﭫﭬﭭ',
  'ڦ': 'ﭮﭯﭰﭱ', 'ڄ': 'ﭲﭳﭴﭵ', 'ڃ': 'ﭶﭷﭸﭹ', 'چ': 'ﭺﭻﭼﭽ',
  'ڇ': 'ﭾﭿﮀﮁ', 'ڍ': 'ﮂﮃﮂﮃ', 'ڌ': 'ﮄﮅﮄﮅ', 'ڎ': 'ﮆﮇﮆﮇ',
  'ڈ': 'ﮈﮉﮈﮉ', 'ژ': 'ﮊﮋﮊﮋ', 'ڑ': 'ﮌﮍﮌﮍ', 'ک': 'ﮎﮏﮐﮑ',
  'گ': 'ﮒﮓﮔﮕ', 'ڳ': 'ﮖﮗﮘﮙ', 'ڱ': 'ﮚﮛﮜﮝ', 'ں': 'ﮞﮟﯨﯩ',
  'ڻ': 'ﮠﮡﮢﮣ', 'ۀ': 'ﮤﮥﮤﮥ', 'ہ': 'ﮦﮧﮨﮩ', 'ھ': 'ﮪﮫﮬﮭ',
  'ے': 'ﮮﮯﮮﮯ', 'ۓ': 'ﮰﮱﮰﮱ', 'ڭ': 'ﯓﯔﯕﯖ', 'ۇ': 'ﯗﯘﯗﯘ',
  'ۆ': 'ﯙﯚﯙﯚ', 'ۈ': 'ﯛﯜﯛﯜ', 'ۋ': 'ﯞﯟﯞﯟ', 'ۅ': 'ﯠﯡﯠﯡ',
  'ۉ': 'ﯢﯣﯢﯣ', 'ې': 'ﯤﯥﯦﯧ', 'ی': 'ﯼﯽﯾﯿ',
  'ء': 'ﺀﺀﺀﺀ', 'آ': 'ﺁﺂﺁﺂ', 'أ': 'ﺃﺄﺃﺄ', 'ؤ': 'ﺅﺆﺅﺆ',
  'إ': 'ﺇﺈﺇﺈ', 'ئ': 'ﺉﺊﺋﺌ', 'ا': 'ﺍﺎﺍﺎ', 'ب': 'ﺏﺐﺑﺒ',
  'ة': 'ﺓﺔﺓﺔ', 'ت': 'ﺕﺖﺗﺘ', 'ث': 'ﺙﺚﺛﺜ', 'ج': 'ﺝﺞﺟﺠ',
  'ح': 'ﺡﺢﺣﺤ', 'خ': 'ﺥﺦﺧﺨ', 'د': 'ﺩﺪﺩﺪ', 'ذ': 'ﺫﺬﺫﺬ',
  'ر': 'ﺭﺮﺭﺮ', 'ز': 'ﺯﺰﺯﺰ', 'س': 'ﺱﺲﺳﺴ', 'ش': 'ﺵﺶﺷﺸ',
  'ص': 'ﺹﺺﺻﺼ', 'ض': 'ﺽﺾﺿﻀ', 'ط': 'ﻁﻂﻃﻄ', 'ظ': 'ﻅﻆﻇﻈ',
  'ع': 'ﻉﻊﻋﻌ', 'غ': 'ﻍﻎﻏﻐ', 'ف': 'ﻑﻒﻓﻔ', 'ق': 'ﻕﻖﻗﻘ',
  'ك': 'ﻙﻚﻛﻜ', 'ل': 'ﻝﻞﻟﻠ', 'م': 'ﻡﻢﻣﻤ', 'ن': 'ﻥﻦﻧﻨ',
  'ه': 'ﻩﻪﻫﻬ', 'و': 'ﻭﻮﻭﻮ', 'ى': 'ﻯﻰﻯﻰ', 'ي': 'ﻱﻲﻳﻴ',
  'ـ': 'ــــ',
  'ً': 'ﹰﹰﹰﹰ', 'ٌ': 'ﹲﹲﹲﹲ', 'ٍ': 'ﹴﹴﹴﹴ',
  'َ': 'ﹶﹶﹶﹶ', 'ُ': 'ﹸﹸﹸﹸ', 'ِ': 'ﹺﹺﹺﹺ', 'ّ': 'ﹼﹼﹼﹼ', 'ْ': 'ﹾﹾﹾﹾ'
};

const FREEZED_ARABIC_TABLE = {};
for (const [k, v] of Object.entries(FORMS_DATA)) {
  FREEZED_ARABIC_TABLE[k] = [...v];
}

const ARABIC_CHARS = Object.keys(FORMS_DATA).join('');
const FREEZED_ARABIC_CHARS = Object.values(FORMS_DATA).join('');

const CHARS_CONNECT_BOTH = 'ئبتثجحخسشصضطظعغفقكلمنهيـٻپڀٺٿٹڤڦڄڃچڇکگڳڱںڻہھڭېی';
const CHARS_CONNECT_BEFORE = 'آأؤإاةدذرزوىٱڍڌڎڈژڑۀےۓۇۆۈۋۅۉ';

const HARAKAT = 'ًٌٍَُِّْ';
const FREEZED_HARAKAT = 'ﱞﱟﱠﱡﱢﱣﳲﳳﳴﴼﴽﹰﹱﹲﹴﹶﹷﹸﹹﹺﹻﹼﹽﹾﹿ';
const ALL_HARAKAT = HARAKAT + FREEZED_HARAKAT;

const BOWS_LIST = ['()', '[]', '{}', '<>', '＜＞', '「」', '《》', '〈〉', '『』', '【】', '〔〕', '〖〗', '〘〙', '〚〛', '❨❩', '❪❫', '❬❭', '❮❯', '❰❱', '❲❳', '❴❵'];

export {
  FREEZED_ARABIC_TABLE,
  CHARS_CONNECT_BOTH,
  CHARS_CONNECT_BEFORE,
  ALL_HARAKAT,
  HARAKAT,
  FREEZED_HARAKAT,
  ARABIC_CHARS,
  FREEZED_ARABIC_CHARS,
  BOWS_LIST
};
