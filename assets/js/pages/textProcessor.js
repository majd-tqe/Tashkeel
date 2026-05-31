import { t } from '../i18n.js';
import { calculateStats } from '../utils/arabicUtils.js';
import { buildLayout, captureEls } from '../components/textProcessorDOM.js';
import { createStatsDisplay } from '../components/textProcessorStats.js';
import { initResizers } from '../components/sidebarResizer.js';
import { createController } from '../features/textProcessorController.js';

const pageModule = {
  els: {},
  statsDisplay: null,
  controller: null,
  resizers: null,
  _langListener: null,

  getTitle() {
    return t('tpTitle') + ' - Tashkeel';
  },

  render(container) {
    container.textContent = '';
    container.appendChild(buildLayout());

    this.els = captureEls();
    this.statsDisplay = createStatsDisplay(this.els);

    this.controller = createController(this.els, {
      updateStatsDisplay: (stats, force) => this.statsDisplay.update(stats, force)
    });
    this.controller.init();

    this.resizers = initResizers(this.els, { minSidebarW: 200, maxSidebarW: 600 });

    this._langListener = () => {
      document.title = this.getTitle();
      this.updateUI();
    };
    document.addEventListener('languageChanged', this._langListener);

    this.updateUI();
  },

  updateUI() {
    const e = this.els;
    if (e.pageTitle) e.pageTitle.textContent = t('tpTitle');
    if (e.pageDesc) e.pageDesc.textContent = t('tpDescription');
    if (e.optionsTitle) e.optionsTitle.textContent = t('tpOptions');
    if (e.statsTitle) e.statsTitle.textContent = t('tpStats');
    if (e.inputLabel) e.inputLabel.textContent = t('tpInputLabel');
    if (e.outputLabel) e.outputLabel.textContent = t('tpOutputLabel');
    if (e.reverseArabicLabel) e.reverseArabicLabel.textContent = t('tpReverseArabic');
    if (e.reverseAllLabel) e.reverseAllLabel.textContent = t('tpReverseAll');
    if (e.freezeTextLabel) e.freezeTextLabel.textContent = t('tpFreezeText');
    if (e.unfreezeTextLabel) e.unfreezeTextLabel.textContent = t('tpUnfreezeText');
    if (e.lineCommandLabel) e.lineCommandLabel.textContent = t('tpLineCommand');
    if (e.autoConvertLabel) e.autoConvertLabel.textContent = t('tpAutoConvert');
    if (e.autoCopyLabel) e.autoCopyLabel.textContent = t('tpAutoCopy');
    if (e.processBtnText) e.processBtnText.textContent = t('tpProcessBtn');
    if (e.resetBtnText) e.resetBtnText.textContent = t('tpResetBtn');
    if (e.footerText) e.footerText.textContent = t('tpFooter');
    if (e.inputText) e.inputText.placeholder = t('tpInputPlaceholder');
    if (e.outputText) e.outputText.placeholder = t('tpOutputPlaceholder');
    if (e.clearBtn) e.clearBtn.title = t('tpClearBtn');
    if (e.pasteBtn) e.pasteBtn.title = t('tpPasteBtn');
    if (e.copyBtn) e.copyBtn.title = t('tpCopyBtn');
    if (e.realtimeToggleLabel) e.realtimeToggleLabel.title = t('tooltipRealtimeStats');
    if (e.verticalResizer) e.verticalResizer.title = t('tooltipResizeSidebar');
    if (e.boxResizer) e.boxResizer.title = t('tooltipResizeBoxes');
    if (e.previewTitle) e.previewTitle.textContent = t('tpPreview');

    this.statsDisplay.update(calculateStats(e.inputText ? e.inputText.value : ''));
  },

  destroy() {
    if (this.controller) this.controller.destroy();
    if (this.resizers) this.resizers.destroy();

    if (this._langListener) {
      document.removeEventListener('languageChanged', this._langListener);
      this._langListener = null;
    }

    this.els = {};
    this.statsDisplay = null;
    this.controller = null;
    this.resizers = null;
  }
};

export default pageModule;
