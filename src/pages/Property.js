import { createMount, h } from '../lib/ui.js';
import { getLang, localized, t } from '../lib/i18n.js';
import { enhance } from '../lib/enhance.js';
import { href } from '../lib/router.js';
import { openLightbox } from '../lib/lightbox.js';
import { setPageMeta } from '../lib/meta.js';
import { getProperty, getRelated, properties } from '../data/properties.js';
import { googleMapsLink } from '../data/site.js';
import { coordsForLocation } from '../data/locations.js';
import { factsFor, formatNumber, priceFor, statusLabel } from '../lib/format.js';
import InquiryForm, { createInquiry } from '../components/InquiryForm.js';
import MapEmbed from '../components/MapEmbed.js';
import PhotoCarousel from '../components/PhotoCarousel.js';
import PropertyCard from '../components/PropertyCard.js';
import Reveal from '../components/Reveal.js';
import { notFoundView } from './NotFound.js';

/**
 * Página de detalle de una propiedad; muestra la vista 404 si el slug no existe.
 * @param {Element} container Contenedor de la página.
 * @param {object} [options]
 * @param {string} [options.slug] Slug de la propiedad.
 * @returns {{ render: Function, update: Function, destroy: Function }}
 */
export function createPropertyPage(container, { slug } = {}) {
  const mount = createMount(container);
  const property = getProperty(slug);

  if (!property) {
    let renderMissing;
    /** Renderiza la vista de propiedad no encontrada y sus metadatos. */
    const renderNotFound = () => {
      setPageMeta(t().notFound.title, t().notFound.copy);
      mount.update(notFoundView());
    };
    renderMissing = renderNotFound;
    renderNotFound();
    return { render: renderMissing, update: renderMissing, destroy: () => mount.clear() };
  }

  const inquiry = createInquiry(property, () => render());

  /** Devuelve la ruta de listado a la que debe volver el botón de regreso. */
  function backTo() {
    if (property.category === 'rental') return '/rentas';
    if (property.source === 'ampi') return '/todas-las-casas';
    return '/propiedades';
  }

  /** Obtiene hasta tres propiedades relacionadas completando con la misma categoría. */
  function relatedProperties() {
    let related = getRelated(property, 3);
    if (related.length < 3) {
      const extra = properties
        .filter(
          (item) =>
            item.category === property.category &&
            item.slug !== property.slug &&
            !related.some((entry) => entry.slug === item.slug)
        )
        .sort((a, b) => b.order - a.order)
        .slice(0, 3 - related.length);
      related = [...related, ...extra];
    }
    return related;
  }

  /** Construye las filas de la ficha técnica omitiendo los datos vacíos. */
  function detailRows(lang, tr) {
    const rows = [
      property.bedrooms > 0 && {
        label: tr.property.bedroomsLabel,
        value: formatNumber(property.bedrooms, lang),
      },
      property.bathrooms > 0 && {
        label: tr.property.bathroomsLabel,
        value: formatNumber(
          property.bathrooms,
          lang,
          Number.isInteger(property.bathrooms) ? 0 : 1
        ),
      },
      property.area > 0 && {
        label: property.type === 'terreno' ? tr.property.lot : tr.property.interior,
        value: `${formatNumber(property.area, lang)} ${tr.property.m2}`,
      },
      property.lot > 0 &&
        property.type !== 'terreno' && {
          label: tr.property.lot,
          value: `${formatNumber(property.lot, lang)} ${tr.property.m2}`,
        },
      property.guests > 0 && {
        label: tr.property.guests,
        value: formatNumber(property.guests, lang),
      },
      { label: tr.property.typeLabel, value: tr.types[property.type] },
      property.year && {
        label: tr.property.yearLabel,
        value: formatNumber(property.year, lang),
      },
      { label: tr.property.label, value: statusLabel(property, tr) },
    ];
    return rows.filter(Boolean);
  }

  /** Construye el hero, descripción, consulta, galería, ficha, mapa y relacionadas. */
  function build() {
    const lang = getLang();
    const tr = t();
    const price = priceFor(property, 'original', lang);
    const gallery = property.gallery || [];
    const details = detailRows(lang, tr);
    const tagline = localized(property, 'tagline', lang);
    const description = localized(property, 'description', lang) || [];
    const neighborhoodNote = localized(property, 'neighborhoodNote', lang);

    return [
      h(
        'header',
        { class: 'property-hero' },
        h('img', {
          class: 'property-hero-image',
          src: property.cover,
          alt: property.name,
          width: '1500',
          height: '1000',
        }),
        h('div', { class: 'property-hero-overlay', 'aria-hidden': 'true' }),
        h(
          'div',
          { class: 'container property-hero-inner' },
          h(
            'a',
            { class: 'back-pill', href: href(backTo()) },
            h('span', { 'aria-hidden': 'true' }, '←'),
            ' ',
            property.category === 'rental' ? tr.actions.backRentals : tr.actions.backHomes
          ),
          h(
            'div',
            { class: 'property-hero-copy' },
            h(
              'p',
              { class: 'eyebrow' },
              `${statusLabel(property, tr)} · ${property.location}`
            ),
            h('h1', null, property.name),
            h(
              'div',
              { class: 'property-meta' },
              h('span', { class: 'property-price' }, price ?? tr.property.priceOnRequest),
              h('span', { class: 'property-facts' }, factsFor(property, tr, lang)),
              property.shortStay
                ? h('span', { class: 'property-short-stay' }, tr.property.shortStay)
                : null
            ),
            h('a', { class: 'outline-link outline-link--light', href: '#consulta' }, tr.actions.consultProperty)
          )
        )
      ),

      h(
        'div',
        { class: 'container property-main' },
        h(
          'div',
          null,
          h('p', { class: 'eyebrow' }, tr.property.story),
          h('h2', { class: 'story-lede' }, tagline),
          h(
            'div',
            { class: 'prose' },
            description.map((paragraph) =>
              h('p', { key: paragraph.slice(0, 32) }, paragraph)
            )
          )
        ),
        h(
          'aside',
          { class: 'inquiry-card', id: 'consulta' },
          h('p', { class: 'eyebrow' }, tr.property.inquire),
          h('h2', null, tr.property.formTitle),
          InquiryForm({ property, state: inquiry.state, handlers: inquiry.handlers })
        )
      ),

      h(
        'section',
        { class: 'container gallery-section', 'aria-labelledby': 'gallery-title' },
        Reveal(
          { className: 'section-heading' },
          h(
            'div',
            null,
            h('p', { class: 'eyebrow' }, tr.property.gallery),
            h('h2', { id: 'gallery-title' }, tr.property.galleryTitle)
          ),
          h(
            'button',
            {
              type: 'button',
              class: 'text-link',
              onClick: () =>
                openLightbox({ images: gallery, startIndex: 0, label: property.name }),
            },
            tr.actions.viewPhotos.replace('{n}', gallery.length),
            ' ',
            h('span', { 'aria-hidden': 'true' }, '↗')
          )
        ),
        PhotoCarousel({
          className: 'property-gallery-carousel',
          images: gallery,
          label: property.name,
          slideClassName: 'gallery-item',
          lightbox: true,
        })
      ),

      h(
        'section',
        { class: 'container particulars' },
        h(
          'div',
          null,
          h('p', { class: 'eyebrow' }, tr.property.details),
          h('h2', null, tr.property.detailsTitle),
          h(
            'ul',
            { class: 'feature-list' },
            property.features.map((feature) =>
              h('li', { key: feature }, tr.features[feature])
            )
          )
        ),
        h(
          'div',
          null,
          h(
            'dl',
            { class: 'definition-list' },
            details.map((detail) =>
              h('div', { key: detail.label }, h('dt', null, detail.label), h('dd', null, detail.value))
            )
          )
        )
      ),

      h(
        'section',
        { class: 'neighborhood' },
        h(
          'div',
          { class: 'container' },
          Reveal(
            {},
            h('p', { class: 'eyebrow' }, tr.property.neighborhood),
            h('h2', null, property.location),
            h('p', { class: 'intro-copy' }, neighborhoodNote)
          )
        ),
        MapEmbed({
          title: `${tr.property.neighborhood} — ${property.location}`,
          lng: coordsForLocation(property.location).lng,
          lat: coordsForLocation(property.location).lat,
          zoom: coordsForLocation(property.location).zoom,
          markerImage: property.cover,
          markerAlt: property.name,
          card: {
            eyebrow: tr.property.neighborhood,
            title: property.name,
            address: [`${property.location}, San Miguel de Allende, Guanajuato`],
          },
          labels: {
            marker: tr.map.viewLocation,
            close: tr.actions.close,
            hint: tr.map.ctrlZoom,
            cardLabel: tr.map.viewLocation,
          },
        }),
        h(
          'div',
          { class: 'container' },
          h(
            'div',
            { class: 'location-actions' },
            h('p', null, tr.property.mapNote),
            h(
              'a',
              {
                class: 'text-link',
                href: googleMapsLink(`${property.location}, San Miguel de Allende, Guanajuato`),
                target: '_blank',
                rel: 'noopener noreferrer',
              },
              tr.actions.howToArrive,
              ' ',
              h('span', { 'aria-hidden': 'true' }, '→')
            )
          )
        )
      ),

      h(
        'section',
        { class: 'section container', 'aria-labelledby': 'related-title' },
        Reveal(
          { className: 'section-heading' },
          h(
            'div',
            null,
            h('p', { class: 'eyebrow' }, tr.property.relatedEyebrow),
            h('h2', { id: 'related-title' }, tr.property.relatedTitle)
          )
        ),
        h(
          'div',
          { class: 'card-grid card-grid--three' },
          relatedProperties().map((item, index) =>
            Reveal({ key: item.slug, delay: index * 70 }, PropertyCard({ property: item }))
          )
        )
      ),
    ];
  }

  /** Actualiza metadatos, repinta la propiedad y reactiva las mejoras. */
  function render() {
    const lang = getLang();
    setPageMeta(property.name, localized(property, 'tagline', lang));
    mount.update(build());
    enhance(container);
  }

  render();

  return { render, update: render, destroy: () => mount.clear() };
}
