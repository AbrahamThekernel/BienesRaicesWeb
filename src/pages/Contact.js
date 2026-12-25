import { createMount, h } from '../lib/ui.js';
import { getLang, t } from '../lib/i18n.js';
import { asset } from '../lib/asset.js';
import { enhance } from '../lib/enhance.js';
import { setPageMeta } from '../lib/meta.js';
import { site } from '../data/site.js';
import InquiryForm, { createInquiry } from '../components/InquiryForm.js';
import MapEmbed from '../components/MapEmbed.js';
import Reveal from '../components/Reveal.js';

/**
 * Página de contacto con formulario, datos de la oficina y mapa.
 * @param {Element} container Contenedor de la página.
 * @returns {{ render: Function, update: Function, destroy: Function }}
 */
export function createContactPage(container) {
  const mount = createMount(container);
  const inquiry = createInquiry(null, () => render());
  container.classList.add('page-contact');
  container.style.setProperty('--contact-bg-url', `url("${asset('/images/contact-bg.webp')}")`);

  /** Construye la intro, el formulario con datos de contacto y la sección del mapa. */
  function build() {
    const tr = t();

    return [
      h(
        'section',
        { class: 'container page-intro' },
        h('div', {
          class: 'contact-hero-backdrop',
          'aria-hidden': 'true',
          'data-hbg-no-edit': '',
        }),
        h('p', { class: 'eyebrow' }, tr.contact.eyebrow),
        h('h1', null, tr.contact.title1, h('em', null, tr.contact.titleEm)),
        h('p', { class: 'intro-copy' }, tr.contact.intro)
      ),

      h(
        'section',
        { class: 'container contact-grid' },
        Reveal(
          { className: 'contact-form-card' },
          h('h2', null, tr.contact.formTitle),
          InquiryForm({ state: inquiry.state, handlers: inquiry.handlers })
        ),
        Reveal(
          { className: 'contact-info', delay: 100 },
          h(
            'div',
            null,
            h('p', { class: 'eyebrow' }, tr.contact.office),
            h(
              'address',
              null,
              site.address.map((line) => h('span', { key: line }, line, h('br')))
            )
          ),
          h(
            'div',
            null,
            h('p', { class: 'eyebrow' }, tr.contact.direct),
            h('a', { href: `mailto:${site.email}` }, site.email),
            site.phones.map((phone) => h('a', { key: phone.href, href: phone.href }, phone.label)),
            h(
              'a',
              { href: site.instagram, target: '_blank', rel: 'noopener noreferrer' },
              tr.contact.instagram
            )
          ),
          h(
            'div',
            null,
            h('p', { class: 'eyebrow' }, tr.contact.hours),
            h('p', { class: 'contact-schedule' }, tr.contact.schedule, h('br'), tr.contact.hoursValue)
          )
        )
      ),

      h(
        'section',
        { class: 'contact-map', 'aria-labelledby': 'visit-title' },
        h(
          'div',
          { class: 'container' },
          Reveal(
            {},
            h('p', { class: 'eyebrow' }, tr.contact.visit),
            h('h2', { id: 'visit-title' }, tr.contact.visitTitle),
            h('p', { class: 'intro-copy' }, tr.contact.mapNote)
          )
        ),
        MapEmbed({
          title: tr.contact.visitTitle,
          className: 'contact-map-frame',
          lng: site.coords.lng,
          lat: site.coords.lat,
          zoom: site.coords.zoom,
          markerImage: asset('/images/contact-bg.webp'),
          markerAlt: tr.contact.office,
          card: {
            eyebrow: tr.contact.office,
            title: site.name,
            address: site.address,
            hoursLabel: tr.contact.hours,
            hours: `${tr.contact.schedule} · ${tr.contact.hoursValue}`,
          },
          labels: {
            marker: tr.map.showCard,
            close: tr.actions.close,
            hint: tr.map.ctrlZoom,
            cardLabel: tr.map.cardLabel,
          },
        }),
        h(
          'div',
          { class: 'container' },
          h(
            'div',
            { class: 'location-actions' },
            h('p', null, tr.contact.mapNote),
            h(
              'a',
              { class: 'text-link', href: site.mapsLink, target: '_blank', rel: 'noopener noreferrer' },
              tr.actions.howToArrive,
              ' ',
              h('span', { 'aria-hidden': 'true' }, '→')
            )
          )
        )
      ),
    ];
  }

  /** Actualiza metadatos, repinta el contenido y reactiva las mejoras. */
  function render() {
    const lang = getLang();
    setPageMeta(lang === 'es' ? 'Contacto' : 'Contact', t().contact.intro);
    mount.update(build());
    enhance(container);
  }

  render();

  return {
    render,
    update: render,
    destroy: () => {
      container.classList.remove('page-contact');
      container.style.removeProperty('--contact-bg-url');
      mount.clear();
    },
  };
}
