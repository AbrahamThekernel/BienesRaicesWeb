import { h } from '../lib/ui.js';
import { t } from '../lib/i18n.js';
import { href } from '../lib/router.js';

/**
 * Carrusel de fotos reutilizable.
 * - Todas las diapositivas se renderizan y se muestran u ocultan desde
 *   `enhance()` (JavaScript), lo que conserva el estado entre repintados.
 * - Flechas, puntos, contador, teclado y swipe táctil.
 * - Puede enlazar la diapositiva o abrir el visor de imágenes.
 *
 * @param {object} [options]
 * @param {string[]} [options.images=[]] URLs de las imágenes.
 * @param {string} [options.label=''] Etiqueta accesible del carrusel.
 * @param {string|null} [options.to=null] Ruta a la que enlaza cada diapositiva.
 * @param {string} [options.slideClassName='carousel-slide'] Clase de cada diapositiva.
 * @param {string} [options.className=''] Clases adicionales del contenedor.
 * @param {number} [options.imageWidth=900] Ancho intrínseco de las imágenes.
 * @param {number} [options.imageHeight=700] Alto intrínseco de las imágenes.
 * @param {string} [options.loading='lazy'] Estrategia de carga de imágenes.
 * @param {boolean} [options.lightbox=false] Abre el visor al pulsar una diapositiva.
 * @returns {object|null} Nodo del carrusel o `null` si no hay imágenes.
 */
export default function PhotoCarousel({
  images = [],
  label = '',
  to = null,
  slideClassName = 'carousel-slide',
  className = '',
  imageWidth = 900,
  imageHeight = 700,
  loading = 'lazy',
  lightbox = false,
} = {}) {
  const slides = (images || []).filter(Boolean);
  const total = slides.length;
  if (!total) return null;

  const altBase = label ? `${label} — ` : '';

  /** Crea el nodo de una diapositiva (botón de visor, enlace o div simple). */
  const renderSlide = (src, index) => {
    const image = h('img', {
      src,
      alt: `${altBase}${index + 1}`,
      loading,
      width: imageWidth,
      height: imageHeight,
      draggable: 'false',
    });
    const style = { display: index === 0 ? '' : 'none' };
    const common = {
      class: slideClassName,
      style,
      'data-carousel-slide': '',
    };

    if (lightbox) {
      return h(
        'button',
        {
          ...common,
          type: 'button',
          'aria-label': `${t().actions.viewGallery} — ${index + 1}`,
        },
        image
      );
    }
    if (to) {
      return h(
        'a',
        {
          ...common,
          href: href(to),
          'aria-label': label || `${altBase}${index + 1}`,
        },
        image
      );
    }
    return h('div', common, image);
  };

  return h(
    'div',
    {
      class: `photo-carousel ${className}`.trim(),
      role: 'region',
      'aria-roledescription': 'carousel',
      'aria-label': label || 'Carrusel de fotos',
      'data-photo-carousel': '',
      'data-lightbox': lightbox ? 'true' : null,
      'data-label': label || null,
    },
    h(
      'div',
      { class: 'photo-carousel-viewport' },
      slides.map(renderSlide),
      total > 1
        ? h(
            'button',
            {
              type: 'button',
              class: 'carousel-arrow carousel-arrow--prev',
              'aria-label': t().actions.previous,
              'data-carousel-prev': '',
            },
            '‹'
          )
        : null,
      total > 1
        ? h(
            'button',
            {
              type: 'button',
              class: 'carousel-arrow carousel-arrow--next',
              'aria-label': t().actions.next,
              'data-carousel-next': '',
            },
            '›'
          )
        : null,
      total > 1
        ? h(
            'span',
            { class: 'carousel-counter', 'aria-live': 'polite', 'data-carousel-counter': '' },
            `1 / ${total}`
          )
        : null
    ),
    total > 1
      ? h(
          'div',
          { class: 'carousel-dots', role: 'tablist', 'aria-label': t().actions.viewGallery },
          slides.map((_, index) =>
            h('button', {
              key: index,
              type: 'button',
              class: 'carousel-dot',
              role: 'tab',
              'aria-selected': 'false',
              'aria-label': `${index + 1} / ${total}`,
              'data-carousel-dot': index,
            })
          )
        )
      : null
  );
}
