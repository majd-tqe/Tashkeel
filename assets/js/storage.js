/**
 * Storage Module - Centralized sessionStorage management
 * Handles all state persistence across tools and pages
 */

const STORAGE_KEY = 'arabicToolsState';

// Default state structure
const defaultState = {
  currentText: '',
  processedText: '',
  settings: {
    reverseArabic: false,
    reverseAll: false,
    freezeText: false,
    unfreezeText: false,
    lineCommand: false,
    lineCommandPattern: '\\n',
    autoConvert: false,
    autoCopy: false,
    realTimeStats: true,
    darkMode: true,
    language: 'ar' // 'en' or 'ar' - default to Arabic
  },
  stats: {
    charCount: 0,
    wordCount: 0,
    arabicCharCount: 0,
    nonArabicCharCount: 0,
    lineCount: 0,
    arabicPercentage: 0
  },
  lastActivePage: 'index'
};

class StorageManager {
  constructor() {
    this.state = this.load();
    this.listeners = new Map();
    this.debounceTimer = null;
  }

  /**
   * Load state from sessionStorage
   */
  load() {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Merge with defaults to ensure all keys exist
        return this.mergeWithDefaults(parsed);
      }
    } catch (error) {
      console.error('Error loading from sessionStorage:', error);
    }
    return { ...defaultState };
  }

  /**
   * Merge stored state with defaults to handle schema updates
   */
  mergeWithDefaults(stored) {
    return {
      ...defaultState,
      ...stored,
      settings: {
        ...defaultState.settings,
        ...stored.settings
      },
      stats: {
        ...defaultState.stats,
        ...stored.stats
      }
    };
  }

  /**
   * Save state to sessionStorage
   */
  save() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      this.notifyListeners();
    } catch (error) {
      if (error.name === 'QuotaExceededError' || error.code === 22) {
        console.error('Storage quota exceeded. Text may be too large.');
      } else {
        console.error('Error saving to sessionStorage:', error);
      }
    }
  }

  /**
   * Get entire state or specific key
   */
  get(key = null) {
    if (key === null) {
      return { ...this.state };
    }
    return this.state[key];
  }

  /**
   * Update state with new values
   */
  set(key, value) {
    if (typeof key === 'object') {
      // Merge object into state
      this.state = {
        ...this.state,
        ...key
      };
    } else {
      this.state[key] = value;
    }
    this.debouncedSave();
  }

  /**
   * Update nested settings
   */
  setSetting(key, value) {
    this.state.settings[key] = value;
    this.debouncedSave();
  }

  /**
   * Get specific setting
   */
  getSetting(key) {
    return this.state.settings[key];
  }

  /**
   * Update statistics
   */
  setStats(stats) {
    this.state.stats = {
      ...this.state.stats,
      ...stats
    };
    this.debouncedSave();
  }

  /**
   * Update text content (saves immediately to prevent data loss on refresh/navigation)
   */
  setText(text) {
    this.state.currentText = text;
    this.save();
  }

  /**
   * Update processed text (saves immediately)
   */
  setProcessedText(text) {
    this.state.processedText = text;
    this.save();
  }

  /**
   * Set last active page
   */
  setLastActivePage(page) {
    this.state.lastActivePage = page;
    this.save();
  }

  /**
   * Clear all stored data
   */
  clear() {
    this.state = { ...defaultState };
    sessionStorage.removeItem(STORAGE_KEY);
    this.notifyListeners();
  }

  /**
   * Debounced save to avoid excessive writes
   */
  debouncedSave() {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.save();
    }, 300);
  }

  /**
   * Subscribe to state changes
   */
  subscribe(key, callback) {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set());
    }
    this.listeners.get(key).add(callback);

    // Return unsubscribe function
    return () => {
      this.listeners.get(key).delete(callback);
    };
  }

  /**
   * Notify all listeners of state changes
   */
  notifyListeners() {
    this.listeners.forEach((callbacks, key) => {
      const value = this.get(key);
      callbacks.forEach(callback => {
        try {
          callback(value);
        } catch (error) {
          console.error('Error in storage listener:', error);
        }
      });
    });
  }

  /**
   * Reset text-related state only
   */
  resetTextState() {
    this.state.currentText = '';
    this.state.processedText = '';
    this.state.stats = { ...defaultState.stats };
    this.save();
  }

  /**
   * Export state as JSON
   */
  export() {
    return JSON.stringify(this.state, null, 2);
  }

  /**
   * Import state from JSON (with schema validation)
   */
  import(jsonString) {
    try {
      const imported = JSON.parse(jsonString);

      // Validate top-level: must be a plain object
      if (typeof imported !== 'object' || imported === null || Array.isArray(imported)) {
        console.error('Import rejected: value must be a plain object');
        return false;
      }

      // Whitelist of allowed top-level keys
      const allowedTopKeys = new Set(['currentText', 'processedText', 'settings', 'stats', 'lastActivePage']);
      for (const key of Object.keys(imported)) {
        if (!allowedTopKeys.has(key)) {
          console.error(`Import rejected: unexpected key "${key}"`);
          return false;
        }
      }

      // Validate string fields
      for (const key of ['currentText', 'processedText', 'lastActivePage']) {
        if (key in imported && typeof imported[key] !== 'string') {
          console.error(`Import rejected: "${key}" must be a string`);
          return false;
        }
      }

      // Validate settings (if present)
      if ('settings' in imported) {
        if (typeof imported.settings !== 'object' || imported.settings === null || Array.isArray(imported.settings)) {
          console.error('Import rejected: "settings" must be a plain object');
          return false;
        }
        const allowedSettingsKeys = new Set(['reverseArabic', 'reverseAll', 'freezeText', 'unfreezeText', 'lineCommand', 'lineCommandPattern', 'autoConvert', 'autoCopy', 'realTimeStats', 'darkMode', 'language', 'previewRtl']);
        for (const key of Object.keys(imported.settings)) {
          if (!allowedSettingsKeys.has(key)) {
            console.error(`Import rejected: unexpected settings key "${key}"`);
            return false;
          }
        }
        const boolSettings = ['reverseArabic', 'reverseAll', 'freezeText', 'unfreezeText', 'lineCommand', 'autoConvert', 'autoCopy', 'realTimeStats', 'darkMode', 'previewRtl'];
        for (const key of boolSettings) {
          if (key in imported.settings && typeof imported.settings[key] !== 'boolean') {
            console.error(`Import rejected: settings.${key} must be a boolean`);
            return false;
          }
        }
        if ('language' in imported.settings) {
          if (typeof imported.settings.language !== 'string' || !['en', 'ar'].includes(imported.settings.language)) {
            console.error('Import rejected: settings.language must be "en" or "ar"');
            return false;
          }
        }
      }

      // Validate stats (if present)
      if ('stats' in imported) {
        if (typeof imported.stats !== 'object' || imported.stats === null || Array.isArray(imported.stats)) {
          console.error('Import rejected: "stats" must be a plain object');
          return false;
        }
        const allowedStatsKeys = new Set(['charCount', 'wordCount', 'arabicCharCount', 'nonArabicCharCount', 'lineCount', 'arabicPercentage']);
        for (const key of Object.keys(imported.stats)) {
          if (!allowedStatsKeys.has(key)) {
            console.error(`Import rejected: unexpected stats key "${key}"`);
            return false;
          }
        }
        for (const key of Object.keys(imported.stats)) {
          if (typeof imported.stats[key] !== 'number' || !isFinite(imported.stats[key])) {
            console.error(`Import rejected: stats.${key} must be a finite number`);
            return false;
          }
        }
      }

      // All validations passed — merge safely
      this.state = this.mergeWithDefaults(imported);
      this.save();
      return true;
    } catch (error) {
      console.error('Error importing state:', error);
      return false;
    }
  }
}

// Create singleton instance
const storage = new StorageManager();

// Export for ES6 modules
export default storage;
export { StorageManager };