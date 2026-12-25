import './styles/global.css';
import './styles/editor.css';
import './styles/theme.css';

import { getRoute, startRouter, subscribeRoute } from './lib/router.js';
import { subscribeLang, t } from './lib/i18n.js';
import { subscribeTheme } from './lib/theme.js';
import { enhanceMaps, installMapControls } from './lib/maps.js';
import { installParallax, scheduleParallax } from './lib/parallax.js';
import { installEditorBehavior } from './editor/behavior.js';
import {
  getEditorState,
  installEditorShortcuts,
  setSelectedId,
  subscribeEditor,
  syncEditorDom,
} from './editor/state.js';
import { createHeader } from './components/Header.js';
import { createFooter } from './components/Footer.js';
import { createEditorRoot } from './components/editor/EditorRoot.js';
import { createPageBackdrop } from './components/editor/PageBackdrop.js';
import { createAboutPage } from './pages/About.js';
import { createArticlePage } from './pages/Article.js';
import { createContactPage } from './pages/Contact.js';
import { createHomePage } from './pages/Home.js';
import { createJournalPage } from './pages/Journal.js';
import { createListingsPage } from './pages/Listings.js';
import { createNotFoundPage } from './pages/NotFound.js';
import { createPropertyPage } from './pages/Property.js';

/** Normaliza una ruta eliminando barras finales sobrantes; `/` se conserva. */
function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

/** Decodifica un segmento de URL y devuelve el valor original si la codificación es inválida. */
function decode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * Crea la estructura base de la aplicación dentro de `#root`
 * (enlace de salto, fondos, editor, cabecera, contenido principal y pie).
 * @returns {object} referencias a los contenedores principales del DOM.
 */
function shell() {
  const root = document.getElementById('root');
  root.textContent = '';

  const skip = document.createElement('a');
  skip.className = 'skip-link';
  skip.href = '#main-content';

  const backdrop = document.createElement('div');
  const editor = document.createElement('div');
  const header = document.createElement('div');
  header.className = 'site-header-host';
  const main = document.createElement('main');
  main.id = 'main-content';
  const footer = document.createElement('div');
  footer.className = 'site-footer-host';

  root.append(skip, backdrop, editor, header, main, footer);

  return { skip, backdrop, editor, header, main, footer };
}

const { skip, backdrop, editor, header: headerHost, main, footer: footerHost } = shell();

const header = createHeader(headerHost);
const footer = createFooter(footerHost);
const pageBackdrop = createPageBackdrop(backdrop);
const editorRoot = createEditorRoot(editor);

installMapControls();
installParallax();
installEditorBehavior();
installEditorShortcuts();

/** Actualiza el texto traducido del enlace «saltar al contenido». */
function updateSkip() {
  skip.textContent = t().actions.skip;
}
updateSkip();

let activePage = null;
let currentPath = null;

/**
 * Instancia la página correspondiente a la ruta actual.
 * @param {string} pathname ruta normalizada sin el `base` de Vite.
 * @returns {object|null} controlador de la página creada.
 */
function createPage(pathname) {
  if (pathname === '/') return createHomePage(main);
  if (pathname === '/propiedades') return createListingsPage(main, { mode: 'featured' });
  if (pathname === '/rentas') return createListingsPage(main, { mode: 'rentals' });
  if (pathname === '/todas-las-casas') return createListingsPage(main, { mode: 'mls' });
  if (pathname === '/journal') return createJournalPage(main);
  if (pathname === '/conoceme') return createAboutPage(main);
  if (pathname === '/contacto') return createContactPage(main);

  const property = pathname.match(/^\/propiedades\/(.+)$/);
  if (property) return createPropertyPage(main, { slug: decode(property[1]) });

  const article = pathname.match(/^\/journal\/(.+)$/);
  if (article) return createArticlePage(main, { slug: decode(article[1]) });

  return createNotFoundPage(main);
}

/**
 * Renderiza la ruta activa: destruye la página anterior, crea la nueva,
 * mejora mapas y vuelve arriba solo cuando cambia la ruta.
 */
function renderRoute() {
  const pathname = normalizePath(getRoute().pathname);
  const changed = pathname !== currentPath;

  if (changed && getEditorState().selectedId) setSelectedId(null);

  activePage?.destroy();
  activePage = createPage(pathname);
  enhanceMaps(document);
  currentPath = pathname;

  header.render();
  syncEditorDom();
  scheduleParallax();

  if (changed) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

subscribeRoute(renderRoute);

subscribeLang(() => {
  updateSkip();
  header.render();
  footer.render();
  activePage?.update();
  syncEditorDom();
  scheduleParallax();
});

subscribeTheme(() => {
  header.render();
  syncEditorDom();
});

let lastEnabled = getEditorState().enabled;
subscribeEditor(() => {
  const { enabled } = getEditorState();
  if (enabled === lastEnabled) return;
  lastEnabled = enabled;
  header.render();
  syncEditorDom();
});

startRouter();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    editorRoot.destroy();
    pageBackdrop.destroy();
    header.destroy();
    footer.destroy();
    activePage?.destroy();
  });
}
