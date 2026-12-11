import {
  STORAGE_KEY,
  createDefaultStore,
  createPageState,
  createTemplateState,
  defaultSettings,
} from './defaults';

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function mergeDeep(base, incoming) {
  if (!isPlainObject(incoming)) return structuredClone(base);
  const output = structuredClone(base);
  Object.entries(incoming).forEach(([key, value]) => {
    if (isPlainObject(value) && isPlainObject(output[key])) {
      output[key] = mergeDeep(output[key], value);
    } else if (value !== undefined) {
      output[key] = structuredClone(value);
    }
  });
  return output;
}

function normalizeTemplate(template) {
  const base = createTemplateState();
  if (!isPlainObject(template)) return base;
  return {
    ...base,
    ...mergeDeep(base, template),
    content: {
      es: { ...base.content.es, ...(template.content?.es || {}) },
      en: { ...base.content.en, ...(template.content?.en || {}) },
    },
  };
}

function normalizePage(page) {
  const base = createPageState();
  if (!isPlainObject(page)) return base;
  return {
    ...base,
    ...mergeDeep(base, page),
    order: Array.isArray(page.order) ? page.order.filter((id) => typeof id === 'string') : [],
    hidden: Array.isArray(page.hidden) ? page.hidden.filter((id) => typeof id === 'string') : [],
    customBlocks: Array.isArray(page.customBlocks)
      ? page.customBlocks.filter(
          (block) => block && typeof block.id === 'string' && typeof block.html === 'string'
        )
      : [],
    blockStyles: isPlainObject(page.blockStyles) ? page.blockStyles : {},
    media: isPlainObject(page.media) ? page.media : {},
    content: {
      es: { ...base.content.es, ...(page.content?.es || {}) },
      en: { ...base.content.en, ...(page.content?.en || {}) },
    },
  };
}

export function normalizeStore(input) {
  const base = createDefaultStore();
  if (!isPlainObject(input)) return base;
  const pages = {};
  Object.entries(input.pages || {}).forEach(([path, page]) => {
    pages[path] = normalizePage(page);
  });
  return {
    ...base,
    version: 1,
    settings: mergeDeep(defaultSettings, input.settings),
    pages,
    header: normalizeTemplate(input.header),
    footer: normalizeTemplate(input.footer),
  };
}

export function loadStore() {
  if (typeof window === 'undefined') return createDefaultStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultStore();
    return normalizeStore(JSON.parse(raw));
  } catch (error) {
    console.warn('No se pudo cargar el editor de páginas:', error);
    return createDefaultStore();
  }
}

export function persistStore(store) {
  if (typeof window === 'undefined') return { ok: false };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return { ok: true };
  } catch (error) {
    console.error('No se pudo guardar el editor de páginas:', error);
    return { ok: false, error };
  }
}

export function clearStore() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export function downloadStore(store) {
  const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `homes-by-guiomar-editor-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
