const ADDRESS_QUERY =
  'Diez de Sollano y Dávalos 19, Zona Centro, San Miguel de Allende, Guanajuato';

/** Coordenadas de la oficina en Diez de Sollano y Dávalos 19, Zona Centro. */
export const OFFICE_COORDS = {
  lng: -100.7429312,
  lat: 20.9131523,
  zoom: 16.15,
};

/**
 * Enlace externo para abrir la ruta en Google Maps («Cómo llegar»).
 * @param {string} query dirección o coordenadas a buscar.
 * @returns {string} URL de búsqueda de Google Maps.
 */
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
  coords: OFFICE_COORDS,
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
