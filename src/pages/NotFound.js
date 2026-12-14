import { createMount, h } from '../lib/ui.js';
import { t } from '../lib/i18n.js';
import { href } from '../lib/router.js';
import { setPageMeta } from '../lib/meta.js';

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

export function createNotFoundPage(container) {
  const mount = createMount(container);

  const render = () => {
    setPageMeta(t().notFound.title, t().notFound.copy);
    mount.update(notFoundView());
  };

  render();

  return { render, update: render, destroy: () => mount.clear() };
}
