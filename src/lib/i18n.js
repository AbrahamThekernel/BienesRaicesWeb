import { ui } from '../i18n/ui.js';
import {
  DEFAULT_LANG,
  htmlLangFor,
  normalizeLang,
} from '../i18n/languages.js';

const STORAGE_KEY = 'hbg-lang';

const listeners = new Set();

/** Lee el idioma guardado en `localStorage`; si falta o es inválido usa `'es'`. */
function readLang() {
  try {
    return normalizeLang(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_LANG;
  }
}

let lang = readLang();

/** Sincroniza el atributo `lang` del documento con el idioma activo. */
function applyDocumentLang() {
  document.documentElement.lang = htmlLangFor(lang);
}

applyDocumentLang();

/** Devuelve el código del idioma activo. */
export function getLang() {
  return lang;
}

/** Devuelve el diccionario de textos del idioma activo. */
export function t() {
  return ui[lang] || ui[DEFAULT_LANG];
}

/**
 * Cambia el idioma activo, actualiza el documento, lo guarda en `localStorage`
 * y notifica a los suscriptores.
 * @param {string} next Código del nuevo idioma.
 */
export function setLang(next) {
  const value = normalizeLang(next);
  if (value === lang) return;
  lang = value;
  applyDocumentLang();
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // La preferencia no está disponible; el sitio sigue funcionando.
  }
  listeners.forEach((listener) => listener(lang));
}

/**
 * Registra una función que se ejecutará al cambiar el idioma.
 * @param {(lang: string) => void} listener callback suscrito.
 * @returns {() => void} función para cancelar la suscripción.
 */
export function subscribeLang(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return;
  const next = normalizeLang(event.newValue);
  if (next === lang) return;
  lang = next;
  applyDocumentLang();
  listeners.forEach((listener) => listener(lang));
});

/**
 * Resuelve un campo localizado de una propiedad o artículo (`title`, `tagline`,
 * `description`, etc.). Si el idioma activo no tiene traducción propia usa el
 * inglés y, como último recurso, el español.
 * @param {object} item Ficha con campos `campo_<idioma>`.
 * @param {string} field Nombre base del campo, sin sufijo de idioma.
 * @param {string} [langCode] Idioma de consulta; por defecto el activo.
 * @returns {*} Valor traducido, arreglo o cadena vacía si no existe.
 */
export function localized(item, field, langCode = lang) {
  if (!item) return '';
  const direct = item[`${field}_${langCode}`];
  if (direct !== undefined && direct !== null) return direct;
  const fallback = item[`${field}_en`] ?? item[`${field}_es`];
  return fallback ?? '';
}
