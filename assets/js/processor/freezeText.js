import {
  FREEZED_ARABIC_TABLE,
  CHARS_CONNECT_BOTH,
  ALL_HARAKAT
} from '../data/arabicShapingData.js';

function freeze(text) {
  const result = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const forms = FREEZED_ARABIC_TABLE[ch];
    if (forms) {
      const prev = text[i - 1];
      const prevConnects = prev ? CHARS_CONNECT_BOTH.includes(prev) : false;

      let nextIdx = i + 1;
      while (nextIdx < text.length && ALL_HARAKAT.includes(text[nextIdx])) {
        nextIdx++;
      }
      const hasNext = nextIdx < text.length;
      const nextCh = hasNext ? text[nextIdx] : null;
      const isSep = nextCh && !FREEZED_ARABIC_TABLE[nextCh];
      const nextConnects = CHARS_CONNECT_BOTH.includes(ch) && hasNext && !isSep;

      let j = 0;
      if (prevConnects) j += 1;
      if (nextConnects) j += 2;

      result.push(forms[j] || ch);
    } else {
      result.push(ch);
    }
  }
  return result.join('');
}

function unfreeze(text) {
  const reverseMap = {};
  for (const [key, forms] of Object.entries(FREEZED_ARABIC_TABLE)) {
    for (const f of forms) { if (f) reverseMap[f] = key; }
  }
  const result = [];
  for (const ch of text) {
    result.push(reverseMap[ch] || ch);
  }
  return result.join('');
}

export { freeze, unfreeze };
