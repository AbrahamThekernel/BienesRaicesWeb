import { getLang } from '../lib/i18n.js';
import { getRoute } from '../lib/router.js';
import {
  applyEditorSettings,
  applyPageToDom,
  capturePageFromDom,
  cleanBlockHtml,
  getBlockElement,
  getBlockLabel,
  readBlockOrder,
  sanitizeBlockHtml,
} from './dom.js';
import { createPageState, createTemplateState } from './defaults.js';
import { getBlockDefinition } from './blocks.js';
import {
  clearStore,
  downloadStore,
  loadStore,
  normalizeStore,
  persistStore,
} from './storage.js';

const listeners = new Set();

const state = {
  store: loadStore(),
  enabled: false,
  preview: false,
  panel: null,
  panelView: 'root',
  selectedId: null,
  zoom: 100,
  dirty: false,
  savedAt: null,
  toast: '',
};

const history = { past: [], future: [] };
let toastTimer = null;

/** Notifica a todos los suscriptores con el estado actual del editor. */
function emit() {
  listeners.forEach((listener) => listener(state));
}

/**
 * Devuelve la referencia al estado global del editor.
 * @returns {object}
 */
export function getEditorState() {
  return state;
}

/**
 * Suscribe una función a los cambios del editor.
 * @param {(state: object) => void} listener
 * @returns {() => boolean} Función para cancelar la suscripción.
 */
export function subscribeEditor(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Devuelve la ruta actual según el router. @returns {string} */
function currentPath() {
  return getRoute().pathname;
}

/** Devuelve el idioma activo según i18n. @returns {string} */
function currentLang() {
  return getLang();
}

/**
 * Obtiene el estado de una página del almacén y lo crea si todavía no existe.
 * @param {object} store
 * @param {string} pathname
 * @returns {object}
 */
function withPage(store, pathname) {
  if (!store.pages[pathname]) {
    store.pages[pathname] = createPageState();
  }
  return store.pages[pathname];
}

/**
 * Limita un valor numérico entre un mínimo y un máximo.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Reemplaza el almacén, registra el historial de deshacer si corresponde y emite el cambio.
 * @param {object} next
 * @param {{record?: boolean}} [options]
 */
function commit(next, { record = true } = {}) {
  if (record) {
    history.past.push(state.store);
    if (history.past.length > 60) history.past.shift();
    history.future = [];
  }
  state.store = next;
  state.dirty = true;
  emit();
}

/**
 * Muestra un mensaje temporal en el estado y lo limpia automáticamente pasado un tiempo.
 * @param {string} message
 */
export function notify(message) {
  state.toast = message;
  if (toastTimer) window.clearTimeout(toastTimer);
  if (message) {
    toastTimer = window.setTimeout(() => {
      state.toast = '';
      emit();
    }, 2600);
  }
  emit();
}

/**
 * Captura el DOM si el editor está activo, persiste el almacén y actualiza el estado de guardado.
 * @param {{silent?: boolean}} [options]
 * @returns {boolean} Indica si se guardó correctamente.
 */
export function save({ silent = false } = {}) {
  const captured = state.enabled
    ? capturePageFromDom(state.store, currentPath(), currentLang())
    : state.store;
  const result = persistStore(captured);
  state.store = captured;
  state.dirty = false;
  if (result.ok) {
    state.savedAt = Date.now();
    if (!silent) {
      state.toast = 'Cambios guardados';
      if (toastTimer) window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        state.toast = '';
        emit();
      }, 2600);
    }
  } else {
    state.toast = 'No se pudo guardar. Revisa el espacio del navegador.';
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      state.toast = '';
      emit();
    }, 3200);
  }
  emit();
  return result.ok;
}

/** Activa o desactiva el modo edición, guardando silenciosamente al salir. */
export function toggleEditor() {
  if (state.enabled) {
    save({ silent: true });
    state.enabled = false;
    state.preview = false;
    state.panel = null;
    state.selectedId = null;
    document.body.style.overflow = '';
  } else {
    state.enabled = true;
    state.selectedId = null;
  }
  emit();
}

