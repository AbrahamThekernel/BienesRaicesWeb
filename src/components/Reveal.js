import { h } from '../lib/ui.js';

/**
 * Envoltura con animación de aparición al hacer scroll.
 * La clase `is-visible` la añade `enhance()` mediante IntersectionObserver.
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
