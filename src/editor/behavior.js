import { getEditorState, markDirty, moveBlock, setSelectedId } from './state.js';
import { getEditableTarget } from './dom.js';

let editingElement = null;
let draggedBlock = null;

/** Quita las clases marcadoras de destino de arrastre de todos los bloques. */
function clearDropMarkers() {
  document.querySelectorAll('.hbg-drop-before, .hbg-drop-after').forEach((node) => {
    node.classList.remove('hbg-drop-before', 'hbg-drop-after');
  });
}

/** Indica si el editor está activo y no se encuentra en modo vista previa. */
function editableActive() {
  const state = getEditorState();
  return state.enabled && !state.preview;
}

/**
 * Gestiona los clics en la página: selecciona el bloque pulsado y activa la
 * edición de texto sobre el elemento editable correspondiente.
 * @param {MouseEvent} event
 */
function onClick(event) {
  if (!editableActive()) return;
  if (!(event.target instanceof Element)) return;
  if (event.target.closest('[data-hbg-ui]')) return;

  const block = event.target.closest('[data-editor-block-id]');
  if (!block) {
    setSelectedId(null);
    return;
  }

  const interactive = event.target.closest(
    'a, button, input, select, textarea, label, summary, [role="button"]'
  );
  if (interactive) event.preventDefault();
  setSelectedId(block.dataset.editorBlockId);

  if (event.target.closest('input, select, textarea, iframe, video, audio')) return;
  if (event.target.closest('[data-hbg-no-edit]')) return;

  const editable = getEditableTarget(event.target);
  if (!editable) return;

  if (editingElement && editingElement !== editable) {
    editingElement.removeAttribute('contenteditable');
    editingElement.removeAttribute('spellcheck');
    editingElement.removeAttribute('data-hbg-text-editing');
    editingElement.classList.remove('hbg-text-editing');
  }
  editable.setAttribute('contenteditable', 'true');
  editable.setAttribute('spellcheck', 'true');
  editable.setAttribute('data-hbg-text-editing', 'true');
  editable.classList.add('hbg-text-editing');
  editingElement = editable;
  editable.focus({ preventScroll: true });
}

/**
 * Marca el estado como modificado cuando se escribe dentro de un texto editable.
 * @param {Event} event
 */
function onInput(event) {
  if (!editableActive()) return;
  if (event.target instanceof Element && event.target.isContentEditable) markDirty();
}

/**
 * Finaliza la edición de texto al perder el foco y limpia los atributos asociados.
 * @param {FocusEvent} event
 */
function onFocusOut(event) {
  const target = event.target;
  if (!(target instanceof HTMLElement) || !target.isContentEditable) return;
  target.removeAttribute('contenteditable');
  target.removeAttribute('spellcheck');
  target.removeAttribute('data-hbg-text-editing');
  target.classList.remove('hbg-text-editing');
  if (editingElement === target) editingElement = null;
}

/**
 * Fuerza el pegado como texto plano dentro de los elementos editables.
 * @param {ClipboardEvent} event
 */
function onPaste(event) {
  if (!editableActive()) return;
  if (!(event.target instanceof Element) || !event.target.isContentEditable) return;
  event.preventDefault();
  const text = event.clipboardData?.getData('text/plain') || '';
  document.execCommand('insertText', false, text);
  markDirty();
}

/**
 * Restringe el inicio del arrastre nativo a los manejadores de bloque del editor.
 * @param {DragEvent} event
 */
function onDragStart(event) {
  if (!editableActive()) return;
  if (event.target instanceof Element && event.target.closest('[data-hbg-ui]')) {
    if (event.target.closest('.hbg-block-drag')) return;
    event.preventDefault();
    return;
  }
  event.preventDefault();
}

/**
 * Valida el arrastre de bloques sobre los hijos directos de `main` y muestra
 * el indicador de inserción antes o después del bloque bajo el cursor.
 * @param {DragEvent} event
 */
function onDragOver(event) {
  if (!editableActive()) return;
  if (!event.dataTransfer?.types) return;
  const types = Array.from(event.dataTransfer.types);
  if (!types.includes('application/x-hbg-block') && !types.includes('text/plain')) return;
  if (!(event.target instanceof Element)) return;

  const block = event.target.closest('[data-editor-block-id]');
  const main = document.querySelector('main');
  if (!block || block.parentElement !== main) return;

  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  clearDropMarkers();
  const rect = block.getBoundingClientRect();
  block.classList.add(
    event.clientY < rect.top + rect.height / 2 ? 'hbg-drop-before' : 'hbg-drop-after'
  );
  draggedBlock = block;
}

/**
 * Reubica el bloque arrastrado delante o detrás del bloque destino y limpia
 * los indicadores de arrastre.
 * @param {DragEvent} event
 */
function onDrop(event) {
  if (!editableActive()) return;
  event.preventDefault();
  const source =
    event.dataTransfer?.getData('application/x-hbg-block') ||
    event.dataTransfer?.getData('text/plain');
  const target = draggedBlock;
  if (!source || !target || !event.dataTransfer) {
    clearDropMarkers();
    draggedBlock = null;
    return;
  }
  const rect = target.getBoundingClientRect();
  const placement = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
  moveBlock(source, target.dataset.editorBlockId, placement);
  clearDropMarkers();
  draggedBlock = null;
  document.body.classList.remove('hbg-dragging-block');
}

/** Limpia los indicadores y el estado temporal al terminar un arrastre. */
function onDragEnd() {
  clearDropMarkers();
  draggedBlock = null;
  document.body.classList.remove('hbg-dragging-block');
}

/** Instala la interacción del editor sobre la página (una sola vez). */
export function installEditorBehavior() {
  document.addEventListener('click', onClick, true);
  document.addEventListener('input', onInput, true);
  document.addEventListener('focusout', onFocusOut, true);
  document.addEventListener('paste', onPaste, true);
  document.addEventListener('dragstart', onDragStart, true);
  document.addEventListener('dragover', onDragOver, true);
  document.addEventListener('drop', onDrop, true);
  document.addEventListener('dragend', onDragEnd, true);
}
