import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { isDarkTheme, subscribeTheme } from './theme.js';

// MapLibre 6 busca su worker junto al módulo principal. Al compilar con Vite
// el paquete queda dentro del bundle y esa ruta ya no existe, así que se le
// indica la URL del worker emitido como recurso estático (respeta la base de
// GitHub Pages).
if (typeof maplibregl.setWorkerUrl === 'function') {
  maplibregl.setWorkerUrl(maplibreWorkerUrl);
}

/* ------------------------------------------------------------------ */
/*  Estilo propio del mapa (teselas vectoriales OpenStreetMap)        */
/* ------------------------------------------------------------------ */

const TILE_SOURCE = 'https://tiles.openfreemap.org/planet';
const GLYPHS_URL = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';

const PALETTES = {
  light: {
    land: '#efe8de',
    water: '#b6cbc8',
    waterway: '#99b7b3',
    park: '#d9e1cd',
    wood: '#ccd8c1',
    grass: '#dde4d0',
    residential: '#ebe4da',
    commercial: '#eee1d6',
    industrial: '#e6dcd2',
    hospital: '#f0ded8',
    school: '#ece4d2',
    cemetery: '#dce1d0',
    pitch: '#d7dfc8',
    building: '#e1d6c9',
    buildingLine: '#d3c5b7',
    roadMinor: '#fbf8f2',
    roadMinorCasing: '#d8cbbf',
    roadMajor: '#f7ebde',
    roadMajorCasing: '#c5a896',
    roadHighway: '#f0d7c3',
    roadHighwayCasing: '#b18a72',
    roadPath: '#cdbbac',
    rail: '#c9b9ac',
    label: '#6f5b50',
    labelHalo: 'rgba(250, 247, 241, 0.92)',
    place: '#7f5142',
    waterLabel: '#537573',
    parkLabel: '#61724c',
  },
  dark: {
    land: '#1b1613',
    water: '#223b3a',
    waterway: '#2f4e4c',
    park: '#243022',
    wood: '#202b1f',
    grass: '#283324',
    residential: '#231d19',
    commercial: '#28201b',
    industrial: '#24201c',
    hospital: '#2c2220',
    school: '#29251f',
    cemetery: '#232c20',
    pitch: '#293322',
    building: '#2d2520',
    buildingLine: '#3a3029',
    roadMinor: '#382f28',
    roadMinorCasing: '#2a221d',
    roadMajor: '#463830',
    roadMajorCasing: '#2b211c',
    roadHighway: '#5a4234',
    roadHighwayCasing: '#2c221c',
    roadPath: '#4c3d33',
    rail: '#4a3d35',
    label: '#d3c5bc',
    labelHalo: 'rgba(20, 16, 14, 0.9)',
    place: '#d9a88f',
    waterLabel: '#8eb2ae',
    parkLabel: '#9bb08a',
  },
};

/**
 * Filtro de estilo de MapLibre que acepta únicamente geometrías de polígono.
 * @returns {Array} Expresión de filtro para capas vectoriales.
 */
function polygonFilter() {
  return ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false];
}

/**
 * Construye el estilo vectorial completo de MapLibre (fuente, capas, colores
 * y etiquetas) a partir de la paleta clara u oscura.
 * @param {boolean} [dark=false] Indica si se usa la paleta oscura.
 * @returns {Object} Estilo listo para pasarse a `maplibregl.Map`.
 */
