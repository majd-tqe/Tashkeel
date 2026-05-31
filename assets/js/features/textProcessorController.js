import storage from '../storage.js';
import { processAndSave, setProcessingSettings, clearText } from '../processor/textProcessor.js';
import { calculateStats } from '../utils/arabicUtils.js';
import { showToast, debounce } from '../main.js';
import { t } from '../i18n.js';
import { initPreview } from '../components/textProcessorPreview.js';

export function createController(els, api) {
  const preview = initPreview(els);
  let listeners = [];
  let docListeners = [];

  function add(el, event, handler) {
    if (!el) return;
    el.addEventListener(event, handler);
    listeners.push({ el, event, handler });
  }

  function addDoc(event, handler) {
    document.addEventListener(event, handler);
    docListeners.push({ event, handler });
  }

  const debouncedStatsUpdate = debounce(() => {
    const text = els.inputText.value;
    const stats = calculateStats(text);
    storage.setText(text);
    storage.setStats(stats);
    api.updateStatsDisplay(stats);
  }, 300);

  const handleInputInstant = () => {
    if (!els.autoConvert.checked) return;
    const text = els.inputText.value;
    if (!text) { els.outputText.value = ''; return; }
    const options = {
      reverseArabic: els.reverseArabic.checked,
      reverseAll: els.reverseAll.checked,
      freezeText: els.freezeText.checked,
      unfreezeText: els.unfreezeText.checked,
      lineCommand: els.lineCommand.checked,
      lineCommandPattern: els.lineCommandPattern.value || ''
    };
    const result = processAndSave(text, options);
    els.outputText.value = result.text;
    preview.update();
    if (els.autoCopy.checked && result.text) {
      debouncedAutoCopy(result.text);
    }
  };

  let debouncedAutoCopy;

  const handleProcess = () => {
    const text = els.inputText.value;
    const options = {
      reverseArabic: els.reverseArabic.checked,
      reverseAll: els.reverseAll.checked,
      freezeText: els.freezeText.checked,
      unfreezeText: els.unfreezeText.checked,
      lineCommand: els.lineCommand.checked,
      lineCommandPattern: els.lineCommandPattern.value || ''
    };
    const result = processAndSave(text, options);
    els.outputText.value = result.text;
    preview.update();
    api.updateStatsDisplay(result.stats);
    if (els.autoCopy.checked && result.text) {
      navigator.clipboard.writeText(result.text).catch(() => {});
    }
    showToast(t('tpProcessed'), 'success');
  };

  const handleClear = () => {
    els.inputText.value = '';
    clearText();
    preview.update();
    api.updateStatsDisplay(calculateStats(''), true);
    showToast(t('tpCleared'), 'success');
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      els.inputText.value = text;
      if (text) {
        const stats = calculateStats(text);
        storage.setText(text);
        storage.setStats(stats);
        api.updateStatsDisplay(stats);
        if (els.autoConvert.checked) {
          handleInputInstant();
        } else {
          preview.update();
        }
      }
    } catch (error) {
      console.error('Failed to paste:', error);
      showToast(t('tpPasteFailed') || 'Failed to paste!', 'error');
    }
  };

  const handleCopy = () => {
    const text = els.outputText.value;
    if (text) navigator.clipboard.writeText(text).catch(() => {});
  };

  const handleReset = () => {
    els.inputText.value = '';
    els.outputText.value = '';
    els.reverseArabic.checked = false;
    els.reverseAll.checked = false;
    els.freezeText.checked = false;
    els.unfreezeText.checked = false;
    els.lineCommand.checked = false;
    els.autoCopy.checked = false;
    setProcessingSettings({ reverseArabic: false, reverseAll: false, freezeText: false, unfreezeText: false, lineCommand: false, autoCopy: false });
    clearText();
    preview.update();
    api.updateStatsDisplay(calculateStats(''), true);
    showToast(t('tpResetMsg'), 'success');
  };

  function initEventListeners() {
    add(els.inputText, 'input', debouncedStatsUpdate);
    add(els.inputText, 'input', handleInputInstant);
    add(els.processBtn, 'click', handleProcess);
    add(els.resetBtn, 'click', handleReset);
    add(els.clearBtn, 'click', handleClear);
    add(els.pasteBtn, 'click', handlePaste);
    add(els.copyBtn, 'click', handleCopy);

    add(els.reverseArabic, 'change', () => {
      setProcessingSettings({ reverseArabic: els.reverseArabic.checked });
      if (els.autoConvert.checked) handleInputInstant();
    });
    add(els.reverseAll, 'change', () => {
      setProcessingSettings({ reverseAll: els.reverseAll.checked });
      if (els.autoConvert.checked) handleInputInstant();
    });
    add(els.freezeText, 'change', () => {
      setProcessingSettings({ freezeText: els.freezeText.checked });
      if (els.autoConvert.checked) handleInputInstant();
    });
    add(els.unfreezeText, 'change', () => {
      setProcessingSettings({ unfreezeText: els.unfreezeText.checked });
      if (els.autoConvert.checked) handleInputInstant();
    });
    add(els.lineCommand, 'change', () => {
      setProcessingSettings({ lineCommand: els.lineCommand.checked });
      if (els.autoConvert.checked) handleInputInstant();
    });
    add(els.lineCommandPattern, 'input', () => {
      storage.setSetting('lineCommandPattern', els.lineCommandPattern.value);
      if (els.autoConvert.checked) handleInputInstant();
    });
    add(els.realtimeStats, 'change', (ev) => {
      storage.setSetting('realTimeStats', ev.target.checked);
      const stats = calculateStats(els.inputText.value);
      api.updateStatsDisplay(stats);
    });
    add(els.autoConvert, 'change', (ev) => {
      storage.setSetting('autoConvert', ev.target.checked);
      if (ev.target.checked) {
        handleInputInstant();
      }
    });
    add(els.autoCopy, 'change', (ev) => {
      storage.setSetting('autoCopy', ev.target.checked);
    });
    add(els.previewRtl, 'change', (ev) => {
      storage.setSetting('previewRtl', ev.target.checked);
    });
    const setTextDirection = (textarea, dir) => {
      textarea.style.direction = dir;
      textarea.style.textAlign = dir === 'rtl' ? 'right' : 'left';
    };

    const held = { ShiftLeft: false, ShiftRight: false, ControlLeft: false, ControlRight: false };
    const onModKey = () => {
      if (held.ShiftLeft && held.ControlLeft) {
        held.ShiftLeft = held.ControlLeft = false;
        const active = document.activeElement;
        if (active === els.inputText || active === els.outputText) setTextDirection(active, 'ltr');
      } else if (held.ShiftRight && held.ControlRight) {
        held.ShiftRight = held.ControlRight = false;
        const active = document.activeElement;
        if (active === els.inputText || active === els.outputText) setTextDirection(active, 'rtl');
      }
    };
    addDoc('keydown', (ev) => {
      if (ev.code in held) {
        held[ev.code] = true;
        ev.preventDefault();
        onModKey();
      }
    });
    addDoc('keyup', (ev) => {
      if (ev.code in held) {
        held[ev.code] = false;
        ev.preventDefault();
      }
    });
  }

  function restoreState() {
    if (els.inputText) els.inputText.value = storage.get('currentText') || '';
    if (els.outputText) els.outputText.value = storage.get('processedText') || '';
    if (els.reverseArabic) els.reverseArabic.checked = storage.getSetting('reverseArabic');
    if (els.reverseAll) els.reverseAll.checked = storage.getSetting('reverseAll');
    if (els.freezeText) els.freezeText.checked = storage.getSetting('freezeText');
    if (els.unfreezeText) els.unfreezeText.checked = storage.getSetting('unfreezeText');
    if (els.lineCommand) els.lineCommand.checked = storage.getSetting('lineCommand');
    if (els.lineCommandPattern) els.lineCommandPattern.value = storage.getSetting('lineCommandPattern') || '';
    if (els.realtimeStats) els.realtimeStats.checked = storage.getSetting('realTimeStats') !== false;
    if (els.autoConvert) els.autoConvert.checked = storage.getSetting('autoConvert') === true;
    if (els.autoCopy) els.autoCopy.checked = storage.getSetting('autoCopy') === true;
    if (els.previewRtl) {
      const rtl = storage.getSetting('previewRtl');
      els.previewRtl.checked = rtl;
      if (rtl) preview.setRtlMode(true);
    }
    preview.applyFont();
    preview.update();
    api.updateStatsDisplay(calculateStats(els.inputText ? els.inputText.value : ''));
  }

  function init() {
    debouncedAutoCopy = debounce((text) => {
      navigator.clipboard.writeText(text).catch(() => {});
    }, 600);
    restoreState();
    initEventListeners();
  }

  function destroy() {
    for (const { el, event, handler } of listeners) {
      if (el) el.removeEventListener(event, handler);
    }
    listeners = [];
    for (const { event, handler } of docListeners) {
      document.removeEventListener(event, handler);
    }
    docListeners = [];
  }

  return { init, destroy };
}
