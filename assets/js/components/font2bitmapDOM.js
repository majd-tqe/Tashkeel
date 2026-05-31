import { el, svg } from '../utils/dom.js';
import { GOOGLE_FONTS } from '../data/google-fonts.js';

export function buildLayout() {
  const wrapper = el('div', { className: 'f2b-wrapper' });

  wrapper.appendChild(el('div', { className: 'tool-header', style: { marginBottom: '1.5rem' } },
    el('h1', { id: 'f2b-page-title', className: 'mb-2' }),
    el('p', { id: 'f2b-page-desc', style: { color: 'var(--text-secondary)', margin: '0' } })
  ));

  const inputTypeRow = el('div', { className: 'f2b-input-type-row' },
    el('b', { id: 'f2b-upload-label', className: 'mb-2' }),
    el('label', { className: 'btn btn-secondary f2b-radio-btn' },
      el('input', { type: 'radio', name: 'f2b-input-type', value: 'url', checked: '' }),
      el('span', { id: 'f2b-from-url' })
    ),
    el('label', { className: 'btn btn-secondary f2b-radio-btn' },
      el('input', { type: 'radio', name: 'f2b-input-type', value: 'file' }),
      el('span', { id: 'f2b-from-file' })
    )
  );
  wrapper.appendChild(inputTypeRow);

  const urlGroup = el('div', { id: 'f2b-url-group', className: 'f2b-input-group' },
    el('input', { type: 'text', id: 'f2b-font-url', className: 'f2b-url-input', placeholder: 'Font URL', list: 'f2b-fonts-list', autocomplete: 'off', spellcheck: 'false' }),
    el('datalist', { id: 'f2b-fonts-list' })
  );
  wrapper.appendChild(urlGroup);

  wrapper.appendChild(el('input', { type: 'file', id: 'f2b-file-input', accept: '.ttf,.otf,.woff,.woff2', style: 'display:none' }));
  wrapper.appendChild(el('div', { className: 'f2b-info-row' },
    el('span', { style: { fontWeight: '600' }, id: 'f2b-font-name' })
  ));

  const variantGroup = el('div', { id: 'f2b-variant-group', style: 'display:none' },
    el('select', { id: 'f2b-variant-select', className: 'f2b-variant-select' })
  );
  wrapper.appendChild(variantGroup);

  const settingsRow = el('div', { className: 'f2b-settings-row' });
  settingsRow.appendChild(makeField('f2b-per-row-label', 'number', 'f2b-per-row', '19'));
  settingsRow.appendChild(makeField('f2b-grid-w-label', 'number', 'f2b-grid-w', '30'));
  settingsRow.appendChild(makeField('f2b-grid-h-label', 'number', 'f2b-grid-h', '30'));
  settingsRow.appendChild(makeField('f2b-font-size-label', 'number', 'f2b-font-size', '24'));
  wrapper.appendChild(settingsRow);

  wrapper.appendChild(el('div', { className: 'f2b-chars-group' },
    el('label', { className: 'f2b-field-label', id: 'f2b-chars-label' }),
    el('textarea', { id: 'f2b-chars', className: 'f2b-chars-input', spellcheck: 'false' })
  ));

  const opts = [
    ['f2b-opt-outline', 'f2b-outline-lbl'],
    ['f2b-opt-italic', 'f2b-italic-lbl'],
    ['f2b-opt-centered', 'f2b-centered-lbl'],
    ['f2b-opt-grid', 'f2b-grid-lbl'],
    ['f2b-opt-dedup', 'f2b-dedup-lbl']
  ];
  const optsRow = el('div', { className: 'f2b-opts-row' });
  for (const [id, lblId] of opts) {
    const inp = el('input', { type: 'checkbox', id });
    if (id === 'f2b-opt-centered') inp.checked = true;
    const lbl = el('label', { className: 'f2b-switch' },
      inp,
      el('span', { className: 'f2b-slider' }),
      el('span', { id: lblId, className: 'f2b-switch-lbl' })
    );
    optsRow.appendChild(lbl);
  }
  wrapper.appendChild(optsRow);

  wrapper.appendChild(el('div', { className: 'f2b-btn-row' },
    el('button', { className: 'f2b-btn f2b-btn-primary', id: 'f2b-download-btn' },
      el('span', { className: 'f2b-btn-text' }),
      svg('svg', { width: '18', height: '18', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', style: 'margin-left: 0;' },
        svg('path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }),
        svg('polyline', { points: '7 10 12 15 17 10' }),
        svg('line', { x1: '12', y1: '15', x2: '12', y2: '3' })
      )
    ),
    el('button', { className: 'f2b-btn f2b-btn-secondary', id: 'f2b-reset-btn' },
      el('span', { className: 'f2b-btn-text' }),
      svg('svg', { width: '18', height: '18', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', style: 'margin-left: 0;' },
        svg('polyline', { points: '23 4 23 10 17 10' }),
        svg('path', { d: 'M20.49 15a9 9 0 1 1-2.12-9.36L23 10' })
      )
    )
  ));

  wrapper.appendChild(el('div', { id: 'f2b-status', className: 'f2b-status' }));
  wrapper.appendChild(el('div', { id: 'f2b-preview', className: 'f2b-preview' }));
  wrapper.appendChild(el('p', { className: 'f2b-supported-formats' }));

  return wrapper;
}

function makeField(labelId, type, id, val) {
  const input = el('input', { type, id, className: 'f2b-number', value: val });
  const decBtn = el('button', { type: 'button', className: 'f2b-num-btn f2b-num-dec' });
  decBtn.innerHTML = '<svg viewBox="0 0 16 16" width="12" height="12"><line x1="3" y1="8" x2="13" y2="8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const incBtn = el('button', { type: 'button', className: 'f2b-num-btn f2b-num-inc' });
  incBtn.innerHTML = '<svg viewBox="0 0 16 16" width="12" height="12"><line x1="3" y1="8" x2="13" y2="8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="8" y1="3" x2="8" y2="13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  decBtn.addEventListener('click', () => { input.value = Math.max(1, parseInt(input.value, 10) - 1); input.dispatchEvent(new Event('input', { bubbles: true })); });
  incBtn.addEventListener('click', () => { input.value = parseInt(input.value, 10) + 1; input.dispatchEvent(new Event('input', { bubbles: true })); });
  return el('div', { className: 'f2b-field' },
    el('label', { className: 'f2b-field-label', id: labelId }),
    el('div', { className: 'f2b-number-wrap' },
      el('div', { className: 'f2b-num-arrows' }, incBtn, decBtn),
      input
    )
  );
}

export function captureEls() {
  return {
    pageTitle: document.getElementById('f2b-page-title'),
    pageDesc: document.getElementById('f2b-page-desc'),
    uploadLabel: document.getElementById('f2b-upload-label'),
    fromUrl: document.getElementById('f2b-from-url'),
    fromFile: document.getElementById('f2b-from-file'),
    inputTypeRadios: document.querySelectorAll('input[name="f2b-input-type"]'),
    urlGroup: document.getElementById('f2b-url-group'),
    fontUrl: document.getElementById('f2b-font-url'),
    fontsList: document.getElementById('f2b-fonts-list'),
    fileInput: document.getElementById('f2b-file-input'),
    fontName: document.getElementById('f2b-font-name'),
    variantGroup: document.getElementById('f2b-variant-group'),
    variantSelect: document.getElementById('f2b-variant-select'),
    perRow: document.getElementById('f2b-per-row'),
    gridW: document.getElementById('f2b-grid-w'),
    gridH: document.getElementById('f2b-grid-h'),
    fontSize: document.getElementById('f2b-font-size'),
    charsInput: document.getElementById('f2b-chars'),
    optOutline: document.getElementById('f2b-opt-outline'),
    optItalic: document.getElementById('f2b-opt-italic'),
    optCentered: document.getElementById('f2b-opt-centered'),
    optGrid: document.getElementById('f2b-opt-grid'),
    optDedup: document.getElementById('f2b-opt-dedup'),
    downloadBtn: document.getElementById('f2b-download-btn'),
    resetBtn: document.getElementById('f2b-reset-btn'),
    status: document.getElementById('f2b-status'),
    preview: document.getElementById('f2b-preview'),
    supportedFormats: document.querySelector('.f2b-supported-formats')
  };
}
