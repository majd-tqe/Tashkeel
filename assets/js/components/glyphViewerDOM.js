import { el } from '../utils/dom.js';
import { GOOGLE_FONTS } from '../data/google-fonts.js';

export function buildLayout() {
  const wrapper = el('div', { className: 'glyph-wrapper' });

  const header = el('div', { className: 'tool-header', style: { marginBottom: '1.5rem' } },
    el('h1', { id: 'gv-page-title', className: 'mb-2' }),
    el('p', { id: 'gv-page-description', style: { color: 'var(--text-secondary)', margin: '0' } })
  );
  wrapper.appendChild(header);

  const inputTypeRow = el('div', { className: 'f2b-input-type-row' },
    el('b', { id: 'gv-upload-label', className: 'mb-2' }),
    el('label', { className: 'btn btn-secondary f2b-radio-btn' },
      el('input', { type: 'radio', name: 'gv-input-type', value: 'url', checked: '' }),
      el('span', { id: 'gv-from-url' })
    ),
    el('label', { className: 'btn btn-secondary f2b-radio-btn' },
      el('input', { type: 'radio', name: 'gv-input-type', value: 'file' }),
      el('span', { id: 'gv-from-file' })
    )
  );
  wrapper.appendChild(inputTypeRow);

  const urlGroup = el('div', { id: 'gv-url-group', className: 'f2b-input-group' },
    el('input', { type: 'text', id: 'gv-font-url', className: 'f2b-url-input', placeholder: 'Font URL', list: 'gv-fonts-list', autocomplete: 'off', spellcheck: 'false', value: 'https://raw.githubusercontent.com/hellogreg/firava/refs/heads/main/fonts/Firava.woff2' }),
    el('datalist', { id: 'gv-fonts-list' })
  );
  wrapper.appendChild(urlGroup);

  wrapper.appendChild(el('input', { type: 'file', id: 'gv-file-input', accept: '.ttf,.otf,.woff,.woff2', style: 'display:none' }));
  wrapper.appendChild(el('div', { className: 'glyph-info-row' },
    el('strong', { id: 'gv-font-family' }),
    el('span', { id: 'gv-glyph-count' })
  ));

  const charmap = el('div', { id: 'gv-charmap', className: 'glyph-charmap' });
  wrapper.appendChild(charmap);

  wrapper.appendChild(el('p', { className: 'gv-supported-formats' }));
  return wrapper;
}

export function captureEls() {
  return {
    pageTitle: document.getElementById('gv-page-title'),
    pageDesc: document.getElementById('gv-page-description'),
    uploadLabel: document.getElementById('gv-upload-label'),
    fromUrl: document.getElementById('gv-from-url'),
    fromFile: document.getElementById('gv-from-file'),
    inputTypeRadios: document.querySelectorAll('input[name="gv-input-type"]'),
    urlGroup: document.getElementById('gv-url-group'),
    fontUrl: document.getElementById('gv-font-url'),
    fontsList: document.getElementById('gv-fonts-list'),
    fileInput: document.getElementById('gv-file-input'),
    fontFamily: document.getElementById('gv-font-family'),
    glyphCount: document.getElementById('gv-glyph-count'),
    charmap: document.getElementById('gv-charmap'),
    supportedFormats: document.querySelector('.gv-supported-formats')
  };
}