function buildStyle(dark = false) {
  const c = dark ? PALETTES.dark : PALETTES.light;
  const roadClasses = ['secondary', 'tertiary', 'primary', 'trunk', 'motorway'];
  return {
    version: 8,
    sources: {
      openmaptiles: {
        type: 'vector',
        url: TILE_SOURCE,
      },
    },
    glyphs: GLYPHS_URL,
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: { 'background-color': c.land },
      },
      {
        id: 'landuse',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landuse',
        filter: [
          'match',
          ['get', 'class'],
          ['residential', 'commercial', 'industrial', 'hospital', 'school', 'university', 'college', 'cemetery', 'pitch', 'stadium', 'track'],
          true,
          false,
        ],
        paint: {
          'fill-color': [
            'match',
            ['get', 'class'],
            'residential',
            c.residential,
            'commercial',
            c.commercial,
            'industrial',
            c.industrial,
            'hospital',
            c.hospital,
            'school',
            c.school,
            'university',
            c.school,
            'college',
            c.school,
            'cemetery',
            c.cemetery,
            'pitch',
            c.pitch,
            'stadium',
            c.pitch,
            'track',
            c.pitch,
            c.residential,
          ],
          'fill-opacity': 0.9,
        },
      },
      {
        id: 'landcover_wood',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['match', ['get', 'class'], ['wood'], true, false],
        paint: { 'fill-color': c.wood, 'fill-opacity': 0.85 },
      },
      {
        id: 'landcover_grass',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'landcover',
        filter: ['match', ['get', 'class'], ['grass', 'farmland'], true, false],
        paint: { 'fill-color': c.grass, 'fill-opacity': 0.7 },
      },
      {
        id: 'park',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'park',
        filter: polygonFilter(),
        paint: { 'fill-color': c.park },
      },
      {
        id: 'water',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'water',
        filter: ['all', polygonFilter(), ['!=', ['get', 'brunnel'], 'tunnel']],
        paint: { 'fill-color': c.water, 'fill-antialias': true },
      },
      {
        id: 'waterway',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'waterway',
        filter: ['!=', ['get', 'brunnel'], 'tunnel'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': c.waterway,
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.5, 16, 2.2],
        },
      },
      {
        id: 'building',
        type: 'fill',
        source: 'openmaptiles',
        'source-layer': 'building',
        minzoom: 13,
        paint: {
          'fill-color': c.building,
          'fill-outline-color': c.buildingLine,
          'fill-opacity': dark ? 0.9 : 1,
        },
      },
      {
        id: 'road_path',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: [
          'match',
          ['get', 'class'],
          ['path', 'track', 'footway', 'cycleway', 'steps', 'bridleway', 'pedestrian'],
          true,
          false,
        ],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': c.roadPath,
          'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.4, 16, 1.4],
          'line-dasharray': [1.6, 1.4],
        },
      },
      {
        id: 'road_minor_casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['match', ['get', 'class'], ['minor', 'service'], true, false],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': c.roadMinorCasing,
          'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1.2, 14, 2.8, 16, 5.6, 18, 8],
        },
      },
      {
        id: 'road_minor',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['match', ['get', 'class'], ['minor', 'service'], true, false],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': c.roadMinor,
          'line-width': ['interpolate', ['linear'], ['zoom'], 12, 0.6, 14, 1.8, 16, 4, 18, 6],
        },
      },
      {
        id: 'road_major_casing',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['match', ['get', 'class'], roadClasses, true, false],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': [
            'match',
            ['get', 'class'],
            ['motorway', 'trunk'],
            c.roadHighwayCasing,
            c.roadMajorCasing,
          ],
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, 1.2, 13, 3, 16, 8, 18, 13],
        },
      },
      {
        id: 'road_major',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['match', ['get', 'class'], roadClasses, true, false],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': [
            'match',
            ['get', 'class'],
            ['motorway', 'trunk'],
            c.roadHighway,
            c.roadMajor,
          ],
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.5, 13, 1.8, 16, 5.8, 18, 10],
        },
      },
      {
        id: 'rail',
        type: 'line',
        source: 'openmaptiles',
        'source-layer': 'transportation',
        filter: ['==', ['get', 'class'], 'rail'],
        paint: {
          'line-color': c.rail,
          'line-width': 1.1,
          'line-dasharray': [3, 2],
        },
      },
      {
        id: 'road_label',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'transportation_name',
        minzoom: 13.5,
        filter: ['has', 'name'],
        layout: {
          'symbol-placement': 'line',
          'symbol-spacing': 300,
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 13.5, 10, 17, 12.5],
          'text-letter-spacing': 0.04,
          'text-max-angle': 30,
          'text-padding': 4,
        },
        paint: {
          'text-color': c.label,
          'text-halo-color': c.labelHalo,
          'text-halo-width': 1.5,
        },
      },
      {
        id: 'park_label',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'park',
        minzoom: 14.5,
        filter: ['has', 'name'],
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 11,
          'text-letter-spacing': 0.06,
          'text-max-width': 8,
        },
        paint: {
          'text-color': c.parkLabel,
          'text-halo-color': c.labelHalo,
          'text-halo-width': 1.5,
        },
      },
      {
        id: 'place_city',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        minzoom: 8,
        maxzoom: 13,
        filter: ['match', ['get', 'class'], ['city', 'town', 'village'], true, false],
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Bold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 8, 11, 13, 16],
          'text-letter-spacing': 0.08,
          'text-max-width': 8,
        },
        paint: {
          'text-color': c.place,
          'text-halo-color': c.labelHalo,
          'text-halo-width': 1.6,
        },
      },
      {
        id: 'place_quarter',
        type: 'symbol',
        source: 'openmaptiles',
        'source-layer': 'place',
        minzoom: 12.5,
        filter: ['match', ['get', 'class'], ['suburb', 'quarter', 'neighbourhood', 'hamlet'], true, false],
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Bold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 12.5, 10.5, 16, 13.5],
          'text-letter-spacing': 0.14,
          'text-transform': 'uppercase',
          'text-max-width': 8,
        },
        paint: {
          'text-color': c.place,
          'text-halo-color': c.labelHalo,
          'text-halo-width': 1.6,
        },
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
/*  Instancias activas                                                */
/* ------------------------------------------------------------------ */

