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
  mapEmbed:
    'https://www.openstreetmap.org/export/embed.html?bbox=-100.7565%2C20.9055%2C-100.7335%2C20.9215&layer=mapnik&marker=20.9135%2C-100.7450',
  mapsLink:
    'https://www.google.com/maps/search/?api=1&query=Diez+de+Sollano+y+D%C3%A1valos+19%2C+San+Miguel+de+Allende%2C+Guanajuato',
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
