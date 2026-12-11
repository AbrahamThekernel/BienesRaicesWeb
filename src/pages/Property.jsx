import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import InquiryForm from '../components/InquiryForm';
import Lightbox from '../components/Lightbox';
import PhotoCarousel from '../components/PhotoCarousel';
import PropertyCard from '../components/PropertyCard';
import Reveal from '../components/Reveal';
import { useLang } from '../context/LanguageContext';
import { getProperty, getRelated, properties } from '../data/properties';
import {
  factsFor,
  formatNumber,
  priceFor,
  statusLabel,
} from '../lib/format';
import { site } from '../data/site';
import { usePageMeta } from '../hooks/usePageMeta';
import NotFound from './NotFound';

export default function Property() {
  const { slug } = useParams();
  const { lang, t } = useLang();
  const [lightbox, setLightbox] = useState(null);
  const property = getProperty(slug);

  usePageMeta(
    property ? property.name : t.notFound.title,
    property ? property[`tagline_${lang}`] : t.notFound.copy
  );

  if (!property) return <NotFound />;

  const price = priceFor(property, 'original', lang);
  const backTo =
    property.category === 'rental'
      ? '/rentas'
      : property.source === 'ampi'
        ? '/todas-las-casas'
        : '/propiedades';

  let related = getRelated(property, 3);
  if (related.length < 3) {
    const extra = properties
      .filter(
        (item) =>
          item.category === property.category &&
          item.slug !== property.slug &&
          !related.some((entry) => entry.slug === item.slug)
      )
      .sort((a, b) => b.order - a.order)
      .slice(0, 3 - related.length);
    related = [...related, ...extra];
  }

  const details = [
    property.bedrooms > 0 && {
      label: t.property.bedroomsLabel,
      value: formatNumber(property.bedrooms, lang),
    },
    property.bathrooms > 0 && {
      label: t.property.bathroomsLabel,
      value: formatNumber(
        property.bathrooms,
        lang,
        Number.isInteger(property.bathrooms) ? 0 : 1
      ),
    },
    property.area > 0 && {
      label:
        property.type === 'terreno' ? t.property.lot : t.property.interior,
      value: `${formatNumber(property.area, lang)} ${t.property.m2}`,
    },
    property.lot > 0 &&
      property.type !== 'terreno' && {
        label: t.property.lot,
        value: `${formatNumber(property.lot, lang)} ${t.property.m2}`,
      },
    property.guests > 0 && {
      label: t.property.guests,
      value: formatNumber(property.guests, lang),
    },
    { label: t.property.typeLabel, value: t.types[property.type] },
    property.year && {
      label: t.property.yearLabel,
      value: formatNumber(property.year, lang),
    },
    { label: t.property.label, value: statusLabel(property, t) },
  ].filter(Boolean);

  return (
    <>
      <header className="property-hero">
        <img
          className="property-hero-image"
          src={property.cover}
          alt={property.name}
          width="1500"
          height="1000"
        />
        <div className="property-hero-overlay" aria-hidden="true" />
        <div className="container property-hero-inner">
          <Link className="back-pill" to={backTo}>
            <span aria-hidden="true">←</span>{' '}
            {property.category === 'rental'
              ? t.actions.backRentals
              : t.actions.backHomes}
          </Link>

          <div className="property-hero-copy">
            <p className="eyebrow">
              {statusLabel(property, t)} · {property.location}
            </p>
            <h1>{property.name}</h1>
            <div className="property-meta">
              <span className="property-price">
                {price ?? t.property.priceOnRequest}
              </span>
              <span className="property-facts">{factsFor(property, t, lang)}</span>
              {property.shortStay && (
                <span className="property-short-stay">{t.property.shortStay}</span>
              )}
            </div>
            <a className="outline-link outline-link--light" href="#consulta">
              {t.actions.consultProperty}
            </a>
          </div>
        </div>
      </header>

      <div className="container property-main">
        <div>
          <p className="eyebrow">{t.property.story}</p>
          <h2 className="story-lede">{property[`tagline_${lang}`]}</h2>
          <div className="prose">
            {property[`description_${lang}`].map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
        </div>

        <aside className="inquiry-card" id="consulta">
          <p className="eyebrow">{t.property.inquire}</p>
          <h2>{t.property.formTitle}</h2>
          <InquiryForm property={property} />
        </aside>
      </div>

      <section className="container gallery-section" aria-labelledby="gallery-title">
        <Reveal className="section-heading">
          <div>
            <p className="eyebrow">{t.property.gallery}</p>
            <h2 id="gallery-title">{t.property.galleryTitle}</h2>
          </div>
          <button
            type="button"
            className="text-link"
            onClick={() => setLightbox(0)}
          >
            {t.actions.viewPhotos.replace('{n}', property.gallery.length)}{' '}
            <span aria-hidden="true">↗</span>
          </button>
        </Reveal>

        <PhotoCarousel
          className="property-gallery-carousel"
          images={property.gallery}
          label={property.name}
          onImageClick={(index) => setLightbox(index)}
          slideClassName="gallery-item"
        />
      </section>

      <section className="container particulars">
        <div>
          <p className="eyebrow">{t.property.details}</p>
          <h2>{t.property.detailsTitle}</h2>
          <ul className="feature-list">
            {property.features.map((feature) => (
              <li key={feature}>{t.features[feature]}</li>
            ))}
          </ul>
        </div>
        <div>
          <dl className="definition-list">
            {details.map((detail) => (
              <div key={detail.label}>
                <dt>{detail.label}</dt>
                <dd>{detail.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="neighborhood">
        <div className="container">
          <Reveal>
            <p className="eyebrow">{t.property.neighborhood}</p>
            <h2>{property.location}</h2>
            <p className="intro-copy">{property[`neighborhoodNote_${lang}`]}</p>
          </Reveal>
          <div className="map-frame">
            <iframe
              title={`${t.property.neighborhood} — ${property.location}`}
              src={site.mapEmbed}
              loading="lazy"
            />
          </div>
          <div className="location-actions">
            <p>{t.property.mapNote}</p>
            <a
              className="text-link"
              href={site.mapsLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.actions.howToArrive} <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>

      <section className="section container" aria-labelledby="related-title">
        <Reveal className="section-heading">
          <div>
            <p className="eyebrow">{t.property.relatedEyebrow}</p>
            <h2 id="related-title">{t.property.relatedTitle}</h2>
          </div>
        </Reveal>
        <div className="card-grid card-grid--three">
          {related.map((item, index) => (
            <Reveal key={item.slug} delay={index * 70}>
              <PropertyCard property={item} />
            </Reveal>
          ))}
        </div>
      </section>

      {lightbox !== null && (
        <Lightbox
          images={property.gallery}
          startIndex={lightbox}
          label={property.name}
          onClose={() => setLightbox(null)}
        />
      )}
    </>
  );
}
