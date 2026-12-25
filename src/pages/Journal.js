import { createMount, h } from '../lib/ui.js';
import { getLang, localized, t } from '../lib/i18n.js';
import { enhance } from '../lib/enhance.js';
import { href } from '../lib/router.js';
import { setPageMeta } from '../lib/meta.js';
import { articles, featureArticle } from '../data/journal.js';
import { formatDate } from '../lib/format.js';
import ArticleCard from '../components/ArticleCard.js';
import NewsletterForm, { createNewsletter } from '../components/NewsletterForm.js';
import Reveal from '../components/Reveal.js';

/**
 * Página del journal con artículo destacado, notas recientes y boletín.
 * @param {Element} container Contenedor de la página.
 * @returns {{ render: Function, update: Function, destroy: Function }}
 */
export function createJournalPage(container) {
  const mount = createMount(container);
  const newsletter = createNewsletter(() => render());
  const recent = articles.filter((article) => article.slug !== featureArticle.slug);

  /** Construye la cabecera, el artículo destacado, la lista reciente y el boletín. */
  function build() {
    const lang = getLang();
    const tr = t();
    const featureTitle = localized(featureArticle, 'title', lang);
    const featureExcerpt = localized(featureArticle, 'excerpt', lang);

    return [
      h(
        'section',
        { class: 'container page-intro journal-intro' },
        h('p', { class: 'eyebrow' }, tr.journal.eyebrow),
        h('h1', null, tr.journal.title1, h('em', null, tr.journal.titleEm))
      ),

      Reveal(
        {
          tag: 'section',
          className: 'container journal-feature',
          'aria-labelledby': 'feature-title',
        },
        h(
          'a',
          { class: 'journal-feature-image', href: href(`/journal/${featureArticle.slug}`) },
          h('img', {
            src: featureArticle.image,
            alt: featureTitle,
            width: '900',
            height: '750',
          })
        ),
        h(
          'div',
          null,
          h(
            'p',
            { class: 'eyebrow' },
            `${tr.categories[featureArticle.category]} · ${formatDate(featureArticle.date, lang)}`
          ),
          h(
            'h2',
            { id: 'feature-title' },
            h(
              'a',
              { href: href(`/journal/${featureArticle.slug}`) },
              featureTitle
            )
          ),
          h('p', { class: 'intro-copy' }, featureExcerpt),
          h(
            'a',
            { class: 'text-link', href: href(`/journal/${featureArticle.slug}`) },
            tr.journal.read,
            ' ',
            h('span', { 'aria-hidden': 'true' }, '→')
          )
        )
      ),

      h(
        'section',
        { class: 'section container', 'aria-labelledby': 'recent-title' },
        Reveal(
          { className: 'section-heading' },
          h(
            'div',
            null,
            h('p', { class: 'eyebrow' }, tr.journal.recentEyebrow),
            h('h2', { id: 'recent-title' }, tr.journal.recentTitle)
          )
        ),
        h(
          'div',
          { class: 'journal-grid' },
          recent.map((article, index) =>
            Reveal({ key: article.slug, delay: index * 70 }, ArticleCard({ article }))
          )
        )
      ),

      Reveal(
        { tag: 'section', className: 'newsletter-section', 'aria-labelledby': 'newsletter-title' },
        h(
          'div',
          { class: 'container newsletter-inner' },
          h('p', { class: 'eyebrow' }, tr.journal.newsletterEyebrow),
          h('h2', { id: 'newsletter-title' }, tr.journal.newsletterTitle),
          h('p', { class: 'intro-copy' }, tr.journal.newsletterCopy),
          NewsletterForm({ state: newsletter.state, handlers: newsletter.handlers })
        )
      ),
    ];
  }

  /** Actualiza metadatos, repinta el journal y reactiva las mejoras. */
  function render() {
    setPageMeta(
      t().meta.journalTitle,
      t().journal.title1 + t().journal.titleEm
    );
    mount.update(build());
    enhance(container);
  }

  render();

  return { render, update: render, destroy: () => mount.clear() };
}