/**
 * Establece el bloque seleccionado actual.
 * @param {string|null} id
 */
export function setSelectedId(id) {
  state.selectedId = id || null;
  emit();
}

/**
 * Abre un panel lateral en la vista indicada.
 * @param {string} name
 * @param {string} [view='root']
 */
export function openPanel(name, view = 'root') {
  state.panel = name;
  state.panelView = view;
  emit();
}

/**
 * Abre el panel indicado o lo cierra si ya estaba activo.
 * @param {string} name
 * @param {string} [view='root']
 */
export function togglePanel(name, view = 'root') {
  state.panel = state.panel === name ? null : name;
  state.panelView = view;
  emit();
}

/** Cierra el panel lateral activo. */
export function closePanel() {
  state.panel = null;
  emit();
}

/** Cambia la vista interna mostrada por el panel lateral. @param {string} view */
export function setPanelView(view) {
  state.panelView = view;
  emit();
}

/** Marca el almacén como modificado sin registrar historial y notifica el cambio. */
export function markDirty() {
  if (state.dirty) return;
  state.dirty = true;
  emit();
}

/**
 * Actualiza una sección de la configuración con un parche y registra el cambio.
 * @param {string} section
 * @param {object} patch
 */
export function updateSettings(section, patch) {
  const next = structuredClone(state.store);
  next.settings[section] = { ...next.settings[section], ...patch };
  commit(next);
}

/**
 * Aplica una mutación al estado de la página actual dentro de una copia del almacén.
 * @param {(page: object, store: object) => void} updater
 */
export function updatePage(updater) {
  const next = structuredClone(state.store);
  const target = withPage(next, currentPath());
  updater(target, next);
  commit(next);
}

/**
 * Aplica una mutación a una plantilla (cabecera o pie) dentro de una copia del almacén.
 * @param {'header'|'footer'} name
 * @param {(template: object, store: object) => void} updater
 */
export function updateTemplate(name, updater) {
  const next = structuredClone(state.store);
  if (!next[name]) next[name] = createTemplateState();
  updater(next[name], next);
  commit(next);
}

/**
 * Actualiza los estilos en línea de un bloque o de una plantilla y registra el cambio.
 * @param {string} id
 * @param {object} patch
 */
export function updateBlockStyle(id, patch) {
  if (id === 'header' || id === 'footer') {
    updateTemplate(id, (template) => {
      template.styles = { ...template.styles, ...patch };
    });
    return;
  }
  updatePage((target) => {
    target.blockStyles = {
      ...target.blockStyles,
      [id]: { ...(target.blockStyles?.[id] || {}), ...patch },
    };
  });
}

/**
 * Sustituye la imagen de un índice concreto dentro de un bloque de la página actual.
 * @param {string} id
 * @param {number|string} index
 * @param {string} src
 */
export function updateBlockImage(id, index, src) {
  if (!id || id === 'header' || id === 'footer') return;
  updatePage((target) => {
    target.media = {
      ...(target.media || {}),
      [id]: { ...(target.media?.[id] || {}), [index]: src },
    };
  });
}

/**
 * Reemplaza y sanea el HTML de un bloque personalizado.
 * @param {string} id
 * @param {string} html
 */
export function updateCustomBlockHtml(id, html) {
  if (!id) return;
  updatePage((target) => {
    target.customBlocks = (target.customBlocks || []).map((block) =>
      block.id === id ? { ...block, html: sanitizeBlockHtml(html) } : block
    );
  });
}

/**
 * Elimina los estilos personalizados de un bloque o de una plantilla.
 * @param {string} id
 */
export function clearBlockStyle(id) {
  if (id === 'header' || id === 'footer') {
    updateTemplate(id, (template) => {
      template.styles = {};
    });
    return;
  }
  updatePage((target) => {
    if (target.blockStyles) delete target.blockStyles[id];
  });
}

