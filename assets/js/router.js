const routeMap = {
  '/': { page: 'home', module: () => import('./pages/home.js') },
  '/processor': { page: 'text-processor', module: () => import('./pages/textProcessor.js') },
  '/glyphviewer': { page: 'glyph-viewer', module: () => import('./pages/glyphViewer.js') },
  '/font2bitmap': { page: 'font2bitmap', module: () => import('./pages/font2bitmap.js') }
};

let currentPageModule = null;
let currentRoute = null;
let container = null;

function getHashRoute() {
  const hash = window.location.hash.replace('#', '') || '/';
  return hash.startsWith('/') ? hash : '/' + hash;
}

function setActiveNavLink(page) {
  document.querySelectorAll('.nav-links a[data-page]').forEach(a => {
    a.classList.toggle('active', a.getAttribute('data-page') === page);
  });
}

async function loadRoute(route) {
  if (route === currentRoute && currentPageModule) return;

  const match = routeMap[route];
  if (!match) {
    window.location.hash = '#/';
    return;
  }

  if (!container) {
    container = document.getElementById('page-content');
  }

  if (currentPageModule && typeof currentPageModule.destroy === 'function') {
    currentPageModule.destroy();
  }

  container.textContent = '';

  try {
    const mod = await match.module();
    currentPageModule = mod.default || mod;
    currentRoute = route;

    if (currentPageModule.render) {
      await currentPageModule.render(container);
    }

    setActiveNavLink(match.page);
    document.title = currentPageModule.getTitle ? currentPageModule.getTitle() : 'Tashkeel';
  } catch (error) {
    console.error('Failed to load page:', route, error);
    container.textContent = 'Failed to load page.';
  }
}

function initRouter() {
  container = document.getElementById('page-content');

  const handleHashChange = () => {
    loadRoute(getHashRoute());
  };

  window.addEventListener('hashchange', handleHashChange);
  window.addEventListener('popstate', handleHashChange);

  if (!window.location.hash) {
    window.location.hash = '#/';
  } else {
    handleHashChange();
  }
}

function navigateTo(page) {
  window.location.hash = '#' + page;
}

export { initRouter, navigateTo, loadRoute };
