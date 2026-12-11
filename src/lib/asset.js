/**
 * Devuelve la ruta pública de un archivo respetando el `base` de Vite.
 * Ejemplo: asset('/images/hero.webp') → '/repo/images/hero.webp' en GitHub Pages.
 */
export function asset(path) {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = String(path).replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}
