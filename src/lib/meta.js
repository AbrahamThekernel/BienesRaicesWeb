/**
 * Actualiza el título y la descripción de la página activa.
 * @param {string} [title] título de la página; si falta se usa el título del sitio.
 * @param {string} [description] descripción para la meta etiqueta `description`.
 */
export function setPageMeta(title, description) {
  const fullTitle = title
    ? `${title} — HOMES by Guiomar`
    : 'HOMES by Guiomar — San Miguel de Allende';

  if (document.title !== fullTitle) document.title = fullTitle;

  if (!description) return;

  let meta = document.querySelector('meta[name="description"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'description');
    document.head.appendChild(meta);
  }
  if (meta.getAttribute('content') !== description) {
    meta.setAttribute('content', description);
  }
}