const instances = new Set();
let themeHookInstalled = false;

/**
 * Suscribe una única vez los mapas activos al cambio de tema para que
 * actualicen su estilo al alternar entre claro y oscuro.
 */
function installThemeHook() {
  if (themeHookInstalled) return;
  themeHookInstalled = true;
  subscribeTheme(() => {
    const dark = isDarkTheme();
    instances.forEach((instance) => {
      if (!instance.map || !instance.frame.isConnected) return;
      try {
        instance.map.setStyle(buildStyle(dark), { diff: true });
      } catch (error) {
        // Si el estilo no se puede actualizar, se conserva el último válido.
      }
    });
  });
}

/**
 * Detecta si el dispositivo usa entrada táctil (sin hover y puntero grueso).
 * @returns {boolean} `true` si conviene asumir uso táctil.
 */
function prefersTouch() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: none), (pointer: coarse)').matches
  );
}

/**
 * Lee y valida la configuración JSON de `data-map-config` en el marco.
 * Normaliza coordenadas y zoom y descarta configuraciones sin coordenadas
 * numéricas válidas.
 * @param {HTMLElement} frame Marco que contiene el mapa.
 * @returns {Object|null} Configuración normalizada o `null` si no es válida.
 */
function readConfig(frame) {
  try {
    const config = JSON.parse(frame.dataset.mapConfig || '{}');
    if (!Number.isFinite(Number(config.lng)) || !Number.isFinite(Number(config.lat))) return null;
    config.lng = Number(config.lng);
    config.lat = Number(config.lat);
    config.zoom = Number.isFinite(Number(config.zoom)) ? Number(config.zoom) : 15;
    return config;
  } catch (error) {
    return null;
  }
}

/**
 * Libera todos los recursos de una instancia de mapa (observadores, listeners,
 * popup, marcador y mapa de MapLibre) y la quita del registro de instancias.
 * @param {Object} instance Instancia creada por `initMap`.
 */
function destroyInstance(instance) {
  if (!instance) return;
  if (instance.io) {
    instance.io.disconnect();
    instance.io = null;
  }
  if (instance.dropTimer) {
    window.clearTimeout(instance.dropTimer);
    instance.dropTimer = 0;
  }
  if (instance.observer) {
    instance.observer.disconnect();
    instance.observer = null;
  }
  document.removeEventListener('keydown', instance.onKeyDown);
  try {
    instance.popup?.remove();
  } catch (error) {
    /* nada que limpiar */
  }
  try {
    instance.marker?.remove();
  } catch (error) {
    /* nada que limpiar */
  }
  try {
    instance.map?.remove();
  } catch (error) {
    /* nada que limpiar */
  }
  if (instance.frame) {
    if (instance.frame.__hbgMap === instance) delete instance.frame.__hbgMap;
  }
  instances.delete(instance);
}

/**
 * Crea un elemento `<span>` con la clase CSS indicada.
 * @param {string} className Clase CSS del elemento.
 * @returns {HTMLSpanElement}
 */
