import { h } from '../../lib/ui.js';
import { getEditorState, deleteBlock, duplicateBlock, moveBlockBy, notify, openPanel, setSelectedId, toggleHidden } from '../../editor/state.js';
import { getBlockElement } from '../../editor/dom.js';
import { getRoute } from '../../lib/router.js';
import Icon from './Icon.js';

function computePosition(node) {
  if (!node) return null;
  const rect = node.getBoundingClientRect();
  const width = 318;
  const left = Math.max(8, Math.min(rect.left + 8, window.innerWidth - width - 8));
  const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom || 0;
  const minTop = Math.max(146, headerBottom + 10);
  const desiredTop = rect.top > minTop + 45 ? rect.top - 45 : minTop;
  const top = Math.max(8, Math.min(desiredTop, window.innerHeight - 60));
  return { top, left };
}

export function updateBlockToolbarPosition() {
  const state = getEditorState();
  if (!state.enabled || state.preview || !state.selectedId) return;
  const bar = document.querySelector('.hbg-block-toolbar');
  const node = getBlockElement(state.selectedId);
  const position = computePosition(node);
  if (!bar || !position) return;
  bar.style.top = `${position.top}px`;
  bar.style.left = `${position.left}px`;
}

function Action({ label, icon, onClick, danger = false, draggable = false }) {
  return h(
    'button',
    {
      type: 'button',
      class: `hbg-block-action ${danger ? 'is-danger' : ''}`.trim(),
      title: label,
      'aria-label': label,
      draggable: draggable ? 'true' : null,
      onMousedown: (event) => event.preventDefault(),
      onClick,
    },
    Icon({ name: icon, size: 17 })
  );
}

export function renderBlockToolbar(state, ui, refresh) {
  if (!state.enabled || state.preview || !state.selectedId) return null;

  const node = getBlockElement(state.selectedId);
  if (!node) return null;

  const position = computePosition(node);
  if (!position) return null;

  const page = state.store.pages[getRoute().pathname] || null;
  const label = node.dataset.editorBlockLabel || 'Bloque';
  const isCustom = node.dataset.hbgCustom === 'true';
  const isTemplate = Boolean(node.dataset.hbgTemplate);
  const hidden = Boolean(page?.hidden?.includes(state.selectedId));

  return h(
    'div',
    {
      class: 'hbg-block-toolbar',
      style: { top: position.top, left: position.left },
      'data-hbg-ui': '',
      role: 'toolbar',
      'aria-label': `Herramientas del bloque ${label}`,
    },
    !isTemplate
      ? h(
          'button',
          {
            type: 'button',
            class: 'hbg-block-drag',
            title: 'Arrastrar para mover el bloque',
            'aria-label': 'Arrastrar para mover el bloque',
            draggable: 'true',
            onDragstart: (event) => {
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('application/x-hbg-block', state.selectedId);
              event.dataTransfer.setData('text/plain', state.selectedId);
              document.body.classList.add('hbg-dragging-block');
            },
            onDragend: () => {
              document.body.classList.remove('hbg-dragging-block');
              document.querySelectorAll('.hbg-drop-before, .hbg-drop-after').forEach((item) => {
                item.classList.remove('hbg-drop-before', 'hbg-drop-after');
              });
            },
          },
          Icon({ name: 'drag', size: 17 })
        )
      : null,
    h('span', { class: 'hbg-block-label' }, isTemplate ? label : isCustom ? 'Personalizado' : label),
    !isTemplate
      ? [
          Action({ label: 'Mover arriba', icon: 'arrowUp', onClick: () => moveBlockBy(state.selectedId, -1) }),
          Action({ label: 'Mover abajo', icon: 'arrowDown', onClick: () => moveBlockBy(state.selectedId, 1) }),
          Action({ label: 'Duplicar bloque', icon: 'duplicate', onClick: () => duplicateBlock(state.selectedId) }),
          Action({
            label: hidden ? 'Mostrar bloque' : 'Ocultar bloque',
            icon: hidden ? 'eyeOff' : 'eye',
            onClick: () => toggleHidden(state.selectedId),
          }),
        ]
      : null,
    Action({ label: 'Estilo del bloque', icon: 'settings', onClick: () => openPanel('block') }),
    !isTemplate
      ? Action({
          label: 'Eliminar bloque',
          icon: 'trash',
          danger: true,
          onClick: () => deleteBlock(state.selectedId),
        })
      : null,
    h(
      'button',
      {
        type: 'button',
        class: 'hbg-block-close',
        title: 'Cerrar herramientas',
        'aria-label': 'Cerrar herramientas',
        onClick: () => {
          setSelectedId(null);
          notify('');
        },
      },
      Icon({ name: 'close', size: 15 })
    )
  );
}
