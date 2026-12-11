import { Link, useParams } from 'react-router-dom';
import ArticleCard from '../components/ArticleCard';
import Reveal from '../components/Reveal';
import { useLang } from '../context/LanguageContext';
import { articles, getArticle } from '../data/journal';
import { formatDate } from '../lib/format';
import { usePageMeta } from '../hooks/usePageMeta';
import NotFound from './NotFound';

export default function Article() {
  const { slug } = useParams();
  const { lang, t } = useLang();
  const article = getArticle(slug);

  usePageMeta(
    article ? article[`title_${lang}`] : t.notFound.title,
    article ? article[`excerpt_${lang}`] : t.notFound.copy
  );

  if (!article) return <NotFound />;

  const related = articles
    .filter((item) => item.slug !== article.slug)
    .slice(0, 3);
  const paragraphs = article[`body_${lang}`];
  const pullQuote = article[`pullQuote_${lang}`];

  return (
    <>
      <article>
        <header className="container article-header">
          <p className="eyebrow">
            {t.categories[article.category]} · {formatDate(article.date, lang)}
          </p>
          <h1>{article[`title_${lang}`]}</h1>
          <p className="story-lede article-excerpt">
            {article[`excerpt_${lang}`]}
          </p>
          <p className="article-byline">
            Guiomar Olea · {t.article.readTime.replace('{n}', article.readTime)}
          </p>
        </header>

        <div className="container">
          <img
            className="article-cover"
            src={article.image}
            alt={article[`title_${lang}`]}
            width="1600"
            height="1000"
          />
        </div>

        <div className="container article-body">
          {paragraphs.map((paragraph, index) => (
            <div key={paragraph.slice(0, 32)}>
              <p>{paragraph}</p>
              {index === 1 && pullQuote && (
                <blockquote className="article-quote">{pullQuote}</blockquote>
              )}
            </div>
          ))}

          <Link className="text-link article-back" to="/journal">
            <span aria-hidden="true">←</span> {t.article.back}
          </Link>
        </div>
      </article>

      <section className="section container" aria-labelledby="related-stories-title">
        <Reveal className="section-heading">
          <div>
            <p className="eyebrow">{t.article.related}</p>
            <h2 id="related-stories-title">{t.article.relatedTitle}</h2>
          </div>
        </Reveal>
        <div className="journal-grid">
          {related.map((item, index) => (
            <Reveal key={item.slug} delay={index * 70}>
              <ArticleCard article={item} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