function span(className) {
  const node = document.createElement('span');
  node.className = className;
  return node;
}

/**
 * Construye el botón del marcador con su foto, sombra y tallo, listo para
 * usarse como elemento de un `maplibregl.Marker`.
 * @param {Object} config Configuración del mapa.
 * @returns {HTMLButtonElement}
 */
function buildMarker(config) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'hbg-map-marker';
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-label', config.labels?.marker || config.markerAlt || '');
  button.title = config.labels?.marker || '';

  const shadow = span('hbg-map-marker__shadow');
  shadow.setAttribute('aria-hidden', 'true');

  const pin = span('hbg-map-marker__pin');
  const photo = span('hbg-map-marker__photo');
  const image = document.createElement('img');
  image.src = config.markerImage || '';
  image.alt = config.markerAlt || '';
  image.width = 72;
  image.height = 72;
  image.draggable = false;
  image.decoding = 'async';
  photo.appendChild(image);

  const stem = span('hbg-map-marker__stem');
  stem.setAttribute('aria-hidden', 'true');

  pin.append(photo, stem);
  button.append(shadow, pin);
  return button;
}

/**
 * Rellena el contenido de la tarjeta (antetítulo, título, dirección y
 * horario) a partir de la configuración del mapa.
 * @param {HTMLElement} cardEl Contenedor de la tarjeta.
 * @param {Object} config Configuración del mapa.
 */
function appendCardContent(cardEl, config) {
  const card = config.card || {};
  if (card.eyebrow) {
    const eyebrow = document.createElement('p');
    eyebrow.className = 'hbg-map-card__eyebrow';
    eyebrow.textContent = card.eyebrow;
    cardEl.appendChild(eyebrow);
  }
  if (card.title) {
    const title = document.createElement('p');
    title.className = 'hbg-map-card__title';
    title.textContent = card.title;
    cardEl.appendChild(title);
  }
  if (Array.isArray(card.address) && card.address.length) {
    const address = document.createElement('address');
    address.className = 'hbg-map-card__address';
    card.address.forEach((line, index) => {
      if (index > 0) address.appendChild(document.createElement('br'));
      address.appendChild(document.createTextNode(line));
    });
    cardEl.appendChild(address);
  }
  if (card.hours) {
    const hours = document.createElement('div');
    hours.className = 'hbg-map-card__hours';
    const label = document.createElement('span');
    label.className = 'hbg-map-card__hours-label';
    label.textContent = card.hoursLabel || '';
    const value = document.createElement('span');
    value.className = 'hbg-map-card__hours-value';
    value.textContent = card.hours;
    hours.append(label, value);
    cardEl.appendChild(hours);
  }
}

/**
 * Construye la tarjeta flotante con su botón de cierre y evita que los clics
 * dentro de ella se propaguen al mapa.
 * @param {Object} instance Instancia del mapa.
 * @param {Object} config Configuración del mapa.
 * @returns {HTMLDivElement}
 */
function buildCard(instance, config) {
  const cardEl = document.createElement('div');
  cardEl.className = 'hbg-map-card';
  cardEl.setAttribute('role', 'dialog');
  cardEl.setAttribute('aria-label', config.labels?.cardLabel || config.card?.title || config.markerAlt || '');
  cardEl.setAttribute('data-hbg-no-edit', '');
  appendCardContent(cardEl, config);

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'hbg-map-card__close';
  close.setAttribute('aria-label', config.labels?.close || 'Cerrar');
  close.innerHTML =
    '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  close.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    instance.closeCard();
    instance.markerEl?.focus({ preventScroll: true });
  });
  cardEl.appendChild(close);

  // Impide que los eventos de la tarjeta lleguen al mapa.
  const stop = (event) => event.stopPropagation();
  cardEl.addEventListener('click', stop);
  cardEl.addEventListener('pointerdown', stop);
  cardEl.addEventListener('dblclick', stop);
  return cardEl;
}

/**
 * Activa la animación de caída del marcador cuando el marco entra en el
 * viewport (o en el siguiente frame si no hay `IntersectionObserver`).
 * @param {Object} instance Instancia del mapa.
 */
