import { shadowValue } from './defaults';
import { emptyContentByLang } from '../i18n/languages.js';

const EDITABLE_SELECTOR = [
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'span.eyebrow',
  'a',
  'button',
  'label',
  'address',
  'dt',
  'dd',
  'small',
  'figcaption',
  'blockquote',
  'li',
].join(',');

const INLINE_TAGS = new Set([
  'EM',
  'STRONG',
  'SPAN',
  'BR',
  'SMALL',
  'I',
  'B',
  'U',
  'S',
  'CODE',
  'SUP',
  'SUB',
  'MARK',
]);

const BLOCK_STYLE_PROPERTIES = [
  'background',
  'backgroundColor',
  'backgroundImage',
  'color',
  'padding',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'margin',
  'marginTop',
  'marginRight',
  'marginBottom',
  'marginLeft',
  'marginInline',
  'border',
  'borderTop',
  'borderColor',
  'borderRadius',
  'boxShadow',
  'textAlign',
  'maxWidth',
  'minHeight',
  'opacity',
  'transform',
];

const TEMPLATE_STYLE_PROPERTIES = [
  'backgroundColor',
  'color',
  'paddingTop',
  'paddingBottom',
  'borderTop',
  'borderBottom',
  'borderColor',
  'boxShadow',
  'backgroundImage',
];

/**
 * Comprueba si un valor es una instancia de `Element` del DOM.
 * @param {*} value
 * @returns {boolean}
 */
function isElement(value) {
  return value instanceof Element;
}

/**
 * Localiza la raíz de la plantilla de cabecera o pie, con respaldo por clase CSS.
 * @param {'header'|'footer'} name
 * @returns {Element|null}
 */
export function getTemplateRoot(name) {
  return (
    document.querySelector(`[data-editor-template="${name}"]`) ||
    document.querySelector(name === 'header' ? '.site-header' : '.site-footer')
  );
}

/**
 * Determina si un elemento puede editarse como texto: excluye interfaz del editor,
 * elementos de formulario o medios y nodos con hijos de bloque.
 * @param {Element} element
 * @returns {boolean}
 */
function isAllowedTextElement(element) {
  if (!element || !element.tagName) return false;
  if (element.closest('[data-hbg-ui]')) return false;
  if (element.closest('[data-hbg-no-edit]')) return false;
  if (element.closest('.hbg-toolbar, .hbg-sidebar, .hbg-block-toolbar, .hbg-preview')) return false;
  if (
    ['INPUT', 'SELECT', 'TEXTAREA', 'IFRAME', 'IMG', 'SVG', 'VIDEO', 'AUDIO', 'CANVAS', 'SCRIPT', 'STYLE'].includes(
      element.tagName
    )
  ) {
    return false;
  }
  if (element.querySelector('input, select, textarea, iframe, img, svg, video, audio, canvas')) {
    return false;
  }
  const children = Array.from(element.children);
  if (children.some((child) => !INLINE_TAGS.has(child.tagName))) return false;
  return true;
}

/**
 * Devuelve todos los elementos editables permitidos dentro de un contenedor.
 * @param {Element} root
 * @returns {Element[]}
 */
export function getEditableTexts(root) {
  if (!isElement(root)) return [];
  return Array.from(root.querySelectorAll(EDITABLE_SELECTOR)).filter(isAllowedTextElement);
}

/**
 * Asigna índices y el identificador de bloque a los textos editables y los devuelve.
 * @param {Element} root
 * @param {string} blockId
 * @returns {Element[]}
 */
function prepareEditable(root, blockId) {
  const nodes = getEditableTexts(root);
  nodes.forEach((node, index) => {
    node.dataset.hbgTextIndex = String(index);
    node.dataset.hbgTextBlock = blockId;
  });
  return nodes;
}

/**
 * Aplica los contenidos HTML guardados a los textos editables del bloque, omitiendo
 * los que tienen foco y los marcados como dinámicos.
 * @param {Element} root
 * @param {Object<string,string>} map
 * @param {string} blockId
 * @param {{skipFocused?: boolean}} [options]
 */
function applyTextMap(root, map, blockId, { skipFocused = true } = {}) {
  if (!map || typeof map !== 'object') return;
  const nodes = prepareEditable(root, blockId);
  Object.entries(map).forEach(([index, html]) => {
    const node = nodes[Number(index)];
    if (!node) return;
    if (skipFocused && (node === document.activeElement || node.contains(document.activeElement))) return;
    if (node.hasAttribute('data-hbg-dynamic')) return;
    if (node.innerHTML !== html) node.innerHTML = html;
  });
}

