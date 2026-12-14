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

function emit() {
  listeners.forEach((listener) => listener(state));
}

export function getEditorState() {
  return state;
}

export function subscribeEditor(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function currentPath() {
  return getRoute().pathname;
}

function currentLang() {
  return getLang();
}

function withPage(store, pathname) {
  if (!store.pages[pathname]) {
    store.pages[pathname] = createPageState();
  }
  return store.pages[pathname];
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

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

export function setSelectedId(id) {
  state.selectedId = id || null;
  emit();
}

export function openPanel(name, view = 'root') {
  state.panel = name;
  state.panelView = view;
  emit();
}

export function togglePanel(name, view = 'root') {
  state.panel = state.panel === name ? null : name;
  state.panelView = view;
  emit();
}

export function closePanel() {
  state.panel = null;
  emit();
}

export function setPanelView(view) {
  state.panelView = view;
  emit();
}

export function markDirty() {
  if (state.dirty) return;
  state.dirty = true;
  emit();
}

export function updateSettings(section, patch) {
  const next = structuredClone(state.store);
  next.settings[section] = { ...next.settings[section], ...patch };
  commit(next);
}

export function updatePage(updater) {
  const next = structuredClone(state.store);
  const target = withPage(next, currentPath());
  updater(target, next);
  commit(next);
}

export function updateTemplate(name, updater) {
  const next = structuredClone(state.store);
  if (!next[name]) next[name] = createTemplateState();
  updater(next[name], next);
  commit(next);
}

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

export function updateBlockImage(id, index, src) {
  if (!id || id === 'header' || id === 'footer') return;
  updatePage((target) => {
    target.media = {
      ...(target.media || {}),
      [id]: { ...(target.media?.[id] || {}), [index]: src },
    };
  });
}

export function updateCustomBlockHtml(id, html) {
  if (!id) return;
  updatePage((target) => {
    target.customBlocks = (target.customBlocks || []).map((block) =>
      block.id === id ? { ...block, html: sanitizeBlockHtml(html) } : block
    );
  });
}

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

export function toggleHidden(id) {
  if (id === 'header' || id === 'footer') return;
  updatePage((target) => {
    const hidden = new Set(target.hidden || []);
    if (hidden.has(id)) hidden.delete(id);
    else hidden.add(id);
    target.hidden = [...hidden];
  });
}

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

export function insertCustomHtml(html) {
  addBlock(null, html, 'HTML personalizado');
}

export function duplicateBlock(id) {
  const node = getBlockElement(id);
  if (!node || id === 'header' || id === 'footer') return;
  addBlock(null, cleanBlockHtml(node), getBlockLabel(node), id);
}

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

export function resetPage() {
  const next = structuredClone(state.store);
  delete next.pages[currentPath()];
  persistStore(next);
  window.location.reload();
}

export function resetAll() {
  clearStore();
  window.location.reload();
}

export function exportJson() {
  downloadStore(state.store);
  notify('Archivo JSON exportado');
}

export function importJson(file) {
  if (!file) return;
  const reader = new FileReader();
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

export function setZoom(value) {
  state.zoom = clamp(value, 50, 150);
  emit();
}

export function openPreview() {
  save({ silent: true });
  state.preview = true;
  state.panel = null;
  emit();
}

export function closePreview() {
  state.preview = false;
  emit();
}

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