/**
 * Mueve un bloque delante o detrás de otro dentro del orden de la página actual.
 * @param {string} sourceId
 * @param {string} targetId
 * @param {'before'|'after'} [placement='after']
 */
export function moveBlock(sourceId, targetId, placement = 'after') {
  if (!sourceId || !targetId || sourceId === targetId) return;
  updatePage((target) => {
    const current = target.order?.length ? [...target.order] : readBlockOrder();
    if (!current.includes(sourceId)) current.push(sourceId);
    if (!current.includes(targetId)) current.push(targetId);
    const filtered = current.filter((id) => id !== sourceId);
    const targetIndex = filtered.indexOf(targetId);
    if (targetIndex === -1) return;
    filtered.splice(placement === 'before' ? targetIndex : targetIndex + 1, 0, sourceId);
    target.order = filtered;
  });
}

/**
 * Desplaza un bloque una cantidad de posiciones dentro del orden de la página actual.
 * @param {string} id
 * @param {number} delta
 */
export function moveBlockBy(id, delta) {
  updatePage((target) => {
    const order = target.order?.length ? [...target.order] : readBlockOrder();
    const index = order.indexOf(id);
    const nextIndex = index + delta;
    if (index === -1 || nextIndex < 0 || nextIndex >= order.length) return;
    [order[index], order[nextIndex]] = [order[nextIndex], order[index]];
    target.order = order;
  });
}

/**
 * Alterna la visibilidad de un bloque de la página actual.
 * @param {string} id
 */
export function toggleHidden(id) {
  if (id === 'header' || id === 'footer') return;
  updatePage((target) => {
    const hidden = new Set(target.hidden || []);
    if (hidden.has(id)) hidden.delete(id);
    else hidden.add(id);
    target.hidden = [...hidden];
  });
}

/**
 * Añade un bloque predefinido o personalizado a la página actual tras el bloque indicado
 * y lo selecciona.
 * @param {string|null} definitionId
 * @param {string|null} [customHtml=null]
 * @param {string} [label='Bloque']
 * @param {string|null} [afterId]
 */
