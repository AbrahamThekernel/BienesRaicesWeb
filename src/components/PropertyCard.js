import { h } from '../lib/ui.js';
import { getLang, t } from '../lib/i18n.js';
import { factsFor, priceFor, statusLabel } from '../lib/format.js';
import { href } from '../lib/router.js';
import PhotoCarousel from './PhotoCarousel.js';

export default function PropertyCard({ property, currency = 'original' } = {}) {
  const lang = getLang();
  const price = priceFor(property, currency, lang);
  const to = `/propiedades/${property.slug}`;
  const ariaLabel = `${property.name} — ${property.location}`;
  const images =
    property.gallery && property.gallery.length > 0
      ? property.gallery
      : [property.cover].filter(Boolean);

  const info = [
    h('p', { class: 'eyebrow' }, property.location),
    h('h3', null, property.name),
    h('p', { class: 'site-card-facts' }, factsFor(property, t(), lang)),
    h(
      'p',
      { class: 'site-card-price' },
      price ?? t().property.priceOnRequest,
      property.shortStay
        ? h('small', { class: 'price-note' }, t().property.shortStay)
        : null
    ),
  ];

  return h(
    'article',
    { class: 'site-card', 'aria-label': ariaLabel },
    h(
      'div',
      { class: 'site-card-image' },
      PhotoCarousel({
        images,
        label: property.name,
        to,
        slideClassName: 'carousel-slide',
        imageWidth: 680,
        imageHeight: 600,
      }),
      h('span', { class: 'site-card-badge' }, statusLabel(property, t()))
    ),
    h('a', { class: 'site-card-body', href: href(to), 'aria-label': ariaLabel }, ...info)
  );
}
