const DEFAULT_COORDS = { lng: -100.7445762, lat: 20.9122595, zoom: 14 };

/**
 * Coordenadas aproximadas de las colonias y zonas donde se ubican las fichas.
 * Se usan para centrar el mapa de la sección «Colonia» de cada propiedad.
 */
const LOCATION_COORDS = {
  Centro: { lng: -100.7429312, lat: 20.9131523, zoom: 15.2 },
  'Centro Histórico': { lng: -100.7436, lat: 20.914, zoom: 15.2 },
  Zirandaro: { lng: -100.6855626, lat: 20.900194, zoom: 14.6 },
  'Las Begoñas': { lng: -100.7357, lat: 20.9185, zoom: 14.2 },
  'La Reserva Marroquín Abajo': { lng: -100.7344458, lat: 20.9752778, zoom: 14.2 },
  'Malanquín Golf Club': { lng: -100.7663469, lat: 20.8975219, zoom: 14.6 },
  'La Golondrina': { lng: -100.7256291, lat: 20.9032906, zoom: 14.8 },
  'Finca Los Remedios': { lng: -100.7139218, lat: 20.90546, zoom: 14.5 },
  Country: { lng: -100.758, lat: 20.899, zoom: 13.6 },
  'Country Property': { lng: -100.758, lat: 20.899, zoom: 13.4 },
  Balcones: { lng: -100.730511, lat: 20.916737, zoom: 15 },
  Atotonilco: { lng: -100.7933404, lat: 21.0046157, zoom: 13.8 },
  'Los Frailes': { lng: -100.7661849, lat: 20.8892036, zoom: 15 },
  'Parque Juárez': { lng: -100.7428538, lat: 20.9087911, zoom: 15.4 },
  'Camino a Alcocer': { lng: -100.7328194, lat: 20.904515, zoom: 14.4 },
  Guadiana: { lng: -100.7479393, lat: 20.9048462, zoom: 15 },
  Xichú: { lng: -100.7254031, lat: 20.9159922, zoom: 15 },
  'La Aurora': { lng: -100.7420645, lat: 20.9233314, zoom: 14.8 },
};

/**
 * Devuelve las coordenadas y el zoom del mapa para una colonia o zona.
 * @param {string} location nombre de la ubicación de la propiedad.
 * @returns {{lng: number, lat: number, zoom: number}} coordenadas con respaldo por defecto.
 */
export function coordsForLocation(location) {
  return LOCATION_COORDS[location] || DEFAULT_COORDS;
}
