import { createMount, h } from '../lib/ui.js';
import { getLang, t } from '../lib/i18n.js';
import { enhance } from '../lib/enhance.js';
import { setPageMeta } from '../lib/meta.js';
import { site } from '../data/site.js';
import InquiryForm, { createInquiry } from '../components/InquiryForm.js';
import Reveal from '../components/Reveal.js';

export function createContactPage(container) {
  const mount = createMount(container);
  const inquiry = createInquiry(null, () => render());

  function build() {
    const tr = t();

    return [
      h(
        'section',
        { class: 'container page-intro' },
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
          ),
          h(
            'div',
            { class: 'map-frame' },
            h('iframe', { title: tr.contact.visitTitle, src: site.mapEmbed, loading: 'lazy' })
          ),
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

  function render() {
    const lang = getLang();
    setPageMeta(lang === 'es' ? 'Contacto' : 'Contact', t().contact.intro);
    mount.update(build());
    enhance(container);
  }

  render();

  return { render, update: render, destroy: () => mount.clear() };
}
