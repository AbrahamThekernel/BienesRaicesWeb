/**
 * Motor de vistas mínimo, sin dependencias.
 *
 * Permite describir la interfaz con funciones `h(tag, props, ...children)` y
 * aplicar los cambios al DOM de forma incremental. Al reutilizar los nodos
 * existentes se conservan el foco, la posición del cursor y el estado de los
 * controles, igual que haría React, pero con JavaScript puro.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

const ATTRIBUTE_NAMES = {
  className: 'class',
  htmlFor: 'for',
  strokeWidth: 'stroke-width',
  strokeLinecap: 'stroke-linecap',
  strokeLinejoin: 'stroke-linejoin',
  strokeDasharray: 'stroke-dasharray',
  strokeDashoffset: 'stroke-dashoffset',
  fillRule: 'fill-rule',
  clipRule: 'clip-rule',
  fetchPriority: 'fetchpriority',
  tabIndex: 'tabindex',
  readOnly: 'readonly',
  colSpan: 'colspan',
  rowSpan: 'rowspan',
  autoComplete: 'autocomplete',
  autoFocus: 'autofocus',
  spellCheck: 'spellcheck',
  maxLength: 'maxlength',
  minLength: 'minlength',
  inputMode: 'inputmode',
  contentEditable: 'contenteditable',
  viewBox: 'viewBox',
  preserveAspectRatio: 'preserveAspectRatio',
  gradientUnits: 'gradientUnits',
  patternUnits: 'patternUnits',
  clipPathUnits: 'clipPathUnits',
  markerWidth: 'markerWidth',
  markerHeight: 'markerHeight',
};

const PROPERTY_NAMES = new Set([
  'value',
  'checked',
  'selected',
  'disabled',
  'hidden',
  'required',
  'multiple',
  'draggable',
  'open',
  'muted',
  'autoplay',
  'loop',
  'controls',
  'playsInline',
]);

/** Comprueba si un valor es un nodo virtual con etiqueta (`type` de texto). */
function isVNode(value) {
  return Boolean(value) && typeof value === 'object' && typeof value.type === 'string';
}

/** Comprueba si un nodo virtual tiene una `key` definida para emparejarlo al parchear. */
function isKeyed(value) {
  return isVNode(value) && value.props.key !== undefined && value.props.key !== null;
}

/** Aplana arrays anidados de hijos y descarta valores nulos, `false` o `true`. */
function flatten(list, output = []) {
  list.forEach((item) => {
    if (item === null || item === undefined || item === false || item === true) return;
    if (Array.isArray(item)) {
      flatten(item, output);
      return;
    }
    output.push(typeof item === 'string' || typeof item === 'number' ? String(item) : item);
  });
  return output;
}

/**
 * Crea un nodo virtual.
 * @param {string} type etiqueta HTML (`div`, `section`, `svg`…)
 * @param {object|null} props atributos, propiedades, estilos y eventos `onClick`
 * @param {...any} children hijos (texto, números, arrays o nodos virtuales)
 */
export function h(type, props, ...children) {
  const normalized = props || {};
  return {
    type,
    props: normalized,
    children: flatten(children),
  };
}

/** Comprueba si dos nodos virtuales pueden reutilizarse en el mismo nodo del DOM. */
function compatible(oldVNode, newVNode) {
  if (typeof oldVNode === 'string' && typeof newVNode === 'string') return true;
  return isVNode(oldVNode) && isVNode(newVNode) && oldVNode.type === newVNode.type;
}

/** Comprueba si un nodo del DOM corresponde al tipo del nodo virtual indicado. */
function nodeMatchesVNode(node, vnode) {
  if (!node) return false;
  if (typeof vnode === 'string') return node.nodeType === 3;
  if (!isVNode(vnode) || node.nodeType !== 1) return false;
  if (node.namespaceURI === SVG_NS) {
    return (node.localName || node.tagName) === vnode.type;
  }
  return node.tagName.toLowerCase() === String(vnode.type).toLowerCase();
}

/** Comprueba que los hijos actuales del DOM coincidan con la lista anterior. */
function childrenMatchDom(parent, children) {
  if (!parent || parent.childNodes.length !== children.length) return false;
  return children.every((vnode, index) => nodeMatchesVNode(parent.childNodes[index], vnode));
}

/** Asigna o retira un escuchador de eventos evitando duplicados y recuerda el activo. */
function setEventListener(node, name, handler, previous, capture = false) {
  const key = `${name}${capture ? 'Capture' : ''}`;
  node.__hbgListeners = node.__hbgListeners || {};
  if (previous === handler) return;
  if (previous) node.removeEventListener(name, previous, capture);
  if (typeof handler === 'function') node.addEventListener(name, handler, capture);
  node.__hbgListeners[key] = handler;
}

