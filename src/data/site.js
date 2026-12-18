const ADDRESS_QUERY =
  'Diez de Sollano y Dávalos 19, Zona Centro, San Miguel de Allende, Guanajuato';

/**
 * URL de inserción de Google Maps (sin API key).
 * Se usa el embed público de Google Maps para mostrar la ubicación exacta.
 */
export function googleMapsEmbed(query, lang = 'es') {
  const params = new URLSearchParams({
    q: query,
    t: '',
    z: '16',
    ie: 'UTF8',
    iwloc: '',
    output: 'embed',
    hl: lang === 'en' ? 'en' : 'es',
  });
  return `https://maps.google.com/maps?${params.toString()}`;
}

export function googleMapsLink(query) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export const site = {
  name: 'HOMES by Guiomar',
  email: 'guiomar@homesbyguiomar.com',
  phones: [
    { label: '+1 (520) 250-8775', href: 'tel:+15202508775' },
    { label: '+52 415 152 5220', href: 'tel:+524151525220' },
  ],
  address: [
    'Diez de Sollano y Dávalos 19',
    'Zona Centro, 37700',
    'San Miguel de Allende, Gto.',
  ],
  instagram: 'https://www.instagram.com/homesbyguiomar/',
  addressQuery: ADDRESS_QUERY,
  mapEmbed: googleMapsEmbed(ADDRESS_QUERY),
  mapsLink: googleMapsLink(ADDRESS_QUERY),
};

export const navLinks = [
  { key: 'home', to: '/' },
  { key: 'properties', to: '/propiedades' },
  { key: 'journal', to: '/journal' },
  { key: 'about', to: '/conoceme' },
  { key: 'contact', to: '/contacto' },
];

export const propertyLinks = [
  { key: 'featured', to: '/propiedades' },
  { key: 'rentals', to: '/rentas' },
  { key: 'allHomes', to: '/todas-las-casas' },
];
