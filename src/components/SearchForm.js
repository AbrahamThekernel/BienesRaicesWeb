import { h } from '../lib/ui.js';
import { t } from '../lib/i18n.js';
import { buildSearch, navigate } from '../lib/router.js';

/** Envía la búsqueda del formulario a la página de todas las casas. */
function handleSubmit(event) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const query = {
    q: String(data.get('q') || '').trim(),
    source: String(data.get('source') || ''),
    beds: String(data.get('beds') || ''),
  };
  navigate(`/todas-las-casas${buildSearch(query)}`);
}

/** Formulario de búsqueda de propiedades por texto, origen y recámaras. */
export default function SearchForm() {
  return h(
    'form',
    {
      class: 'home-search-form',
      role: 'search',
      'aria-label': t().search.label,
      onSubmit: handleSubmit,
    },
    h(
      'label',
      { class: 'home-search-field home-search-field--query' },
      h('span', null, t().search.query),
      h('input', {
        type: 'search',
        name: 'q',
        placeholder: t().search.queryPlaceholder,
        autoComplete: 'off',
      })
    ),
    h(
      'label',
      { class: 'home-search-field' },
      h('span', null, t().search.source),
      h(
        'select',
        { name: 'source' },
        h('option', { value: '' }, t().search.all),
        h('option', { value: 'own' }, t().search.own),
        h('option', { value: 'ampi' }, t().search.ampi)
      )
    ),
    h(
      'label',
      { class: 'home-search-field' },
      h('span', null, t().search.beds),
      h(
        'select',
        { name: 'beds' },
        h('option', { value: '' }, t().search.any),
        [1, 2, 3, 4, 5, 6].map((number) =>
          h('option', { key: number, value: String(number) }, `${number}+`)
        )
      )
    ),
    h(
      'button',
      { class: 'solid-link', type: 'submit' },
      t().search.button,
      ' ',
      h('span', { 'aria-hidden': 'true' }, '↗')
    )
  );
}
