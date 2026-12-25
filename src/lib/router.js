/**
 * Router mínimo basado en History API.
 *
 * Las rutas se expresan sin el `base` de Vite (por ejemplo `/propiedades`),
 * mientras que `href()` añade automáticamente el prefijo de GitHub Pages.
 */

const BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

const listeners = new Set();
let started = false;

/**
 * Resuelve una ruta interna añadiendo el `base` de Vite; las URLs externas,
 * anclas y esquemas especiales (`mailto:`, `tel:`…) se devuelven intactas.
 * @param {string} [to] ruta interna de destino.
 * @returns {string} URL lista para usar en un `href`.
 */
export function href(to = '/') {
  if (!to) return BASE ? `${BASE}/` : '/';
  if (
    /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(to) ||
    /^(mailto:|tel:|data:|javascript:)/i.test(to) ||
    to.startsWith('#')
  ) {
    return to;
  }
  const path = to.startsWith('/') ? to : `/${to}`;
  return `${BASE}${path}`;
}

/** Quita el prefijo `base` de una ruta del navegador antes de resolverla. */
function stripBase(pathname) {
  if (BASE && (pathname === BASE || pathname.startsWith(`${BASE}/`))) {
    return pathname.slice(BASE.length) || '/';
  }
  return pathname || '/';
}

/**
 * Devuelve la ruta actual sin el `base` de Vite, junto con búsqueda y hash.
 * @returns {{pathname: string, search: string, hash: string}}
 */
export function getRoute() {
  return {
    pathname: stripBase(window.location.pathname),
    search: window.location.search,
    hash: window.location.hash,
  };
}

/**
 * Serializa un objeto de consulta como `?clave=valor`, omitiendo valores vacíos.
 * @param {Record<string, string|number>} [query] parámetros de búsqueda.
 * @returns {string} cadena de consulta o cadena vacía.
 */
export function buildSearch(query = {}) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    params.set(key, value);
  });
  const serialized = params.toString();
  return serialized ? `?${serialized}` : '';
}

/** Notifica a los suscriptores la ruta actual con las opciones indicadas. */
function emit(options = {}) {
  const route = getRoute();
  listeners.forEach((listener) => listener(route, options));
}

/**
 * Navega a una ruta interna actualizando el historial y notificando a la app.
 * @param {string} to ruta o ancla de destino.
 * @param {{replace?: boolean, scroll?: boolean}} [options] control de historial y scroll.
 */
export function navigate(to, { replace = false, scroll = true } = {}) {
  const url = href(to);
  if (to.startsWith('#')) {
    window.location.hash = to.slice(1);
    return;
  }
  if (replace) window.history.replaceState({ hbg: true }, '', url);
  else window.history.pushState({ hbg: true }, '', url);
  emit({ scroll });
}

/**
 * Registra una función que se ejecutará en cada cambio de ruta.
 * @param {(route: object, options: object) => void} listener callback suscrito.
 * @returns {() => void} función para cancelar la suscripción.
 */
export function subscribeRoute(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Intercepta clics en enlaces internos para navegar sin recargar la página. */
function handleLinkClick(event) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
  if (!anchor) return;
  if (anchor.target && anchor.target !== '_self') return;
  if (anchor.hasAttribute('download') || anchor.hasAttribute('data-hbg-native')) return;

  const raw = anchor.getAttribute('href');
  if (!raw || raw.startsWith('#')) return;
  if (/^(mailto:|tel:|data:|javascript:)/i.test(raw)) return;

  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return;
  if (BASE && !url.pathname.startsWith(BASE)) return;

  event.preventDefault();
  const path = BASE ? url.pathname.slice(BASE.length) || '/' : url.pathname;
  navigate(`${path}${url.search}${url.hash}`);
}

/** Activa la escucha de clics y `popstate` y emite la ruta inicial una sola vez. */
export function startRouter() {
  if (started) return;
  started = true;
  document.addEventListener('click', handleLinkClick);
  window.addEventListener('popstate', () => emit({ pop: true, scroll: true }));
  emit({ initial: true, scroll: false });
}