const UNITLESS_STYLES = new Set([
  'opacity',
  'zIndex',
  'order',
  'flexGrow',
  'flexShrink',
  'lineHeight',
  'fontWeight',
  'zoom',
  'strokeWidth',
  'columnCount',
]);

/** Aplica cambios de `style` comparando el objeto anterior con el nuevo. */
function applyStyle(node, previous, next) {
  const before = previous && typeof previous === 'object' ? previous : {};
  const after = next && typeof next === 'object' ? next : {};
  Object.keys(before).forEach((property) => {
    if (!(property in after)) {
      if (property.startsWith('--')) node.style.removeProperty(property);
      else node.style[property] = '';
    }
  });
  Object.keys(after).forEach((property) => {
    const value = after[property];
    if (value === undefined || value === null) return;
    if (property.startsWith('--')) node.style.setProperty(property, String(value));
    else {
      node.style[property] =
        typeof value === 'number' && !UNITLESS_STYLES.has(property) ? `${value}px` : String(value);
    }
  });
}

/** Sincroniza las propiedades de formulario y estado (`value`, `checked`, `disabled`…). */
function applyValue(node, props, previous) {
  if (!props) return;
  if (
    'value' in props &&
    node.tagName &&
    ['INPUT', 'TEXTAREA', 'SELECT', 'OPTION'].includes(node.tagName)
  ) {
    const value = props.value === null || props.value === undefined ? '' : String(props.value);
    if (node.value !== value) node.value = value;
  }
  if ('checked' in props && node.tagName === 'INPUT') {
    const checked = Boolean(props.checked);
    if (node.checked !== checked) node.checked = checked;
  }
  if ('selected' in props && node.tagName === 'OPTION') {
    node.selected = Boolean(props.selected);
  }
  if ('disabled' in props) node.disabled = Boolean(props.disabled);
  if ('hidden' in props) node.hidden = Boolean(props.hidden);
  if ('required' in props) node.required = Boolean(props.required);
  if ('multiple' in props) node.multiple = Boolean(props.multiple);
  if ('open' in props && node.tagName === 'DETAILS') node.open = Boolean(props.open);
  if (props.autoFocus && previous === undefined) {
    window.requestAnimationFrame(() => {
      if (document.contains(node)) node.focus();
    });
  }
  if ('draggable' in props) node.draggable = Boolean(props.draggable);
}

/** Aplica diferencias de props al nodo: estilos, eventos, `ref` y atributos. */
function applyProps(node, previous, next, isSvg) {
  const before = previous || {};
  const after = next || {};

  Object.keys(before).forEach((key) => {
    if (key in after || key === 'key' || key === 'children') return;
    if (key === 'style') {
      applyStyle(node, before.style, null);
      return;
    }
    if (key.startsWith('on') && key.length > 2) {
      const event = key.slice(2).toLowerCase();
      setEventListener(node, event, null, before[key]);
      return;
    }
    if (key === 'ref') return;
    if (key === 'class' || key === 'className') {
      node.removeAttribute('class');
      return;
    }
    removeProp(node, key);
  });

  Object.keys(after).forEach((key) => {
    if (key === 'key' || key === 'children') return;
    if (before[key] === after[key]) return;

    if (key === 'style') {
      applyStyle(node, before.style, after.style);
      return;
    }
    if (key === 'ref') {
      if (typeof after[key] === 'function') after[key](node);
      return;
    }
    if (key.startsWith('on') && key.length > 2) {
      const name = key.slice(2);
      const capture = name.endsWith('Capture');
      const event = (capture ? name.slice(0, -7) : name).toLowerCase();
      setEventListener(node, event, after[key], before[key], capture);
      return;
    }
    setProp(node, key, after[key], isSvg);
  });
}

/** Retira del nodo una prop eliminada (propiedad booleana, `html`, `text` o atributo). */
function removeProp(node, key) {
  if (PROPERTY_NAMES.has(key)) {
    node[key] = false;
    if (key === 'value') node.value = '';
    return;
  }
  if (key === 'html') {
    node.innerHTML = '';
    return;
  }
  if (key === 'text') {
    node.textContent = '';
    return;
  }
  const attribute = ATTRIBUTE_NAMES[key] || key;
  node.removeAttribute(attribute);
}

/** Asigna una prop nueva al nodo, respetando booleanos, SVG y nombres de atributo. */
function setProp(node, key, value, isSvg) {
  if (PROPERTY_NAMES.has(key)) {
    if (key === 'value' || key === 'checked' || key === 'selected') return;
    node[key] = Boolean(value);
    return;
  }
  if (key === 'value' || key === 'checked' || key === 'selected') return;

  if (key === 'class' || key === 'className') {
    node.setAttribute('class', value == null ? '' : String(value));
    return;
  }
  if (key === 'html') {
    node.innerHTML = value == null ? '' : String(value);
    return;
  }
  if (key === 'text') {
    node.textContent = value == null ? '' : String(value);
    return;
  }
  if (value === false || value === null || value === undefined) {
    node.removeAttribute(ATTRIBUTE_NAMES[key] || key);
    return;
  }
  if (value === true) {
    node.setAttribute(ATTRIBUTE_NAMES[key] || key, '');
    return;
  }
  let attribute = ATTRIBUTE_NAMES[key];
  if (!attribute) {
    attribute = isSvg ? key : key.toLowerCase();
  }
  node.setAttribute(attribute, String(value));
}

