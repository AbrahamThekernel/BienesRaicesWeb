import { createMount, h } from '../lib/ui.js';
import { getLang, t } from '../lib/i18n.js';
import { asset } from '../lib/asset.js';
import { enhance } from '../lib/enhance.js';
import { href } from '../lib/router.js';
import { setPageMeta } from '../lib/meta.js';
import { articles } from '../data/journal.js';
import { getFeatured } from '../data/properties.js';
import ArticleCard from '../components/ArticleCard.js';
import PropertyCard from '../components/PropertyCard.js';
import Reveal from '../components/Reveal.js';
import SearchForm from '../components/SearchForm.js';

/**
 * Página de inicio con hero, buscador, enfoque, propiedades destacadas,
 * estilo de vida, journal y CTA.
 * @param {Element} container Contenedor de la página.
 * @returns {{ render: Function, update: Function, destroy: Function }}
 */
export function createHomePage(container) {
  const mount = createMount(container);

  /** Construye todas las secciones de la portada en el idioma activo. */
  function build() {
    const lang = getLang();
    const tr = t();
    const featured = getFeatured(3);
    const journalPreview = articles.slice(0, 2);

    return [
      h(
        'section',
        { class: 'home-hero', 'aria-labelledby': 'home-title' },
        h(
          'picture',
          { class: 'home-hero-picture' },
          h('img', {
            src: asset('/images/hero-panorama.webp'),
            alt: tr.home.heroAlt,
            width: '1672',
            height: '941',
            fetchPriority: 'high',
          })
        ),
        h(
          'div',
          { class: 'container home-hero-content' },
          h('p', { class: 'eyebrow hero-eyebrow' }, tr.home.eyebrow),
          h('h1', { id: 'home-title' }, tr.home.titleTop, h('br'), h('em', null, tr.home.titleEm)),
          h(
            'div',
            { class: 'hero-actions' },
            h('a', { class: 'outline-link', href: href('/propiedades') }, tr.actions.viewHomes),
            h(
              'a',
              { class: 'text-link', href: href('/conoceme') },
              tr.actions.meet,
              ' ',
              h('span', { 'aria-hidden': 'true' }, '→')
            )
          )
        )
      ),

      h('div', { class: 'container home-search' }, SearchForm()),

      Reveal(
        {
          tag: 'section',
          className: 'section container ethos',
          'aria-labelledby': 'ethos-title',
        },
        h(
          'div',
          { class: 'ethos-portrait' },
          h('img', {
            src: asset('/images/portrait.webp'),
            alt: tr.home.portraitAlt,
            loading: 'lazy',
            width: '1023',
            height: '1537',
          })
        ),
        h(
          'div',
          { class: 'ethos-copy' },
          h('p', { class: 'eyebrow' }, tr.home.ethosEyebrow),
          h(
            'h2',
            { id: 'ethos-title' },
            tr.home.ethosTitle1,
            h('em', null, tr.home.ethosEm),
            tr.home.ethosTitle2
          ),
          h('p', { class: 'intro-copy' }, tr.home.ethosCopy),
          h(
            'a',
            { class: 'text-link', href: href('/conoceme') },
            tr.actions.meet,
            ' ',
            h('span', { 'aria-hidden': 'true' }, '→')
          )
        )
      ),

      h(
        'section',
        { class: 'section container', 'aria-labelledby': 'featured-title' },
        Reveal(
          { className: 'section-heading' },
          h(
            'div',
            null,
            h('p', { class: 'eyebrow' }, tr.home.featuredEyebrow),
            h('h2', { id: 'featured-title' }, tr.home.featuredTitle)
          ),
          h(
            'a',
            { class: 'text-link', href: href('/propiedades') },
            tr.actions.allHomes,
            ' ',
            h('span', { 'aria-hidden': 'true' }, '→')
          )
        ),
        h(
          'div',
          { class: 'card-grid card-grid--three' },
          featured.map((property, index) =>
            Reveal({ key: property.slug, delay: index * 80 }, PropertyCard({ property }))
          )
        )
      ),

      Reveal(
        {
          tag: 'section',
          className: 'section container lifestyle',
          'aria-labelledby': 'lifestyle-title',
        },
        h('img', {
          src: asset('/images/lifestyle-colonial.webp'),
          alt: tr.home.lifestyleAlt,
          loading: 'lazy',
          width: '900',
          height: '760',
        }),
        h(
          'div',
          null,
          h('p', { class: 'eyebrow' }, tr.home.lifestyleEyebrow),
          h(
            'h2',
            { id: 'lifestyle-title' },
            tr.home.lifestyleTitle1,
            h('em', null, tr.home.lifestyleEm)
          ),
          h('p', { class: 'intro-copy' }, tr.home.lifestyleCopy),
          h(
            'a',
            { class: 'text-link', href: href('/journal') },
            tr.actions.readStory,
            ' ',
            h('span', { 'aria-hidden': 'true' }, '→')
          )
        )
      ),

      h(
        'section',
        { class: 'section container', 'aria-labelledby': 'field-notes-title' },
        Reveal(
          { className: 'section-heading' },
          h(
            'div',
            null,
            h('p', { class: 'eyebrow' }, tr.home.journalEyebrow),
            h('h2', { id: 'field-notes-title' }, tr.home.journalTitle)
          ),
          h(
            'a',
            { class: 'text-link', href: href('/journal') },
            tr.actions.allStories,
            ' ',
            h('span', { 'aria-hidden': 'true' }, '→')
          )
        ),
        h(
          'div',
          { class: 'journal-grid journal-grid--two' },
          journalPreview.map((article, index) =>
            Reveal({ key: article.slug, delay: index * 80 }, ArticleCard({ article }))
          )
        )
      ),

      Reveal(
        { tag: 'section', className: 'site-cta', 'aria-labelledby': 'home-cta-title' },
        h(
          'div',
          { class: 'container' },
          h('p', { class: 'eyebrow' }, tr.home.ctaEyebrow),
          h(
            'h2',
            { id: 'home-cta-title' },
            tr.home.ctaTitle1,
            h('em', null, tr.home.ctaEm)
          ),
          h('a', { class: 'solid-link', href: href('/contacto') }, tr.actions.startConversation)
        )
      ),
    ];
  }

  /** Actualiza metadatos, repinta la portada y reactiva las mejoras. */
  function render() {
    const lang = getLang();
    setPageMeta(
      lang === 'es'
        ? 'Casas con alma en San Miguel de Allende'
        : 'Houses with soul in San Miguel de Allende',
      t().home.ethosCopy
    );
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
