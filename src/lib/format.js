import { localeForLang } from '../i18n/languages.js';

export const USD_TO_MXN = 17.5;

/**
 * Convierte el precio de una propiedad a dólares estadounidenses.
 * @param {object} property ficha con `price` y `currency`.
 * @returns {number|null} precio en USD o `null` si no hay precio.
 */
export function toUSD(property) {
  if (property.price == null) return null;
  return property.currency === 'USD'
    ? property.price
    : property.price / USD_TO_MXN;
}

/**
 * Formatea un número con separadores locales según el idioma.
 * @param {number} value cantidad a formatear.
 * @param {string} [lang] idioma activo.
 * @param {number} [maximumFractionDigits] máximo de decimales permitidos.
 */
export function formatNumber(value, lang = 'es', maximumFractionDigits = 0) {
  return new Intl.NumberFormat(localeForLang(lang), {
    maximumFractionDigits,
  }).format(value);
}

/** Redondea el monto para mostrar precios limpios (miles en cifras altas). */
function roundNice(amount) {
  if (amount >= 100000) return Math.round(amount / 1000) * 1000;
  return Math.round(amount);
}

/**
 * Calcula el texto de precio de una propiedad en la moneda solicitada.
 * @param {object} property ficha de la propiedad.
 * @param {'original'|'USD'|'MXN'} [displayCurrency] moneda de presentación.
 * @param {string} [lang] idioma para el formato numérico.
 * @returns {string|null} precio formateado o `null` si no hay precio.
 */
export function priceFor(property, displayCurrency = 'original', lang = 'es') {
  if (property.price == null) return null;

  let amount = property.price;
  let code = property.currency;

  if (displayCurrency !== 'original' && displayCurrency !== code) {
    const usd = toUSD(property);
    if (displayCurrency === 'USD') {
      amount = usd;
      code = 'USD';
    } else {
      amount = usd * USD_TO_MXN;
      code = 'MXN';
    }
  }

  return `$${formatNumber(roundNice(amount), lang)} ${code}`;
}

/**
 * Arma la línea de datos breves (recámaras, baños, huéspedes o superficie).
 * @param {object} property ficha de la propiedad.
 * @param {object} t diccionario de textos del idioma activo.
 * @param {string} [lang] idioma para el formato numérico.
 * @returns {string} datos separados por «·».
 */
export function factsFor(property, t, lang = 'es') {
  const parts = [];

  if (property.bedrooms > 0) {
    parts.push(`${formatNumber(property.bedrooms, lang)} ${t.property.bedsShort}`);
  }
  if (property.bathrooms > 0) {
    const baths = formatNumber(
      property.bathrooms,
      lang,
      Number.isInteger(property.bathrooms) ? 0 : 1
    );
    parts.push(`${baths} ${t.property.bathsShort}`);
  }

  if (property.category === 'rental' && property.guests) {
    parts.push(`${t.property.guests} ${formatNumber(property.guests, lang)}`);
  } else if (property.area) {
    parts.push(`${formatNumber(property.area, lang)} ${t.property.m2}`);
  }

  return parts.join(' · ');
}

/**
 * Formatea una fecha ISO como mes y año en el idioma activo.
 * @param {string} iso fecha en formato `AAAA-MM-DD`.
 * @param {string} [lang] idioma de salida.
 * @returns {string} fecha legible (por ejemplo «marzo de 2025»).
 */
export function formatDate(iso, lang = 'es') {
  return new Intl.DateTimeFormat(localeForLang(lang), {
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${iso}T12:00:00`));
}

/**
 * Devuelve la etiqueta traducida del estado de una propiedad
 * (nueva, disponible en renta o en venta).
 * @param {object} property ficha de la propiedad.
 * @param {object} t diccionario de textos del idioma activo.
 * @returns {string} etiqueta de estado.
 */
export function statusLabel(property, t) {
  if (property.badge === 'new') return t.property.new;
  if (property.category === 'rental') return t.property.available;
  return t.property.forSale;
}
