import { h } from '../lib/ui.js';

/**
 * Mapa interactivo con teselas vectoriales de OpenStreetMap (OpenFreeMap) y
 * estilo propio de la marca. El marcador circular con foto cae con rebote al
 * entrar en pantalla y, al pulsarlo, abre la tarjeta con dirección y horario.
 *
 * La inicialización real vive en `src/lib/maps.js` (`enhanceMaps`). El nodo se
 * marca como contenido gestionado (`html: ''`) para que los repintados del
 * motor de vistas no borren el canvas ni los controles internos del mapa.
 */
export default function MapEmbed({
  title,
  lng,
  lat,
  zoom = 15,
  markerImage,
  markerAlt = '',
  card = null,
  labels = {},
  className = '',
}) {
  const config = {
    lng,
    lat,
    zoom,
    markerImage,
    markerAlt,
    card,
    mapLabel: title,
    labels: {
      marker: labels.marker || '',
      close: labels.close || 'Cerrar',
      hint: labels.hint || '',
      cardLabel: labels.cardLabel || title || markerAlt,
    },
  };

  return h('div', {
    class: `map-frame hbg-map ${className}`.trim(),
    'data-hbg-map': 'true',
    'data-map-config': JSON.stringify(config),
    'data-hbg-no-edit': '',
    role: 'region',
    'aria-label': title,
    html: '',
  });
}