/**
 * Recoge el HTML actual de los textos editables del bloque indexados por posición.
 * @param {Element} root
 * @param {string} blockId
 * @returns {Object<string,string>}
 */
function collectTextMap(root, blockId) {
  const nodes = prepareEditable(root, blockId);
  return nodes.reduce((map, node, index) => {
    map[String(index)] = node.innerHTML;
    return map;
  }, {});
}

/**
 * Busca en el DOM el elemento de un bloque por su identificador.
 * @param {string} id
 * @returns {Element|null}
 */
export function getBlockElement(id) {
  if (!id) return null;
  try {
    return document.querySelector(`[data-editor-block-id="${CSS.escape(id)}"]`);
  } catch {
    return null;
  }
}

/**
 * Encuentra el elemento editable más cercano al objetivo de un evento, si está permitido.
 * @param {EventTarget|null} target
 * @returns {Element|null}
 */
export function getEditableTarget(target) {
  if (!(target instanceof Element)) return null;
  const candidate = target.closest(EDITABLE_SELECTOR);
  return candidate && isAllowedTextElement(candidate) && !candidate.closest('[data-hbg-dynamic]')
    ? candidate
    : null;
}

/**
 * Obtiene una etiqueta legible para un bloque a partir de su plantilla, título o tipo.
 * @param {Element|null} element
 * @returns {string}
 */
export function getBlockLabel(element) {
  if (!element) return 'Bloque';
  if (element.dataset.hbgTemplate === 'header') return 'Header';
  if (element.dataset.hbgTemplate === 'footer') return 'Footer';
  if (element.dataset.editorBlockLabel) return element.dataset.editorBlockLabel;

  const heading = element.querySelector('h1, h2, h3');
  const text = heading?.textContent?.replace(/\s+/g, ' ').trim();
  if (text) return text.length > 34 ? `${text.slice(0, 34)}…` : text;
  if (element.classList.contains('home-hero')) return 'Portada';
  if (element.classList.contains('site-cta')) return 'Llamada a la acción';
  if (element.classList.contains('page-intro')) return 'Introducción';
  if (element.classList.contains('filter-shell')) return 'Listado';
  if (element.classList.contains('site-footer')) return 'Footer';
  if (element.tagName === 'FIGURE') return 'Imagen';
  return 'Sección';
}

/**
 * Sanea HTML no confiable eliminando etiquetas y atributos peligrosos y restringiendo
 * los iframes a mapas permitidos.
 * @param {string} html
 * @returns {string}
 */
export function sanitizeBlockHtml(html) {
  if (!html || typeof html !== 'string') return '';
  const template = document.createElement('template');
  template.innerHTML = html;
  template.content.querySelectorAll('script, object, embed, base, meta, link').forEach((node) => node.remove());
  template.content.querySelectorAll('*').forEach((node) => {
    Array.from(node.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim();
      if (name.startsWith('on')) node.removeAttribute(attr.name);
      if (name === 'srcdoc') node.removeAttribute(attr.name);
      if ((name === 'href' || name === 'src' || name === 'action') && /^javascript:/i.test(value)) {
        node.removeAttribute(attr.name);
      }
      if (name === 'style' && /expression\s*\(|url\s*\(\s*['"]?javascript:/i.test(value)) {
        node.removeAttribute(attr.name);
      }
    });
    if (node.tagName === 'IFRAME') {
      const src = node.getAttribute('src') || '';
      if (
        !/^https:\/\/((www\.)?openstreetmap\.org|(www\.)?google\.com\/maps|(www\.)?maps\.google\.com)\//i.test(
          src
        )
      ) {
        node.remove();
      }
    }
  });
  return template.innerHTML;
}

/**
 * Clona un bloque eliminando atributos, clases y estilos propios del editor para
 * obtener su HTML limpio y persistible.
 * @param {Element} node
 * @returns {string}
 */
export function cleanBlockHtml(node) {
  if (!node) return '';
  const clone = node.cloneNode(true);
  clone.querySelectorAll('[contenteditable], [data-hbg-text-index], [data-hbg-text-block]').forEach((child) => {
    child.removeAttribute('contenteditable');
    child.removeAttribute('spellcheck');
    child.removeAttribute('data-hbg-text-index');
    child.removeAttribute('data-hbg-text-block');
  });
  [clone, ...clone.querySelectorAll('*')].forEach((child) => {
    Array.from(child.attributes).forEach((attr) => {
      if (attr.name.startsWith('data-editor-') || attr.name.startsWith('data-hbg-')) {
        child.removeAttribute(attr.name);
      }
    });
    child.classList?.remove('hbg-selected', 'hbg-drop-before', 'hbg-drop-after', 'hbg-text-editing');
    if (child.style?.order) child.style.removeProperty('order');
  });
  return clone.outerHTML;
}

/**
 * Limpia las propiedades de estilo de bloque conocidas y aplica las indicadas.
 * @param {HTMLElement} element
 * @param {Object<string,string>} [styles]
 */
function setStyleProperties(element, styles = {}) {
  BLOCK_STYLE_PROPERTIES.forEach((property) => {
    element.style.removeProperty(property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`));
  });
  Object.entries(styles || {}).forEach(([property, value]) => {
    if (value === undefined || value === null || value === '') return;
    element.style[property] = value;
  });
}

/**
 * Limpia las propiedades de estilo de plantilla conocidas y aplica las indicadas.
 * @param {HTMLElement} element
 * @param {Object<string,string>} [styles]
 */
function setTemplateStyleProperties(element, styles = {}) {
  TEMPLATE_STYLE_PROPERTIES.forEach((property) => {
    element.style.removeProperty(property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`));
  });
  Object.entries(styles || {}).forEach(([property, value]) => {
    if (value === undefined || value === null || value === '') return;
    element.style[property] = value;
  });
}

