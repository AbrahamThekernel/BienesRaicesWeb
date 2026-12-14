import { createMount, h } from '../lib/ui.js';
import { t } from '../lib/i18n.js';
import { site } from '../data/site.js';

export function createFooter(container) {
  const mount = createMount(container);

  function build() {
    return h(
      'footer',
      { class: 'site-footer', 'data-editor-template': 'footer' },
      h(
        'div',
        { class: 'container site-footer-main' },
        h(
          'div',
          { class: 'site-footer-brand' },
          h('p', { class: 'eyebrow' }, t().footer.brandEyebrow),
          h(
            'h2',
            null,
            t().footer.title1,
            h('em', null, t().footer.titleEm),
            h('br'),
            t().footer.title2
          ),
          h('p', null, t().footer.copy)
        ),
        h(
          'div',
          null,
          h('p', { class: 'eyebrow' }, t().footer.visit),
          h(
            'address',
            null,
            site.address.map((line) => h('span', { key: line }, line, h('br')))
          )
        ),
        h(
          'div',
          null,
          h('p', { class: 'eyebrow' }, t().footer.contact),
          h('a', { href: `mailto:${site.email}` }, site.email),
          site.phones.map((phone) => h('a', { key: phone.href, href: phone.href }, phone.label)),
          h(
            'a',
            { href: site.instagram, target: '_blank', rel: 'noopener noreferrer' },
            'Instagram'
          )
        )
      ),
      h(
        'div',
        { class: 'container site-footer-bottom' },
        h('small', null, `© ${new Date().getFullYear()} HOMES by Guiomar. ${t().footer.rights}`),
        h('span', null, t().footer.locations),
        h('span', { class: 'footer-demo' }, t().footer.demo)
      )
    );
  }

  const render = () => mount.update(build());
  render();

  return { render, destroy: () => mount.clear() };
}
