import { t } from '../i18n.js';
import { buildLayout, captureEls } from '../components/font2bitmapDOM.js';
import { GOOGLE_FONTS } from '../data/google-fonts.js';

const FONT_FAMILY = 'F2B';
const DEFAULT_CHARS = ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~';
const DEFAULT_URL = 'https://fonts.gstatic.com/s/pressstart2p/v14/e3t4euO8T-267oIAQAu6jDQyK3nVivNm4I81.woff2';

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

const F2B_STATE_KEY = 'f2bState';

function isValidURL(str) {
  try { const u = new URL(str); return u.protocol === 'http:' || u.protocol === 'https:'; }
  catch { return false; }
}

const pageModule = {
  els: {},
  fonts: [],
  fontIndex: 0,
  loading: false,
  error: false,
  _langListener: null,
  _currentFontUrl: '',

  getTitle() { return t('f2bTitle') + ' - Tashkeel'; },

  saveState() {
    const e = this.els;
    try {
      const isUrl = document.querySelector('input[name="f2b-input-type"]:checked')?.value === 'url';
      const state = {
        inputType: isUrl ? 'url' : 'file',
        fontUrl: e.fontUrl?.value || '',
        loadedFontUrl: this._currentFontUrl || '',
        perRow: e.perRow?.value || '19',
        gridW: e.gridW?.value || '30',
        gridH: e.gridH?.value || '30',
        fontSize: e.fontSize?.value || '24',
        chars: e.charsInput?.value || '',
        optOutline: e.optOutline?.checked || false,
        optItalic: e.optItalic?.checked || false,
        optCentered: e.optCentered?.checked || false,
        optGrid: e.optGrid?.checked || false,
        optDedup: e.optDedup?.checked || false,
        variantIndex: this.fontIndex,
        fileName: isUrl ? '' : (e.fontName?.textContent || '')
      };
      sessionStorage.setItem(F2B_STATE_KEY, JSON.stringify(state));
    } catch {}
  },

  restoreState() {
    try {
      const raw = sessionStorage.getItem(F2B_STATE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch { return null; }
  },

  applyState(state) {
    const e = this.els;
    const radio = document.querySelector(`input[name="f2b-input-type"][value="${state.inputType}"]`);
    if (radio) radio.checked = true;
    if (e.fontUrl) e.fontUrl.value = state.fontUrl || '';
    if (e.perRow) e.perRow.value = state.perRow;
    if (e.gridW) e.gridW.value = state.gridW;
    if (e.gridH) e.gridH.value = state.gridH;
    if (e.fontSize) e.fontSize.value = state.fontSize;
    if (e.charsInput) e.charsInput.value = state.chars;
    if (e.optOutline) e.optOutline.checked = state.optOutline;
    if (e.optItalic) e.optItalic.checked = state.optItalic;
    if (e.optCentered) e.optCentered.checked = state.optCentered;
    if (e.optGrid) e.optGrid.checked = state.optGrid;
    if (e.optDedup) e.optDedup.checked = state.optDedup;
    if (state.inputType === 'file') {
      e.urlGroup.style.display = 'none';
      const row = e.fontName?.closest('.f2b-info-row');
      if (row) row.style.display = state.fileName ? '' : 'none';
      if (e.fontName) e.fontName.textContent = state.fileName || '';
    } else {
      const row = e.fontName?.closest('.f2b-info-row');
      if (row) row.style.display = 'none';
      if (e.fontName) e.fontName.textContent = '';
    }

    const loadUrl = state.inputType === 'file' ? (state.loadedFontUrl || state.fontUrl) : state.fontUrl;
    if (loadUrl) {
      this.loadURL(loadUrl).then(() => {
        if (typeof state.variantIndex === 'number' && this.fonts[state.variantIndex]) {
          this.fontIndex = state.variantIndex;
          if (e.variantSelect) e.variantSelect.value = state.variantIndex;
          this.renderPreview();
        }
      });
    }
  },

  render(container) {
    container.textContent = '';
    container.appendChild(buildLayout());
    this.els = captureEls();
    this.updateUI();
    const saved = this.restoreState();
    const infoRow = this.els.fontName?.closest('.f2b-info-row');
    if (infoRow) infoRow.style.display = 'none';
    this.initFontsList();
    this.initEvents();
    if (saved) {
      this.applyState(saved);
    } else {
      if (this.els.charsInput) this.els.charsInput.value = DEFAULT_CHARS;
      this.loadDefaultURL();
    }

    this._langListener = () => {
      document.title = this.getTitle();
      this.updateUI();
    };
    document.addEventListener('languageChanged', this._langListener);
  },

  updateUI() {
    const e = this.els;
    if (e.pageTitle) e.pageTitle.textContent = t('f2bTitle');
    if (e.pageDesc) e.pageDesc.textContent = t('f2bDesc');
    if (e.uploadLabel) e.uploadLabel.textContent = t('f2bUploadLabel');
    if (e.fromUrl) e.fromUrl.textContent = t('f2bFromUrl');
    if (e.fromFile) e.fromFile.textContent = t('f2bFromFile');
    if (e.downloadBtn) {
      const txt = e.downloadBtn.querySelector('.f2b-btn-text');
      if (txt) txt.textContent = t('f2bDownloadBtn');
    }
    if (e.resetBtn) {
      const txt = e.resetBtn.querySelector('.f2b-btn-text');
      if (txt) txt.textContent = t('f2bResetBtn');
    }
    setText('f2b-per-row-label', t('f2bPerRow'));
    setText('f2b-grid-w-label', t('f2bGridW'));
    setText('f2b-grid-h-label', t('f2bGridH'));
    setText('f2b-font-size-label', t('f2bFontSize'));
    setText('f2b-chars-label', t('f2bChars'));
    setText('f2b-outline-lbl', t('f2bOutline'));
    setText('f2b-italic-lbl', t('f2bItalic'));
    setText('f2b-centered-lbl', t('f2bCentered'));
    setText('f2b-grid-lbl', t('f2bShowGrid'));
    setText('f2b-dedup-lbl', t('f2bRemoveDups'));
    if (e.supportedFormats) e.supportedFormats.textContent = t('gvSupportedFormats');
    const ft = document.getElementById('footer-text');
    if (ft) ft.textContent = t('homeFooter');
  },

  initFontsList() {
    const e = this.els;
    if (!e.fontsList) return;
    e.fontsList.innerHTML = GOOGLE_FONTS.map(name => {
      const encoded = name.replace(/ /g, '+');
      const url = 'https://fonts.googleapis.com/css2?family=' + encoded + ':wght@100;200;300;400;600;700;800;900';
      return `<option value="${url}">${name}</option>`;
    }).join('');
  },

  initEvents() {
    const e = this.els;

    e.inputTypeRadios.forEach(radio => {
      radio.addEventListener('change', () => {
        this.onInputTypeChange();
        if (radio.value === 'file' && radio.checked) {
          e.fileInput?.click();
        }
      });
    });

    if (e.fontUrl) {
      let debounceTimer;
      e.fontUrl.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          if (isValidURL(e.fontUrl.value)) this.loadURL(e.fontUrl.value);
        }, 300);
        this.saveState();
      });
    }

    if (e.fileInput) {
      e.fileInput.addEventListener('change', () => {
        const file = e.fileInput.files[0];
        if (!file) return;
        const row = e.fontName?.closest('.f2b-info-row');
        if (row) row.style.display = '';
        if (e.fontName) e.fontName.textContent = file.name;
        const reader = new FileReader();
        reader.onload = async (ev) => {
          const base64 = ev.target.result.split(',')[1];
          const mime = file.type || 'application/octet-stream';
          const dataUri = 'data:' + mime + ';base64,' + base64;
          await this.loadURL(dataUri);
          this.saveState();
        };
        reader.readAsDataURL(file);
      });
    }

    if (e.variantSelect) {
      e.variantSelect.addEventListener('change', () => {
        this.fontIndex = parseInt(e.variantSelect.value, 10);
        this.renderPreview();
        this.saveState();
      });
    }

    const autoRenderFields = ['perRow', 'gridW', 'gridH', 'fontSize', 'charsInput'];
    autoRenderFields.forEach(key => {
      const el = e[key];
      if (!el) return;
      el.addEventListener('input', () => { this.renderPreview(); this.saveState(); });
      el.addEventListener('change', () => { this.renderPreview(); this.saveState(); });
    });

    const autoRenderOpts = ['optOutline', 'optItalic', 'optCentered', 'optGrid', 'optDedup'];
    autoRenderOpts.forEach(key => {
      const el = e[key];
      if (!el) return;
      el.addEventListener('change', () => {
        this.renderPreview();
        this.saveState();
      });
    });

    if (e.downloadBtn) {
      e.downloadBtn.addEventListener('click', () => this.download());
    }
    if (e.resetBtn) {
      e.resetBtn.addEventListener('click', () => this.reset());
    }


  },

  onInputTypeChange() {
    const e = this.els;
    const isUrl = document.querySelector('input[name="f2b-input-type"]:checked')?.value === 'url';
    if (e.urlGroup) e.urlGroup.style.display = isUrl ? '' : 'none';
    if (isUrl) {
      const row = e.fontName?.closest('.f2b-info-row');
      if (row) row.style.display = 'none';
      if (e.fontName) e.fontName.textContent = '';
      if (e.fontUrl?.value && isValidURL(e.fontUrl.value)) {
        this.loadURL(e.fontUrl.value);
      }
    }
    this.saveState();
  },

  async loadDefaultURL() {
    if (this.els.fontUrl) {
      this.els.fontUrl.value = DEFAULT_URL;
    }
    await this.loadURL(DEFAULT_URL);
  },

  async loadURL(url) {
    if (url === this.font()?.url && this.fonts.length) return;

    this._currentFontUrl = url;
    this.loading = true;
    this.error = false;
    this.showStatus();

    let fonts = [];

    // Handle data URIs (from file upload) - no fetch needed
    if (url && url.startsWith('data:')) {
      const css = `@font-face { font-family: 'font2bitmap'; src: url(${url}); font-weight: 400; font-style: normal; }`;
      fonts = [{ url, name: 'font2bitmap', weight: '400', style: 'normal', css }];
    } else {
      try {
        const resp = await fetch(url);
        if (!resp.ok) { this.error = true; this.loading = false; this.showStatus(); return; }

        const text = await resp.text();
        const fontFaceRegex = /@font-face\s*{[^}]*}/g;
        let match;
        let found = false;

        while ((match = fontFaceRegex.exec(text)) !== null) {
          found = true;
          const css = match[0];
          const urlMatch = css.match(/url\((['"]?)([^'")]+)\1\)/);
          const nameMatch = css.match(/font-family:\s*['"]?([^'";]+)['"]?/);
          const weightMatch = css.match(/font-weight:\s*['"]?([^'";]+)['"]?/);
          const styleMatch = css.match(/font-style:\s*['"]?([^'";]+)['"]?/);

          fonts.push({
            url: urlMatch ? (urlMatch[2] || url) : url,
            name: nameMatch?.[1]?.replace(/['"]/g, '') || 'font2bitmap',
            weight: weightMatch?.[1]?.replace(/['"]/g, '') || '400',
            style: styleMatch?.[1]?.replace(/['"]/g, '') || 'normal',
            css
          });
        }

        if (!found) {
          fonts = [{
            url,
            name: 'font2bitmap',
            weight: '400',
            style: 'normal',
            css: `@font-face { font-family: 'font2bitmap'; src: url(${url}); }`
          }];
        }
      } catch {
        fonts = [{
          url,
          name: 'font2bitmap',
          weight: '400',
          style: 'normal',
          css: `@font-face { font-family: 'font2bitmap'; src: url(${url}); }`
        }];
      }
    }

    this.fonts = fonts;
    this.fontIndex = fonts.length > 0 ? 0 : null;

    for (const f of this.fonts) {
      if (f.name === 'font2bitmap') {
        try {
          const realName = await this.extractFontName(f.url);
          if (realName) f.name = realName;
        } catch {}
      }
    }

    this.loading = false;
    this.showStatus();
    this.showVariantSelect();
    this.injectFontCSS();
    await this.waitForFonts();
    this.renderPreview();
    this.saveState();
  },

  async extractFontName(url) {
    let buffer;
    if (url.startsWith('data:')) {
      const base64 = url.split(',')[1];
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      buffer = bytes.buffer;
    } else {
      const resp = await fetch(url);
      if (!resp.ok) return null;
      buffer = await resp.arrayBuffer();
    }
    const font = fontkit.create(new Buffer(buffer));
    return font.familyName || null;
  },

  font() {
    return this.uniqueFonts()[this.fontIndex];
  },

  uniqueFonts() {
    return this.fonts.filter((font, index) =>
      this.fonts.findIndex(f => f.name === font.name && f.weight === font.weight && f.style === font.style) === index
    );
  },

  showVariantSelect() {
    const e = this.els;
    const unique = this.uniqueFonts();
    if (!e.variantSelect) return;
    if (unique.length <= 1) {
      e.variantGroup.style.display = 'none';
      return;
    }
    e.variantGroup.style.display = '';
    e.variantSelect.innerHTML = unique.map((f, i) =>
      `<option value="${i}">${f.name} [${f.style}] [${f.weight}]</option>`
    ).join('');
    e.variantSelect.value = this.fontIndex;
  },

  injectFontCSS() {
    let styleEl = document.getElementById('f2b-font-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'f2b-font-style';
      document.head.appendChild(styleEl);
    }
    const css = this.fonts.map(f =>
      f.css.replace(/font-family:\s*['"]?([^'";]+)['"]?/g, "font-family: '" + FONT_FAMILY + "'")
    ).join('\n');
    styleEl.textContent = css;
  },

  waitForFonts() {
    if (!document.fonts) return Promise.resolve();
    const font = this.font();
    if (!font) return Promise.resolve();
    const loadStr = `${font.style} ${font.weight} 1em "${FONT_FAMILY}"`;
    return document.fonts.load(loadStr).catch(() => {});
  },

  showStatus() {
    const e = this.els;
    if (!e.status) return;
    if (this.loading) {
      e.status.innerHTML = '<div class="f2b-spinner"></div>';
      e.status.style.display = '';
    } else if (this.error) {
      e.status.innerHTML = '<div class="f2b-error">' + t('f2bFetchError') + '</div>';
      e.status.style.display = '';
    } else {
      e.status.style.display = 'none';
      e.status.innerHTML = '';
    }
  },

  renderPreview() {
    const e = this.els;
    const currentFont = this.font();
    if (!currentFont || this.error) {
      if (e.preview) e.preview.innerHTML = '';
      return;
    }

    const chars = e.charsInput ? e.charsInput.value : '';
    const perRow = parseInt(e.perRow?.value, 10) || 19;
    const gridW = parseInt(e.gridW?.value, 10) || 30;
    const gridH = parseInt(e.gridH?.value, 10) || 30;
    const fontSize = parseInt(e.fontSize?.value, 10) || 24;

    const optOutline = e.optOutline?.checked || false;
    const optItalic = e.optItalic?.checked || false;
    const optCentered = e.optCentered?.checked || false;
    const optGrid = e.optGrid?.checked || false;
    const optDedup = e.optDedup?.checked || false;

    let letters = optDedup ? [...new Set(chars)] : chars.split('');

    let rowStyles = `display:flex; font-size:${fontSize}px; font-weight:${currentFont.weight}; font-style:${optItalic ? 'italic' : currentFont.style};`;
    let cellStyles = `display:flex; align-items:flex-end; width:${gridW}px; height:${gridH}px;`;

    if (optOutline) {
      rowStyles += `text-shadow:-2px -2px 0 black,-2px -1px 0 black,-2px 0px 0 black,-2px 1px 0 black,-2px 2px 0 black,-1px -2px 0 black,-1px -1px 0 black,-1px 0px 0 black,-1px 1px 0 black,-1px 2px 0 black,0px -2px 0 black,0px -1px 0 black,0px 0px 0 black,0px 1px 0 black,0px 2px 0 black,1px -2px 0 black,1px -1px 0 black,1px 0px 0 black,1px 1px 0 black,1px 2px 0 black,2px -2px 0 black,2px -1px 0 black,2px 0px 0 black,2px 1px 0 black,2px 2px 0 black;`;
    }
    if (optGrid) cellStyles += `border:1px solid #fff;`;
    if (optCentered) cellStyles += `justify-content:center !important;align-items:center !important;`;

    let html = '';
    while (letters.length) {
      html += `<div class="f2b-line" style="${rowStyles}">`;
      for (let i = 0; i < perRow && letters.length; i++) {
        html += `<span class="f2b-cell" style="${cellStyles}">${escHtml(letters.shift())}</span>`;
      }
      html += `</div>`;
    }

    e.preview.innerHTML = `<div id="f2b-preview-inner" style="font-family:'${FONT_FAMILY}',sans-serif;direction:ltr;text-align:left;">${html}</div>`;
  },

  async download() {
    const e = this.els;
    const currentFont = this.font();
    if (!currentFont) return;

    const chars = e.charsInput?.value || '';
    if (!chars) return;

    const perRow = parseInt(e.perRow?.value, 10) || 19;
    const gridW = parseInt(e.gridW?.value, 10) || 30;
    const gridH = parseInt(e.gridH?.value, 10) || 30;
    const fontSize = parseInt(e.fontSize?.value, 10) || 24;

    const optOutline = e.optOutline?.checked || false;
    const optItalic = e.optItalic?.checked || false;
    const optCentered = e.optCentered?.checked || false;
    const optGrid = e.optGrid?.checked || false;
    const optDedup = e.optDedup?.checked || false;

    let letters = optDedup ? [...new Set(chars)] : chars.split('');
    if (!letters.length) return;

    const rows = Math.ceil(letters.length / perRow);
    const canvasW = perRow * gridW;
    const canvasH = Math.max(1, rows) * gridH;

    // Ensure font is loaded
    await this.waitForFonts();

    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');

    // Transparent background (PNG alpha)

    // Font
    const fontStyle = optItalic ? 'italic' : (currentFont.style || 'normal');
    ctx.font = `${fontStyle} ${currentFont.weight} ${fontSize}px ${FONT_FAMILY}, sans-serif`;

    const textColor = '#ffffff';

    for (let i = 0; i < letters.length; i++) {
      const col = i % perRow;
      const row = Math.floor(i / perRow);
      let x, y;

      if (optCentered) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        x = col * gridW + gridW / 2;
        y = row * gridH + gridH / 2;
      } else {
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        x = col * gridW;
        y = (row + 1) * gridH;
      }

      const ch = letters[i];

      if (optOutline) {
        ctx.fillStyle = '#000000';
        for (let dx = -2; dx <= 2; dx++) {
          for (let dy = -2; dy <= 2; dy++) {
            ctx.fillText(ch, x + dx, y + dy);
          }
        }
      }

      ctx.fillStyle = textColor;
      ctx.fillText(ch, x, y);
    }

    if (optGrid) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < perRow; c++) {
          ctx.strokeRect(c * gridW, r * gridH, gridW, gridH);
        }
      }
    }

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');

    const fontName = (currentFont.name || 'font').replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '_');
    const parts = [];
    if (optOutline) parts.push('outline');
    if (optItalic) parts.push('italic');
    if (optCentered) parts.push('centered');
    if (optGrid) parts.push('grid');
    if (optDedup) parts.push('dedup');
    const optsStr = parts.length ? '-' + parts.join('_') : '';
    const settingsStr = `p${perRow}_gw${gridW}_gh${gridH}_fs${fontSize}`;
    link.download = `${fontName}${optsStr}-${settingsStr}.png`;
    link.href = dataUrl;
    link.click();
  },

  reset() {
    const e = this.els;
    const radio = document.querySelector('input[name="f2b-input-type"][value="url"]');
    if (radio) radio.checked = true;
    if (e.urlGroup) e.urlGroup.style.display = '';
    if (e.fontUrl) e.fontUrl.value = '';
    if (e.perRow) e.perRow.value = '19';
    if (e.gridW) e.gridW.value = '30';
    if (e.gridH) e.gridH.value = '30';
    if (e.fontSize) e.fontSize.value = '24';
    if (e.charsInput) e.charsInput.value = DEFAULT_CHARS;
    if (e.optOutline) e.optOutline.checked = false;
    if (e.optItalic) e.optItalic.checked = false;
    if (e.optCentered) e.optCentered.checked = true;
    if (e.optGrid) e.optGrid.checked = false;
    if (e.optDedup) e.optDedup.checked = false;
    const row = e.fontName?.closest('.f2b-info-row');
    if (row) row.style.display = 'none';
    if (e.fontName) e.fontName.textContent = '';
    sessionStorage.removeItem(F2B_STATE_KEY);
    this.loadDefaultURL();
  },

  destroy() {
    if (this._langListener) {
      document.removeEventListener('languageChanged', this._langListener);
      this._langListener = null;
    }
    const styleEl = document.getElementById('f2b-font-style');
    if (styleEl) styleEl.remove();
    this.els = {};
    this.fonts = [];
  }
};

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function escHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export default pageModule;
