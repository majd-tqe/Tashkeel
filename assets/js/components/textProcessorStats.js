import { t } from '../i18n.js';
import { formatNumber } from '../main.js';

export function createStatsDisplay(els) {
  let lastStats = null;

  function createStatRow(labelKey, value) {
    const row = document.createElement('div');
    row.className = 'stat-row';
    const label = document.createElement('span');
    label.className = 'stat-label';
    label.textContent = t(labelKey);
    const val = document.createElement('span');
    val.className = 'stat-value';
    val.textContent = value;
    row.appendChild(label);
    row.appendChild(val);
    return row;
  }

  function update(stats, force = false) {
    lastStats = stats;
    if (!els.statsContainer) return;

    if (!force && els.realtimeStats && !els.realtimeStats.checked) {
      els.statsContainer.style.opacity = '0.5';
      stats = { charCount: 0, wordCount: 0, arabicCharCount: 0, nonArabicCharCount: 0, lineCount: 0, arabicPercentage: 0 };
    }

    els.statsContainer.style.opacity = (els.realtimeStats && els.realtimeStats.checked) ? '1' : '0.5';
    els.statsContainer.textContent = '';
    const rows = [
      ['statChars', formatNumber(stats.charCount)],
      ['statWords', formatNumber(stats.wordCount)],
      ['statArabic', formatNumber(stats.arabicCharCount)],
      ['statNonArabic', formatNumber(stats.nonArabicCharCount)],
      ['statLines', formatNumber(stats.lineCount)],
      ['statPercentage', stats.arabicPercentage + '%']
    ];
    const fragment = document.createDocumentFragment();
    for (const [key, value] of rows) {
      fragment.appendChild(createStatRow(key, value));
    }
    els.statsContainer.appendChild(fragment);
  }

  function getLastStats() {
    return lastStats;
  }

  return { update, getLastStats };
}
