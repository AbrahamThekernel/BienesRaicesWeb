import { createMount, h } from '../lib/ui.js';
import { getLang, localized, t } from '../lib/i18n.js';
import { getRoute, href } from '../lib/router.js';
import { enhance } from '../lib/enhance.js';
import { setPageMeta } from '../lib/meta.js';
import { properties } from '../data/properties.js';
import { toUSD } from '../lib/format.js';
import PropertyCard from '../components/PropertyCard.js';
import Reveal from '../components/Reveal.js';

const TYPE_OPTIONS = ['casa', 'terreno', 'loft', 'villa', 'hacienda'];

/**
 * Página de listado de propiedades con filtros, orden, moneda y búsqueda.
 * @param {Element} container Contenedor de la página.
 * @param {object} [options]
 * @param {'featured'|'rentals'|'mls'} [options.mode='featured'] Conjunto a listar.
 * @returns {{ render: Function, update: Function, destroy: Function }}
 */
export function createListingsPage(container, { mode = 'featured' } = {}) {
  const mount = createMount(container);

  const search = new URLSearchParams(getRoute().search);
  const initialSource = search.get('source');
  const state = {
    query: search.get('q') || '',
    beds: search.get('beds') || '',
    source: initialSource === 'own' || initialSource === 'ampi' ? initialSource : 'all',
    type: 'all',
    minPrice: '',
    maxPrice: '',
    currency: 'original',
    sort: 'newest',
    filtersOpen: false,
  };

  /** Aplica un parche al estado de filtros y vuelve a renderizar. */
  const update = (patch) => {
    Object.assign(state, patch);
    render();
  };

  /** Devuelve las propiedades base según el modo (destacadas, rentas o todas). */
  function getPool() {
    if (mode === 'rentals') {
      return properties.filter((property) => property.category === 'rental');
    }
    return properties
      .filter((property) => property.category === 'sale')
      .filter((property) => (mode === 'featured' ? property.source === 'own' : true));
  }

  /** Filtra por origen, texto, recámaras, tipo y precio, y aplica el orden actual. */
  function getFiltered(pool, lang) {
    let list = [...pool];

    if (mode === 'mls' && state.source !== 'all') {
      list = list.filter((property) => property.source === state.source);
    }

    const term = state.query.trim().toLowerCase();
    if (term) {
      list = list.filter((property) =>
        [
          property.name,
          property.location,
          localized(property, 'tagline', lang),
          ...(localized(property, 'description', lang) || []),
        ]
          .join(' ')
          .toLowerCase()
          .includes(term)
      );
    }

    if (state.beds) {
      list = list.filter((property) => (property.bedrooms || 0) >= Number(state.beds));
    }

    if (state.type !== 'all') {
      list = list.filter((property) => property.type === state.type);
    }

    if (state.minPrice) {
      list = list.filter((property) => (toUSD(property) ?? 0) >= Number(state.minPrice));
    }

    if (state.maxPrice) {
      list = list.filter(
        (property) => (toUSD(property) ?? Number.POSITIVE_INFINITY) <= Number(state.maxPrice)
      );
    }

    switch (state.sort) {
      case 'oldest':
        list.sort((a, b) => a.order - b.order);
        break;
      case 'name':
        list.sort((a, b) => a.name.localeCompare(b.name, lang));
        break;
      case 'price_desc':
        list.sort((a, b) => (toUSD(b) ?? -1) - (toUSD(a) ?? -1));
        break;
      case 'price_asc':
        list.sort(
          (a, b) =>
            (toUSD(a) ?? Number.POSITIVE_INFINITY) - (toUSD(b) ?? Number.POSITIVE_INFINITY)
        );
        break;
      default:
        list.sort((a, b) => b.order - a.order);
    }

    return list;
  }

  /** Limpia los filtros, borra la query de la URL y repinta. */
  const resetFilters = () => {
    Object.assign(state, {
      query: '',
      beds: '',
      source: 'all',
      type: 'all',
      minPrice: '',
      maxPrice: '',
    });
    window.history.replaceState({}, '', href(getRoute().pathname));
    render();
  };

  /** Construye la cabecera, la barra y panel de filtros y la rejilla de resultados. */
  function build() {
    const lang = getLang();
    const tr = t();
    const pool = getPool();
    const availableTypes = TYPE_OPTIONS.filter((option) =>
      pool.some((item) => item.type === option)
    );
    const filtered = getFiltered(pool, lang);
    const intro = tr.listings[mode];

    const count =
      mode === 'rentals'
        ? filtered.length === 1
          ? tr.listings.countRentalsOne
          : tr.listings.countRentals.replace('{n}', filtered.length)
        : filtered.length === 1
          ? tr.listings.countOne
          : tr.listings.count.replace('{n}', filtered.length);

    return [
      h(
        'section',
        { class: 'container page-intro' },
        h('p', { class: 'eyebrow' }, intro.eyebrow),
        h('h1', null, intro.title1, h('br'), h('em', null, intro.titleEm)),
        h('p', { class: 'intro-copy' }, intro.intro)
      ),

      h(
        'section',
        { class: 'container filter-shell', 'aria-label': tr.listings.filters },
        h(
          'div',
          { class: 'filter-bar' },
          h(
            'div',
            { class: 'filter-search' },
            h(
              'svg',
              { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
              h('circle', {
                cx: '11',
                cy: '11',
                r: '7',
                fill: 'none',
                stroke: 'currentColor',
                'stroke-width': '1.6',
              }),
              h('path', {
                d: 'm16.5 16.5 4 4',
                fill: 'none',
                stroke: 'currentColor',
                'stroke-width': '1.6',
                'stroke-linecap': 'round',
              })
            ),
            h('label', { class: 'sr-only', htmlFor: 'listing-search' }, tr.listings.searchPlaceholder),
            h('input', {
              id: 'listing-search',
              type: 'search',
              value: state.query,
              placeholder: tr.listings.searchPlaceholder,
              autoComplete: 'off',
              onInput: (event) => update({ query: event.target.value }),
            })
          ),
          h(
            'button',
            {
              type: 'button',
              class: 'filter-toggle',
              'aria-expanded': state.filtersOpen ? 'true' : 'false',
              'aria-controls': 'filter-panel',
              onClick: () => update({ filtersOpen: !state.filtersOpen }),
            },
            h('span', { 'aria-hidden': 'true' }, '☷'),
            '\u00a0 ',
            tr.listings.filters
          ),
          h(
            'div',
            { class: 'filter-bar-right' },
            h('label', { class: 'sr-only', htmlFor: 'listing-currency' }, tr.listings.currency),
            h(
              'select',
              {
                id: 'listing-currency',
                value: state.currency,
                onChange: (event) => update({ currency: event.target.value }),
              },
              h('option', { value: 'original' }, tr.listings.currencyOriginal),
              h('option', { value: 'USD' }, tr.listings.currencyUSD),
              h('option', { value: 'MXN' }, tr.listings.currencyMXN)
            ),
            h('label', { class: 'sr-only', htmlFor: 'listing-sort' }, tr.listings.sort),
            h(
              'select',
              {
                id: 'listing-sort',
                value: state.sort,
                onChange: (event) => update({ sort: event.target.value }),
              },
              h('option', { value: 'newest' }, tr.listings.sortNewest),
              h('option', { value: 'oldest' }, tr.listings.sortOldest),
              h('option', { value: 'name' }, tr.listings.sortName),
              h('option', { value: 'price_desc' }, tr.listings.sortPriceDesc),
              h('option', { value: 'price_asc' }, tr.listings.sortPriceAsc)
            ),
            h('span', { class: 'filter-count', 'aria-live': 'polite' }, count)
          )
        ),

        state.filtersOpen
          ? h(
              'div',
              { class: 'filter-panel', id: 'filter-panel' },
              h(
                'label',
                null,
                tr.listings.filterMinPrice,
                h('input', {
                  type: 'number',
                  inputMode: 'numeric',
                  min: '0',
                  step: '10000',
                  value: state.minPrice,
                  onInput: (event) => update({ minPrice: event.target.value }),
                })
              ),
              h(
                'label',
                null,
                tr.listings.filterMaxPrice,
                h('input', {
                  type: 'number',
                  inputMode: 'numeric',
                  min: '0',
                  step: '10000',
                  value: state.maxPrice,
                  onInput: (event) => update({ maxPrice: event.target.value }),
                })
              ),
              h(
                'label',
                null,
                tr.listings.filterBeds,
                h(
                  'select',
                  {
                    value: state.beds,
                    onChange: (event) => update({ beds: event.target.value }),
                  },
                  h('option', { value: '' }, tr.search.any),
                  [1, 2, 3, 4, 5, 6].map((number) =>
                    h('option', { key: number, value: String(number) }, `${number}+`)
                  )
                )
              ),
              h(
                'label',
                null,
                tr.listings.filterType,
                h(
                  'select',
                  {
                    value: state.type,
                    onChange: (event) => update({ type: event.target.value }),
                  },
                  h('option', { value: 'all' }, tr.listings.filterAllTypes),
                  availableTypes.map((option) =>
                    h('option', { key: option, value: option }, tr.types[option])
                  )
                )
              ),
              mode === 'mls'
                ? h(
                    'label',
                    null,
                    tr.listings.filterSource,
                    h(
                      'select',
                      {
                        value: state.source,
                        onChange: (event) => update({ source: event.target.value }),
                      },
                      h('option', { value: 'all' }, tr.listings.filterAllSources),
                      h('option', { value: 'own' }, tr.search.own),
                      h('option', { value: 'ampi' }, tr.search.ampi)
                    )
                  )
                : null,
              h('button', { type: 'button', class: 'filter-reset', onClick: resetFilters }, tr.listings.filterReset)
            )
          : null,

        filtered.length > 0
          ? h(
              'div',
              { class: 'card-grid card-grid--three' },
              filtered.map((property, index) =>
                Reveal(
                  { key: property.slug, delay: (index % 3) * 70 },
                  PropertyCard({ property, currency: state.currency })
                )
              )
            )
          : h(
              'div',
              { class: 'empty-state' },
              h('p', { class: 'eyebrow' }, tr.listings.emptyTitle),
              h('p', null, tr.listings.emptyCopy),
              h('button', { type: 'button', class: 'text-link', onClick: resetFilters }, tr.listings.emptyReset)
            ),

        mode === 'mls' ? h('p', { class: 'disclaimer' }, tr.listings.mlsDisclaimer) : null
      ),
    ];
  }

  /** Actualiza metadatos, repinta el listado y reactiva las mejoras. */
  function render() {
    const intro = t().listings[mode];
    setPageMeta(`${intro.title1} ${intro.titleEm}`, intro.intro);
    mount.update(build());
    enhance(container);
  }

  render();

  return {
    render,
    update: render,
    destroy: () => mount.clear(),
  };
}