function setupDrop(instance) {
  const { frame, markerEl } = instance;
  let started = false;
  // Lanza una sola vez la animación de caída y limpia observadores/temporizadores pendientes.
  const start = () => {
    if (started) return;
    started = true;
    markerEl.classList.add('is-dropping');
    if (instance.io) {
      instance.io.disconnect();
      instance.io = null;
    }
    if (instance.dropTimer) {
      window.clearTimeout(instance.dropTimer);
      instance.dropTimer = 0;
    }
  };

  if ('IntersectionObserver' in window) {
    instance.io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) start();
      },
      { threshold: 0.22 }
    );
    instance.io.observe(frame);
  } else {
    window.requestAnimationFrame(start);
  }
}

/**
 * Sincroniza el marcador, su imagen, el texto de ayuda y la tarjeta abierta
 * con una nueva configuración.
 * @param {Object} instance Instancia del mapa.
 * @param {Object} config Nueva configuración.
 */
function updateMarker(instance, config) {
  const { markerEl, hintEl } = instance;
  if (!markerEl) return;
  markerEl.setAttribute('aria-label', config.labels?.marker || config.markerAlt || '');
  markerEl.title = config.labels?.marker || '';
  const image = markerEl.querySelector('img');
  if (image) {
    if (config.markerImage && image.getAttribute('src') !== config.markerImage) {
      image.setAttribute('src', config.markerImage);
    }
    image.alt = config.markerAlt || '';
  }
  if (hintEl) hintEl.textContent = config.labels?.hint || '';
  if (instance.cardOpen && instance.popup && instance.map) {
    instance.popup.setDOMContent(buildCard(instance, config));
  }
}

const RIGHT_CARD_MIN_WIDTH = 720;

/**
 * Indica si el marco es lo bastante ancho para mostrar la tarjeta a la
 * derecha del marcador en lugar de encima.
 * @param {HTMLElement} frame Marco del mapa.
 * @returns {boolean}
 */
function rightCardEnabled(frame) {
  return frame.clientWidth >= RIGHT_CARD_MIN_WIDTH;
}

/**
 * Crea el popup de MapLibre adaptado al tamaño del marco: anclado a la
 * derecha en escritorio o con desplazamiento relativo en pantallas estrechas.
 * @param {Object} instance Instancia del mapa.
 * @returns {maplibregl.Popup}
 */
function buildPopup(instance) {
  const right = rightCardEnabled(instance.frame);
  return new maplibregl.Popup({
    closeButton: false,
    closeOnClick: false,
    closeOnMove: false,
    focusAfterOpen: false,
    maxWidth: '400px',
    className: 'hbg-map-popup',
    ...(right
      ? {
          // La tarjeta queda a la derecha del punto circular, con la punta
          // apuntando al centro de la foto y separada del anillo dorado.
          anchor: 'left',
          offset: [53, -52],
        }
      : {
          offset: {
            top: [0, 8],
            bottom: [0, -112],
            left: [12, 0],
            right: [-12, 0],
            center: [0, 0],
          },
        }),
  });
}

/**
 * Deja el marcador en su altura ideal según el diseño de la tarjeta: a la
 * derecha del punto en escritorio (punto centrado) y por encima del centro en
 * pantallas estrechas, para que la tarjeta inferior quepa dentro del mapa.
 */
function positionMarker(instance, { preserveX = false } = {}) {
  const { frame, map, config } = instance;
  if (!map || !frame) return;
  const width = frame.clientWidth;
  const height = frame.clientHeight;
  if (!width || !height) return;
  const point = map.project([config.lng, config.lat]);
  const right = rightCardEnabled(frame);
  const extraDown = right && height < 430 ? Math.round((430 - height) * 0.25) : 0;
  const targetX = preserveX ? point.x : width / 2;
  const targetY = right ? height / 2 + extraDown : height / 2 - Math.max(64, height * 0.12);
  const center = map.unproject([point.x + width / 2 - targetX, point.y + height / 2 - targetY]);
  map.jumpTo({ center });
}

/**
 * Inicializa el mapa de MapLibre dentro de un marco, crea el marcador y el
 * popup, y expone en `frame.__hbgMap` los métodos para actualizarlo y abrir o
 * cerrar la tarjeta. Si MapLibre falla, activa el modo de respaldo.
 * @param {HTMLElement} frame Marco donde se monta el mapa.
 * @param {Object} config Configuración del mapa.
 */
