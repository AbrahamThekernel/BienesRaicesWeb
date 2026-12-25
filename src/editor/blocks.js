import { asset } from '../lib/asset';

/** Categorías disponibles para agrupar los bloques de la biblioteca. */
export const blockCategories = [
  { id: 'texto', label: 'Texto' },
  { id: 'medios', label: 'Medios' },
  { id: 'diseno', label: 'Diseño' },
  { id: 'sitio', label: 'Sitio' },
];

/** Catálogo de bloques insertables con su etiqueta, categoría, icono y HTML inicial. */
export const blockDefinitions = [
  {
    id: 'heading',
    label: 'Encabezado',
    category: 'texto',
    icon: 'heading',
    html: `<section class="container section hbg-custom-block">
  <p class="eyebrow">Nuevo apartado</p>
  <h2>Un título que cuenta una historia</h2>
  <p class="intro-copy">Escribe aquí una introducción breve. Haz clic sobre el texto para editarlo directamente.</p>
</section>`,
  },
  {
    id: 'paragraph',
    label: 'Párrafo',
    category: 'texto',
    icon: 'paragraph',
    html: `<section class="container section hbg-custom-block">
  <p class="eyebrow">Texto</p>
  <p class="intro-copy">Añade aquí tu texto. Este bloque respeta la tipografía, el ancho de lectura y los colores de la página.</p>
</section>`,
  },
  {
    id: 'quote',
    label: 'Cita',
    category: 'texto',
    icon: 'quote',
    html: `<section class="container section hbg-custom-block hbg-custom-quote">
  <blockquote>“Una casa no se compra con los ojos, se reconoce con el cuerpo.”</blockquote>
  <p class="eyebrow">Guiomar Olea</p>
</section>`,
  },
  {
    id: 'list',
    label: 'Lista',
    category: 'texto',
    icon: 'list',
    html: `<section class="container section hbg-custom-block">
  <p class="eyebrow">Detalles</p>
  <h2>Lo que hace especial este lugar</h2>
  <ul class="hbg-custom-list">
    <li>Luz natural durante todo el día</li>
    <li>Patio interior y terrazas</li>
    <li>Acabados artesanales</li>
  </ul>
</section>`,
  },
  {
    id: 'image',
    label: 'Imagen',
    category: 'medios',
    icon: 'image',
    html: `<section class="container section hbg-custom-block">
  <figure class="hbg-custom-figure">
    <img src="${asset('/images/lifestyle-patio.webp')}" alt="Interior de una casa en San Miguel de Allende" width="900" height="700" loading="lazy" />
    <figcaption>Una imagen vale más que una descripción.</figcaption>
  </figure>
</section>`,
  },
  {
    id: 'gallery',
    label: 'Galería',
    category: 'medios',
    icon: 'gallery',
    html: `<section class="container section hbg-custom-block">
  <p class="eyebrow">Galería</p>
  <h2>Recorrido visual</h2>
  <div class="hbg-custom-gallery">
    <img src="${asset('/images/lifestyle-colonial.webp')}" alt="Patio colonial" loading="lazy" />
    <img src="${asset('/images/lifestyle-patio.webp')}" alt="Patio interior" loading="lazy" />
    <img src="${asset('/images/hero-panorama.webp')}" alt="Vista de San Miguel de Allende" loading="lazy" />
  </div>
</section>`,
  },
  {
    id: 'button',
    label: 'Botón',
    category: 'diseno',
    icon: 'button',
    html: `<section class="container section hbg-custom-block hbg-custom-actions">
  <p class="eyebrow">Siguiente paso</p>
  <h2>Hablemos de tu próxima casa</h2>
  <a class="solid-link" href="${asset('/contacto')}">Consultar disponibilidad</a>
  
</section>`,
  },
  {
    id: 'cta',
    label: 'Llamada a la acción',
    category: 'diseno',
    icon: 'sparkle',
    html: `<section class="site-cta hbg-custom-block">
  <div class="container">
    <p class="eyebrow">HOMES by Guiomar</p>
    <h2>Encuentra el lugar donde <em>todo encaja</em></h2>
    <a class="solid-link" href="${asset('/contacto')}">Iniciar una conversación</a>
  </div>
</section>`,
  },
  {
    id: 'columns',
    label: 'Columnas',
    category: 'diseno',
    icon: 'columns',
    html: `<section class="container section hbg-custom-block">
  <div class="hbg-custom-columns">
    <div>
      <p class="eyebrow">Columna uno</p>
      <h3>Una mirada</h3>
      <p>Describe aquí el primer aspecto de la propiedad o de tu servicio.</p>
    </div>
    <div>
      <p class="eyebrow">Columna dos</p>
      <h3>La otra mirada</h3>
      <p>Describe aquí el segundo aspecto, con el mismo cuidado y tono.</p>
    </div>
  </div>
</section>`,
  },
  {
    id: 'stats',
    label: 'Datos destacados',
    category: 'diseno',
    icon: 'stats',
    html: `<section class="container section hbg-custom-block">
  <div class="hbg-custom-stats">
    <div><strong>3</strong><span>Recámaras</span></div>
    <div><strong>3.5</strong><span>Baños</span></div>
    <div><strong>420</strong><span>m² de terreno</span></div>
  </div>
</section>`,
  },
  {
    id: 'separator',
    label: 'Separador',
    category: 'diseno',
    icon: 'separator',
    html: `<div class="container hbg-custom-block"><hr class="hbg-custom-separator" /></div>`,
  },
  {
    id: 'spacer',
    label: 'Espaciador',
    category: 'diseno',
    icon: 'spacer',
    html: `<div class="hbg-custom-block hbg-custom-spacer" aria-hidden="true"></div>`,
  },
  {
    id: 'map',
    label: 'Mapa',
    category: 'sitio',
    icon: 'map',
    html: `<section class="container section hbg-custom-block">
  <p class="eyebrow">Ubicación</p>
  <h2>San Miguel de Allende</h2>
  <div class="map-frame">
    <iframe title="Mapa de San Miguel de Allende" src="https://maps.google.com/maps?q=San+Miguel+de+Allende%2C+Guanajuato&amp;t=&amp;z=14&amp;ie=UTF8&amp;iwloc=&amp;output=embed&amp;hl=es" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    <div class="map-shield" data-hbg-no-edit="">
      <span class="map-zoom-hint" role="note">Usa Ctrl + rueda del ratón para acercar o alejar</span>
    </div>
  </div>
</section>`,
  },
  {
    id: 'html',
    label: 'HTML personalizado',
    category: 'sitio',
    icon: 'code',
    html: `<section class="container section hbg-custom-block">
  <p class="eyebrow">HTML</p>
  <h2>Bloque personalizado</h2>
  <p class="intro-copy">Selecciona este bloque y usa «HTML del bloque» en la barra lateral para escribir tu propio código.</p>
</section>`,
  },
];

/**
 * Busca la definición de un bloque por su identificador.
 * @param {string} id
 * @returns {object|undefined}
 */
export function getBlockDefinition(id) {
  return blockDefinitions.find((block) => block.id === id);
}
