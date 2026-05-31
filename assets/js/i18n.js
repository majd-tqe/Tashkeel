/**
 * i18n Module - Internationalization support
 * Easy to add new languages in the future
 */

import storage from './storage.js';

// Translation dictionary
const translations = {
  en: {
    // Brand
    brand: 'Tashkeel',

    // Navigation
    navHome: 'Home',
    navTextProcessor: 'Text Processor',
    navGlyphViewer: 'Glyph Extractor',
    navFont2Bitmap: 'Font Rasterizer',
    navDarkMode: 'Dark Mode',
    navLanguage: 'Language',

    // Home Page
    homeTitle: 'Tashkeel',
    homeDescription: 'Professional text processing tools designed specifically for Arabic translators. Reverse text segments, analyze statistics, and streamline your workflow.',
    homeCta: 'Get Started',
    homeFeatures: 'Features',
    homeReversalTitle: '🔄 Text Reversal',
    homeReversalDesc: 'Reverse Arabic and non-Arabic text segments independently. Perfect for handling mixed-language content and preparing text for various translation workflows.',
    homeStatsTitle: '📊 Real-time Statistics',
    homeStatsDesc: 'Get instant insights into your text with detailed statistics: character count, word count, Arabic percentage, and more. Toggle on/off based on your preference.',
    homePersistenceTitle: '💾 Session Persistence',
    homePersistenceDesc: 'Your work is automatically saved as you type. Navigate between tools without losing your progress. All data stays in your browser session.',
    homeBilingualTitle: '🌐 Bilingual Support',
    homeBilingualDesc: 'Fully supports both English and Arabic interfaces with RTL (right-to-left) layout support. Switch languages instantly with a single click.',
    homeFooter: 'Built for Arabic translators • Open Source • No data leaves your browser',

    // Text Processor Page
    tpTitle: 'Text Processor',
    tpDescription: 'A section dedicated to text conversion',
    tpStats: 'Statistics',
    tpRealtime: 'Real-time',
    tpInputLabel: 'Input Text',
    tpOutputLabel: 'Processed Text',
    tpOptions: 'Processing Options',
    tpReverseArabic: 'Reverse Arabic text',
    tpReverseAll: 'Reverse all',
    tpFreezeText: 'Freeze text',
    tpUnfreezeText: 'Unfreeze text',
    tpLineCommand: 'Line command',
    tpProcessBtn: 'Process Text',
    tpResetBtn: 'Reset',
    tpClearBtn: 'Clear',
    tpPasteBtn: 'Paste',
    tpCopyBtn: 'Copy',
    tpAutoConvert: 'Auto Convert',
    tpAutoCopy: 'Auto Copy',
    tpInputPlaceholder: 'Enter your text here...',
    tpOutputPlaceholder: 'Processed text will appear here...',
    tpCopied: 'Copied!',
    tpCopyFailed: 'Failed to copy!',
    tpPasteFailed: 'Failed to paste!',
    tpCleared: 'Cleared!',
    tpResetMsg: 'Reset complete!',
    tpProcessed: 'Text processed!',
    tpFooter: 'Built for Arabic translators • Open Source • No data leaves your browser',

    // Glyph Viewer
    gvTitle: 'Glyph Extractor',
    gvDescription: 'View all characters in a font file',
    gvUploadLabel: 'Font:',
    gvFromUrl: 'From URL',
    gvFromFile: 'From File',
    gvGlyphs: 'glyphs',
    gvSupportedFormats: 'Supported formats: ttf, otf, woff, woff2',
    gvUnknown: 'Unknown',
    gvError: 'Error',
    gvErrorMsg: 'Sorry. I couldn\'t read <strong>{file}</strong>.',

    // Font2Bitmap
    f2bTitle: 'Font Rasterizer',
    f2bDesc: 'Convert fonts into bitmap PNG images',
    f2bUploadLabel: 'Font:',
    f2bFromUrl: 'From URL',
    f2bFromFile: 'From File',
    f2bPerRow: 'Per row',
    f2bGridW: 'Grid width',
    f2bGridH: 'Grid height',
    f2bFontSize: 'Font size',
    f2bChars: 'Characters',
    f2bOutline: 'Outline',
    f2bItalic: 'Italic',
    f2bCentered: 'Centered',
    f2bShowGrid: 'Show grid',
    f2bRemoveDups: 'Remove duplicates',
    f2bDownloadBtn: 'DOWNLOAD PNG',
    f2bResetBtn: 'Reset',

    f2bFetchError: 'Failed to fetch a font from provided URL.',

    // Statistics
    statChars: 'Characters',
    statWords: 'Words',
    statArabic: 'Arabic Chars',
    statNonArabic: 'Non-Arabic',
    statLines: 'Lines',
    statPercentage: 'Arabic %',

    // Tooltips
    tooltipRealtimeStats: 'Real-time stats',
    tooltipResizeSidebar: 'Drag to resize sidebar',
    tooltipResizeBoxes: 'Drag to resize',
    tpPreview: 'Preview'
  },

  ar: {
    // Brand
    brand: 'تــشــكــيــل',

    // Navigation
    navHome: 'الرئيسية',
    navTextProcessor: 'معالج النصوص',
    navGlyphViewer: 'مستخرج الحروف',
    navFont2Bitmap: 'مصور الخطوط',
    navDarkMode: 'الوضع الداكن',
    navLanguage: 'اللغة',

    // Home Page
    homeTitle: 'تــشــكــيــل',
    homeDescription: 'أدوات احترافية لمعالجة النصوص مصممة خصيصًا للمترجمين العرب. عكس مقاطع النص، تحليل الإحصائيات، وتبسيط سير عملك.',
    homeCta: 'ابدأ الآن',
    homeFeatures: 'المميزات',
    homeReversalTitle: '🔄 عكس النص',
    homeReversalDesc: 'عكس مقاطع النص العربية وغير العربية بشكل مستقل. مثالي للتعامل مع المحتوى متعدد اللغات وإعداد النصوص لسير عمل الترجمة المختلفة.',
    homeStatsTitle: '📊 إحصائيات فورية',
    homeStatsDesc: 'احصل على رؤى فورية حول نصك مع إحصائيات مفصلة: عدد الأحرف، عدد الكلمات، نسبة العربية، وأكثر. تفعيل/تعطيل حسب تفضيلك.',
    homePersistenceTitle: '💾 حفظ الجلسة',
    homePersistenceDesc: 'يتم حفظ عملك تلقائيًا أثناء الكتابة. انتقل بين الأدوات دون فقدان تقدمك. جميع البيانات تبقى في جلسة متصفحك.',
    homeBilingualTitle: '🌐 دعم ثنائي اللغة',
    homeBilingualDesc: 'يدعم بشكل كامل واجهات الإنجليزية والعربية مع دعم تخطيط RTL (من اليمين لليسار). تبديل اللغات فوري بنقرة واحدة.',
    homeFooter: 'مبني للمترجمين العرب • مفتوح المصدر • لا تغادر بياناتك متصفحك',

    // Text Processor Page
    tpTitle: 'معالج النصوص',
    tpDescription: 'قسم مخصص للتحويلات النصية',
    tpStats: 'الإحصائيات',
    tpRealtime: 'فوري',
    tpInputLabel: 'النص المدخل',
    tpOutputLabel: 'النص المعالج',
    tpOptions: 'خيارات المعالجة',
    tpReverseArabic: 'اعكس العربية فيه',
    tpReverseAll: 'اعكسه',
    tpFreezeText: 'جمّده',
    tpUnfreezeText: 'انقض تجميده',
    tpLineCommand: 'أمر السطر',
    tpProcessBtn: 'معالجة النص',
    tpResetBtn: 'إعادة تعيين',
    tpClearBtn: 'مسح',
    tpPasteBtn: 'لصق',
    tpCopyBtn: 'نسخ',
    tpAutoConvert: 'تحويل تلقائي',
    tpAutoCopy: 'نسخ تلقائي',
    tpInputPlaceholder: 'أدخل نصك هنا...',
    tpOutputPlaceholder: 'سيظهر النص المعالج هنا...',
    tpCopied: 'تم النسخ!',
    tpCopyFailed: 'فشل النسخ!',
    tpPasteFailed: 'فشل اللصق!',
    tpCleared: 'تم المسح!',
    tpResetMsg: 'تمت إعادة التعيين!',
    tpProcessed: 'تم معالجة النص!',
    tpFooter: 'مبني للمترجمين العرب • مفتوح المصدر • لا تغادر بياناتك متصفحك',

    // Glyph Viewer
    gvTitle: 'مستخرج الحروف',
    gvDescription: 'اعرض كل الرموز في ملف خطوط',
    gvUploadLabel: 'الخط:',
    gvFromUrl: 'من رابط',
    gvFromFile: 'من ملف',
    gvGlyphs: 'حرف',
    gvSupportedFormats: 'الصيغ المدعومة: ttf، otf، woff، woff2',
    gvUnknown: 'غير معروف',
    gvError: 'خطأ',
    gvErrorMsg: 'عذرًا، لم أستطع قراءة <strong>{file}</strong>.',

    // Font2Bitmap
    f2bTitle: 'مصور الخطوط',
    f2bDesc: 'حوّل الخطوط إلى صور نقطية PNG',
    f2bUploadLabel: 'الخط:',
    f2bFromUrl: 'من رابط',
    f2bFromFile: 'من ملف',
    f2bPerRow: 'في كل سطر',
    f2bGridW: 'عرض الخانة',
    f2bGridH: 'ارتفاع الخانة',
    f2bFontSize: 'حجم الخط',
    f2bChars: 'الرموز',
    f2bOutline: 'حدود',
    f2bItalic: 'مائل',
    f2bCentered: 'توسيط',
    f2bShowGrid: 'إظهار الشبكة',
    f2bRemoveDups: 'إزالة المكرر',
    f2bDownloadBtn: 'تحميل PNG',
    f2bResetBtn: 'إعادة تعيين',

    f2bFetchError: 'فشل في جلب الخط من الرابط المقدم.',

    // Statistics
    statChars: 'الأحرف',
    statWords: 'الكلمات',
    statArabic: 'الأحرف العربية',
    statNonArabic: 'غير العربية',
    statLines: 'الأسطر',
    statPercentage: 'نسبة العربية',

    // Tooltips
    tooltipRealtimeStats: 'إحصائيات فورية',
    tooltipResizeSidebar: 'اسحب لتغيير حجم الشريط الجانبي',
    tooltipResizeBoxes: 'اسحب لتغيير الحجم',
    tpPreview: 'معاينة'
  }
};