/**
 * Marca la raíz de una plantilla como bloque editable y le aplica estilos y textos guardados.
 * @param {Element|null} root
 * @param {object} template
 * @param {string} lang
 */
function applyTemplate(root, template, lang) {
  if (!root) return;
  const name = root.dataset.editorTemplate;
  if (!name) return;
  root.dataset.editorBlockId = name;
  root.dataset.editorBlock = 'true';
  root.dataset.hbgTemplate = name;
  root.dataset.editorBlockLabel = name === 'header' ? 'Header' : 'Footer';
  setTemplateStyleProperties(root, template?.styles);
  applyTextMap(root, template?.content?.[lang], name);
}

/**
 * Asigna identificadores estables y atributos de bloque a los hijos originales de `main`.
 * @param {HTMLElement} main
 */
function ensureBaseBlockAttributes(main) {
  Array.from(main.children).forEach((element, index) => {
    if (element.dataset.hbgCustom === 'true') return;
    if (!element.dataset.editorBaseId) {
      element.dataset.editorBaseId = `hbg-base-${index}`;
    }
    element.dataset.editorBlockId = element.dataset.editorBaseId;
    element.dataset.editorBlock = 'true';
    element.dataset.editorBlockLabel = getBlockLabel(element);
  });
}

/**
 * Reconstruye y añade al DOM los bloques personalizados guardados en la página.
 * @param {HTMLElement} main
 * @param {object} page
 */
function addCustomBlocks(main, page) {
  (page.customBlocks || []).forEach((block) => {
    const holder = document.createElement('div');
    holder.innerHTML = sanitizeBlockHtml(block.html);
    const node = holder.firstElementChild;
    if (!node) return;
    node.dataset.editorBlockId = block.id;
    node.dataset.hbgCustom = 'true';
    node.dataset.editorBlock = 'true';
    if (block.label) node.dataset.editorBlockLabel = block.label;
    main.appendChild(node);
  });
}

/**
 * Lee el orden actual de los bloques de `main` según su estilo `order` y su posición DOM.
 * @returns {string[]}
 */
export function readBlockOrder() {
  const main = document.querySelector('main');
  if (!main) return [];
  const blocks = Array.from(main.children).filter((block) => block.dataset.editorBlockId);
  return blocks
    .map((block, index) => ({
      id: block.dataset.editorBlockId,
      order: Number.parseInt(block.style.order, 10),
      index,
    }))
    .sort((a, b) => {
      const aOrder = Number.isNaN(a.order) ? a.index : a.order;
      const bOrder = Number.isNaN(b.order) ? b.index : b.order;
      return aOrder - bOrder;
    })
    .map((block) => block.id);
}

/**
 * Aplica el orden guardado a los bloques mediante la propiedad CSS `order`, añadiendo
 * al final los bloques nuevos que no estaban en la lista.
 * @param {HTMLElement} main
 * @param {object} page
 */
