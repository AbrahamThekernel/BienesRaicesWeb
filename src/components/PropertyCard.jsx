import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';
import { factsFor, priceFor, statusLabel } from '../lib/format';
import PhotoCarousel from './PhotoCarousel';

export default function PropertyCard({ property, currency = 'original' }) {
  const { lang, t } = useLang();
  const price = priceFor(property, currency, lang);

  const to = `/propiedades/${property.slug}`;
  const ariaLabel = `${property.name} — ${property.location}`;
  const images =
    property.gallery && property.gallery.length > 0
      ? property.gallery
      : [property.cover].filter(Boolean);

  const info = (
    <>
      <p className="eyebrow">{property.location}</p>
      <h3>{property.name}</h3>
      <p className="site-card-facts">{factsFor(property, t, lang)}</p>
      <p className="site-card-price">
        {price ?? t.property.priceOnRequest}
        {property.shortStay && (
          <small className="price-note">{t.property.shortStay}</small>
        )}
      </p>
    </>
  );

  return (
    <article className="site-card" aria-label={ariaLabel}>
      <div className="site-card-image">
        <PhotoCarousel
          images={images}
          label={property.name}
          href={to}
          slideClassName="carousel-slide"
          imageWidth={680}
          imageHeight={600}
        />
        <span className="site-card-badge">{statusLabel(property, t)}</span>
      </div>
      <Link className="site-card-body" to={to} aria-label={ariaLabel}>
        {info}
      </Link>
    </article>
  );
}
