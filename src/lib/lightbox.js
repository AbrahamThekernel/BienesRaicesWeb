import { createMount, h } from './ui.js';
import { t } from './i18n.js';

/**
 * Visor de imágenes a pantalla completa.
 * Se construye de forma imperativa y se destruye al cerrar.
 * @param {{images?: string[], startIndex?: number, label?: string}} options
 *   lista de imágenes, índice inicial y texto accesible del visor.
 */
export function openLightbox({ images = [], startIndex = 0, label = '' }) {
  const slides = (images || []).filter(Boolean);
  const total = slides.length;
  if (!total) return;

  let current = Math.min(Math.max(Number(startIndex) || 0, 0), total - 1);
  let closed = false;

  const container = document.createElement('div');
  document.body.appendChild(container);
  const mount = createMount(container);
  const previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  /** Cambia la diapositiva activa de forma circular y vuelve a pintar el visor. */
  const goTo = (index) => {
    current = ((index % total) + total) % total;
    render();
  };

  /** Cierra el visor, limpia sus nodos y restaura el scroll del documento. */
  const close = () => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey);
    mount.clear();
    container.remove();
    document.body.style.overflow = previousOverflow;
  };

  /** Atiende Escape (cerrar) y las flechas izquierda/derecha (navegar). */
  const onKey = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(current - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(current + 1);
    }
  };

  /** Dibuja el diálogo del visor con la diapositiva actual y sus controles. */
  function render() {
    mount.update(
      h(
        'div',
        {
          class: 'lightbox',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-label': label,
          onMousedown: (event) => {
            if (event.target === event.currentTarget) close();
          },
        },
        h(
          'button',
          {
            type: 'button',
            class: 'lightbox-close',
            'aria-label': t().actions.close,
            onClick: close,
          },
          '×'
        ),
        total > 1
          ? h(
              'button',
              {
                type: 'button',
                class: 'lightbox-arrow lightbox-arrow--prev',
                'aria-label': t().actions.previous,
                onClick: () => goTo(current - 1),
              },
              '‹'
            )
          : null,
        h(
          'figure',
          { class: 'lightbox-figure' },
          h('img', {
            src: slides[current],
            alt: `${label} — ${current + 1}`,
            draggable: 'false',
          }),
          h('figcaption', null, `${current + 1} / ${total}`)
        ),
        total > 1
          ? h(
              'button',
              {
                type: 'button',
                class: 'lightbox-arrow lightbox-arrow--next',
                'aria-label': t().actions.next,
                onClick: () => goTo(current + 1),
              },
              '›'
            )
          : null
      )
    );
  }

  document.addEventListener('keydown', onKey);
  render();
  container.querySelector('.lightbox-close')?.focus();
}
