import { escapeRegex } from '../processor/reverseText.js';
import { FREEZED_ARABIC_TABLE } from '../data/arabicShapingData.js';

const CUSTOM_FONT_FAMILY = 'TashkeelCustomFont';

function toIsolatedForms(text) {
  let result = '';
  for (const ch of text) {
    const forms = FREEZED_ARABIC_TABLE[ch];
    result += forms ? forms[0] : ch;
  }
  return result;
}

function setRtlMode(els, rtl) {
  if (!els.previewBox) return;
  els.previewBox.style.direction = rtl ? 'rtl' : 'ltr';
}

export function initPreview(els) {
  let _customFontLoaded = false;

  function update() {
    if (!els.previewBox) return;
    let text = els.outputText.value;
    if (els.lineCommandPattern && els.lineCommandPattern.value) {
      const pattern = els.lineCommandPattern.value;
      const parts = text.split(new RegExp(escapeRegex(pattern)));
      text = parts.join('\n');
    }
    els.previewBox.textContent = toIsolatedForms(text || '');
  }

  function applyFont() {
    if (!els.previewBox) return;
    if (_customFontLoaded) {
      els.previewBox.style.fontFamily = CUSTOM_FONT_FAMILY;
    } else if (els.previewFont) {
      els.previewBox.style.fontFamily = els.previewFont.value;
    }
  }

  function onFontChange() {
    if (els.previewFont && els.previewFont.value === '__custom__') {
      if (els.previewFontFile) els.previewFontFile.click();
      els.previewFont.value = els.previewFont._prev || '';
      return;
    }
    if (els.previewFont) els.previewFont._prev = els.previewFont.value;
    _customFontLoaded = false;
    applyFont();
  }

  async function onFontFileChange() {
    if (!els.previewFontFile || !els.previewFontFile.files || !els.previewFontFile.files[0]) return;
    const file = els.previewFontFile.files[0];
    try {
      const buffer = await file.arrayBuffer();
      const fontFace = new FontFace(CUSTOM_FONT_FAMILY, buffer);
      await fontFace.load();
      document.fonts.add(fontFace);
      _customFontLoaded = true;
      if (els.previewFont) {
        const existing = els.previewFont.querySelector('option[value="' + CUSTOM_FONT_FAMILY + '"]');
        if (existing) existing.remove();
        const opt = document.createElement('option');
        opt.value = CUSTOM_FONT_FAMILY;
        opt.textContent = file.name;
        els.previewFont.appendChild(opt);
        els.previewFont.value = CUSTOM_FONT_FAMILY;
        els.previewFont._prev = CUSTOM_FONT_FAMILY;
      }
      if (els.previewBox) els.previewBox.style.fontFamily = CUSTOM_FONT_FAMILY;
    } catch (e) {
      /* ignore */
    }
    els.previewFontFile.value = '';
  }

  function onSizeChange() {
    if (els.previewBox && els.previewSize) {
      const v = els.previewSize.value;
      els.previewBox.style.fontSize = v + 'px';
      if (els.previewSizeLabel) els.previewSizeLabel.textContent = v;
    }
  }

  function onWidthChange() {
    if (els.previewBox && els.previewWidth) {
      const v = els.previewWidth.value;
      els.previewBox.style.maxWidth = v + '%';
      if (els.previewWidthLabel) els.previewWidthLabel.textContent = v + '%';
    }
  }

  function onRtlChange() {
    if (!els.previewRtl) return;
    const rtl = els.previewRtl.checked;
    setRtlMode(els, rtl);
    update();
  }

  if (els.previewFont) {
    els.previewFont.addEventListener('change', onFontChange);
  }
  if (els.previewFontFile) {
    els.previewFontFile.addEventListener('change', onFontFileChange);
  }
  if (els.previewSize) {
    els.previewSize.addEventListener('input', onSizeChange);
  }
  if (els.previewWidth) {
    els.previewWidth.addEventListener('input', onWidthChange);
  }
  if (els.previewRtl) {
    els.previewRtl.addEventListener('change', onRtlChange);
  }

  return { update, setRtlMode: (rtl) => setRtlMode(els, rtl), applyFont };
}