function applyOrder(main, page) {
  const blocks = Array.from(main.children).filter((block) => block.dataset.editorBlockId);
  if (!page?.order?.length) {
    blocks.forEach((block) => block.style.removeProperty('order'));
    main.classList.remove('hbg-reordered');
    return;
  }
  const ids = blocks.map((block) => block.dataset.editorBlockId);
  const ordered = page.order.filter((id) => ids.includes(id));
  ids.forEach((id) => {
    if (!ordered.includes(id)) ordered.push(id);
  });
  blocks.forEach((block) => {
    const index = ordered.indexOf(block.dataset.editorBlockId);
    block.style.order = String(index);
  });
  main.classList.add('hbg-reordered');
}


const SERIF_NON_LATIN = "'Noto Serif JP', 'Noto Serif SC', 'Noto Serif HK', 'Noto Serif'";
const SANS_NON_LATIN = "'Noto Sans JP', 'Noto Sans SC', 'Noto Sans HK', 'Noto Sans'";

/**
 * Añade respaldos para escrituras no latinas a una pila tipográfica si aún no
 * los incluye, para que japonés, chino, ruso y ucraniano se muestren bien.
 * @param {string} value Pila CSS `font-family`.
 * @param {'serif'|'sans'} kind Tipo de fuente.
 * @returns {string} Pila con respaldos no latinos.
 */
function withNonLatinFallbacks(value, kind) {
  const stack = String(value || '').trim();
  if (!stack) return stack;
  const marker = kind === 'serif' ? 'Noto Serif JP' : 'Noto Sans JP';
  if (stack.includes(marker)) return stack;
  const fallbacks = kind === 'serif' ? SERIF_NON_LATIN : SANS_NON_LATIN;
  // Inserta los respaldos antes del genérico final cuando exista.
  const generic = kind === 'serif' ? /,\s*serif\s*$/i : /,\s*sans-serif\s*$/i;
  if (generic.test(stack)) return stack.replace(generic, `, ${fallbacks}, ${kind === 'serif' ? 'serif' : 'sans-serif'}`);
  return `${stack}, ${fallbacks}`;
}
/**
 * Aplica la configuración global del editor al documento: variables CSS, fuentes
 * importadas y fondo de la página.
 * @param {object} settings
 */
export function applyEditorSettings(settings) {
  const root = document.documentElement;
  const body = document.body;
  const typography = settings.typography;
  const colors = settings.colors;
  const structure = settings.structure;

  root.style.setProperty('--paper', colors.paper);
  root.style.setProperty('--surface', colors.surface);
  root.style.setProperty('--ink', colors.ink);
  root.style.setProperty('--rose', colors.rose);
  root.style.setProperty('--line', colors.line);
  root.style.setProperty('--serif', withNonLatinFallbacks(typography.headingFont, 'serif'));
  root.style.setProperty('--sans', withNonLatinFallbacks(typography.bodyFont, 'sans'));
  root.style.setProperty('--heading-weight', String(typography.headingWeight));
  root.style.setProperty('--heading-tracking', `${typography.headingTracking}em`);
  root.style.setProperty('--content-width', `${structure.contentWidth}px`);
  root.style.setProperty('--page-gutter', `${structure.pagePadding}vw`);
  root.style.setProperty('--block-spacing', `${structure.blockSpacing}px`);
  root.style.setProperty('--shadow-soft', shadowValue(settings.shadows));
  root.style.fontSize = `${typography.baseSize}px`;

  const fontStyleId = 'hbg-imported-fonts';
  let fontStyle = document.getElementById(fontStyleId);
  if (!fontStyle) {
    fontStyle = document.createElement('style');
    fontStyle.id = fontStyleId;
    document.head.appendChild(fontStyle);
  }
  fontStyle.textContent = (typography.importedFonts || [])
    .map(
      (font) =>
        `@font-face{font-family:"${font.name.replace(/"/g, '')}";src:url("${font.dataUrl.replace(/"/g, '%22')}");font-display:swap;}`
    )
    .join('');

  const background = settings.background;
  body.style.backgroundImage = 'none';
  body.style.backgroundColor = colors.paper;
  body.style.backgroundSize = '';
  body.style.backgroundAttachment = '';
  body.style.backgroundPosition = '';
  body.style.backgroundRepeat = '';

  if (background.type === 'color') {
    body.style.backgroundColor = background.color;
  } else if (background.type === 'gradient') {
    body.style.backgroundImage = `linear-gradient(${background.gradient.angle}deg, ${background.gradient.from}, ${background.gradient.to})`;
  } else if (background.type === 'image' && background.image) {
    body.style.backgroundColor = colors.paper;
    body.style.backgroundImage = `url("${background.image.replace(/"/g, '%22')}")`;
    body.style.backgroundSize = 'cover';
    body.style.backgroundAttachment = 'fixed';
    body.style.backgroundPosition = 'center';
    body.style.backgroundRepeat = 'no-repeat';
  }
  body.dataset.hbgBackground = background.type;
}

