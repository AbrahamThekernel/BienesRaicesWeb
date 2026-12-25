import { h } from '../../lib/ui.js';
import { closePreview, setZoom } from '../../editor/state.js';
import Icon from './Icon.js';

const DEVICES = {
  desktop: { label: 'Computadora', icon: 'monitor', width: '100%', height: '100%' },
  tablet: { label: 'Tablet', icon: 'tablet', width: 834, height: 1112 },
  mobile: { label: 'Móvil', icon: 'smartphone', width: 390, height: 844 },
};

/**
 * Construye la URL de la página actual con el parámetro de modo previsualización.
 * @returns {string}
 */
function previewSrc() {
  const params = new URLSearchParams(window.location.search);
  params.set('hbg_preview', '1');
  return `${window.location.pathname}?${params.toString()}`;
}

/**
 * Renderiza la capa de previsualización a pantalla completa con selector de
 * dispositivo, zoom, recarga y cierre.
 * @param {object} state Estado actual del editor.
 * @param {object} ui Estado de interfaz compartido.
 * @param {Function} refresh Fuerza el repintado de la UI.
 * @returns {HTMLElement|null}
 */
export function renderPreview(state, ui, refresh) {
  if (!state.preview) return null;

  const device = DEVICES[ui.previewDevice] ? ui.previewDevice : 'desktop';
  const current = DEVICES[device];
  const reload = ui.previewReload || 0;

  return h(
    'div',
    { class: 'hbg-preview', 'data-hbg-ui': '' },
    h(
      'header',
      { class: 'hbg-preview-bar' },
      h(
        'div',
        { class: 'hbg-preview-title' },
        Icon({ name: 'monitor' }),
        h('span', null, 'Previsualización'),
        h('small', null, window.location.pathname)
      ),
      h(
        'div',
        { class: 'hbg-preview-devices', role: 'group', 'aria-label': 'Tamaño de previsualización' },
        Object.entries(DEVICES).map(([id, item]) =>
          h(
            'button',
            {
              type: 'button',
              key: id,
              class: device === id ? 'is-active' : '',
              title: item.label,
              'aria-label': item.label,
              'aria-pressed': device === id ? 'true' : 'false',
              onClick: () => {
                ui.previewDevice = id;
                refresh();
              },
            },
            Icon({ name: item.icon })
          )
        )
      ),
      h(
        'div',
        { class: 'hbg-preview-actions' },
        h(
          'div',
          { class: 'hbg-zoom' },
          h(
            'button',
            {
              type: 'button',
              class: 'hbg-zoom-button',
              'aria-label': 'Alejar',
              onClick: () => setZoom(state.zoom - 10),
            },
            '−'
          ),
          h('span', null, `${state.zoom}%`),
          h(
            'button',
            {
              type: 'button',
              class: 'hbg-zoom-button',
              'aria-label': 'Acercar',
              onClick: () => setZoom(state.zoom + 10),
            },
            '+'
          )
        ),
        h(
          'button',
          {
            type: 'button',
            class: 'hbg-preview-icon',
            title: 'Recargar',
            'aria-label': 'Recargar',
            onClick: () => {
              ui.previewReload = reload + 1;
              refresh();
            },
          },
          Icon({ name: 'reset' })
        ),
        h(
          'button',
          { type: 'button', class: 'hbg-preview-close', onClick: closePreview },
          Icon({ name: 'close' }),
          ' Cerrar'
        )
      )
    ),
    h(
      'div',
      { class: 'hbg-preview-stage' },
      h(
        'div',
        {
          class: `hbg-preview-frame hbg-preview-frame--${device}`,
          style: {
            width: current.width,
            height: current.height,
            transform: `scale(${state.zoom / 100})`,
          },
        },
        h('iframe', {
          key: `${device}-${reload}`,
          title: 'Previsualización de la página',
          src: previewSrc(),
        })
      )
    )
  );
}
