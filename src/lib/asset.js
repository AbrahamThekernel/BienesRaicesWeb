/**
 * Devuelve la ruta pública de un archivo respetando el `base` de Vite.
 * Ejemplo: asset('/images/hero.webp') → '/repo/images/hero.webp' en GitHub Pages.
 * @param {string} path ruta del archivo relativa a la raíz pública.
 * @returns {string} ruta pública lista para usar en `src` o `href`.
 */
export function asset(path) {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = String(path).replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}
