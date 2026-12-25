import {
  STORAGE_KEY,
  createDefaultStore,
  createPageState,
  createTemplateState,
  defaultSettings,
} from './defaults';
import { LANG_CODES } from '../i18n/languages.js';

/**
 * Normaliza el mapa de contenidos de una página o plantilla conservando una
 * entrada por cada idioma soportado.
 * @param {*} content contenido entrante indexado por idioma.
 * @returns {Object<string, object>} contenidos válidos por idioma.
 */
function normalizeContent(content) {
  const source = isPlainObject(content) ? content : {};
  return Object.fromEntries(
    LANG_CODES.map((code) => [code, isPlainObject(source[code]) ? { ...source[code] } : {}])
  );
}

/**
 * Comprueba si un valor es un objeto plano (no nulo, no array).
 * @param {*} value
 * @returns {boolean}
 */
function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Combina profundamente un objeto entrante sobre una base, clonando los valores resultantes.
 * @param {object} base
 * @param {*} incoming
 * @returns {object}
 */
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

/**
 * Normaliza una plantilla de cabecera o pie asegurando su estructura y contenido por idioma.
 * @param {*} template
 * @returns {object}
 */
function normalizeTemplate(template) {
  const base = createTemplateState();
  if (!isPlainObject(template)) return base;
  return {
    ...base,
    ...mergeDeep(base, template),
    content: normalizeContent(template.content),
  };
}

/**
 * Normaliza el estado de una página validando listas, estilos, medios y contenidos.
 * @param {*} page
 * @returns {object}
 */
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
    content: normalizeContent(page.content),
  };
}

/**
 * Normaliza un almacén completo, completando valores por defecto y descartando datos inválidos.
 * @param {*} input
 * @returns {object}
 */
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

/**
 * Carga y normaliza el almacén desde `localStorage`, con respaldo en el estado por defecto.
 * @returns {object}
 */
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

/**
 * Serializa y guarda el almacén en `localStorage`.
 * @param {object} store
 * @returns {{ok: boolean, error?: Error}}
 */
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

/** Elimina el almacén guardado en `localStorage`. */
export function clearStore() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}

/**
 * Descarga el almacén como archivo JSON con la fecha actual en el nombre.
 * @param {object} store
 */
export function downloadStore(store) {
  const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `homes-by-guiomar-editor-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
