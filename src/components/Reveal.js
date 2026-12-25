import { h } from '../lib/ui.js';

/**
 * Envoltura con animación de aparición al hacer scroll.
 * La clase `is-visible` la añade `enhance()` mediante IntersectionObserver.
 *
 * @param {object} [props]
 * @param {string} [props.tag='div'] Etiqueta HTML a renderizar.
 * @param {string} [props.className=''] Clases adicionales.
 * @param {number} [props.delay=0] Retraso de la transición en milisegundos.
 * @param {object} [props.style] Estilos en línea extra.
 * @param {...*} children Hijos del nodo.
 * @returns {object} Nodo envoltorio con `data-reveal`.
 */
export default function Reveal({ tag = 'div', className = '', delay = 0, style, ...rest }, ...children) {
  const mergedStyle = delay ? { ...(style || {}), transitionDelay: `${delay}ms` } : style;
  return h(
    tag,
    {
      ...rest,
      class: `reveal ${className}`.trim(),
      'data-reveal': '',
      style: mergedStyle,
    },
    ...children
  );
}