/** Indica si el nodo virtual gestiona sus hijos mediante `html` o `text`. */
function hasManagedContent(props) {
  return props?.html !== undefined || props?.text !== undefined;
}

/** Crea un nodo del DOM (o SVG) a partir de un nodo virtual y sus hijos. */
function create(vnode, isSvg = false) {
  if (typeof vnode === 'string') return document.createTextNode(vnode);

  const svg = isSvg || vnode.type === 'svg';
  const node = svg
    ? document.createElementNS(SVG_NS, vnode.type)
    : document.createElement(vnode.type);

  node.__hbgVNode = vnode;
  node.__hbgSvg = svg;

  applyProps(node, null, vnode.props, svg);
  if (!hasManagedContent(vnode.props)) {
    vnode.children.forEach((child) => node.appendChild(create(child, svg)));
  }
  applyValue(node, vnode.props);

  return node;
}

/** Actualiza un nodo existente para que coincida con el nuevo nodo virtual. */
function patch(node, oldVNode, newVNode, isSvg) {
  if (typeof oldVNode === 'string' && typeof newVNode === 'string') {
    if (node.nodeValue !== newVNode) node.nodeValue = newVNode;
    node.__hbgVNode = newVNode;
    return node;
  }

  const svg = isSvg || newVNode.type === 'svg';
  const managed = hasManagedContent(newVNode.props);
  applyProps(node, oldVNode.props, newVNode.props, svg);
  // Los nodos con `html`/`text` gestionan sus propios hijos; no deben
  // borrarse al parchear (por ejemplo, los SVG de los iconos del editor).
  if (!managed) {
    patchChildren(node, oldVNode.children, newVNode.children, svg);
  }
  applyValue(node, newVNode.props, oldVNode.props);
  node.__hbgVNode = newVNode;
  node.__hbgSvg = svg;
  return node;
}

/** Empareja hijos antiguos y nuevos (respetando `key`) y actualiza el DOM del padre. */
function patchChildren(parent, oldChildren, newChildren, isSvg) {
  // El editor puede reemplazar `innerHTML` o añadir bloques fuera del árbol
  // virtual. Si el DOM ya no coincide con los hijos anteriores, se reconstruyen
  // los hijos en lugar de emparejar nodos por índice y romper el render.
  const aligned = childrenMatchDom(parent, oldChildren);
  const oldNodes = aligned ? Array.from(parent.childNodes) : [];
  const records = aligned
    ? oldChildren.map((vnode, index) => ({
        vnode,
        node: oldNodes[index],
        used: false,
        keyed: isKeyed(vnode),
      }))
    : [];

  const nextNodes = [];

  newChildren.forEach((vnode) => {
    let record = null;
    if (isKeyed(vnode)) {
      record = records.find(
        (item) => !item.used && item.keyed && item.vnode.props.key === vnode.props.key
      );
    } else {
      record = records.find((item) => !item.used && !item.keyed);
    }

    if (record && compatible(record.vnode, vnode)) {
      record.used = true;
      nextNodes.push(patch(record.node, record.vnode, vnode, isSvg));
    } else {
      nextNodes.push(create(vnode, isSvg));
    }
  });

  records.forEach((record) => {
    if (!record.used && record.node && record.node.parentNode === parent) {
      parent.removeChild(record.node);
    }
  });

  const keep = new Set(nextNodes);
  Array.from(parent.childNodes).forEach((child) => {
    if (!keep.has(child)) parent.removeChild(child);
  });

  nextNodes.forEach((node, index) => {
    const current = parent.childNodes[index];
    if (current !== node) parent.insertBefore(node, current || null);
  });
}

/**
 * Gestiona el contenido de un contenedor y aplica actualizaciones
 * incrementales al DOM.
 */
export function createMount(container) {
  let current = [];

  return {
    container,
    get children() {
      return current;
    },
    /** Parchea los hijos del contenedor con la nueva lista de nodos virtuales. */
    update(next) {
      const list = flatten(Array.isArray(next) ? next : [next]);
      patchChildren(container, current, list, false);
      current = list;
    },
    /** Vacía el contenido gestionado por el montaje. */
    clear() {
      this.update([]);
    },
  };
}

/** Crea un elemento suelto a partir de un nodo virtual. */
export function toNode(vnode) {
  return create(vnode);
}
