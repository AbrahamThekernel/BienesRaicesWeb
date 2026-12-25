import { h } from '../../lib/ui.js';
import {
  exportJson,
  importJson,
  insertCustomHtml,
  openPanel,
  openPreview,
  resetAll,
  resetPage,
  save,
  redo,
  setZoom,
  toggleEditor,
  togglePanel,
  undo,
} from '../../editor/state.js';
import Icon from './Icon.js';

/**
 * Devuelve el título legible de la ruta actual para la barra del editor.
 * @param {string} pathname Ruta de la página.
 * @returns {string}
 */
function routeTitle(pathname) {
  if (pathname === '/') return 'Inicio';
  if (pathname === '/propiedades') return 'Propiedades';
  if (pathname === '/rentas') return 'Rentas';
  if (pathname === '/todas-las-casas') return 'Todas las casas';
  if (pathname.startsWith('/propiedades/')) return 'Ficha de propiedad';
  if (pathname === '/journal') return 'Journal';
  if (pathname.startsWith('/journal/')) return 'Artículo';
  if (pathname === '/conoceme') return 'Conóceme';
  if (pathname === '/contacto') return 'Contacto';
  return 'Página';
}

/**
 * Renderiza un botón de icono de la barra de herramientas.
 * @param {{label: string, icon: string, active?: boolean, onClick: Function}} props
 * @returns {HTMLElement}
 */
function ToolButton({ label, icon, active = false, onClick }) {
  return h(
    'button',
    {
      type: 'button',
      class: `hbg-tool-button ${active ? 'is-active' : ''}`.trim(),
      title: label,
      'aria-label': label,
      'aria-pressed': active ? 'true' : null,
      onMousedown: (event) => event.preventDefault(),
      onClick,
    },
    Icon({ name: icon })
  );
}

/**
 * Renderiza la barra superior del editor (deshacer/rehacer, zoom, paneles,
 * guardado, menú de opciones y diálogo de HTML personalizado).
 * @param {object} state Estado actual del editor.
 * @param {object} ui Estado de interfaz compartido.
 * @param {Function} refresh Fuerza el repintado de la UI.
 * @returns {Array<Node>|null}
 */
