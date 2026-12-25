import { createMount, h } from '../lib/ui.js';
import { t } from '../lib/i18n.js';
import { href } from '../lib/router.js';
import { setPageMeta } from '../lib/meta.js';

/** Vista reutilizable de página no encontrada (404). */
export function notFoundView() {
  return h(
    'section',
    { class: 'container not-found' },
    h('p', { class: 'eyebrow' }, t().notFound.eyebrow),
    h('h1', null, t().notFound.title),
    h('p', { class: 'intro-copy' }, t().notFound.copy),
    h('a', { class: 'solid-link', href: href('/') }, t().notFound.button)
  );
}

/** Página 404 que monta la vista de no encontrado y fija sus metadatos. */
export function createNotFoundPage(container) {
  const mount = createMount(container);

  /** Fija los metadatos 404 y monta la vista correspondiente. */
  const render = () => {
    setPageMeta(t().notFound.title, t().notFound.copy);
    mount.update(notFoundView());
  };

  render();

  return { render, update: render, destroy: () => mount.clear() };
}
