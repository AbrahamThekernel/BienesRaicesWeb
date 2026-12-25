/**
 * Idiomas disponibles en el sitio. `code` es la clave interna usada en los
 * diccionarios y en `localStorage`; `locale` alimenta a `Intl`; `htmlLang` se
 * aplica al atributo `lang` del documento; `label` es el código visible junto
 * a la flecha del selector y `name` el nombre nativo dentro del menú.
 */
export const LANGUAGES = [
  { code: 'es', label: 'ES', name: 'Español', locale: 'es-MX', htmlLang: 'es-MX' },
  { code: 'en', label: 'EN', name: 'English', locale: 'en-US', htmlLang: 'en' },
  { code: 'fr', label: 'FR', name: 'Français', locale: 'fr-FR', htmlLang: 'fr' },
  { code: 'ru', label: 'RU', name: 'Русский', locale: 'ru-RU', htmlLang: 'ru' },
  { code: 'uk', label: 'UK', name: 'Українська', locale: 'uk-UA', htmlLang: 'uk' },
  { code: 'ja', label: 'JA', name: '日本語', locale: 'ja-JP', htmlLang: 'ja' },
  { code: 'zh', label: 'ZH', name: '中文（普通话）', locale: 'zh-CN', htmlLang: 'zh-CN' },
  { code: 'yue', label: 'YUE', name: '中文（粵語）', locale: 'zh-HK', htmlLang: 'yue' },
  { code: 'de', label: 'DE', name: 'Deutsch', locale: 'de-DE', htmlLang: 'de' },
];

/** Idioma predeterminado cuando no hay preferencia guardada o es inválida. */
export const DEFAULT_LANG = 'es';

/** Lista ordenada de códigos internos de idioma. */
export const LANG_CODES = LANGUAGES.map((language) => language.code);

const LANG_BY_CODE = new Map(LANGUAGES.map((language) => [language.code, language]));

/**
 * Devuelve un código de idioma válido; si no está soportado usa el predeterminado.
 * @param {*} value Código recibido desde `localStorage` o una llamada externa.
 * @returns {string} Código interno de idioma soportado.
 */
export function normalizeLang(value) {
  return LANG_BY_CODE.has(value) ? value : DEFAULT_LANG;
}

/**
 * Obtiene la configuración completa de un idioma.
 * @param {string} code Código interno de idioma.
 * @returns {{code: string, label: string, name: string, locale: string, htmlLang: string}}
 */
export function languageFor(code) {
  return LANG_BY_CODE.get(code) || LANG_BY_CODE.get(DEFAULT_LANG);
}

/**
 * Devuelve la configuración regional de `Intl` para un idioma.
 * @param {string} code Código interno de idioma.
 * @returns {string} Etiqueta regional como `es-MX` o `ja-JP`.
 */
export function localeForLang(code) {
  return languageFor(code).locale;
}

/**
 * Devuelve el valor para el atributo `lang` del documento.
 * @param {string} code Código interno de idioma.
 * @returns {string} Código BCP 47 del idioma activo.
 */
export function htmlLangFor(code) {
  return languageFor(code).htmlLang;
}

/**
 * Crea un mapa de contenidos con una entrada vacía por cada idioma soportado.
 * @returns {Object<string, object>} Contenidos vacíos indexados por idioma.
 */
export function emptyContentByLang() {
  return Object.fromEntries(LANG_CODES.map((code) => [code, {}]));
}
