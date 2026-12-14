import { h } from '../lib/ui.js';
import { getLang, t } from '../lib/i18n.js';
import { formatDate } from '../lib/format.js';
import { href } from '../lib/router.js';

export default function ArticleCard({ article, large = false } = {}) {
  const lang = getLang();
  const title = article[`title_${lang}`];
  const excerpt = article[`excerpt_${lang}`];

  return h(
    'a',
    {
      class: `site-card article-card ${large ? 'article-card--large' : ''}`.trim(),
      href: href(`/journal/${article.slug}`),
    },
    h(
      'div',
      { class: 'site-card-image' },
      h('img', { src: article.image, alt: title, loading: 'lazy', width: '680', height: '600' })
    ),
    h('p', { class: 'eyebrow' }, `${t().categories[article.category]} · ${formatDate(article.date, lang)}`),
    h('h3', null, title),
    h('p', { class: 'card-summary' }, excerpt),
    h('span', { class: 'text-link' }, t().journal.read, ' ', h('span', { 'aria-hidden': 'true' }, '→'))
  );
}