function initMap(frame, config) {
  installThemeHook();

  const instance = {
    frame,
    config,
    map: null,
    marker: null,
    popup: null,
    markerEl: null,
    hintEl: null,
    cardOpen: false,
    io: null,
    dropTimer: 0,
    observer: null,
    onKeyDown: null,
    layoutRight: rightCardEnabled(frame),
    // Actualiza la configuración, la accesibilidad del marco y el marcador, y recoloca el popup si está abierto.
    update(next) {
      instance.config = next;
      frame.setAttribute('aria-label', next.mapLabel || next.markerAlt || '');
      updateMarker(instance, next);
      if (instance.cardOpen) {
        instance.popup?.setLngLat([next.lng, next.lat]);
      }
    },
    // Abre la tarjeta del marcador creando el popup y registrando el cierre con Escape.
    openCard() {
      if (!instance.map || !instance.markerEl || instance.cardOpen) return;
      const current = instance.config;
      const cardEl = buildCard(instance, current);
      if (instance.popup) {
        try {
          instance.popup.remove();
        } catch (error) {
          /* sin tarjeta previa */
        }
      }
      instance.popup = buildPopup(instance);
      instance.popup
        .setLngLat([current.lng, current.lat])
        .setDOMContent(cardEl)
        .addTo(instance.map);
      instance.cardOpen = true;
      frame.classList.add('has-card-open');
      instance.markerEl.setAttribute('aria-expanded', 'true');
      instance.markerEl.classList.add('is-active');
      document.addEventListener('keydown', instance.onKeyDown);
    },
    // Cierra la tarjeta, elimina el popup y restaura el estado del marcador.
    closeCard() {
      if (!instance.cardOpen) return;
      instance.cardOpen = false;
      try {
        instance.popup?.remove();
      } catch (error) {
        /* ya estaba cerrado */
      }
      instance.popup = null;
      frame.classList.remove('has-card-open');
      instance.markerEl?.setAttribute('aria-expanded', 'false');
      instance.markerEl?.classList.remove('is-active');
      document.removeEventListener('keydown', instance.onKeyDown);
    },
    // Alterna la tarjeta entre abierta y cerrada.
    toggleCard() {
      if (instance.cardOpen) instance.closeCard();
      else instance.openCard();
    },
  };

  // Cierra la tarjeta al pulsar Escape y devuelve el foco al marcador.
  instance.onKeyDown = (event) => {
    if (event.key === 'Escape' && instance.cardOpen) {
      instance.closeCard();
      instance.markerEl?.focus({ preventScroll: true });
    }
  };

  frame.__hbgMap = instance;
  instances.add(instance);

  try {
    const map = new maplibregl.Map({
      container: frame,
      style: buildStyle(isDarkTheme()),
      center: [config.lng, config.lat],
      zoom: config.zoom,
      minZoom: 3,
      maxZoom: 18.5,
      maxPitch: 0,
      attributionControl: false,
      maplibreLogo: false,
      cooperativeGestures: !prefersTouch(),
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      renderWorldCopies: false,
      locale: {
        'CooperativeGesturesHandler.WindowsHelpText': config.labels?.hint || '',
        'CooperativeGesturesHandler.MacHelpText': config.labels?.hint || '',
        'CooperativeGesturesHandler.MobileHelpText': config.labels?.hint || '',
      },
    });
    instance.map = map;

    if (map.touchZoomRotate && typeof map.touchZoomRotate.disableRotation === 'function') {
      map.touchZoomRotate.disableRotation();
    }

    map.on('error', () => {
      // Los errores de carga de teselas se ignoran: el mapa conserva el fondo
      // del estilo mientras se reintenta en el siguiente movimiento.
    });

    const markerEl = buildMarker(config);
    instance.markerEl = markerEl;
    const marker = new maplibregl.Marker({ element: markerEl, anchor: 'bottom' })
      .setLngLat([config.lng, config.lat])
      .addTo(map);
    instance.marker = marker;

    markerEl.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      instance.toggleCard();
    });
    markerEl.addEventListener('pointerdown', (event) => event.stopPropagation());

    map.on('click', () => instance.closeCard());

    const hintEl = document.createElement('div');
    hintEl.className = 'hbg-map-hint';
    hintEl.setAttribute('aria-hidden', 'true');
    hintEl.textContent = config.labels?.hint || '';
    if (hintEl.textContent) {
      frame.appendChild(hintEl);
      instance.hintEl = hintEl;
    }

    map.once('load', () => positionMarker(instance));

    // Si el marco cambia de tamaño (por ejemplo al salir del editor), el mapa
    // se recalcula, se recoloca el marcador y la tarjeta mantiene su anclaje.
    if ('ResizeObserver' in window) {
      instance.observer = new ResizeObserver(() => {
        map.resize();
        const nextRight = rightCardEnabled(frame);
        if (nextRight !== instance.layoutRight) {
          instance.layoutRight = nextRight;
          positionMarker(instance, { preserveX: true });
          if (instance.cardOpen) {
            const current = instance.config;
            instance.popup?.remove();
            instance.popup = buildPopup(instance)
              .setLngLat([current.lng, current.lat])
              .setDOMContent(buildCard(instance, current))
              .addTo(map);
          }
        }
      });
      instance.observer.observe(frame);
    }

    setupDrop(instance);
  } catch (error) {
    frame.classList.add('is-fallback');
    if (!frame.querySelector('.hbg-map-fallback')) {
      const fallback = document.createElement('div');
      fallback.className = 'hbg-map-fallback';
      fallback.setAttribute('aria-hidden', 'true');
      frame.appendChild(fallback);
    }
  }
}

