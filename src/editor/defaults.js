import { emptyContentByLang } from '../i18n/languages.js';

/** Clave de `localStorage` donde se persiste el estado del editor. */
export const STORAGE_KEY = 'hbg-page-editor-v1';

/** Tipografías disponibles con su valor CSS listo para usar. */
const SERIF_FALLBACKS = "'Noto Serif JP', 'Noto Serif SC', 'Noto Serif HK', 'Noto Serif', Georgia, 'Times New Roman', serif";
const SANS_FALLBACKS = "'Noto Sans JP', 'Noto Sans SC', 'Noto Sans HK', 'Noto Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

/** Respaldo tipográfico para idiomas con escrituras no latinas. */
export const NON_LATIN_SERIF_FALLBACKS = SERIF_FALLBACKS;
/** Respaldo tipográfico para idiomas con escrituras no latinas. */
export const NON_LATIN_SANS_FALLBACKS = SANS_FALLBACKS;

/** Tipografías disponibles con su valor CSS listo para usar. */
export const FONT_OPTIONS = [
  { label: 'Cormorant Garamond', value: `'Cormorant Garamond', ${SERIF_FALLBACKS}` },
  { label: 'Georgia', value: `Georgia, ${SERIF_FALLBACKS}` },
  { label: 'Times New Roman', value: `'Times New Roman', ${SERIF_FALLBACKS}` },
  { label: 'Inter', value: `'Inter', ${SANS_FALLBACKS}` },
  { label: 'Sistema', value: SANS_FALLBACKS },
  { label: 'Helvetica', value: `Helvetica, Arial, ${SANS_FALLBACKS}` },
];

/** Paletas de color predefinidas para la página. */
export const COLOR_PRESETS = [
  {
    name: 'Casa de campo',
    colors: { paper: '#faf7f1', surface: '#f1ece4', ink: '#3e302a', rose: '#7f5142', line: '#e2d9cf' },
  },
  {
    name: 'Tierra',
    colors: { paper: '#f6f0e8', surface: '#e9ddd0', ink: '#33251f', rose: '#9b4f36', line: '#d9c8b7' },
  },
  {
    name: 'Arena',
    colors: { paper: '#f7f2e8', surface: '#eee4d2', ink: '#39332a', rose: '#8a6a3d', line: '#dfd2bd' },
  },
  {
    name: 'Noche',
    colors: { paper: '#1f1b19', surface: '#2c2521', ink: '#f6efe6', rose: '#cf9b7e', line: '#4a3e37' },
  },
  {
    name: 'Jardín',
    colors: { paper: '#f4f5ef', surface: '#e6e9df', ink: '#28312a', rose: '#617158', line: '#d2d8c8' },
  },
  {
    name: 'Marfil',
    colors: { paper: '#fbfaf6', surface: '#f0ede5', ink: '#2e2b27', rose: '#8a6f5b', line: '#e1ddd5' },
  },
];

/** Sombras predefinidas para los bloques y la página. */
export const SHADOW_PRESETS = [
  { id: 'natural', label: 'Natural', x: 0, y: 16, blur: 48, spread: 0, color: 'rgba(62, 48, 42, 0.08)', inset: false },
  { id: 'deep', label: 'Profunda', x: 0, y: 24, blur: 70, spread: -8, color: 'rgba(30, 20, 15, 0.24)', inset: false },
  { id: 'sharp', label: 'Nítida', x: 0, y: 12, blur: 24, spread: -10, color: 'rgba(20, 15, 12, 0.32)', inset: false },
  { id: 'outlined', label: 'Contorno', x: 0, y: 0, blur: 0, spread: 1, color: 'rgba(62, 48, 42, 0.55)', inset: false },
  { id: 'crisp', label: 'Crisp', x: 0, y: 2, blur: 0, spread: 0, color: 'rgba(62, 48, 42, 0.16)', inset: false },
];

/** Formas decorativas disponibles para el fondo. */
export const SHAPE_TYPES = [
  { id: 'circle', label: 'Círculo' },
  { id: 'blob', label: 'Orgánica' },
  { id: 'arch', label: 'Arco' },
  { id: 'square', label: 'Cuadro' },
  { id: 'line', label: 'Línea' },
];

/** Configuración inicial de tipografía, colores, fondo, sombras y estructura. */
export const defaultSettings = {
  typography: {
    headingFont: FONT_OPTIONS[0].value,
    bodyFont: FONT_OPTIONS[3].value,
    baseSize: 16,
    headingWeight: 400,
    headingTracking: -0.02,
    importedFonts: [],
  },
  colors: {
    paper: '#faf7f1',
    surface: '#f1ece4',
    ink: '#3e302a',
    rose: '#7f5142',
    line: '#e2d9cf',
  },
  background: {
    type: 'none',
    color: '#faf7f1',
    image: '',
    gradient: { from: '#faf7f1', to: '#f1ece4', angle: 135 },
    shapes: [],
  },
  shadows: {
    preset: 'natural',
    x: 0,
    y: 16,
    blur: 48,
    spread: 0,
    color: 'rgba(62, 48, 42, 0.08)',
    inset: false,
  },
  structure: {
    contentWidth: 1480,
    pagePadding: 3.7,
    blockSpacing: 0,
  },
};

/**
 * Crea el estado vacío de una página con sus bloques, estilos y contenidos por idioma.
 * @returns {object}
 */
export function createPageState() {
  return {
    order: [],
    hidden: [],
    customBlocks: [],
    blockStyles: {},
    media: {},
    content: emptyContentByLang(),
  };
}

/**
 * Crea el estado vacío de una plantilla (cabecera o pie) con contenido por idioma y estilos.
 * @returns {object}
 */
export function createTemplateState() {
  return {
    content: emptyContentByLang(),
    styles: {},
  };
}

/**
 * Crea el almacén inicial del editor con la configuración por defecto y las plantillas base.
 * @returns {object}
 */
export function createDefaultStore() {
  return {
    version: 1,
    settings: structuredClone(defaultSettings),
    pages: {},
    header: createTemplateState(),
    footer: createTemplateState(),
  };
}

/**
 * Convierte un objeto de sombra en una cadena CSS válida para `box-shadow`.
 * @param {object} shadow
 * @returns {string}
 */
export function shadowValue(shadow) {
  return `${shadow.inset ? 'inset ' : ''}${shadow.x}px ${shadow.y}px ${shadow.blur}px ${shadow.spread}px ${shadow.color}`;
}
