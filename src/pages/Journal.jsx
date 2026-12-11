import { Link } from 'react-router-dom';
import ArticleCard from '../components/ArticleCard';
import NewsletterForm from '../components/NewsletterForm';
import Reveal from '../components/Reveal';
import { useLang } from '../context/LanguageContext';
import { articles, featureArticle } from '../data/journal';
import { formatDate } from '../lib/format';
import { usePageMeta } from '../hooks/usePageMeta';

export default function Journal() {
  const { lang, t } = useLang();
  const recent = articles.filter((article) => article.slug !== featureArticle.slug);

  usePageMeta(
    lang === 'es' ? 'Journal — Notas de San Miguel' : 'Journal — Notes from San Miguel',
    t.journal.title1 + t.journal.titleEm
  );

  return (
    <>
      <section className="container page-intro journal-intro">
        <p className="eyebrow">{t.journal.eyebrow}</p>
        <h1>
          {t.journal.title1}
          <em>{t.journal.titleEm}</em>
        </h1>
      </section>

      <Reveal as="section" className="container journal-feature" aria-labelledby="feature-title">
        <Link to={`/journal/${featureArticle.slug}`} className="journal-feature-image">
          <img
            src={featureArticle.image}
            alt={featureArticle[`title_${lang}`]}
            width="900"
            height="750"
          />
        </Link>
        <div>
          <p className="eyebrow">
            {t.categories[featureArticle.category]} ·{' '}
            {formatDate(featureArticle.date, lang)}
          </p>
          <h2 id="feature-title">
            <Link to={`/journal/${featureArticle.slug}`}>
              {featureArticle[`title_${lang}`]}
            </Link>
          </h2>
          <p className="intro-copy">{featureArticle[`excerpt_${lang}`]}</p>
          <Link className="text-link" to={`/journal/${featureArticle.slug}`}>
            {t.journal.read} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </Reveal>

      <section className="section container" aria-labelledby="recent-title">
        <Reveal className="section-heading">
          <div>
            <p className="eyebrow">{t.journal.recentEyebrow}</p>
            <h2 id="recent-title">{t.journal.recentTitle}</h2>
          </div>
        </Reveal>

        <div className="journal-grid">
          {recent.map((article, index) => (
            <Reveal key={article.slug} delay={index * 70}>
              <ArticleCard article={article} />
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal as="section" className="newsletter-section" aria-labelledby="newsletter-title">
        <div className="container newsletter-inner">
          <p className="eyebrow">{t.journal.newsletterEyebrow}</p>
          <h2 id="newsletter-title">{t.journal.newsletterTitle}</h2>
          <p className="intro-copy">{t.journal.newsletterCopy}</p>
          <NewsletterForm />
        </div>
      </Reveal>
    </>
  );
}
