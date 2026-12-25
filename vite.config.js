import { defineConfig } from 'vite';

// Nombre del repositorio en GitHub Actions y si corresponde a una user page (*.github.io).
const repository = process.env.GITHUB_REPOSITORY?.split('/')[1];
const isUserPage = repository?.endsWith('.github.io');

// En GitHub Actions usa automáticamente /<repo>/ para project pages.
// VITE_BASE_PATH permite sobrescribirlo (por ejemplo, con un dominio propio).
const base =
  process.env.VITE_BASE_PATH ??
  (process.env.GITHUB_ACTIONS === 'true' && repository && !isUserPage
    ? `/${repository}/`
    : '/');

export default defineConfig({
  base,
  server: {
    port: 5173,
    open: false,
  },
  optimizeDeps: {
    // MapLibre crea su Web Worker con `new URL(..., import.meta.url)`; si Vite
    // preempaqueta la librería, la URL del worker apunta a una ruta que el
    // servidor de desarrollo no sirve y el mapa nunca carga las teselas.
    exclude: ['maplibre-gl'],
  },
  worker: {
    format: 'es',
  },
});