/**
 * Sincroniza el estado guardado de una página con el DOM: bloques personalizados,
 * visibilidad, estilos, imágenes, textos, orden, selección y plantillas.
 * @param {object} store
 * @param {string} pathname
 * @param {string} lang
 */
export function applyPageToDom(store, pathname, lang) {
  const main = document.querySelector('main');
  if (!main) return;
  const page = store.pages[pathname];
  const selectedId = document.body.dataset.hbgSelected || main.querySelector(':scope > .hbg-selected')?.dataset.editorBlockId || null;

  main.querySelectorAll(':scope > [data-hbg-custom="true"]').forEach((node) => node.remove());
  ensureBaseBlockAttributes(main);

  if (page) {
    addCustomBlocks(main, page);
  }

  const blocks = Array.from(main.children).filter((block) => block.dataset.editorBlockId);
  const hidden = new Set(page?.hidden || []);
  blocks.forEach((block) => {
    const id = block.dataset.editorBlockId;
    block.dataset.hbgHidden = hidden.has(id) ? 'true' : 'false';
    setStyleProperties(block, page?.blockStyles?.[id]);
    const media = page?.media?.[id];
    if (media && typeof media === 'object') {
      block.querySelectorAll('img').forEach((image, index) => {
        if (typeof media[index] === 'string' && media[index]) image.src = media[index];
      });
    }
    if (block.dataset.hbgCustom !== 'true') {
      applyTextMap(block, page?.content?.[lang]?.[id], id);
    }
  });

  applyOrder(main, page);

  if (selectedId) {
    main
      .querySelector(`:scope > [data-editor-block-id="${CSS.escape(selectedId)}"]`)
      ?.classList.add('hbg-selected');
  }

  applyTemplate(getTemplateRoot('header'), store.header, lang);
  applyTemplate(getTemplateRoot('footer'), store.footer, lang);

  const body = document.body;
  body.classList.toggle(
    'hbg-has-page-edits',
    Boolean(
      page &&
        (page.order?.length ||
          page.hidden?.length ||
          page.customBlocks?.length ||
          Object.keys(page.blockStyles || {}).length)
    )
  );
}

/**
 * Captura el estado actual del DOM de la página y las plantillas en una copia del almacén.
 * @param {object} store
 * @param {string} pathname
 * @param {string} lang
 * @returns {object}
 */
export function capturePageFromDom(store, pathname, lang) {
  const next = structuredClone(store);
  if (!next.pages[pathname]) {
    next.pages[pathname] = {
      order: [],
      hidden: [],
      customBlocks: [],
      blockStyles: {},
      content: emptyContentByLang(),
    };
  }
  const page = next.pages[pathname];
  const main = document.querySelector('main');
  if (!main) return next;

  const blocks = Array.from(main.children).filter((block) => block.dataset.editorBlockId);
  const order = readBlockOrder();
  const hidden = blocks
    .filter((block) => block.dataset.hbgHidden === 'true')
    .map((block) => block.dataset.editorBlockId);

  const content = { ...(page.content?.[lang] || {}) };
  const media = { ...(page.media || {}) };
  const customBlocks = [];

  blocks.forEach((block) => {
    const id = block.dataset.editorBlockId;
    const images = Array.from(block.querySelectorAll('img')).map((image) => image.getAttribute('src') || '');
    if (images.length) media[id] = images;
    if (block.dataset.hbgCustom === 'true') {
      customBlocks.push({
        id,
        label: block.dataset.editorBlockLabel || 'Bloque',
        html: cleanBlockHtml(block),
      });
    } else {
      content[id] = collectTextMap(block, id);
    }
  });

  page.order = order;
  page.hidden = hidden;
  page.customBlocks = customBlocks;
  page.media = media;
  page.content = { ...page.content, [lang]: content };

  const header = getTemplateRoot('header');
  const footer = getTemplateRoot('footer');
  next.header.content = { ...next.header.content, [lang]: header ? collectTextMap(header, 'header') : {} };
  next.footer.content = { ...next.footer.content, [lang]: footer ? collectTextMap(footer, 'footer') : {} };

  return next;
}
