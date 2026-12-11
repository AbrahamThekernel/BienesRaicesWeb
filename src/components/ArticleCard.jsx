import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';
import { formatDate } from '../lib/format';

export default function ArticleCard({ article, large = false }) {
  const { lang, t } = useLang();
  const title = article[`title_${lang}`];
  const excerpt = article[`excerpt_${lang}`];

  return (
    <Link
      className={`site-card article-card ${large ? 'article-card--large' : ''}`}
      to={`/journal/${article.slug}`}
    >
      <div className="site-card-image">
        <img
          src={article.image}
          alt={title}
          loading="lazy"
          width="680"
          height="600"
        />
      </div>
      <p className="eyebrow">
        {t.categories[article.category]} · {formatDate(article.date, lang)}
      </p>
      <h3>{title}</h3>
      <p className="card-summary">{excerpt}</p>
      <span className="text-link">
        {t.journal.read} <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}
