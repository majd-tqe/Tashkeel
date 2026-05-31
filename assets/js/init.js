(function() {
  try {
    const state = sessionStorage.getItem('arabicToolsState');
    if (state) {
      const parsed = JSON.parse(state);
      if (parsed.settings) {
        document.documentElement.setAttribute('data-theme', parsed.settings.darkMode ? 'dark' : 'light');
        if (parsed.settings.language) {
          document.documentElement.setAttribute('lang', parsed.settings.language);
          document.documentElement.setAttribute('dir', parsed.settings.language === 'ar' ? 'rtl' : 'ltr');
        }
      }
    } else {
      document.documentElement.setAttribute('lang', 'ar');
      document.documentElement.setAttribute('dir', 'rtl');
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch (e) {
    document.documentElement.setAttribute('lang', 'ar');
    document.documentElement.setAttribute('dir', 'rtl');
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
