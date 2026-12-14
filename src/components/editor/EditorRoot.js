import { createMount, h } from '../../lib/ui.js';
import { subscribeRoute } from '../../lib/router.js';
import { getEditorState, setSelectedId, subscribeEditor, syncEditorDom } from '../../editor/state.js';
import { getBlockElement } from '../../editor/dom.js';
import { renderBlockToolbar, updateBlockToolbarPosition } from './BlockToolbar.js';
import { renderSidebar } from './EditorSidebar.js';
import { renderToolbar } from './EditorToolbar.js';
import { renderPreview } from './PreviewOverlay.js';
import Icon from './Icon.js';

function createHost(container, name) {
  const host = document.createElement('div');
  host.dataset.hbgHost = name;
  container.appendChild(host);
  return host;
}

function hintView(ui, refresh) {
  return h(
    'div',
    { class: 'hbg-editor-hint', 'data-hbg-ui': '' },
    Icon({ name: 'code', size: 18 }),
    h(
      'p',
      null,
      h('strong', null, 'Modo edición'),
      ' Haz clic en un texto para escribir, elige un bloque para moverlo y usa los paneles de la derecha para cambiar el estilo. '
    ),
    h(
      'button',
      {
        type: 'button',
        class: 'hbg-mini-icon',
        'aria-label': 'Cerrar ayuda',
        onClick: () => {
          ui.hintVisible = false;
          refresh();
        },
      },
      Icon({ name: 'close', size: 15 })
    )
  );
}

function toastView(message) {
  return h(
    'div',
    { class: 'hbg-toast', 'data-hbg-ui': '', role: 'status' },
    Icon({ name: 'check', size: 16 }),
    ' ',
    message
  );
}

/**
 * Monta la interfaz del editor visual (barra, paneles, herramientas de bloque,
 * previsualización y avisos) sobre el sitio ya renderizado.
 */
export function createEditorRoot(container) {
  const toolbar = createMount(createHost(container, 'toolbar'));
  const sidebar = createMount(createHost(container, 'sidebar'));
  const blockTools = createMount(createHost(container, 'block-tools'));
  const preview = createMount(createHost(container, 'preview'));
  const hint = createMount(createHost(container, 'hint'));
  const toast = createMount(createHost(container, 'toast'));

  const ui = {
    moreOpen: false,
    htmlOpen: false,
    htmlValue: '',
    blockSearch: '',
    librarySearch: '',
    htmlDraft: '',
    htmlDraftId: null,
    imageIndex: 0,
    sidebarTab: 'templates',
    hintVisible: true,
    previewDevice: 'desktop',
    previewReload: 0,
  };

  let syncedStore = null;
  let wasEnabled = false;
  let positionFrame = 0;

  function schedulePosition() {
    if (positionFrame) return;
    positionFrame = window.requestAnimationFrame(() => {
      positionFrame = 0;
      updateBlockToolbarPosition();
    });
  }

  function refresh() {
    const state = getEditorState();

    if (state.enabled && !wasEnabled) ui.hintVisible = true;
    wasEnabled = state.enabled;

    document.body.classList.toggle('hbg-editing', state.enabled);
    document.body.classList.toggle('hbg-previewing', state.preview);
    document.body.classList.toggle(
      'hbg-sidebar-open',
      Boolean(state.panel) && state.enabled && !state.preview
    );
    document.body.style.setProperty('--hbg-zoom', String(state.zoom / 100));
    document.body.dataset.hbgSelected = state.selectedId || '';

    if (state.store !== syncedStore) {
      syncedStore = state.store;
      syncEditorDom();
    }

    document.querySelectorAll('.hbg-selected').forEach((node) => node.classList.remove('hbg-selected'));
    if (state.selectedId) {
      const selected = getBlockElement(state.selectedId);
      if (selected) selected.classList.add('hbg-selected');
      else if (state.enabled) setSelectedId(null);
    }

    toolbar.update(renderToolbar(state, ui, refresh));
    sidebar.update(renderSidebar(state, ui, refresh));
    blockTools.update(renderBlockToolbar(state, ui, refresh));
    preview.update(renderPreview(state, ui, refresh));
    hint.update(state.enabled && !state.preview && ui.hintVisible ? hintView(ui, refresh) : null);
    toast.update(state.toast ? toastView(state.toast) : null);

    schedulePosition();
  }

  const unsubscribeEditor = subscribeEditor(refresh);
  const unsubscribeRoute = subscribeRoute(() => refresh());
  window.addEventListener('scroll', schedulePosition, true);
  window.addEventListener('resize', schedulePosition);

  refresh();

  return {
    refresh,
    destroy() {
      unsubscribeEditor();
      unsubscribeRoute();
      window.removeEventListener('scroll', schedulePosition, true);
      window.removeEventListener('resize', schedulePosition);
      if (positionFrame) window.cancelAnimationFrame(positionFrame);
      toolbar.clear();
      sidebar.clear();
      blockTools.clear();
      preview.clear();
      hint.clear();
      toast.clear();
    },
  };
}
