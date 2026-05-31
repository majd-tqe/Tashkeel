/**
 * Arabic Utilities Module
 * Helper functions for Arabic text detection and manipulation
 */

/**
 * Check if a character is an Arabic letter
 * Arabic Unicode range: 0600-06FF, 0750-077F, 08A0-08FF, FB50-FDFF, FE70-FEFF
 */
function isArabicChar(char) {
  if (!char) return false;
  const code = char.charCodeAt(0);
  return (
    (code >= 0x0600 && code <= 0x06FF) ||
    (code >= 0x0750 && code <= 0x077F) ||
    (code >= 0x08A0 && code <= 0x08FF) ||
    (code >= 0xFB50 && code <= 0xFDFF) ||
    (code >= 0xFE70 && code <= 0xFEFF)
  );
}

/**
 * Check if a character is an Arabic diacritic (tashkeel/harakat)
 */
function isArabicDiacritic(char) {
  if (!char) return false;
  const code = char.charCodeAt(0);
  return (
    (code >= 0x064B && code <= 0x065F) ||
    code === 0x0670 ||
    (code >= 0x0640 && code <= 0x0640) // Tatweel
  );
}

/**
 * Check if a character is whitespace
 */
function isWhitespace(char) {
  return /\s/.test(char);
}

/**
 * Check if a character is a newline
 */
function isNewline(char) {
  return char === '\n' || char === '\r';
}

/**
 * Count Arabic characters in text
 */
function countArabicChars(text) {
  let count = 0;
  for (const char of text) {
    if (isArabicChar(char)) {
      count++;
    }
  }
  return count;
}

/**
 * Count non-Arabic characters (excluding whitespace)
 */
function countNonArabicChars(text) {
  let count = 0;
  for (const char of text) {
    if (!isArabicChar(char) && !isWhitespace(char) && !isArabicDiacritic(char)) {
      count++;
    }
  }
  return count;
}

/**
 * Calculate text statistics
 */
function calculateStats(text) {
  const charCount = text.length;
  const trimmedText = text.trim();
  
  // Word count - split by whitespace
  const words = trimmedText ? trimmedText.split(/\s+/).filter(w => w.length > 0) : [];
  const wordCount = words.length;
  
  // Line count
  const lineCount = text ? text.split(/\r?\n/).length : 0;
  
  // Arabic character count
  const arabicCharCount = countArabicChars(text);
  
  // Non-Arabic character count
  const nonArabicCharCount = countNonArabicChars(text);
  
  // Calculate Arabic percentage
  const totalSignificantChars = arabicCharCount + nonArabicCharCount;
  const arabicPercentage = totalSignificantChars > 0 
    ? Math.round((arabicCharCount / totalSignificantChars) * 100)
    : 0;

  return {
    charCount,
    wordCount,
    arabicCharCount,
    nonArabicCharCount,
    lineCount,
    arabicPercentage
  };
}

/**
 * Remove Arabic diacritics (tashkeel)
 */
function removeDiacritics(text) {
  return text.replace(/[\u064B-\u065F\u0670]/g, '');
}

/**
 * Normalize Arabic letters (convert variants to standard forms)
 */
function normalizeArabic(text) {
  return text
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'ء')
    .replace(/ئ/g, 'ء')
    .replace(/ة/g, 'ه');
}

/**
 * Detect the dominant language in text
 * Returns: 'arabic', 'mixed', or 'other'
 */
function detectLanguage(text) {
  const arabicCount = countArabicChars(text);
  const nonArabicCount = countNonArabicChars(text);
  const total = arabicCount + nonArabicCount;
  
  if (total === 0) return 'other';
  
  const arabicRatio = arabicCount / total;
  
  if (arabicRatio > 0.7) return 'arabic';
  if (arabicRatio > 0.3) return 'mixed';
  return 'other';
}

/**
 * Check if text contains any Arabic characters
 */
function containsArabic(text) {
  return countArabicChars(text) > 0;
}

/**
 * Reverse a string while preserving multi-byte characters
 */
function reverseString(str) {
  return Array.from(str).reverse().join('');
}

export {
  isArabicChar,
  isArabicDiacritic,
  isWhitespace,
  isNewline,
  countArabicChars,
  countNonArabicChars,
  calculateStats,
  removeDiacritics,
  normalizeArabic,
  detectLanguage,
  containsArabic,
  reverseString
};