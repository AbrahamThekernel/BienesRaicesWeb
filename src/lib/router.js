/**
 * Router mínimo basado en History API.
 *
 * Las rutas se expresan sin el `base` de Vite (por ejemplo `/propiedades`),
 * mientras que `href()` añade automáticamente el prefijo de GitHub Pages.
 */

const BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

const listeners = new Set();
let started = false;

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

function stripBase(pathname) {
  if (BASE && (pathname === BASE || pathname.startsWith(`${BASE}/`))) {
    return pathname.slice(BASE.length) || '/';
  }
  return pathname || '/';
}

export function getRoute() {
  return {
    pathname: stripBase(window.location.pathname),
    search: window.location.search,
    hash: window.location.hash,
  };
}

export function buildSearch(query = {}) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    params.set(key, value);
  });
  const serialized = params.toString();
  return serialized ? `?${serialized}` : '';
}

function emit(options = {}) {
  const route = getRoute();
  listeners.forEach((listener) => listener(route, options));
}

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

export function subscribeRoute(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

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

export function startRouter() {
  if (started) return;
  started = true;
  document.addEventListener('click', handleLinkClick);
  window.addEventListener('popstate', () => emit({ pop: true, scroll: true }));
  emit({ initial: true, scroll: false });
}
