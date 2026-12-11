export const USD_TO_MXN = 17.5;

export function toUSD(property) {
  if (property.price == null) return null;
  return property.currency === 'USD'
    ? property.price
    : property.price / USD_TO_MXN;
}

export function formatNumber(value, lang = 'es', maximumFractionDigits = 0) {
  return new Intl.NumberFormat(lang === 'es' ? 'es-MX' : 'en-US', {
    maximumFractionDigits,
  }).format(value);
}

function roundNice(amount) {
  if (amount >= 100000) return Math.round(amount / 1000) * 1000;
  return Math.round(amount);
}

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

export function formatDate(iso, lang = 'es') {
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-MX' : 'en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${iso}T12:00:00`));
}

export function statusLabel(property, t) {
  if (property.badge === 'new') return t.property.new;
  if (property.category === 'rental') return t.property.available;
  return t.property.forSale;
}