export function renderToolbar(state, ui, refresh) {
  if (!state.enabled || state.preview) return null;

  const title = routeTitle(
    window.location.pathname.replace((import.meta.env.BASE_URL || '/').replace(/\/$/, ''), '') || '/'
  );
  const savedLabel = state.dirty ? 'Sin guardar' : state.savedAt ? 'Guardado' : 'Borrador';

  /**
   * Cierra el menú de más opciones y repinta la barra.
   */
  const closeMore = () => {
    ui.moreOpen = false;
    refresh();
  };

  return [
    h(
      'header',
      { class: 'hbg-toolbar', 'data-hbg-ui': '', role: 'toolbar', 'aria-label': 'Editor de páginas' },
      h(
        'div',
        { class: 'hbg-toolbar-group hbg-toolbar-group--left' },
        h(
          'button',
          {
            type: 'button',
            class: 'hbg-toolbar-back',
            title: 'Salir del editor',
            'aria-label': 'Salir del editor',
            onMousedown: (event) => event.preventDefault(),
            onClick: toggleEditor,
          },
          Icon({ name: 'arrowLeft' })
        ),
        ToolButton({ label: 'Añadir bloque', icon: 'plus', onClick: () => openPanel('library') }),
        ToolButton({ label: 'Deshacer (Ctrl+Z)', icon: 'undo', onClick: undo }),
        ToolButton({ label: 'Rehacer (Ctrl+Shift+Z)', icon: 'redo', onClick: redo }),
        h('span', { class: `hbg-save-state ${state.dirty ? 'is-dirty' : ''}`.trim() }, savedLabel)
      ),

      h(
        'div',
        { class: 'hbg-toolbar-title' },
        h('span', null, title),
        h('small', null, 'Plantilla')
      ),

      h(
        'div',
        { class: 'hbg-toolbar-group hbg-toolbar-group--right' },
        h(
          'div',
          { class: 'hbg-zoom', title: 'Zoom de la página' },
          h(
            'button',
            {
              type: 'button',
              class: 'hbg-zoom-button',
              'aria-label': 'Alejar',
              onMousedown: (event) => event.preventDefault(),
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
              onMousedown: (event) => event.preventDefault(),
              onClick: () => setZoom(state.zoom + 10),
            },
            '+'
          )
        ),
        ToolButton({ label: 'Previsualizar página', icon: 'monitor', onClick: openPreview }),
        ToolButton({
          label: 'Editar header y footer',
          icon: 'columns',
          active: state.panel === 'templates',
          onClick: () => togglePanel('templates'),
        }),
        ToolButton({
          label: 'Editar estilos de la página',
          icon: 'contrast',
          active: state.panel === 'styles',
          onClick: () => togglePanel('styles'),
        }),
        h(
          'button',
          {
            type: 'button',
            class: 'hbg-save-button',
            onMousedown: (event) => event.preventDefault(),
            onClick: () => save(),
          },
          'Guardar'
        ),
        h(
          'div',
          { class: 'hbg-more-wrap' },
          ToolButton({
            label: 'Más opciones',
            icon: 'more',
            active: ui.moreOpen,
            onClick: () => {
              ui.moreOpen = !ui.moreOpen;
              refresh();
            },
          }),
          ui.moreOpen
            ? h(
                'div',
                { class: 'hbg-more-menu', role: 'menu' },
                h(
                  'button',
                  {
                    type: 'button',
                    onClick: () => {
                      ui.moreOpen = false;
                      ui.htmlOpen = true;
                      refresh();
                    },
                  },
                  Icon({ name: 'code' }),
                  ' Añadir HTML personalizado'
                ),
                h('button', { type: 'button', onClick: () => { closeMore(); exportJson(); } }, Icon({ name: 'download' }), ' Exportar configuración'),
                h(
                  'button',
                  { type: 'button', onClick: () => { closeMore(); document.getElementById('hbg-import-input')?.click(); } },
                  Icon({ name: 'upload' }),
                  ' Importar configuración'
                ),
                h('button', { type: 'button', onClick: () => { closeMore(); save(); } }, Icon({ name: 'save' }), ' Guardar cambios'),
                h('hr'),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'is-danger',
                    onClick: () => {
                      closeMore();
                      if (window.confirm('¿Restablecer esta página a su estado original?')) resetPage();
                    },
                  },
                  Icon({ name: 'reset' }),
                  ' Restablecer esta página'
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'is-danger',
                    onClick: () => {
                      closeMore();
                      if (window.confirm('¿Eliminar todos los cambios del editor en todo el sitio?')) resetAll();
                    },
                  },
                  Icon({ name: 'trash' }),
                  ' Restablecer todo el sitio'
                ),
                h('button', { type: 'button', onClick: () => { closeMore(); toggleEditor(); } }, Icon({ name: 'arrowLeft' }), ' Salir del editor')
              )
            : null
        ),
        h('input', {
          id: 'hbg-import-input',
          class: 'hbg-hidden-input',
          type: 'file',
          accept: 'application/json,.json',
          onChange: (event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            importJson(file);
          },
        })
      )
    ),

    ui.htmlOpen
      ? h(
          'div',
          { class: 'hbg-dialog-backdrop', 'data-hbg-ui': '' },
          h(
            'div',
            { class: 'hbg-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'hbg-html-title' },
            h(
              'div',
              { class: 'hbg-dialog-head' },
              h(
                'div',
                null,
                h('p', { class: 'eyebrow' }, 'Bloque'),
                h('h2', { id: 'hbg-html-title' }, 'HTML personalizado')
              ),
              h(
                'button',
                {
                  type: 'button',
                  class: 'hbg-icon-button',
                  'aria-label': 'Cerrar',
                  onClick: () => {
                    ui.htmlOpen = false;
                    refresh();
                  },
                },
                Icon({ name: 'close' })
              )
            ),
            h(
              'p',
              { class: 'hbg-dialog-copy' },
              'Pega el HTML del bloque. Se insertará en la página y podrás moverlo como cualquier otro bloque.'
            ),
            h('textarea', {
              class: 'hbg-code-input',
              value: ui.htmlValue,
              placeholder: '<section class="container section">\n  <h2>Tu bloque</h2>\n</section>',
              spellCheck: 'false',
              autoFocus: true,
              onInput: (event) => {
                ui.htmlValue = event.target.value;
                refresh();
              },
            }),
            h(
              'div',
              { class: 'hbg-dialog-actions' },
              h(
                'button',
                {
                  type: 'button',
                  class: 'hbg-secondary-button',
                  onClick: () => {
                    ui.htmlOpen = false;
                    refresh();
                  },
                },
                'Cancelar'
              ),
              h(
                'button',
                {
                  type: 'button',
                  class: 'hbg-primary-button',
                  disabled: !ui.htmlValue.trim(),
                  onClick: () => {
                    insertCustomHtml(ui.htmlValue.trim());
                    ui.htmlValue = '';
                    ui.htmlOpen = false;
                    refresh();
                  },
                },
                'Insertar bloque'
              )
            )
          )
        )
      : null,
  ];
}
