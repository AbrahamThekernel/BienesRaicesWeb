import { createMount, h } from '../lib/ui.js';
import { getLang, localized, t } from '../lib/i18n.js';
import { enhance } from '../lib/enhance.js';
import { href } from '../lib/router.js';
import { setPageMeta } from '../lib/meta.js';
import { articles, getArticle } from '../data/journal.js';
import { formatDate } from '../lib/format.js';
import ArticleCard from '../components/ArticleCard.js';
import Reveal from '../components/Reveal.js';
import { notFoundView } from './NotFound.js';

/**
 * Página de detalle de un artículo del journal; muestra la vista 404 si no existe.
 * @param {Element} container Contenedor de la página.
 * @param {object} [options]
 * @param {string} [options.slug] Slug del artículo a mostrar.
 * @returns {{ render: Function, update: Function, destroy: Function }}
 */
export function createArticlePage(container, { slug } = {}) {
  const mount = createMount(container);
  const article = getArticle(slug);

  if (!article) {
    /** Renderiza la vista de artículo no encontrado y sus metadatos. */
    const renderNotFound = () => {
      setPageMeta(t().notFound.title, t().notFound.copy);
      mount.update(notFoundView());
    };
    renderNotFound();
    return { render: renderNotFound, update: renderNotFound, destroy: () => mount.clear() };
  }

  /** Construye el artículo (portada, cuerpo, cita y artículos relacionados). */
  function build() {
    const lang = getLang();
    const tr = t();
    const related = articles.filter((item) => item.slug !== article.slug).slice(0, 3);
    const title = localized(article, 'title', lang);
    const excerpt = localized(article, 'excerpt', lang);
    const paragraphs = localized(article, 'body', lang) || [];
    const pullQuote = localized(article, 'pullQuote', lang);

    return [
      h(
        'article',
        null,
        h(
          'header',
          { class: 'container article-header' },
          h(
            'p',
            { class: 'eyebrow' },
            `${tr.categories[article.category]} · ${formatDate(article.date, lang)}`
          ),
          h('h1', null, title),
          h('p', { class: 'story-lede article-excerpt' }, excerpt),
          h(
            'p',
            { class: 'article-byline' },
            `Guiomar Olea · ${tr.article.readTime.replace('{n}', article.readTime)}`
          )
        ),
        h(
          'div',
          { class: 'container' },
          h('img', {
            class: 'article-cover',
            src: article.image,
            alt: title,
            width: '1600',
            height: '1000',
          })
        ),
        h(
          'div',
          { class: 'container article-body' },
          paragraphs.map((paragraph, index) =>
            h(
              'div',
              { key: paragraph.slice(0, 32) },
              h('p', null, paragraph),
              index === 1 && pullQuote
                ? h('blockquote', { class: 'article-quote' }, pullQuote)
                : null
            )
          ),
          h(
            'a',
            { class: 'text-link article-back', href: href('/journal') },
            h('span', { 'aria-hidden': 'true' }, '←'),
            ' ',
            tr.article.back
          )
        )
      ),

      h(
        'section',
        { class: 'section container', 'aria-labelledby': 'related-stories-title' },
        Reveal(
          { className: 'section-heading' },
          h(
            'div',
            null,
            h('p', { class: 'eyebrow' }, tr.article.related),
            h('h2', { id: 'related-stories-title' }, tr.article.relatedTitle)
          )
        ),
        h(
          'div',
          { class: 'journal-grid' },
          related.map((item, index) =>
            Reveal({ key: item.slug, delay: index * 70 }, ArticleCard({ article: item }))
          )
        )
      ),
    ];
  }

  /** Actualiza metadatos SEO, repinta el artículo y reactiva las mejoras. */
  function render() {
    const lang = getLang();
    setPageMeta(localized(article, 'title', lang), localized(article, 'excerpt', lang));
    mount.update(build());
    enhance(container);
  }

  render();

  return { render, update: render, destroy: () => mount.clear() };
}