/**
 * Inicializa y actualiza todos los mapas de la página. Las instancias vivas se
 * reutilizan en los repintados (cambio de idioma, edición) y se destruyen
 * cuando su marco sale del DOM.
 */
export function enhanceMaps(root = document) {
  instances.forEach((instance) => {
    if (!instance.frame || !instance.frame.isConnected) destroyInstance(instance);
  });
  if (!root || typeof root.querySelectorAll !== 'function') return;
  root.querySelectorAll('[data-hbg-map]').forEach((frame) => {
    const config = readConfig(frame);
    if (!config) return;
    if (frame.__hbgMap) {
      frame.__hbgMap.update(config);
      return;
    }
    initMap(frame, config);
  });
}

/* ------------------------------------------------------------------ */
/*  Capa de aviso para mapas embebidos heredados (bloques personalizados) */
/* ------------------------------------------------------------------ */

/**
 * Mantiene el comportamiento de la capa `.map-shield` de los mapas antiguos
 * basados en iframe: bloquea la interacción salvo con Ctrl pulsado y vibra el
 * aviso si se intenta hacer zoom sin el atajo.
 */
export function installMapControls() {
  if (typeof window === 'undefined' || window.__hbgMapControls) return;
  window.__hbgMapControls = true;

  // Activa o desactiva la clase que indica que Ctrl está pulsado para desbloquear los mapas heredados.
  const setCtrl = (active) => {
    document.body.classList.toggle('hbg-map-ctrl', Boolean(active));
  };

  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Control' || event.ctrlKey) setCtrl(true);
    },
    true
  );

  window.addEventListener(
    'keyup',
    (event) => {
      if (event.key === 'Control' || !event.ctrlKey) setCtrl(false);
    },
    true
  );

  window.addEventListener('blur', () => setCtrl(false));

  document.addEventListener(
    'mousemove',
    (event) => {
      if (event.target instanceof Element && event.target.closest('.map-frame:not([data-hbg-map])')) {
        setCtrl(event.ctrlKey);
      } else if (!event.ctrlKey) {
        setCtrl(false);
      }
    },
    { passive: true }
  );

  document.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey) return;
      if (!(event.target instanceof Element)) return;
      const shield = event.target.closest('.map-shield');
      const frame = shield?.closest('.map-frame');
      if (!frame || frame.hasAttribute('data-hbg-map')) return;
      frame.classList.remove('is-hinting');
      // Fuerza el reinicio de la animación del aviso.
      void frame.offsetWidth;
      frame.classList.add('is-hinting');
      window.clearTimeout(frame.__hbgHintTimer);
      frame.__hbgHintTimer = window.setTimeout(() => frame.classList.remove('is-hinting'), 1400);
    },
    { passive: true }
  );
}
