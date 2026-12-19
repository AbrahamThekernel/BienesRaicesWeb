import { ui } from '../i18n/ui.js';

const STORAGE_KEY = 'hbg-lang';

const listeners = new Set();

function readLang() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

let lang = readLang();

function applyDocumentLang() {
  document.documentElement.lang = lang === 'es' ? 'es-MX' : 'en';
}

applyDocumentLang();

export function getLang() {
  return lang;
}

export function t() {
  return ui[lang];
}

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
