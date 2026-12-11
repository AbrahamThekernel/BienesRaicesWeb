import { Link } from 'react-router-dom';
import ArticleCard from '../components/ArticleCard';
import PropertyCard from '../components/PropertyCard';
import Reveal from '../components/Reveal';
import SearchForm from '../components/SearchForm';
import { useLang } from '../context/LanguageContext';
import { articles } from '../data/journal';
import { getFeatured } from '../data/properties';
import { usePageMeta } from '../hooks/usePageMeta';
import { asset } from '../lib/asset';

export default function Home() {
  const { lang, t } = useLang();
  const featured = getFeatured(3);
  const journalPreview = articles.slice(0, 2);

  usePageMeta(
    lang === 'es'
      ? 'Casas con alma en San Miguel de Allende'
      : 'Houses with soul in San Miguel de Allende',
    t.home.ethosCopy
  );

  return (
    <>
      <section className="home-hero" aria-labelledby="home-title">
        <picture className="home-hero-picture">
          <source media="(min-width: 901px)" srcSet={asset('/images/hero-panorama.webp')} />
          <img
            src={asset('/images/hero-cutout.webp')}
            alt={t.home.heroAlt}
            width="1025"
            height="1534"
            fetchPriority="high"
          />
        </picture>

        <div className="container home-hero-content">
          <p className="eyebrow hero-eyebrow">{t.home.eyebrow}</p>
          <h1 id="home-title">
            {t.home.titleTop}
            <br />
            <em>{t.home.titleEm}</em>
          </h1>
          <div className="hero-actions">
            <Link className="outline-link" to="/propiedades">
              {t.actions.viewHomes}
            </Link>
            <Link className="text-link" to="/conoceme">
              {t.actions.meet} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="container home-search">
        <SearchForm />
      </div>

      <Reveal as="section" className="section container ethos" aria-labelledby="ethos-title">
        <div className="ethos-portrait">
          <img
            src={asset('/images/portrait.webp')}
            alt={t.home.portraitAlt}
            loading="lazy"
            width="1023"
            height="1537"
          />
        </div>
        <div className="ethos-copy">
          <p className="eyebrow">{t.home.ethosEyebrow}</p>
          <h2 id="ethos-title">
            {t.home.ethosTitle1}
            <em>{t.home.ethosEm}</em>
            {t.home.ethosTitle2}
          </h2>
          <p className="intro-copy">{t.home.ethosCopy}</p>
          <Link className="text-link" to="/conoceme">
            {t.actions.meet} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </Reveal>

      <section className="section container" aria-labelledby="featured-title">
        <Reveal className="section-heading">
          <div>
            <p className="eyebrow">{t.home.featuredEyebrow}</p>
            <h2 id="featured-title">{t.home.featuredTitle}</h2>
          </div>
          <Link className="text-link" to="/propiedades">
            {t.actions.allHomes} <span aria-hidden="true">→</span>
          </Link>
        </Reveal>

        <div className="card-grid card-grid--three">
          {featured.map((property, index) => (
            <Reveal key={property.slug} delay={index * 80}>
              <PropertyCard property={property} />
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal as="section" className="section container lifestyle" aria-labelledby="lifestyle-title">
        <img
          src={asset('/images/lifestyle-colonial.webp')}
          alt={t.home.lifestyleAlt}
          loading="lazy"
          width="900"
          height="760"
        />
        <div>
          <p className="eyebrow">{t.home.lifestyleEyebrow}</p>
          <h2 id="lifestyle-title">
            {t.home.lifestyleTitle1}
            <em>{t.home.lifestyleEm}</em>
          </h2>
          <p className="intro-copy">{t.home.lifestyleCopy}</p>
          <Link className="text-link" to="/journal">
            {t.actions.readStory} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </Reveal>

      <section className="section container" aria-labelledby="field-notes-title">
        <Reveal className="section-heading">
          <div>
            <p className="eyebrow">{t.home.journalEyebrow}</p>
            <h2 id="field-notes-title">{t.home.journalTitle}</h2>
          </div>
          <Link className="text-link" to="/journal">
            {t.actions.allStories} <span aria-hidden="true">→</span>
          </Link>
        </Reveal>

        <div className="journal-grid journal-grid--two">
          {journalPreview.map((article, index) => (
            <Reveal key={article.slug} delay={index * 80}>
              <ArticleCard article={article} />
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal as="section" className="site-cta" aria-labelledby="home-cta-title">
        <div className="container">
          <p className="eyebrow">{t.home.ctaEyebrow}</p>
          <h2 id="home-cta-title">
            {t.home.ctaTitle1}
            <em>{t.home.ctaEm}</em>
          </h2>
          <Link className="solid-link" to="/contacto">
            {t.actions.startConversation}
          </Link>
        </div>
      </Reveal>
    </>
  );
}
