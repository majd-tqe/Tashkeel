import { t } from '../i18n.js';
import { buildLayout, captureEls } from '../components/glyphViewerDOM.js';
import { GOOGLE_FONTS } from '../data/google-fonts.js';

const STORAGE_FONT_KEY = 'gvFontData';
const STORAGE_META_KEY = 'gvFontMeta';
const GV_STATE_KEY = 'gvState';
const DEFAULT_FONT_PATH = 'assets/fonts/Firava.woff2';

function arrayBufferToBase64(buf) {
  let binary = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

const pageModule = {
  els: {},
  _langListener: null,
  _debounceTimer: null,
  _glyphCount: 0,

  getTitle() {
    return t('gvTitle') + ' - Tashkeel';
  },

  saveState() {
    try {
      const inputType = document.querySelector('input[name="gv-input-type"]:checked')?.value || 'url';
      const fontUrl = this.els.fontUrl?.value || '';
      sessionStorage.setItem(GV_STATE_KEY, JSON.stringify({ inputType, fontUrl }));
    } catch {}
  },

  restoreState() {
    try {
      const raw = sessionStorage.getItem(GV_STATE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },

  render(container) {
    container.textContent = '';
    container.appendChild(buildLayout());

    this.els = captureEls();
    this.populateFontsList();
    this.updateUI();
    this.initEvents();
    this.initInputType();
    this.loadFont();

    this._langListener = () => {
      document.title = this.getTitle();
      this.updateUI();
    };
    document.addEventListener('languageChanged', this._langListener);
  },

  populateFontsList() {
    const dl = this.els.fontsList;
    if (!dl) return;
    dl.textContent = '';
    for (const name of GOOGLE_FONTS) {
      const opt = document.createElement('option');
      opt.value = name;
      dl.appendChild(opt);
    }
  },

  updateUI() {
    const e = this.els;
    if (e.pageTitle) e.pageTitle.textContent = t('gvTitle');
    if (e.pageDesc) e.pageDesc.textContent = t('gvDescription');
    if (e.uploadLabel) e.uploadLabel.textContent = t('gvUploadLabel');
    if (e.fromUrl) e.fromUrl.textContent = t('gvFromUrl');
    if (e.fromFile) e.fromFile.textContent = t('gvFromFile');
    if (e.glyphCount && this._glyphCount > 0) e.glyphCount.textContent = this._glyphCount + ' ' + t('gvGlyphs');
    if (e.supportedFormats) e.supportedFormats.textContent = t('gvSupportedFormats');
    const ft = document.getElementById('footer-text');
    if (ft) ft.textContent = t('homeFooter');
  },

  initEvents() {
    const e = this.els;

    if (e.inputTypeRadios) {
      e.inputTypeRadios.forEach(radio => {
        radio.addEventListener('change', () => this.onInputTypeChange());
      });
    }

    if (e.fontUrl) {
      e.fontUrl.addEventListener('input', () => {
        clearTimeout(this._debounceTimer);
        this._debounceTimer = setTimeout(() => {
          if (e.fontUrl.value.trim()) this.loadURL(e.fontUrl.value.trim());
        }, 300);
      });
      e.fontUrl.addEventListener('change', () => this.saveState());
    }

    if (e.fileInput) {
      e.fileInput.addEventListener('change', () => {
        const file = e.fileInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.readAsArrayBuffer(file);
        reader.onload = (ev) => {
          const base64 = arrayBufferToBase64(reader.result);
          sessionStorage.setItem(STORAGE_FONT_KEY, base64);
          sessionStorage.setItem(STORAGE_META_KEY, JSON.stringify({
            filename: file.name,
            familyName: ''
          }));
          this.processFontBuffer(reader.result, file.name);
          this.saveState();
        };
      });
    }
  },

  initInputType() {
    const e = this.els;
    const saved = this.restoreState();
    if (saved && saved.inputType) {
      const radio = document.querySelector(`input[name="gv-input-type"][value="${saved.inputType}"]`);
      if (radio) radio.checked = true;
      if (saved.inputType === 'url' && e.fontUrl) e.fontUrl.value = saved.fontUrl || '';
    }
    const selected = document.querySelector('input[name="gv-input-type"]:checked');
    if (selected && selected.value === 'file') {
      e.urlGroup.style.display = 'none';
    } else {
      e.urlGroup.style.display = '';
    }
  },

  onInputTypeChange() {
    const e = this.els;
    const selected = document.querySelector('input[name="gv-input-type"]:checked');
    if (!selected) return;
    if (selected.value === 'url') {
      e.urlGroup.style.display = '';
      if (e.fontUrl.value.trim()) this.loadURL(e.fontUrl.value.trim());
    } else {
      e.urlGroup.style.display = 'none';
      if (e.fileInput) e.fileInput.click();
    }
    this.saveState();
  },

  loadURL(url) {
    fetch(url)
      .then(r => {
        if (!r.ok) throw new Error('Fetch failed');
        return r.arrayBuffer();
      })
      .then(buffer => {
        const base64 = arrayBufferToBase64(buffer);
        sessionStorage.setItem(STORAGE_FONT_KEY, base64);
        sessionStorage.setItem(STORAGE_META_KEY, JSON.stringify({
          filename: url.split('/').pop() || url,
          familyName: ''
        }));
        this.processFontBuffer(buffer);
        this.saveState();
      })
      .catch(() => {
        if (this.els.fontFamily) this.els.fontFamily.textContent = t('gvError');
        this.saveState();
      });
  },

  loadFont() {
    const storedData = sessionStorage.getItem(STORAGE_FONT_KEY);
    const storedMeta = sessionStorage.getItem(STORAGE_META_KEY);
    if (storedData && storedMeta) {
      const meta = JSON.parse(storedMeta);
      const arrayBuffer = base64ToArrayBuffer(storedData);
      this.processFontBuffer(arrayBuffer, meta.filename, meta.familyName);
      return;
    }
    const isUrl = document.querySelector('input[name="gv-input-type"]:checked')?.value === 'url';
    if (isUrl && this.els.fontUrl?.value) {
      this.loadURL(this.els.fontUrl.value);
    } else {
      this.loadDefaultFont();
    }
  },

  loadDefaultFont() {
    const e = this.els;
    fetch(DEFAULT_FONT_PATH)
      .then(r => {
        if (!r.ok) throw new Error('Failed to load default font');
        return r.arrayBuffer();
      })
      .then(buffer => {
        const base64 = arrayBufferToBase64(buffer);
        sessionStorage.setItem(STORAGE_FONT_KEY, base64);
        sessionStorage.setItem(STORAGE_META_KEY, JSON.stringify({
          filename: 'Firava.woff2',
          familyName: 'Firava'
        }));
        this.processFontBuffer(buffer, 'Firava.woff2', 'Firava');
        this.saveState();
      })
      .catch(() => {
        if (e.fontFamily) e.fontFamily.textContent = t('gvError');
      });
  },

  processFontBuffer(arrayBuffer, filename, familyName) {
    const e = this.els;
    try {
      const font = fontkit.create(new Buffer(arrayBuffer));
      const name = familyName || font.familyName || t('gvUnknown');

      const meta = JSON.parse(sessionStorage.getItem(STORAGE_META_KEY) || '{}');
      meta.familyName = name;
      sessionStorage.setItem(STORAGE_META_KEY, JSON.stringify(meta));

      this._glyphCount = font.characterSet.length;
      if (e.fontFamily) e.fontFamily.textContent = name;
      if (e.glyphCount) e.glyphCount.textContent = this._glyphCount + ' ' + t('gvGlyphs');

      const fontFace = new FontFace('GVFont', arrayBuffer);
      fontFace.load().then(loadedFont => {
        document.fonts.add(loadedFont);
        this.displayGlyphs(font.characterSet);
      }).catch(() => {
        this.displayGlyphs(font.characterSet);
      });
    } catch (err) {
      this._glyphCount = 0;
      if (e.fontFamily) e.fontFamily.textContent = t('gvError');
      if (e.charmap) e.charmap.innerHTML = t('gvErrorMsg').replace('{file}', filename || '');
      if (e.glyphCount) e.glyphCount.textContent = '';
    }
  },

  displayGlyphs(charSet) {
    const e = this.els;
    if (!e.charmap) return;
    let html = '';
    for (let i = 0; i < charSet.length; i++) {
      html += '&#' + charSet[i] + '; ';
    }
    e.charmap.style.fontFamily = 'GVFont, serif';
    e.charmap.innerHTML = html;
  },

  destroy() {
    if (this._langListener) {
      document.removeEventListener('languageChanged', this._langListener);
      this._langListener = null;
    }
    this.els = {};
  }
};

export default pageModule;
