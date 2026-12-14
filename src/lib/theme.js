const STORAGE_KEY = 'hbg-theme';

const listeners = new Set();

function readTheme() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

let theme = readTheme();

export function applyTheme() {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#14100e' : '#faf7f1');
}

export function getTheme() {
  return theme;
}

export function isDarkTheme() {
  return theme === 'dark';
}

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

export function toggleTheme() {
  setTheme(theme === 'dark' ? 'light' : 'dark');
}

export function subscribeTheme(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

applyTheme();

window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return;
  setTheme(event.newValue === 'dark' ? 'dark' : 'light');
});
