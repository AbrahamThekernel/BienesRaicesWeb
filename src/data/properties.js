import { asset } from '../lib/asset';

/** Construye la ruta pública de la imagen de una propiedad a partir de su nombre. */
const img = (name) => asset(`/images/properties/${name}.webp`);

/**
 * Inventario de demostración inspirado en el sitio público de HOMES by Guiomar.
 * `price` se guarda en su moneda original; `source: 'ampi'` identifica el
 * inventario MLS simulado. Todas las fichas son navegables y filtrables.
 */
export const properties = [
  {
    id: 1,
    slug: 'casa-de-la-canal',
    name: 'Casa de la Canal',
    location: 'Centro',
    category: 'sale',
    source: 'own',
    type: 'casa',
    price: 3500000,
    currency: 'USD',
    bedrooms: 6,
    bathrooms: 9,
    area: 915,
    lot: 490,
    year: 1717,
    badge: 'sale',
    featured: true,
    order: 12,
    cover: img('casa-de-la-canal'),
    gallery: [
      img('casa-de-la-canal'),
      img('canal-g1'),
      img('canal-g2'),
      img('canal-g3'),
      img('canal-g4'),
      img('canal-g5'),
      img('gallery-1'),
      img('gallery-2'),
    ],
    tagline_es:
      'Una propiedad colonial de 1717 donde la historia, el lujo y la comodidad actual se encuentran.',
    tagline_en:
      'A 1717 colonial property where history, luxury and modern comfort meet.',
    description_es: [
      'Casa de la Canal es una residencia histórica construida en 1717, en el corazón del Centro Histórico de San Miguel de Allende. Conserva su esencia colonial gracias a un patio central con fuente, arcos originales y abundante vegetación.',
      'La casa principal ofrece cuatro recámaras y cuatro baños y medio, una sala estilo biblioteca con tapanco y chimenea, además de una cocina tradicional mexicana con mosaicos y muros de piedra original expuesta. Los techos con motivos de estrellas, azulejos pintados a mano y muebles antiguos realzan su carácter.',
      'La propiedad cuenta con una amplia terraza con jacuzzi, asientos integrados y área de asador. Una casa de huéspedes de estilo morisco y una casita contemporánea del arquitecto Mauricio Alonso completan una propiedad excepcional, ideal como residencia privada, alojamiento de corta estancia o inversión de alto nivel.',
    ],
    description_en: [
      'Casa de la Canal is a historic residence built in 1717 in the heart of San Miguel de Allende’s Historic Center. A central fountain courtyard, original arches and abundant greenery preserve its colonial soul.',
      'The main house offers four bedrooms and four and a half baths, a library-style sitting room with a loft and fireplace, and a traditional Mexican kitchen with mosaics and exposed stone walls. Star-painted ceilings, hand-painted tiles and antique furniture add to its character.',
      'A generous rooftop terrace with a jacuzzi, built-in seating and a grill area completes the picture. A Moorish-style guest house and a contemporary casita by architect Mauricio Alonso make this an exceptional private residence, short-stay retreat or high-level investment.',
    ],
    features: [
      'historic',
      'patio',
      'fountain',
      'fireplace',
      'terrace',
      'jacuzzi',
      'guesthouse',
      'elevator',
    ],
    neighborhoodNote_es:
      'El corazón histórico de San Miguel: calles empedradas, cantera, galerías y la Parroquia a unos pasos.',
    neighborhoodNote_en:
      'San Miguel’s historic heart: cobblestone streets, pink stone, galleries and the Parroquia just steps away.',
  },
  {
    id: 2,
    slug: 'casa-quetzal',
    name: 'Casa Quetzal',
    location: 'Centro',
    category: 'sale',
    source: 'own',
    type: 'casa',
    price: 1700000,
    currency: 'USD',
    bedrooms: 9,
    bathrooms: 10,
    area: 530,
    year: 1950,
    badge: 'sale',
    featured: true,
    order: 11,
    cover: img('casa-quetzal'),
    gallery: [
      img('casa-quetzal'),
      img('gallery-1'),
      img('gallery-2'),
      img('gallery-3'),
      img('gallery-4'),
    ],
    tagline_es:
      'Nueve recámaras, patios de cantera y una terraza para mirar la ciudad.',
    tagline_en:
      'Nine bedrooms, quarry-stone patios and a terrace for watching the city.',
    description_es: [
      'En el corazón del Centro, Casa Quetzal despliega patios, pasillos de cantera y terrazas que atrapan la luz de la tarde. Una casa de nueve recámaras pensada para recibir.',
      'Sus espacios generosos permiten vivirla como residencia privada o como una casa de huéspedes con alma. A unos pasos de la Parroquia, combina privacidad, historia y la vida de la ciudad.',
    ],
    description_en: [
      'In the heart of Centro, Casa Quetzal unfolds through courtyards, stone corridors and terraces that catch the afternoon light. Nine bedrooms make it a house designed for gathering.',
      'Generous spaces allow it to live as a private residence or a guest house with soul. Steps from the Parroquia, it combines privacy, history and the rhythm of the city.',
    ],
    features: ['patio', 'terrace', 'fountain', 'historic', 'guesthouse', 'furnished'],
    neighborhoodNote_es:
      'Centro es la ciudad dentro de la ciudad: la Parroquia, el Jardín Principal y las mejores mesas a pie.',
    neighborhoodNote_en:
      'Centro is the city within the city: the Parroquia, the main garden and the best tables on foot.',
  },
  {
    id: 3,
    slug: 'casa-sonada',
    name: 'Casa Soñada',
    location: 'Zirandaro',
    category: 'sale',
    source: 'own',
    type: 'casa',
    price: 11500000,
    currency: 'MXN',
    bedrooms: 4,
    bathrooms: 7,
    area: 480,
    lot: 780,
    year: 2018,
    badge: 'sale',
    featured: true,
    order: 10,
    cover: img('casa-sonada'),
    gallery: [
      img('casa-sonada'),
      img('gallery-5'),
      img('gallery-6'),
      img('gallery-7'),
      img('gallery-8'),
    ],
    tagline_es:
      'Un refugio de 480 m² entre jardines, en el tranquilo Zirandaro.',
    tagline_en:
      'A 480 m² retreat among gardens in peaceful Zirandaro.',
    description_es: [
      'Una casa de cuatro recámaras en Zirandaro, donde el campo y la ciudad se encuentran. Espacios amplios, materiales cálidos y jardines que invitan a quedarse.',
      'Sus 480 m² se organizan alrededor de patios y terrazas, con interiores luminosos y una sensación de refugio que solo da la vida fuera del bullicio.',
    ],
    description_en: [
      'A four-bedroom home in Zirandaro, where the countryside and the city meet. Generous spaces, warm materials and gardens that invite you to stay.',
      'Its 480 m² unfold around patios and terraces, with light-filled interiors and the sense of retreat that only life outside the bustle can offer.',
    ],
    features: ['garden', 'terrace', 'fireplace', 'parking', 'furnished'],
    neighborhoodNote_es:
      'Zirandaro vive entre jardines y calles tranquilas, a minutos del Centro y cerca de todo lo esencial.',
    neighborhoodNote_en:
      'Zirandaro lives among gardens and quiet streets, minutes from Centro and close to everything essential.',
  },
  {
    id: 4,
    slug: 'las-begonas',
    name: 'Las Begoñas',
    location: 'Las Begoñas',
    category: 'sale',
    source: 'own',
    type: 'casa',
    price: 6500000,
    currency: 'MXN',
    bedrooms: 3,
    bathrooms: 6,
    area: 288,
    badge: 'sale',
    featured: true,
    order: 9,
    cover: img('las-begonas'),
    gallery: [img('las-begonas'), img('gallery-2'), img('gallery-3'), img('gallery-6')],
    tagline_es:
      'Una casa de tres recámaras con terraza y jardín en Las Begoñas.',
    tagline_en:
      'A three-bedroom home with terrace and garden in Las Begoñas.',
    description_es: [
      'Una casa de tres recámaras en la colonia Las Begoñas, con 288 m² de espacios cuidados y una terraza para las tardes largas.',
      'Los interiores combinan materiales nobles y luz natural; el jardín y la privacidad hacen de esta casa una base tranquila para vivir San Miguel.',
    ],
    description_en: [
      'A three-bedroom home in Las Begoñas, with 288 m² of considered spaces and a terrace made for long afternoons.',
      'Interiors mix natural materials and daylight; the garden and privacy make this a calm base for living in San Miguel.',
    ],
    features: ['terrace', 'garden', 'parking', 'fireplace'],
    neighborhoodNote_es:
      'Las Begoñas es una colonia residencial tranquila, bien conectada y a pocos minutos del Centro.',
    neighborhoodNote_en:
      'Las Begoñas is a quiet residential neighborhood, well connected and minutes from Centro.',
  },
  {
    id: 5,
    slug: 'lote-reserva-marroquin-abajo',
    name: 'Lote en La Reserva Marroquín Abajo',
    location: 'La Reserva Marroquín Abajo',
    category: 'sale',
    source: 'own',
    type: 'terreno',
    price: 4155000,
    currency: 'MXN',
    bedrooms: 0,
    bathrooms: 0,
    area: 1200,
    lot: 1200,
    badge: 'sale',
    featured: true,
    order: 8,
    cover: img('lote-reserva-marroquin-abajo'),
    gallery: [
      img('lote-reserva-marroquin-abajo'),
      img('gallery-8'),
      img('gallery-5'),
      img('gallery-7'),
    ],
    tagline_es:
      'Un lote rodeado de paisaje y a minutos del Centro, listo para imaginar.',
    tagline_en:
      'A lot surrounded by landscape, minutes from Centro and ready to imagine.',
    description_es: [
      'Un lote en la Reserva Marroquín Abajo, rodeado de paisaje y a minutos del Centro. Una oportunidad para construir la casa que imaginas.',
      'La topografía y las vistas abiertas permiten proyectar una residencia íntima, con jardín y terraza, sin renunciar a la cercanía de la ciudad.',
    ],
    description_en: [
      'A lot in Reserva Marroquín Abajo, surrounded by landscape and minutes from Centro. An opportunity to build the house you imagine.',
      'The topography and open views allow for an intimate residence with garden and terrace, without giving up the closeness of the city.',
    ],
    features: ['views', 'security', 'services'],
    neighborhoodNote_es:
      'La Reserva Marroquín Abajo combina campo, privacidad y acceso rápido a San Miguel.',
    neighborhoodNote_en:
      'Reserva Marroquín Abajo combines countryside, privacy and quick access to San Miguel.',
  },
  {
    id: 6,
    slug: 'lote-granada-hoyo-13',
    name: 'Lote Granada en Hoyo 13',
    location: 'Malanquín Golf Club',
    category: 'sale',
    source: 'own',
    type: 'terreno',
    price: 170000,
    currency: 'USD',
    bedrooms: 0,
    bathrooms: 0,
    area: 400,
    lot: 400,
    badge: 'sale',
    featured: true,
    order: 7,
    cover: img('lote-granada-hoyo-13'),
    gallery: [
      img('lote-granada-hoyo-13'),
      img('gallery-5'),
      img('gallery-8'),
      img('gallery-6'),
    ],
    tagline_es:
      'Un lote de 400 m² frente al campo, dentro de Malanquín Golf Club.',
    tagline_en:
      'A 400 m² lot facing the course inside Malanquín Golf Club.',
    description_es: [
      'Lote de 400 m² en el Malanquín Golf Club, con vista al campo y acceso a los servicios de la zona.',
      'Una base privilegiada para una casa de campo o una residencia de descanso, con seguridad y naturaleza a la puerta.',
    ],
    description_en: [
      'A 400 m² lot in Malanquín Golf Club, overlooking the course and with access to the area’s services.',
      'A privileged base for a country home or a weekend residence, with security and nature at the door.',
    ],
    features: ['golf', 'views', 'security', 'services'],
    neighborhoodNote_es:
      'Malanquín Golf Club es sinónimo de campo, aire abierto y una vida más pausada.',
    neighborhoodNote_en:
      'Malanquín Golf Club means countryside, open air and a slower pace of life.',
  },
  {
    id: 7,
    slug: 'la-golondrina',
    name: 'La Golondrina',
    location: 'La Golondrina',
    category: 'sale',
    source: 'own',
    type: 'casa',
    price: 1900000,
    currency: 'MXN',
    bedrooms: 2,
    bathrooms: 2,
    area: 187,
    badge: 'sale',
    featured: true,
    order: 6,
    cover: img('la-golondrina'),
    gallery: [img('la-golondrina'), img('gallery-3'), img('gallery-4'), img('gallery-7')],
    tagline_es:
      'Una casa compacta y luminosa, con espacios que fluyen al exterior.',
    tagline_en:
      'A compact, light-filled home with spaces that flow outdoors.',
    description_es: [
      'Una casa compacta y luminosa en La Golondrina, con 187 m², dos baños y espacios que fluyen hacia el exterior.',
      'Ideal para una vida sencilla y bien vivida: pocos metros, mucha luz y todo lo necesario a la mano.',
    ],
    description_en: [
      'A compact, light-filled home in La Golondrina, with 187 m², two baths and spaces that flow outdoors.',
      'Ideal for a simple, well-lived life: few square meters, plenty of light and everything within reach.',
    ],
    features: ['patio', 'terrace', 'parking'],
    neighborhoodNote_es:
      'La Golondrina es una zona tranquila y práctica, con la ciudad cerca y el ruido lejos.',
    neighborhoodNote_en:
      'La Golondrina is a quiet, practical area, with the city close and the noise far.',
  },
  {
    id: 8,
    slug: 'los-remedios-norte-302',
    name: 'Los Remedios Norte 302',
    location: 'Finca Los Remedios',
    category: 'sale',
    source: 'own',
    type: 'casa',
    price: 8258160,
    currency: 'MXN',
    bedrooms: 3,
    bathrooms: 3.5,
    area: 564,
    badge: 'sale',
    featured: true,
    order: 5,
    cover: img('los-remedios-norte-302'),
    gallery: [
      img('los-remedios-norte-302'),
      img('gallery-6'),
      img('gallery-7'),
      img('gallery-8'),
    ],
    tagline_es:
      'Una residencia de 564 m² en Finca Los Remedios, con luz y amplitud.',
    tagline_en:
      'A 564 m² residence in Finca Los Remedios, full of light and space.',
    description_es: [
      'Una residencia de 564 m² en Finca Los Remedios, con interiores amplios, luz natural y acabados cuidados.',
      'Su distribución permite vivir con calma, recibir y disfrutar del entorno residencial, con la ciudad a pocos minutos.',
    ],
    description_en: [
      'A 564 m² residence in Finca Los Remedios, with generous interiors, natural light and considered finishes.',
      'Its layout invites calm living and easy entertaining, with the city just minutes away.',
    ],
    features: ['garden', 'terrace', 'parking', 'security'],
    neighborhoodNote_es:
      'Finca Los Remedios es un entorno residencial de calles tranquilas y espacios abiertos.',
    neighborhoodNote_en:
      'Finca Los Remedios is a residential setting of quiet streets and open spaces.',
  },
  {
    id: 9,
    slug: 'los-remedios-norte-307',
    name: 'Los Remedios Norte 307',
    location: 'Finca Los Remedios',
    category: 'sale',
    source: 'own',
    type: 'casa',
    price: 7448590,
    currency: 'MXN',
    bedrooms: 3,
    bathrooms: 3.5,
    area: 564,
    badge: 'sale',
    featured: true,
    order: 4,
    cover: img('los-remedios-norte-307'),
    gallery: [
      img('los-remedios-norte-307'),
      img('gallery-5'),
      img('gallery-6'),
      img('gallery-8'),
    ],
    tagline_es:
      'Amplitud, privacidad y un jardín por descubrir en Los Remedios.',
    tagline_en:
      'Space, privacy and a garden to discover in Los Remedios.',
    description_es: [
      'Una casa de 564 m² dentro de Finca Los Remedios, pensada para una vida cómoda y sin prisa.',
      'Los espacios comunes se abren al jardín y la terraza, mientras las recámaras mantienen la calma y la privacidad.',
    ],
    description_en: [
      'A 564 m² home within Finca Los Remedios, designed for a comfortable, unhurried life.',
      'Living spaces open to the garden and terrace, while the bedrooms keep their calm and privacy.',
    ],
    features: ['garden', 'terrace', 'parking', 'security'],
    neighborhoodNote_es:
      'Finca Los Remedios ofrece la serenidad de un barrio jardín a poca distancia del Centro.',
    neighborhoodNote_en:
      'Finca Los Remedios offers the serenity of a garden neighborhood a short drive from Centro.',
  },
  {
    id: 10,
    slug: 'los-remedios-tempranillo-402',
    name: 'Los Remedios Tempranillo 402',
    location: 'Finca Los Remedios',
    category: 'sale',
    source: 'own',
    type: 'casa',
    price: 7702500,
    currency: 'MXN',
    bedrooms: 3,
    bathrooms: 3.5,
    area: 564,
    badge: 'sale',
    featured: true,
    order: 3,
    cover: img('los-remedios-tempranillo-402'),
    gallery: [
      img('los-remedios-tempranillo-402'),
      img('gallery-2'),
      img('gallery-3'),
      img('gallery-7'),
    ],
    tagline_es:
      'Una casa luminosa en Tempranillo, con jardín y acabados serenos.',
    tagline_en:
      'A luminous home in Tempranillo, with garden and serene finishes.',
    description_es: [
      'Una casa de 564 m² en Finca Los Remedios, con una distribución clara y espacios que respiran.',
      'La terraza y el jardín extienden la vida interior hacia afuera; los materiales cálidos dan unidad a cada habitación.',
    ],
    description_en: [
      'A 564 m² home in Finca Los Remedios, with a clear layout and spaces that breathe.',
      'The terrace and garden extend life outdoors; warm materials bring each room together.',
    ],
    features: ['garden', 'terrace', 'parking', 'security'],
    neighborhoodNote_es:
      'Tempranillo forma parte de Finca Los Remedios, una zona residencial rodeada de vegetación.',
    neighborhoodNote_en:
      'Tempranillo is part of Finca Los Remedios, a residential area surrounded by greenery.',
  },
  {
    id: 11,
    slug: 'los-remedios-tempranillo-407',
    name: 'Los Remedios Tempranillo 407',
    location: 'Finca Los Remedios',
    category: 'sale',
    source: 'own',
    type: 'casa',
    price: 7880050,
    currency: 'MXN',
    bedrooms: 3,
    bathrooms: 3.5,
    area: 564,
    badge: 'sale',
    featured: true,
    order: 2,
    cover: img('los-remedios-tempranillo-407'),
    gallery: [
      img('los-remedios-tempranillo-407'),
      img('gallery-4'),
      img('gallery-5'),
      img('gallery-8'),
    ],
    tagline_es:
      'Un hogar de proporciones generosas y luz de tarde en Los Remedios.',
    tagline_en:
      'A home of generous proportions and afternoon light in Los Remedios.',
    description_es: [
      'Una residencia de 564 m² en Finca Los Remedios, con interiores amplios y una terraza para el final del día.',
      'La casa equilibra áreas sociales y descanso, con acabados nobles y un jardín que acompaña la vida diaria.',
    ],
    description_en: [
      'A 564 m² residence in Finca Los Remedios, with generous interiors and a terrace for the end of the day.',
      'The house balances living and resting spaces, with natural finishes and a garden that accompanies daily life.',
    ],
    features: ['garden', 'terrace', 'parking', 'security'],
    neighborhoodNote_es:
      'Finca Los Remedios está pensada para caminar, respirar y vivir lejos del ruido.',
    neighborhoodNote_en:
      'Finca Los Remedios is made for walking, breathing and living away from noise.',
  },
  {
    id: 12,
    slug: 'laja-country-lot-5',
    name: 'Laja Country Lot 5',
    location: 'Country',
    category: 'sale',
    source: 'own',
    type: 'terreno',
    price: 160000,
    currency: 'USD',
    bedrooms: 0,
    bathrooms: 0,
    area: 2000,
    lot: 2000,
    badge: 'new',
    featured: true,
    order: 1,
    cover: img('laja-country-lot-5'),
    gallery: [img('laja-country-lot-5'), img('gallery-8'), img('gallery-6'), img('gallery-7')],
    tagline_es:
      'Dos mil metros de campo abierto y vistas limpias a minutos de la ciudad.',
    tagline_en:
      'Two thousand square meters of open country and clear views, minutes from town.',
    description_es: [
      'Un lote de 2,000 m² en Laja Country, con vistas abiertas y la tranquilidad del campo a minutos de San Miguel.',
      'Una oportunidad para una casa de campo, un jardín extenso o un proyecto que respire amplitud.',
    ],
    description_en: [
      'A 2,000 m² lot in Laja Country, with open views and countryside calm minutes from San Miguel.',
      'An opportunity for a country home, an extensive garden or a project with room to breathe.',
    ],
    features: ['views', 'security', 'services'],
    neighborhoodNote_es:
      'Laja Country es campo abierto, horizonte y la ciudad a un corto trayecto.',
    neighborhoodNote_en:
      'Laja Country is open land and horizon, with the city a short drive away.',
  },

  /* ——— Rentas ——— */
  {
    id: 13,
    slug: 'casa-barranca',
    name: 'Casa Barranca',
    location: 'Centro Histórico',
    category: 'rental',
    source: 'own',
    type: 'casa',
    price: null,
    currency: 'MXN',
    bedrooms: 4,
    bathrooms: 4,
    guests: 6,
    shortStay: false,
    badge: 'available',
    featured: false,
    order: 5,
    cover: img('casa-barranca'),
    gallery: [img('casa-barranca'), img('gallery-1'), img('gallery-2'), img('gallery-3')],
    tagline_es:
      'Una casa de cuatro recámaras para vivir el Centro sin prisa.',
    tagline_en:
      'A four-bedroom home for living Centro at an unhurried pace.',
    description_es: [
      'Casa Barranca ofrece cuatro recámaras y cuatro baños en el Centro Histórico, con espacios cómodos y una ubicación que lo pone todo a pie.',
      'Una base serena para una estancia larga o una temporada en la ciudad, con la vida de San Miguel a la puerta.',
    ],
    description_en: [
      'Casa Barranca offers four bedrooms and four baths in the Historic Center, with comfortable spaces and a location that puts everything within walking distance.',
      'A serene base for a long stay or a season in town, with San Miguel’s life at the door.',
    ],
    features: ['furnished', 'patio', 'terrace'],
    neighborhoodNote_es:
      'El Centro Histórico lo tiene todo a pie: la Parroquia, cafés, galerías y el Jardín Principal.',
    neighborhoodNote_en:
      'The Historic Center puts everything on foot: the Parroquia, cafés, galleries and the main garden.',
  },
  {
    id: 14,
    slug: 'casa-balcones',
    name: 'Casa Balcones',
    location: 'Balcones',
    category: 'rental',
    source: 'own',
    type: 'casa',
    price: 4680,
    currency: 'USD',
    bedrooms: 4,
    bathrooms: 4,
    guests: 8,
    shortStay: true,
    badge: 'available',
    featured: false,
    order: 4,
    cover: img('casa-balcones'),
    gallery: [img('casa-balcones'), img('gallery-4'), img('gallery-5'), img('gallery-6')],
    tagline_es:
      'Cuatro recámaras, balcones y espacio para ocho en Balcones.',
    tagline_en:
      'Four bedrooms, balconies and room for eight in Balcones.',
    description_es: [
      'Casa Balcones es una casa amplia para hasta ocho huéspedes, con cuatro recámaras, balcones y espacios pensados para compartir.',
      'Ideal para una estancia corta en grupo, con la ciudad y sus rincones a pocos minutos.',
    ],
    description_en: [
      'Casa Balcones is a generous home for up to eight guests, with four bedrooms, balconies and spaces made for gathering.',
      'Ideal for a short group stay, with the city and its corners just minutes away.',
    ],
    features: ['furnished', 'terrace', 'parking'],
    neighborhoodNote_es:
      'Balcones es una colonia tranquila y bien ubicada, perfecta para una estancia cómoda.',
    neighborhoodNote_en:
      'Balcones is a quiet, well-located neighborhood, perfect for a comfortable stay.',
  },
  {
    id: 15,
    slug: 'la-pera',
    name: 'La Pera',
    location: 'Country Property',
    category: 'rental',
    source: 'own',
    type: 'casa',
    price: 2100,
    currency: 'MXN',
    bedrooms: 2,
    bathrooms: 2,
    guests: 4,
    shortStay: true,
    badge: 'available',
    featured: false,
    order: 3,
    cover: img('la-pera'),
    gallery: [img('la-pera'), img('gallery-7'), img('gallery-8'), img('gallery-5')],
    tagline_es:
      'Una casa de campo para cuatro, entre árboles y silencio.',
    tagline_en:
      'A country home for four, among trees and silence.',
    description_es: [
      'La Pera es una casa de dos recámaras en el campo, con espacio para cuatro huéspedes y una atmósfera de calma.',
      'Despierta con el sonido de los pájaros y vuelve a la ciudad solo cuando quieras.',
    ],
    description_en: [
      'La Pera is a two-bedroom country home with room for four guests and an atmosphere of calm.',
      'Wake to birdsong and return to the city only when you choose.',
    ],
    features: ['furnished', 'garden', 'parking'],
    neighborhoodNote_es:
      'Country Property es campo abierto, huertos y la promesa de un ritmo más lento.',
    neighborhoodNote_en:
      'Country Property is open land, orchards and the promise of a slower rhythm.',
  },
  {
    id: 16,
    slug: 'apapacho',
    name: 'Apapacho',
    location: 'Country Property',
    category: 'rental',
    source: 'own',
    type: 'casa',
    price: 1433,
    currency: 'MXN',
    bedrooms: 2,
    bathrooms: 3,
    guests: 4,
    shortStay: true,
    badge: 'available',
    featured: false,
    order: 2,
    cover: img('apapacho'),
    gallery: [img('apapacho'), img('gallery-6'), img('gallery-4'), img('gallery-3')],
    tagline_es:
      'Dos recámaras, tres baños y un abrazo de campo para cuatro.',
    tagline_en:
      'Two bedrooms, three baths and a country embrace for four.',
    description_es: [
      'Apapacho es una casa de dos recámaras y tres baños para cuatro huéspedes, con el encanto sencillo de la vida de campo.',
      'Un lugar para desconectar, leer y dormir sin reloj.',
    ],
    description_en: [
      'Apapacho is a two-bedroom, three-bath home for four guests, with the simple charm of country life.',
      'A place to disconnect, read and sleep without a clock.',
    ],
    features: ['furnished', 'garden', 'parking'],
    neighborhoodNote_es:
      'Una zona de campo cerca de San Miguel, ideal para bajar el ritmo.',
    neighborhoodNote_en:
      'A country area near San Miguel, ideal for slowing down.',
  },
  {
    id: 17,
    slug: 'hernandez-macias-82',
    name: 'Hernandez Macias 82',
    location: 'Centro',
    category: 'rental',
    source: 'own',
    type: 'casa',
    price: 6974,
    currency: 'USD',
    bedrooms: 4,
    bathrooms: 4,
    guests: 8,
    shortStay: true,
    badge: 'available',
    featured: false,
    order: 1,
    cover: img('hernandez-macias-82'),
    gallery: [
      img('hernandez-macias-82'),
      img('gallery-1'),
      img('gallery-4'),
      img('gallery-7'),
    ],
    tagline_es:
      'Una casa del Centro con cuatro baños y sitio para ocho.',
    tagline_en:
      'A Centro home with four baths and room for eight.',
    description_es: [
      'En la calle Hernández Macías, esta casa ofrece cuatro baños y espacio para ocho huéspedes, con la ubicación más deseable de la ciudad.',
      'Una estancia de corta estancia para quienes quieren caminar, descubrir y volver a casa sin coche.',
    ],
    description_en: [
      'On Hernández Macías street, this home offers four baths and space for eight guests, in the city’s most desirable location.',
      'A short-stay base for those who want to walk, discover and come home without a car.',
    ],
    features: ['furnished', 'terrace', 'patio'],
    neighborhoodNote_es:
      'Centro es caminable de punta a punta; esta casa te pone en el medio de todo.',
    neighborhoodNote_en:
      'Centro is walkable end to end; this house puts you in the middle of everything.',
  },

  /* ——— Inventario MLS (demostración) ——— */
  {
    id: 18,
    slug: 'casa-atotonilco',
    name: 'Casa Atotonilco',
    location: 'Atotonilco',
    category: 'sale',
    source: 'ampi',
    type: 'casa',
    price: 695000,
    currency: 'USD',
    bedrooms: 3,
    bathrooms: 3,
    area: 320,
    lot: 600,
    badge: 'sale',
    featured: false,
    order: 8,
    cover: img('mls-1'),
    gallery: [img('mls-1'), img('gallery-1'), img('gallery-4'), img('gallery-6')],
    tagline_es:
      'Una casa de campo cerca del santuario, con jardín y horizonte.',
    tagline_en:
      'A country home near the sanctuary, with garden and horizon.',
    description_es: [
      'A minutos de Atotonilco, esta casa de tres recámaras combina materiales naturales, jardín y vistas abiertas.',
      'Una residencia de campo con la ciudad suficientemente cerca y el silencio bien guardado.',
    ],
    description_en: [
      'Minutes from Atotonilco, this three-bedroom home combines natural materials, garden and open views.',
      'A country residence with the city close enough and silence well kept.',
    ],
    features: ['garden', 'terrace', 'parking', 'fireplace'],
    neighborhoodNote_es:
      'Atotonilco es patrimonio, campo y una de las zonas con más carácter de la región.',
    neighborhoodNote_en:
      'Atotonilco is heritage, countryside and one of the region’s most characterful areas.',
  },
  {
    id: 19,
    slug: 'villa-los-frailes',
    name: 'Villa Los Frailes',
    location: 'Los Frailes',
    category: 'sale',
    source: 'ampi',
    type: 'villa',
    price: 1250000,
    currency: 'USD',
    bedrooms: 4,
    bathrooms: 4.5,
    area: 410,
    lot: 900,
    badge: 'sale',
    featured: false,
    order: 7,
    cover: img('mls-2'),
    gallery: [img('mls-2'), img('gallery-2'), img('gallery-5'), img('gallery-7')],
    tagline_es:
      'Una villa contemporánea con piscina y jardín en Los Frailes.',
    tagline_en:
      'A contemporary villa with pool and garden in Los Frailes.',
    description_es: [
      'Villa de cuatro recámaras en Los Frailes, con piscina, jardín y espacios sociales que se abren por completo.',
      'Una casa para recibir, con la privacidad de una zona residencial consolidada.',
    ],
    description_en: [
      'A four-bedroom villa in Los Frailes, with pool, garden and living spaces that open completely.',
      'A home for entertaining, with the privacy of an established residential area.',
    ],
    features: ['pool', 'garden', 'terrace', 'parking', 'security'],
    neighborhoodNote_es:
      'Los Frailes es una zona residencial tranquila, arbolada y cercana al Centro.',
    neighborhoodNote_en:
      'Los Frailes is a quiet, leafy residential area close to Centro.',
  },
  {
    id: 20,
    slug: 'casa-del-parque',
    name: 'Casa del Parque',
    location: 'Parque Juárez',
    category: 'sale',
    source: 'ampi',
    type: 'casa',
    price: 895000,
    currency: 'USD',
    bedrooms: 3,
    bathrooms: 3,
    area: 275,
    badge: 'sale',
    featured: false,
    order: 6,
    cover: img('mls-3'),
    gallery: [img('mls-3'), img('gallery-3'), img('gallery-6'), img('gallery-8')],
    tagline_es:
      'Tres recámaras a unos pasos del parque más querido de la ciudad.',
    tagline_en:
      'Three bedrooms steps from the city’s most beloved park.',
    description_es: [
      'A pasos de Parque Juárez, esta casa de tres recámaras ofrece luz, árboles y una ubicación difícil de superar.',
      'Interiores serenos y una terraza para las mañanas largas.',
    ],
    description_en: [
      'Steps from Parque Juárez, this three-bedroom home offers light, trees and a hard-to-beat location.',
      'Serene interiors and a terrace for long mornings.',
    ],
    features: ['terrace', 'garden', 'parking', 'fireplace'],
    neighborhoodNote_es:
      'Parque Juárez es el jardín de la ciudad: sombra, ejercicio y vida de barrio.',
    neighborhoodNote_en:
      'Parque Juárez is the city’s garden: shade, exercise and neighborhood life.',
  },
  {
    id: 21,
    slug: 'hacienda-san-lucas',
    name: 'Hacienda San Lucas',
    location: 'Camino a Alcocer',
    category: 'sale',
    source: 'ampi',
    type: 'hacienda',
    price: 2100000,
    currency: 'USD',
    bedrooms: 5,
    bathrooms: 5,
    area: 620,
    lot: 4200,
    year: 1890,
    badge: 'sale',
    featured: false,
    order: 5,
    cover: img('mls-4'),
    gallery: [img('mls-4'), img('gallery-1'), img('gallery-5'), img('gallery-7')],
    tagline_es:
      'Una hacienda de 1890 con tierra, historia y espacio para soñar.',
    tagline_en:
      'An 1890 hacienda with land, history and room to dream.',
    description_es: [
      'Hacienda San Lucas conserva muros de adobe, vigas de madera y patios amplios en un terreno de 4,200 m².',
      'Cinco recámaras y múltiples estancias permiten restaurarla como casa de familia, hotel boutique o proyecto de campo.',
    ],
    description_en: [
      'Hacienda San Lucas preserves adobe walls, wooden beams and generous courtyards across 4,200 m².',
      'Five bedrooms and multiple living areas allow it to become a family home, boutique hotel or country project.',
    ],
    features: ['historic', 'patio', 'fountain', 'garden', 'parking'],
    neighborhoodNote_es:
      'Camino a Alcocer es campo abierto, haciendas y atardeceres sin edificios de por medio.',
    neighborhoodNote_en:
      'Camino a Alcocer is open country, haciendas and sunsets without buildings in the way.',
  },
  {
    id: 22,
    slug: 'loft-guadiana',
    name: 'Loft Guadiana',
    location: 'Guadiana',
    category: 'sale',
    source: 'ampi',
    type: 'loft',
    price: 385000,
    currency: 'USD',
    bedrooms: 2,
    bathrooms: 2,
    area: 140,
    badge: 'sale',
    featured: false,
    order: 4,
    cover: img('mls-5'),
    gallery: [img('mls-5'), img('gallery-2'), img('gallery-4'), img('gallery-8')],
    tagline_es:
      'Un loft de dos recámaras, fácil de vivir y de mantener.',
    tagline_en:
      'A two-bedroom loft that is easy to live in and easy to keep.',
    description_es: [
      'Loft de 140 m² en Guadiana, con dos recámaras, techos altos y una distribución sin desperdicio.',
      'Una opción práctica para vivir, invertir o tener una base en la ciudad.',
    ],
    description_en: [
      'A 140 m² loft in Guadiana, with two bedrooms, high ceilings and a layout with no wasted space.',
      'A practical option for living, investing or keeping a base in the city.',
    ],
    features: ['furnished', 'terrace', 'parking', 'security'],
    neighborhoodNote_es:
      'Guadiana es una colonia céntrica y caminable, con todo lo cotidiano a la mano.',
    neighborhoodNote_en:
      'Guadiana is a central, walkable neighborhood with daily essentials at hand.',
  },
  {
    id: 23,
    slug: 'casa-xichu',
    name: 'Casa Xichú',
    location: 'Xichú',
    category: 'sale',
    source: 'ampi',
    type: 'casa',
    price: 525000,
    currency: 'USD',
    bedrooms: 3,
    bathrooms: 2.5,
    area: 230,
    badge: 'sale',
    featured: false,
    order: 3,
    cover: img('mls-6'),
    gallery: [img('mls-6'), img('gallery-3'), img('gallery-5'), img('gallery-6')],
    tagline_es:
      'Una casa de barrio con patio, luz y tres recámaras.',
    tagline_en:
      'A neighborhood home with patio, light and three bedrooms.',
    description_es: [
      'Casa de tres recámaras en Xichú, con patio, luz natural y una escala amable para la vida diaria.',
      'Una compra sensata para quien busca quedarse, invertir o empezar de nuevo en San Miguel.',
    ],
    description_en: [
      'A three-bedroom home in Xichú, with patio, natural light and a comfortable scale for daily life.',
      'A sensible purchase for settling in, investing or starting over in San Miguel.',
    ],
    features: ['patio', 'terrace', 'parking'],
    neighborhoodNote_es:
      'Xichú es una zona de barrio, con mercado, pan y vecinos que se conocen.',
    neighborhoodNote_en:
      'Xichú is a neighborhood kind of place, with market, bread and neighbors who know each other.',
  },
  {
    id: 24,
    slug: 'casona-del-diezmo',
    name: 'Casona del Diezmo',
    location: 'Centro',
    category: 'sale',
    source: 'ampi',
    type: 'casa',
    price: 1950000,
    currency: 'USD',
    bedrooms: 4,
    bathrooms: 5,
    area: 380,
    year: 1780,
    badge: 'sale',
    featured: false,
    order: 2,
    cover: img('mls-7'),
    gallery: [img('mls-7'), img('gallery-1'), img('gallery-4'), img('gallery-7')],
    tagline_es:
      'Una casona del siglo XVIII en el Centro, con patio y cantera.',
    tagline_en:
      'An 18th-century casona in Centro, with courtyard and quarry stone.',
    description_es: [
      'Casona histórica de 1780 en el Centro, con patio central, cantera y espacios de otra época.',
      'Cuatro recámaras y múltiples salas permiten restaurarla con calma y convertirla en una casa extraordinaria.',
    ],
    description_en: [
      'A historic 1780 casona in Centro, with a central courtyard, quarry stone and rooms from another era.',
      'Four bedrooms and multiple living areas allow for a careful restoration into an extraordinary home.',
    ],
    features: ['historic', 'patio', 'fountain', 'fireplace', 'terrace'],
    neighborhoodNote_es:
      'El Centro guarda la historia de la ciudad en cada portal y cada banco de cantera.',
    neighborhoodNote_en:
      'Centro keeps the city’s history in every doorway and stone bench.',
  },
  {
    id: 25,
    slug: 'casa-la-aurora',
    name: 'Casa La Aurora',
    location: 'La Aurora',
    category: 'sale',
    source: 'ampi',
    type: 'casa',
    price: 740000,
    currency: 'USD',
    bedrooms: 3,
    bathrooms: 3,
    area: 260,
    badge: 'sale',
    featured: false,
    order: 1,
    cover: img('mls-8'),
    gallery: [img('mls-8'), img('gallery-2'), img('gallery-6'), img('gallery-8')],
    tagline_es:
      'Una casa luminosa en La Aurora, con jardín y alma de familia.',
    tagline_en:
      'A luminous home in La Aurora, with garden and family soul.',
    description_es: [
      'Casa de tres recámaras en La Aurora, con jardín, terraza y espacios que se sienten inmediatamente como hogar.',
      'Una zona tranquila y bien conectada para vivir todo el año.',
    ],
    description_en: [
      'A three-bedroom home in La Aurora, with garden, terrace and spaces that immediately feel like home.',
      'A quiet, well-connected area for living year-round.',
    ],
    features: ['garden', 'terrace', 'parking', 'fireplace'],
    neighborhoodNote_es:
      'La Aurora es una colonia residencial tranquila, con la ciudad cerca y la calma intacta.',
    neighborhoodNote_en:
      'La Aurora is a quiet residential neighborhood, with the city close and calm intact.',
  },
];

export const getProperty = (slug) =>
  properties.find((property) => property.slug === slug);

export const getFeatured = (count = 3) =>
  properties
    .filter((property) => property.featured)
    .sort((a, b) => b.order - a.order)
    .slice(0, count);

export const getRelated = (property, count = 3) =>
  properties
    .filter(
      (item) =>
        item.category === property.category &&
        item.slug !== property.slug &&
        item.type === property.type
    )
    .sort((a, b) => b.order - a.order)
    .slice(0, count);
