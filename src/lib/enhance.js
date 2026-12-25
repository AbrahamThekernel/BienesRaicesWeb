import { openLightbox } from './lightbox.js';
import { enhanceMaps } from './maps.js';

/* Mejoras progresivas sobre el HTML renderizado:
   - animaciones de aparición con IntersectionObserver
   - carruseles de fotos con teclado, swipe y puntos
   - apertura del visor de imágenes */

/** Marca los elementos `[data-reveal]` para que aparezcan con animación al entrar en pantalla. */
function enhanceReveals(root) {
  root.querySelectorAll('[data-reveal]').forEach((node) => {
    if (node.dataset.revealReady) return;
    node.dataset.revealReady = 'true';

    if (!('IntersectionObserver' in window)) {
      node.classList.add('is-visible');
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        node.classList.add('is-visible');
        observer.disconnect();
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(node);
  });
}

/** Conecta los carruseles `[data-photo-carousel]` una sola vez y sincroniza sus diapositivas. */
function enhanceCarousels(root) {
  root.querySelectorAll('[data-photo-carousel]').forEach((carousel) => {
    if (carousel.__hbgCarousel) {
      // El carrusel ya está conectado: solo sincroniza las diapositivas nuevas
      // que haya podido crear un repintado de la página.
      carousel.__hbgCarousel.apply();
      return;
    }

    /** Devuelve las diapositivas actuales del carrusel en orden. */
    const getSlides = () => Array.from(carousel.querySelectorAll('[data-carousel-slide]'));
    if (!getSlides().length) return;

    /** Devuelve el índice activo saneado dentro de los límites del carrusel. */
    const currentIndex = () => {
      const total = getSlides().length;
      if (!total) return 0;
      const value = Number.parseInt(carousel.dataset.index || '0', 10) || 0;
      return Math.min(Math.max(value, 0), total - 1);
    };

    /** Pinta la diapositiva activa, los puntos y el contador. */
    const apply = () => {
      const slides = getSlides();
      const total = slides.length;
      if (!total) return;
      const index = currentIndex();
      const counter = carousel.querySelector('[data-carousel-counter]');
      const dots = Array.from(carousel.querySelectorAll('[data-carousel-dot]'));

      slides.forEach((slide, position) => {
        slide.style.display = position === index ? '' : 'none';
      });
      dots.forEach((dot, position) => {
        const active = position === index;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (counter) counter.textContent = `${index + 1} / ${total}`;
      carousel.dataset.index = String(index);
    };

    /** Cambia a la diapositiva indicada de forma circular y la pinta. */
    const goTo = (value) => {
      const total = getSlides().length;
      if (!total) return;
      const index = ((value % total) + total) % total;
      carousel.dataset.index = String(index);
      apply();
    };

    carousel.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;
      const previous = event.target.closest('[data-carousel-prev]');
      const next = event.target.closest('[data-carousel-next]');
      const dot = event.target.closest('[data-carousel-dot]');

      if (previous) {
        event.preventDefault();
        event.stopPropagation();
        goTo(currentIndex() - 1);
        return;
      }
      if (next) {
        event.preventDefault();
        event.stopPropagation();
        goTo(currentIndex() + 1);
        return;
      }
      if (dot) {
        event.preventDefault();
        event.stopPropagation();
        goTo(Number(dot.dataset.carouselDot));
        return;
      }

      if (carousel.dataset.lightbox === 'true') {
        const slide = event.target.closest('[data-carousel-slide]');
        if (!slide) return;
        const slides = getSlides();
        event.preventDefault();
        openLightbox({
          images: slides.map((item) => item.querySelector('img')?.getAttribute('src') || ''),
          startIndex: Math.max(0, slides.indexOf(slide)),
          label: carousel.dataset.label || '',
        });
      }
    });

    carousel.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(currentIndex() - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(currentIndex() + 1);
      }
    });

    let touchX = null;
    let touchY = null;
    carousel.addEventListener(
      'touchstart',
      (event) => {
        const touch = event.touches[0];
        if (!touch) return;
        touchX = touch.clientX;
        touchY = touch.clientY;
      },
      { passive: true }
    );
    carousel.addEventListener(
      'touchend',
      (event) => {
        if (touchX === null) return;
        const touch = event.changedTouches[0];
        const deltaX = touch ? touch.clientX - touchX : 0;
        const deltaY = touch ? touch.clientY - (touchY ?? 0) : 0;
        touchX = null;
        touchY = null;
        if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
          goTo(currentIndex() + (deltaX < 0 ? 1 : -1));
        }
      },
      { passive: true }
    );

    carousel.__hbgCarousel = { apply, goTo };
    apply();
  });
}

/** Aplica las mejoras progresivas al contenido recién renderizado. */
export function enhance(root = document) {
  enhanceReveals(root);
  enhanceCarousels(root);
  enhanceMaps(root);
}
