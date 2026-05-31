import { t, getCurrentLanguage, toggleLanguage } from '../i18n.js';
import storage from '../storage.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

function buildSunIcon(svg) {
  svg.appendChild(svgEl('circle', { cx: '12', cy: '12', r: '5' }));
  const lines = [
    ['12', '1', '12', '3'], ['12', '21', '12', '23'],
    ['4.22', '4.22', '5.64', '5.64'], ['18.36', '18.36', '19.78', '19.78'],
    ['1', '12', '3', '12'], ['21', '12', '23', '12'],
    ['4.22', '19.78', '5.64', '18.36'], ['18.36', '5.64', '19.78', '4.22']
  ];
  for (const [x1, y1, x2, y2] of lines) {
    svg.appendChild(svgEl('line', { x1, y1, x2, y2 }));
  }
}

function buildMoonIcon(svg) {
  svg.appendChild(svgEl('path', { d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' }));
}

function buildWrenchIcon(svg) {
  svg.appendChild(svgEl('path', { d: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z' }));
}

function buildThemeIcons() {
  const sun = svgEl('svg', {
    class: 'theme-icon', viewBox: '0 0 24 24',
    fill: 'none', stroke: 'currentColor', 'stroke-width': '2',
    id: 'theme-icon-sun', style: 'display:none'
  });
  buildSunIcon(sun);
  const moon = svgEl('svg', {
    class: 'theme-icon', viewBox: '0 0 24 24',
    fill: 'none', stroke: 'currentColor', 'stroke-width': '2',
    id: 'theme-icon-moon', style: 'display:none'
  });
  buildMoonIcon(moon);
  return { sun, moon };
}

function createNavbar() {
  const lang = getCurrentLanguage();
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

  const nav = document.createElement('nav');
  nav.className = 'navbar';

  const container = document.createElement('div');
  container.className = 'container navbar-content';

  const brand = document.createElement('a');
  brand.href = '#/';
  brand.className = 'nav-brand';
  const brandIcon = svgEl('svg', { width: '20', height: '20', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  buildWrenchIcon(brandIcon);
  const brandText = document.createElement('span');
  brandText.id = 'nav-brand-text';
  brandText.textContent = t('brand');
  brand.appendChild(brandIcon);
  brand.appendChild(brandText);

  const ul = document.createElement('ul');
  ul.className = 'nav-links';
  const pages = [
    { href: '#/', page: 'home', label: 'navHome' },
    { href: '#/processor', page: 'text-processor', label: 'navTextProcessor' },
    { href: '#/glyphviewer', page: 'glyph-viewer', label: 'navGlyphViewer' },
    { href: '#/font2bitmap', page: 'font2bitmap', label: 'navFont2Bitmap' }
  ];
  for (const p of pages) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = p.href;
    a.setAttribute('data-page', p.page);
    a.textContent = t(p.label);
    li.appendChild(a);
    ul.appendChild(li);
  }

  const controls = document.createElement('div');
  controls.className = 'nav-controls';

  const langBtn = document.createElement('button');
  langBtn.className = 'btn-icon';
  langBtn.id = 'lang-toggle';
  langBtn.title = t('navLanguage');
  const langIcon = document.createElement('span');
  langIcon.id = 'lang-icon';
  langIcon.textContent = lang === 'ar' ? 'English' : 'العربية';
  langBtn.appendChild(langIcon);

  const themeBtn = document.createElement('button');
  themeBtn.className = 'btn-icon' + (isDark ? ' active' : '');
  themeBtn.id = 'theme-toggle';
  themeBtn.title = t('navDarkMode');
  const { sun, moon } = buildThemeIcons();
  if (isDark) { sun.style.display = ''; } else { moon.style.display = ''; }
  themeBtn.appendChild(sun);
  themeBtn.appendChild(moon);

  controls.appendChild(langBtn);
  controls.appendChild(themeBtn);

  container.appendChild(brand);
  container.appendChild(ul);
  container.appendChild(controls);
  nav.appendChild(container);

  return nav;
}

function updateNavbarText() {
  const lang = getCurrentLanguage();
  const brandText = document.getElementById('nav-brand-text');
  if (brandText) brandText.textContent = t('brand');

  const langIcon = document.getElementById('lang-icon');
  if (langIcon) langIcon.textContent = lang === 'ar' ? 'English' : 'العربية';

  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) langBtn.title = t('navLanguage');

  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) themeBtn.title = t('navDarkMode');

  document.querySelectorAll('.nav-links a[data-page]').forEach(a => {
    const pageKey = a.getAttribute('data-page');
    const labelMap = { 'home': 'navHome', 'text-processor': 'navTextProcessor', 'glyph-viewer': 'navGlyphViewer', 'font2bitmap': 'navFont2Bitmap' };
    a.textContent = t(labelMap[pageKey] || pageKey);
  });
}

function setActiveNavPage(page) {
  document.querySelectorAll('.nav-links a[data-page]').forEach(a => {
    a.classList.toggle('active', a.getAttribute('data-page') === page);
  });
}

function initNavbar() {
  const navbarContainer = document.getElementById('navbar-container');
  if (!navbarContainer) return;

  navbarContainer.textContent = '';
  navbarContainer.appendChild(createNavbar());

  initThemeToggle();
  initLanguageToggle();
}

function initThemeToggle() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  toggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    storage.setSetting('darkMode', newTheme === 'dark');
    updateThemeIcon(newTheme === 'dark');
    toggle.classList.toggle('active', newTheme === 'dark');
  });
}

function initLanguageToggle() {
  const toggle = document.getElementById('lang-toggle');
  if (!toggle) return;

  toggle.addEventListener('click', () => {
    toggleLanguage();
    updateNavbarText();
  });
}

function updateThemeIcon(isDark) {
  const sun = document.getElementById('theme-icon-sun');
  const moon = document.getElementById('theme-icon-moon');
  if (sun) sun.style.display = isDark ? '' : 'none';
  if (moon) moon.style.display = isDark ? 'none' : '';
}

export { createNavbar, initNavbar, setActiveNavPage };
