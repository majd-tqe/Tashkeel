import { el, svg } from '../utils/dom.js';

export function buildLayout() {
  const wrapper = el('div', { className: 'processor-wrapper' });

  const header = el('div', { className: 'tool-header', style: { marginBottom: '1.5rem' } },
    el('h1', { id: 'tp-page-title', className: 'mb-2' }),
    el('p', { id: 'tp-page-description', style: { color: 'var(--text-secondary)', margin: '0' } })
  );
  wrapper.appendChild(header);

  const layout = el('div', { className: 'processor-layout' });

  /* LEFT SIDEBAR */
  const sidebar = el('div', { className: 'left-sidebar', id: 'left-sidebar', style: { width: '345px', flexShrink: '0' } });

  const optionsSection = el('div', { className: 'sidebar-section options-section' },
    el('h3', { id: 'options-title' }),
    el('div', { className: 'checkbox-list' },
      el('label', { className: 'checkbox-item' },
        el('span', { id: 'reverse-arabic-label' }),
        el('input', { type: 'checkbox', id: 'reverse-arabic' })
      ),
      el('label', { className: 'checkbox-item' },
        el('span', { id: 'reverse-all-label' }),
        el('input', { type: 'checkbox', id: 'reverse-all' })
      ),
      el('label', { className: 'checkbox-item' },
        el('span', { id: 'freeze-text-label' }),
        el('input', { type: 'checkbox', id: 'freeze-text' })
      ),
      el('label', { className: 'checkbox-item' },
        el('span', { id: 'unfreeze-text-label' }),
        el('input', { type: 'checkbox', id: 'unfreeze-text' })
      ),
      el('div', { className: 'checkbox-divider' }),
      el('div', { className: 'line-command-row' },
        el('label', { className: 'checkbox-item', style: 'flex:1' },
          el('span', { id: 'line-command-label' }),
          el('input', { type: 'checkbox', id: 'line-command' })
        ),
        el('input', { type: 'text', id: 'line-command-pattern', className: 'line-command-input' })
      )
    )
  );
  sidebar.appendChild(optionsSection);

  const statsSection = el('div', { className: 'sidebar-section stats-section' },
    el('div', { className: 'stats-header' },
      el('h3', { id: 'stats-title' }),
      el('label', { className: 'checkbox-item', id: 'realtime-toggle-label' },
        el('input', { type: 'checkbox', id: 'realtime-stats', checked: 'checked' })
      )
    ),
    el('div', { id: 'stats-container', className: 'stats-list' })
  );
  sidebar.appendChild(statsSection);

  layout.appendChild(sidebar);

  /* VERTICAL RESIZER */
  const vResizer = el('div', { className: 'vertical-resizer', id: 'vertical-resizer' },
    el('div', { className: 'vertical-resizer-line' })
  );
  layout.appendChild(vResizer);

  /* MAIN CONTENT */
  const mainContent = el('div', { className: 'main-content', id: 'main-content-area', style: { flex: '1' } });

  const inputBox = el('div', { className: 'text-box input-box', id: 'input-box' },
    el('div', { className: 'text-box-header' },
      el('span', { className: 'text-box-title', id: 'input-label' }),
      el('div', { style: { display: 'flex', gap: '0.5rem' } },
        el('button', { className: 'icon-btn', id: 'clear-btn' },
          svg('svg', { width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' },
            svg('polyline', { points: '3 6 5 6 21 6' }),
            svg('path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' })
          )
        ),
        el('button', { className: 'icon-btn', id: 'paste-btn' },
          svg('svg', { width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' },
            svg('path', { d: 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2' }),
            svg('rect', { x: '8', y: '2', width: '8', height: '4', rx: '1', ry: '1' })
          )
        )
      )
    ),
    el('textarea', { id: 'input-text', placeholder: '' })
  );
  mainContent.appendChild(inputBox);

  const boxResizer = el('div', { className: 'resizer', id: 'box-resizer' },
    el('div', { className: 'resizer-line' })
  );
  mainContent.appendChild(boxResizer);

  const outputBox = el('div', { className: 'text-box output-box', id: 'output-box' },
    el('div', { className: 'text-box-header' },
      el('span', { className: 'text-box-title', id: 'output-label' }),
      el('button', { className: 'icon-btn', id: 'copy-btn' },
        svg('svg', { width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' },
          svg('rect', { x: '9', y: '9', width: '13', height: '13', rx: '2', ry: '2' }),
          svg('path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' })
        )
      )
    ),
    el('textarea', { id: 'output-text', readonly: 'readonly', placeholder: '' })
  );
  mainContent.appendChild(outputBox);

  const btnRow = el('div', { className: 'buttons-row' },
    el('label', { className: 'checkbox-item', style: { margin: '0', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)' } },
      el('span', { id: 'auto-convert-label' }),
      el('input', { type: 'checkbox', id: 'auto-convert' })
    ),
    el('label', { className: 'checkbox-item', style: { margin: '0', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)' } },
      el('span', { id: 'auto-copy-label' }),
      el('input', { type: 'checkbox', id: 'auto-copy' })
    ),
    el('button', { className: 'btn btn-secondary', id: 'reset-btn' },
      svg('svg', { width: '18', height: '18', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', style: 'margin-left: 0;' },
        svg('polyline', { points: '23 4 23 10 17 10' }),
        svg('path', { d: 'M20.49 15a9 9 0 1 1-2.12-9.36L23 10' })
      ),
      el('span', { id: 'reset-btn-text' })
    ),
    el('button', { className: 'btn btn-primary', id: 'process-btn' },
      svg('svg', { width: '18', height: '18', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', style: 'margin-left: 0;' },
        svg('polygon', { points: '5 3 19 12 5 21 5 3' })
      ),
      el('span', { id: 'process-btn-text' })
    )
  );
  mainContent.appendChild(btnRow);

  /* PREVIEW SECTION */
  const previewSection = el('div', { className: 'preview-section', id: 'preview-section' },
    el('div', { className: 'preview-header' },
      el('span', { className: 'preview-title', id: 'preview-title' }),
      el('div', { className: 'preview-controls' },
        el('label', { className: 'checkbox-item preview-rtl-toggle' },
          el('span', { id: 'preview-rtl-label' }, 'RTL'),
          el('input', { type: 'checkbox', id: 'preview-rtl' })
        ),
        el('select', { id: 'preview-font', className: 'preview-font-select' },
          el('option', { value: "'Courier New', Courier, monospace" }, 'Courier New'),
          el('option', { value: "'Traditional Arabic', 'Simplified Arabic', serif" }, 'Traditional Arabic'),
          el('option', { value: "Arial, 'Noto Naskh Arabic', sans-serif" }, 'Arial'),
          el('option', { value: "'Noto Naskh Arabic', serif" }, 'Noto Naskh Arabic'),
          el('option', { value: "Amiri, serif" }, 'Amiri'),
          el('option', { value: "'Scheherazade New', serif" }, 'Scheherazade New'),
          el('option', { value: "Lateef, serif" }, 'Lateef'),
          el('option', { value: "serif" }, 'Serif'),
          el('option', { value: "sans-serif" }, 'Sans-serif'),
          el('option', { value: "monospace" }, 'Monospace'),
          el('option', { value: "__custom__" }, 'Upload font...')
        ),
        el('input', { type: 'file', id: 'preview-font-file', className: 'preview-font-file', accept: '.ttf,.otf,.woff,.woff2', style: 'display:none' }),
        el('input', { type: 'range', id: 'preview-width', className: 'preview-width-range', min: '30', max: '100', value: '100' }),
        el('span', { className: 'preview-size-label', id: 'preview-width-label' }, '100%'),
        el('input', { type: 'range', id: 'preview-size', className: 'preview-size-range', min: '10', max: '72', value: '24' }),
        el('span', { className: 'preview-size-label', id: 'preview-size-label' }, '24')
      )
    ),
    el('div', { className: 'preview-box', id: 'preview-box', dir: 'ltr' })
  );
  mainContent.appendChild(previewSection);

  layout.appendChild(mainContent);
  wrapper.appendChild(layout);

  return wrapper;
}

export function captureEls() {
  return {
    pageTitle: document.getElementById('tp-page-title'),
    pageDesc: document.getElementById('tp-page-description'),
    optionsTitle: document.getElementById('options-title'),
    statsTitle: document.getElementById('stats-title'),
    inputLabel: document.getElementById('input-label'),
    outputLabel: document.getElementById('output-label'),
    reverseArabicLabel: document.getElementById('reverse-arabic-label'),
    reverseAllLabel: document.getElementById('reverse-all-label'),
    freezeTextLabel: document.getElementById('freeze-text-label'),
    unfreezeTextLabel: document.getElementById('unfreeze-text-label'),
    freezeText: document.getElementById('freeze-text'),
    unfreezeText: document.getElementById('unfreeze-text'),
    lineCommand: document.getElementById('line-command'),
    lineCommandLabel: document.getElementById('line-command-label'),
    lineCommandPattern: document.getElementById('line-command-pattern'),
    processBtnText: document.getElementById('process-btn-text'),
    resetBtnText: document.getElementById('reset-btn-text'),
    footerText: document.getElementById('footer-text'),
    inputText: document.getElementById('input-text'),
    outputText: document.getElementById('output-text'),
    reverseArabic: document.getElementById('reverse-arabic'),
    reverseAll: document.getElementById('reverse-all'),
    realtimeStats: document.getElementById('realtime-stats'),
    statsContainer: document.getElementById('stats-container'),
    clearBtn: document.getElementById('clear-btn'),
    pasteBtn: document.getElementById('paste-btn'),
    copyBtn: document.getElementById('copy-btn'),
    processBtn: document.getElementById('process-btn'),
    autoConvert: document.getElementById('auto-convert'),
    autoConvertLabel: document.getElementById('auto-convert-label'),
    autoCopy: document.getElementById('auto-copy'),
    autoCopyLabel: document.getElementById('auto-copy-label'),
    resetBtn: document.getElementById('reset-btn'),
    verticalResizer: document.getElementById('vertical-resizer'),
    boxResizer: document.getElementById('box-resizer'),
    inputBox: document.getElementById('input-box'),
    outputBox: document.getElementById('output-box'),
    leftSidebar: document.getElementById('left-sidebar'),
    realtimeToggleLabel: document.getElementById('realtime-toggle-label'),
    previewSection: document.getElementById('preview-section'),
    previewTitle: document.getElementById('preview-title'),
    previewFont: document.getElementById('preview-font'),
    previewSize: document.getElementById('preview-size'),
    previewSizeLabel: document.getElementById('preview-size-label'),
    previewWidth: document.getElementById('preview-width'),
    previewWidthLabel: document.getElementById('preview-width-label'),
    previewRtl: document.getElementById('preview-rtl'),
    previewRtlLabel: document.getElementById('preview-rtl-label'),
    previewFontFile: document.getElementById('preview-font-file'),
    previewBox: document.getElementById('preview-box')
  };
}