export function addBlock(definitionId, customHtml = null, label = 'Bloque', afterId = state.selectedId) {
  const definition = definitionId ? getBlockDefinition(definitionId) : null;
  const html = sanitizeBlockHtml(customHtml || definition?.html || '');
  if (!html) return;

  const id = `hbg-custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  updatePage((target) => {
    const order = target.order?.length ? [...target.order] : readBlockOrder();
    const insertAfter =
      afterId && order.includes(afterId) ? order.indexOf(afterId) : order.length - 1;
    const insertAt = clamp(insertAfter + 1, 0, order.length);
    target.customBlocks = [
      ...(target.customBlocks || []),
      { id, label: label || definition?.label || 'Bloque', html },
    ];
    order.splice(insertAt, 0, id);
    target.order = order;
  });
  state.selectedId = id;
  if (state.panel === 'library') state.panel = null;
  notify('Bloque añadido');
  window.setTimeout(() => {
    getBlockElement(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 140);
}

/**
 * Inserta un bloque personalizado a partir de HTML arbitrario.
 * @param {string} html
 */
export function insertCustomHtml(html) {
  addBlock(null, html, 'HTML personalizado');
}

/**
 * Duplica un bloque existente insertando la copia justo después de él.
 * @param {string} id
 */
export function duplicateBlock(id) {
  const node = getBlockElement(id);
  if (!node || id === 'header' || id === 'footer') return;
  addBlock(null, cleanBlockHtml(node), getBlockLabel(node), id);
}

/**
 * Elimina un bloque personalizado o marca como oculto un bloque base.
 * @param {string} id
 */
export function deleteBlock(id) {
  if (!id || id === 'header' || id === 'footer') return;
  const node = getBlockElement(id);
  if (!node) return;

  if (node.dataset.hbgCustom === 'true') {
    updatePage((target) => {
      target.customBlocks = (target.customBlocks || []).filter((block) => block.id !== id);
      target.order = (target.order || []).filter((blockId) => blockId !== id);
      if (target.blockStyles) delete target.blockStyles[id];
      target.hidden = (target.hidden || []).filter((blockId) => blockId !== id);
    });
    notify('Bloque eliminado');
  } else {
    updatePage((target) => {
      if (!target.hidden.includes(id)) target.hidden.push(id);
    });
    notify('Bloque oculto. Puedes recuperarlo restableciendo la página.');
  }
  state.selectedId = null;
  emit();
}

/** Deshace el último cambio del almacén o la última edición de texto activa. */
export function undo() {
  if (document.activeElement?.isContentEditable) {
    document.execCommand('undo');
    return;
  }
  const previous = history.past.pop();
  if (!previous) return;
  history.future.push(state.store);
  state.store = previous;
  state.dirty = true;
  emit();
}

/** Rehace el último cambio deshecho del almacén o la última edición de texto activa. */
export function redo() {
  if (document.activeElement?.isContentEditable) {
    document.execCommand('redo');
    return;
  }
  const next = history.future.pop();
  if (!next) return;
  history.past.push(state.store);
  state.store = next;
  state.dirty = true;
  emit();
}

/** Restablece la página actual borrando sus datos guardados y recargando la vista. */
export function resetPage() {
  const next = structuredClone(state.store);
  delete next.pages[currentPath()];
  persistStore(next);
  window.location.reload();
}

/** Borra todo el almacén del editor y recarga la página. */
export function resetAll() {
  clearStore();
  window.location.reload();
}

/** Descarga el almacén actual como archivo JSON. */
export function exportJson() {
  downloadStore(state.store);
  notify('Archivo JSON exportado');
}

/**
 * Lee, valida e importa un archivo JSON de configuración del editor.
 * @param {File} file
 */
export function importJson(file) {
  if (!file) return;
  const reader = new FileReader();
  // Parsea el archivo, normaliza el almacén y recarga; avisa si el JSON no es válido.
  reader.onload = () => {
    try {
      const parsed = normalizeStore(JSON.parse(String(reader.result)));
      persistStore(parsed);
      window.location.reload();
    } catch (error) {
      console.error(error);
      notify('El archivo no contiene una configuración válida');
    }
  };
  reader.readAsText(file);
}

/**
 * Ajusta el nivel de zoom del editor dentro del rango permitido (50–150).
 * @param {number} value
 */
export function setZoom(value) {
  state.zoom = clamp(value, 50, 150);
  emit();
}

/** Guarda silenciosamente y activa el modo vista previa cerrando el panel. */
export function openPreview() {
  save({ silent: true });
  state.preview = true;
  state.panel = null;
  emit();
}

/** Desactiva el modo vista previa. */
export function closePreview() {
  state.preview = false;
  emit();
}

/** Aplica la configuración y el estado de la página actual al DOM. */
export function syncEditorDom() {
  applyEditorSettings(state.store.settings);
  applyPageToDom(state.store, currentPath(), currentLang());
}

/** Atajos de teclado del editor (Ctrl+S, deshacer, Escape, borrar bloque). */
export function installEditorShortcuts() {
  document.addEventListener('keydown', (event) => {
    if (!state.enabled) return;
    const active = document.activeElement;
    const typing =
      active &&
      (active.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName));
    const command = event.ctrlKey || event.metaKey;

    if (command && event.key.toLowerCase() === 's') {
      event.preventDefault();
      save();
      return;
    }
    if (command && event.key.toLowerCase() === 'z') {
      if (typing) return;
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
      return;
    }
    if (event.key === 'Escape') {
      if (typing) {
        active.blur();
        return;
      }
      if (state.preview) closePreview();
      else if (state.panel) closePanel();
      else setSelectedId(null);
      return;
    }
    if (!typing && state.selectedId && (event.key === 'Delete' || event.key === 'Backspace')) {
      event.preventDefault();
      deleteBlock(state.selectedId);
    }
  });
}
