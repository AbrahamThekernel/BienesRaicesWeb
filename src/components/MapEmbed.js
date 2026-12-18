import { h } from '../lib/ui.js';

/**
 * Mapa de Google Maps con una capa que pide usar Ctrl + rueda para hacer zoom.
 * La capa se desactiva mientras se mantiene pulsada la tecla Ctrl, de modo que
 * el iframe de Google Maps recibe la rueda del ratón y acerca o aleja el mapa.
 */
export default function MapEmbed({ title, src, hint }) {
  return h(
    'div',
    { class: 'map-frame' },
    h('iframe', {
      title,
      src,
      loading: 'lazy',
      referrerpolicy: 'no-referrer-when-downgrade',
    }),
    h(
      'div',
      { class: 'map-shield', 'data-hbg-no-edit': '' },
      h('span', { class: 'map-zoom-hint', role: 'note' }, hint)
    )
  );
}