/**
 * Get translation for a key
 * @param {string} key - Translation key
 * @param {string} lang - Language code (optional, defaults to current)
 * @returns {string} Translated text
 */
function t(key, lang = null) {
  // Get current language if not provided
  const currentLang = lang || getCurrentLanguage();

  // Get translations for current language
  const langTranslations = translations[currentLang] || translations['en'];

  // Return translation or key if not found
  return langTranslations[key] || key;
}

/**
 * Get current language from storage or default
 */
function getCurrentLanguage() {
  try {
    const lang = storage.getSetting('language');
    if (lang) return lang;
  } catch (e) { }
  return 'ar';
}

/**
 * Set language
 */
function setLanguage(lang) {
  try {
    storage.setSetting('language', lang);

    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

    document.dispatchEvent(new CustomEvent('languageChanged', { detail: { language: lang } }));

    return true;
  } catch (e) {
    console.error('Error setting language:', e);
    return false;
  }
}

/**
 * Toggle between languages
 */
function toggleLanguage() {
  const currentLang = getCurrentLanguage();
  const newLang = currentLang === 'en' ? 'ar' : 'en';
  setLanguage(newLang);
  return newLang;
}

/**
 * Get available languages
 */
function getAvailableLanguages() {
  return Object.keys(translations);
}

/**
 * Add new language (for future extensions)
 */
function addLanguage(langCode, langTranslations) {
  translations[langCode] = langTranslations;
}

export {
  t,
  getCurrentLanguage,
  setLanguage,
  toggleLanguage,
  getAvailableLanguages,
  addLanguage,
  translations
};