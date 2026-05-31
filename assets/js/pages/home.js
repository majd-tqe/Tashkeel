import { t, getCurrentLanguage } from '../i18n.js';
import { el, svg } from '../utils/dom.js';

const pageModule = {
  els: {},
  _langListener: null,

  getTitle() {
    return t('homeTitle') + ' - Tashkeel';
  },

  render(container) {
    container.textContent = '';

    const hero = el('header', { className: 'hero' },
      el('div', { className: 'container' },
        el('h1', { id: 'hero-title' }),
        el('p', { id: 'hero-description' }),
        el('a', { className: 'btn btn-primary', id: 'cta-button', href: '#/processor' },
          el('span', { id: 'cta-text' }),
          svg('svg', { width: '20', height: '20', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' },
            svg('line', { x1: '5', y1: '12', x2: '19', y2: '12' }),
            svg('polyline', { points: '12 5 19 12 12 19' })
          )
        )
      )
    );

    const main = el('main', { className: 'container' },
      el('section', { className: 'tool-section' },
        el('h2', { id: 'features-title' }),
        el('div', { className: 'tool-grid', style: { minHeight: 'auto' } },
          el('div', { className: 'card fade-in' },
            el('div', { className: 'card-header' }, el('h3', { id: 'feat-1-title' })),
            el('p', { id: 'feat-1-desc' })
          ),
          el('div', { className: 'card fade-in' },
            el('div', { className: 'card-header' }, el('h3', { id: 'feat-2-title' })),
            el('p', { id: 'feat-2-desc' })
          ),
          el('div', { className: 'card fade-in' },
            el('div', { className: 'card-header' }, el('h3', { id: 'feat-3-title' })),
            el('p', { id: 'feat-3-desc' })
          ),
          el('div', { className: 'card fade-in' },
            el('div', { className: 'card-header' }, el('h3', { id: 'feat-4-title' })),
            el('p', { id: 'feat-4-desc' })
          )
        )
      )
    );

    container.appendChild(hero);
    container.appendChild(main);

    this.els = {
      heroTitle: document.getElementById('hero-title'),
      heroDescription: document.getElementById('hero-description'),
      ctaText: document.getElementById('cta-text'),
      featuresTitle: document.getElementById('features-title'),
      feat1Title: document.getElementById('feat-1-title'),
      feat1Desc: document.getElementById('feat-1-desc'),
      feat2Title: document.getElementById('feat-2-title'),
      feat2Desc: document.getElementById('feat-2-desc'),
      feat3Title: document.getElementById('feat-3-title'),
      feat3Desc: document.getElementById('feat-3-desc'),
      feat4Title: document.getElementById('feat-4-title'),
      feat4Desc: document.getElementById('feat-4-desc'),
      footerText: document.getElementById('footer-text')
    };

    this.updateUI();

    this._langListener = () => {
      document.title = this.getTitle();
      this.updateUI();
    };
    document.addEventListener('languageChanged', this._langListener);
  },

  updateUI() {
    const e = this.els;
    if (e.heroTitle) e.heroTitle.textContent = t('homeTitle');
    if (e.heroDescription) e.heroDescription.textContent = t('homeDescription');
    if (e.ctaText) e.ctaText.textContent = t('homeCta');
    if (e.featuresTitle) e.featuresTitle.textContent = t('homeFeatures');
    if (e.feat1Title) e.feat1Title.textContent = t('homeReversalTitle');
    if (e.feat1Desc) e.feat1Desc.textContent = t('homeReversalDesc');
    if (e.feat2Title) e.feat2Title.textContent = t('homeStatsTitle');
    if (e.feat2Desc) e.feat2Desc.textContent = t('homeStatsDesc');
    if (e.feat3Title) e.feat3Title.textContent = t('homePersistenceTitle');
    if (e.feat3Desc) e.feat3Desc.textContent = t('homePersistenceDesc');
    if (e.feat4Title) e.feat4Title.textContent = t('homeBilingualTitle');
    if (e.feat4Desc) e.feat4Desc.textContent = t('homeBilingualDesc');
    if (e.footerText) e.footerText.textContent = t('homeFooter');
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
