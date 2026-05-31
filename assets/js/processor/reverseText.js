import { isArabicChar, isWhitespace, isNewline } from '../utils/arabicUtils.js';

const BOWS_LIST = [
  ['(', ')'],
  ['[', ']'],
  ['{', '}'],
  ['<', '>'],
  ['\u00AB', '\u00BB'],
  ['\uFD3E', '\uFD3F']
];

function reverseAll(str) {
  let out = '';
  for (let i = 0; i < str.length; i++) out += str[str.length - 1 - i];
  return out;
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function reverseBows(text) {
  for (const pair of BOWS_LIST) {
    const a = escapeRegex(pair[0]);
    const b = escapeRegex(pair[1]);
    const placeholder = '\uFFFF';
    text = text.replace(new RegExp(a, 'g'), placeholder)
               .replace(new RegExp(b, 'g'), pair[0])
               .replace(new RegExp(escapeRegex(placeholder), 'g'), pair[1]);
  }
  return text;
}

function reverseArabic(line) {
  const segs = [];
  let run = '';
  let isAr = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line.charAt(i);
    if (isWhitespace(ch)) {
      if (run) { segs.push({type: isAr ? 'ar' : 'non', text: run}); run = ''; }
      segs.push({type: 'ws', text: ch});
      isAr = false;
    } else {
      const arabic = isArabicChar(ch);
      if (run && arabic !== isAr) { segs.push({type: isAr ? 'ar' : 'non', text: run}); run = ''; }
      isAr = arabic;
      run += ch;
    }
  }
  if (run) segs.push({type: isAr ? 'ar' : 'non', text: run});

  let result = '';
  for (let i = segs.length - 1; i >= 0; i--) {
    const s = segs[i];
    result += s.type === 'ar' ? reverseAll(s.text) : s.text;
  }
  return reverseBows(result);
}

export { reverseAll, escapeRegex, reverseBows, reverseArabic };
