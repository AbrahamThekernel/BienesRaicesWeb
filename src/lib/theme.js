const STORAGE_KEY = 'hbg-theme';

const listeners = new Set();

/** Lee el tema guardado en `localStorage`; por defecto devuelve `'light'`. */
function readTheme() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

let theme = readTheme();

/** Aplica el tema activo al documento y actualiza el color de la barra del navegador. */
export function applyTheme() {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#14100e' : '#faf7f1');
}

/** Devuelve el tema activo (`'light'` o `'dark'`). */
export function getTheme() {
  return theme;
}

/** Indica si el tema activo es oscuro. */
export function isDarkTheme() {
  return theme === 'dark';
}

/**
 * Aplica un tema, lo guarda en `localStorage` y notifica a los suscriptores.
 * @param {'light'|'dark'} next nuevo tema.
 */
export function setTheme(next) {
  theme = next === 'dark' ? 'dark' : 'light';
  applyTheme();
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // El sitio sigue funcionando aunque el navegador bloquee localStorage.
  }
  listeners.forEach((listener) => listener(theme));
}

/** Alterna entre tema claro y oscuro. */
export function toggleTheme() {
  setTheme(theme === 'dark' ? 'light' : 'dark');
}

/**
 * Registra una función que se ejecutará al cambiar el tema.
 * @param {(theme: string) => void} listener callback suscrito.
 * @returns {() => void} función para cancelar la suscripción.
 */
export function subscribeTheme(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

applyTheme();

window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return;
  setTheme(event.newValue === 'dark' ? 'dark' : 'light');
});
