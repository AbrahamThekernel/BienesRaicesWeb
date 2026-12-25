import { ui } from '../i18n/ui.js';

const STORAGE_KEY = 'hbg-lang';

const listeners = new Set();

/** Lee el idioma guardado en `localStorage`; por defecto devuelve `'es'`. */
function readLang() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

let lang = readLang();

/** Sincroniza el atributo `lang` del documento con el idioma activo. */
function applyDocumentLang() {
  document.documentElement.lang = lang === 'es' ? 'es-MX' : 'en';
}

applyDocumentLang();

/** Devuelve el idioma activo (`'es'` o `'en'`). */
export function getLang() {
  return lang;
}

/** Devuelve el diccionario de textos del idioma activo. */
export function t() {
  return ui[lang];
}

/**
 * Cambia el idioma activo, actualiza el documento, lo guarda en `localStorage`
 * y notifica a los suscriptores.
 * @param {'es'|'en'} next nuevo idioma.
 */
export function setLang(next) {
  const value = next === 'en' ? 'en' : 'es';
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
  const next = event.newValue === 'en' ? 'en' : 'es';
  if (next === lang) return;
  lang = next;
  applyDocumentLang();
  listeners.forEach((listener) => listener(lang));
});
