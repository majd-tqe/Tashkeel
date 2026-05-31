/**
 * Text Processor Module
 * Handles text processing operations including reversing Arabic/non-Arabic text
 */

import { isNewline, calculateStats } from '../utils/arabicUtils.js';
import { freeze, unfreeze } from './freezeText.js';
import { reverseAll, escapeRegex, reverseArabic } from './reverseText.js';
import storage from '../storage.js';

/**
 * Process text by reversing Arabic and/or all text
 * @param {string} text - Input text
 * @param {Object} options - Processing options
 * @param {boolean} options.reverseArabic - Reverse Arabic text segments
 * @param {boolean} options.reverseAll - Reverse entire text
 * @param {boolean} options.freezeText - Freeze Arabic text to shaped forms
 * @param {boolean} options.unfreezeText - Unfreeze Arabic text from shaped forms
 * @param {boolean} options.lineCommand - Enable line command splitting
 * @param {string} options.lineCommandPattern - Pattern for line command splits
 * @returns {Object} - Processed text and metadata
 */
function processSegment(segment, options) {
  let text = segment;

  if (options.freezeText) text = freeze(text);

  if (options.reverseAll && !options.reverseArabic) {
    text = reverseAll(text);
  } else if (options.reverseArabic && !options.reverseAll) {
    const lines = text.split(/(\r?\n)/);
    const processed = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (isNewline(line[0])) { processed.push(line); continue; }
      processed.push(reverseArabic(line));
    }
    text = processed.join('');
  } else if (options.reverseArabic && options.reverseAll) {
    const lines = text.split(/(\r?\n)/);
    const processed = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (isNewline(line[0])) { processed.push(line); continue; }
      processed.push(reverseArabic(reverseAll(line)));
    }
    text = processed.join('');
  }

  if (options.unfreezeText) text = unfreeze(text);

  return text;
}

function processText(text, options = {}) {
  const { reverseArabic: revArabic = false, reverseAll: revAll = false, freezeText: doFreeze = false, unfreezeText: doUnfreeze = false, lineCommand: doLineCmd = false, lineCommandPattern = '' } = options;

  if (!text) {
    return {
      text: '',
      segments: [],
      stats: calculateStats('')
    };
  }

  let processedText;

  if (doLineCmd && lineCommandPattern) {
    const actualPattern = lineCommandPattern;
    const parts = text.split(new RegExp(escapeRegex(actualPattern)));
    const processed = [];
    for (let i = 0; i < parts.length; i++) {
      processed.push(processSegment(parts[i], { reverseArabic: revArabic, reverseAll: revAll, freezeText: doFreeze, unfreezeText: doUnfreeze }));
    }
    processedText = processed.join(actualPattern);
  } else {
    processedText = processSegment(text, { reverseArabic: revArabic, reverseAll: revAll, freezeText: doFreeze, unfreezeText: doUnfreeze });
  }

  const stats = calculateStats(text);

  storage.setProcessedText(processedText);

  return {
    text: processedText,
    segments: [],
    stats
  };
}

/**
 * Process a single line of text (wrapper for backward compatibility)
 */
function processLine(line, options) {
  let text = line;
  if (options.freezeText) text = freeze(text);
  if (options.reverseArabic && options.reverseAll) text = reverseArabic(reverseAll(text));
  else if (options.reverseArabic) text = reverseArabic(text);
  else if (options.reverseAll) text = reverseAll(text);
  if (options.unfreezeText) text = unfreeze(text);
  return { text, segments: [] };
}

/**
 * Process text with auto-save to storage
 */
function processAndSave(text, options) {
  const result = processText(text, {
    reverseArabic: options.reverseArabic,
    reverseAll: options.reverseAll,
    freezeText: options.freezeText,
    unfreezeText: options.unfreezeText,
    lineCommand: options.lineCommand,
    lineCommandPattern: options.lineCommandPattern
  });

  storage.setText(text);
  storage.setStats(result.stats);

  return result;
}

/**
 * Get current settings from storage
 */
function getProcessingSettings() {
  return {
    reverseArabic: storage.getSetting('reverseArabic'),
    reverseAll: storage.getSetting('reverseAll'),
    freezeText: storage.getSetting('freezeText'),
    unfreezeText: storage.getSetting('unfreezeText'),
    lineCommand: storage.getSetting('lineCommand'),
    lineCommandPattern: storage.getSetting('lineCommandPattern')
  };
}

/**
 * Update processing settings
 */
function setProcessingSettings(settings) {
  if (settings.reverseArabic !== undefined) {
    storage.setSetting('reverseArabic', settings.reverseArabic);
  }
  if (settings.reverseAll !== undefined) {
    storage.setSetting('reverseAll', settings.reverseAll);
  }
  if (settings.freezeText !== undefined) {
    storage.setSetting('freezeText', settings.freezeText);
  }
  if (settings.unfreezeText !== undefined) {
    storage.setSetting('unfreezeText', settings.unfreezeText);
  }
  if (settings.lineCommand !== undefined) {
    storage.setSetting('lineCommand', settings.lineCommand);
  }
  if (settings.lineCommandPattern !== undefined) {
    storage.setSetting('lineCommandPattern', settings.lineCommandPattern);
  }
}

/**
 * Clear text and reset state
 */
function clearText() {
  storage.resetTextState();
  return {
    text: '',
    segments: [],
    stats: calculateStats('')
  };
}

/**
 * Copy processed text to clipboard
 */
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
}

export {
  processText,
  processLine,
  processAndSave,
  getProcessingSettings,
  setProcessingSettings,
  clearText,
  copyToClipboard
};
