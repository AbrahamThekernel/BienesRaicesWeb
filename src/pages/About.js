import { createMount, h } from '../lib/ui.js';
import { getLang, t } from '../lib/i18n.js';
import { asset } from '../lib/asset.js';
import { enhance } from '../lib/enhance.js';
import { href } from '../lib/router.js';
import { setPageMeta } from '../lib/meta.js';
import Reveal from '../components/Reveal.js';

/**
 * Página «Sobre Guiomar» con hero, retrato, enfoque de trabajo y CTA.
 * @param {Element} container Contenedor de la página.
 * @returns {{ render: Function, update: Function, destroy: Function }}
 */
export function createAboutPage(container) {
  const mount = createMount(container);

  /** Construye las secciones de la página con los textos del idioma activo. */
  function build() {
    const tr = t();

    return [
      h(
        'section',
        { class: 'container about-hero' },
        Reveal(
          {},
          h('p', { class: 'eyebrow' }, tr.about.eyebrow),
          h('h1', null, tr.about.title1, h('em', null, tr.about.titleEm)),
          h('p', { class: 'intro-copy' }, tr.about.intro),
          h(
            'a',
            { class: 'text-link', href: href('/contacto') },
            tr.actions.startConversation,
            ' ',
            h('span', { 'aria-hidden': 'true' }, '→')
          )
        ),
        Reveal(
          { className: 'about-portrait', delay: 100 },
          h('img', {
            src: asset('/images/portrait.webp'),
            alt: tr.home.portraitAlt,
            width: '1023',
            height: '1537',
          })
        )
      ),

      h(
        'section',
        { class: 'container approach' },
        Reveal(
          {},
          h('p', { class: 'eyebrow' }, tr.about.approachEyebrow),
          h(
            'h2',
            null,
            tr.about.approachTitle1,
            h('em', null, tr.about.approachEm)
          ),
          h('p', { class: 'intro-copy approach-copy' }, tr.about.approachCopy)
        ),
        h(
          'div',
          { class: 'approach-steps' },
          tr.about.steps.map((step, index) =>
            Reveal(
              { className: 'approach-step', key: step.number, delay: index * 80 },
              h('span', { class: 'step-number', 'aria-hidden': 'true' }, step.number),
              h('div', null, h('h3', null, step.title), h('p', null, step.copy))
            )
          )
        )
      ),

      Reveal(
        { tag: 'section', className: 'site-cta', 'aria-labelledby': 'about-cta-title' },
        h(
          'div',
          { class: 'container' },
          h('p', { class: 'eyebrow' }, tr.about.ctaEyebrow),
          h(
            'h2',
            { id: 'about-cta-title' },
            tr.about.ctaTitle1,
            h('em', null, tr.about.ctaEm)
          ),
          h('a', { class: 'solid-link', href: href('/contacto') }, tr.about.ctaButton)
        )
      ),
    ];
  }

  /** Actualiza metadatos, repinta el contenido y reactiva las mejoras. */
  function render() {
    const lang = getLang();
    setPageMeta(lang === 'es' ? 'Sobre Guiomar' : 'About Guiomar', t().about.intro);
    mount.update(build());
    enhance(container);
  }

  render();

  return { render, update: render, destroy: () => mount.clear() };
}
