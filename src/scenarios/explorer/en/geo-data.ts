import type { Continent } from '../../../game/types';

export interface CountryInfo {
  /** ISO 3166-1 numeric id (world-atlas feature id). */
  id: string;
  name: string;
  continent: Continent;
  capital: string;
  capitalLat: number;
  capitalLon: number;
  landmark: string;
  fact: string;
  /** Large enough to click on the 110m world map. */
  mapOk: boolean;
}

const c = (
  id: string,
  name: string,
  continent: Continent,
  capital: string,
  capitalLat: number,
  capitalLon: number,
  landmark: string,
  fact: string,
  mapOk = true,
): CountryInfo => ({ id, name, continent, capital, capitalLat, capitalLon, landmark, fact, mapOk });

export const COUNTRIES: CountryInfo[] = [
  // Europe
  c('250', 'France', 'Europe', 'Paris', 48.8566, 2.3522, 'Eiffel Tower', 'The Eiffel Tower was built for the 1889 World’s Fair.'),
  c('380', 'Italy', 'Europe', 'Rome', 41.9028, 12.4964, 'Colosseum', 'Vatican City, the world’s smallest country, is an enclave within Rome.'),
  c('724', 'Spain', 'Europe', 'Madrid', 40.4168, -3.7038, 'Sagrada Família', 'Gaudí’s Sagrada Família in Barcelona has been under construction since 1882.'),
  c('276', 'Germany', 'Europe', 'Berlin', 52.52, 13.405, 'Brandenburg Gate', 'The Brandenburg Gate is crowned by the Quadriga, a four-horse chariot.'),
  c('826', 'United Kingdom', 'Europe', 'London', 51.5074, -0.1278, 'Stonehenge', 'Stonehenge was built in stages from about 3000 BCE.'),
  c('300', 'Greece', 'Europe', 'Athens', 37.9838, 23.7275, 'Parthenon', 'The Parthenon on the Acropolis was completed in 438 BCE.'),
  c('203', 'Czechia', 'Europe', 'Prague', 50.0755, 14.4378, 'Charles Bridge', 'Charles Bridge is lined with 30 Baroque statues.'),
  c('578', 'Norway', 'Europe', 'Oslo', 59.9139, 10.7522, 'Geirangerfjord', 'Geirangerfjord is a UNESCO-listed fjord on the west coast.'),
  c('348', 'Hungary', 'Europe', 'Budapest', 47.4979, 19.0402, 'Hungarian Parliament', 'The Parliament Building stands on the bank of the Danube.'),
  c('620', 'Portugal', 'Europe', 'Lisbon', 38.7223, -9.1393, 'Belém Tower', 'Belém Tower guarded the Tagus estuary in the Age of Discovery.'),
  // Asia
  c('392', 'Japan', 'Asia', 'Tokyo', 35.6762, 139.6503, 'Mount Fuji', 'Mount Fuji (3,776 m) is Japan’s highest peak.'),
  c('156', 'China', 'Asia', 'Beijing', 39.9042, 116.4074, 'Great Wall', 'The Great Wall’s many sections total more than 20,000 km.'),
  c('356', 'India', 'Asia', 'New Delhi', 28.6139, 77.209, 'Taj Mahal', 'The Taj Mahal stands on the bank of the Yamuna in Agra.'),
  c('116', 'Cambodia', 'Asia', 'Phnom Penh', 11.5564, 104.9282, 'Angkor Wat', 'Angkor Wat appears on Cambodia’s national flag.'),
  c('400', 'Jordan', 'Asia', 'Amman', 31.9539, 35.9106, 'Petra', 'Petra’s Treasury is carved directly into rose-red sandstone.'),
  c('764', 'Thailand', 'Asia', 'Bangkok', 13.7563, 100.5018, 'Wat Arun', 'Wat Arun, the Temple of Dawn, rises beside the Chao Phraya river.'),
  c('360', 'Indonesia', 'Asia', 'Jakarta', -6.2088, 106.8456, 'Borobudur', 'Borobudur on Java is the world’s largest Buddhist temple.'),
  c('410', 'South Korea', 'Asia', 'Seoul', 37.5665, 126.978, 'Gyeongbokgung Palace', 'Gyeongbokgung was the main royal palace of the Joseon dynasty.'),
  c('524', 'Nepal', 'Asia', 'Kathmandu', 27.7172, 85.324, 'Mount Everest', 'Mount Everest (8,849 m) lies on the Nepal–China border.'),
  // Africa
  c('818', 'Egypt', 'Africa', 'Cairo', 30.0444, 31.2357, 'Pyramids of Giza', 'The Great Pyramid was the tallest human-made structure for nearly 4,000 years.'),
  c('404', 'Kenya', 'Africa', 'Nairobi', -1.2921, 36.8219, 'Maasai Mara', 'The Maasai Mara hosts part of the great wildebeest migration.'),
  c('834', 'Tanzania', 'Africa', 'Dodoma', -6.163, 35.7516, 'Mount Kilimanjaro', 'Kilimanjaro (5,895 m) is Africa’s highest mountain.'),
  c('504', 'Morocco', 'Africa', 'Rabat', 34.0209, -6.8416, 'Jemaa el-Fnaa, Marrakesh', 'Jemaa el-Fnaa is Marrakesh’s famous market square.'),
  c('710', 'South Africa', 'Africa', 'Pretoria', -25.7479, 28.2293, 'Table Mountain', 'Table Mountain’s flat top overlooks Cape Town.'),
  c('231', 'Ethiopia', 'Africa', 'Addis Ababa', 9.03, 38.74, 'Rock-hewn churches of Lalibela', 'Lalibela’s churches were carved from solid rock in the 12th–13th centuries.'),
  c('566', 'Nigeria', 'Africa', 'Abuja', 9.0765, 7.3986, 'Zuma Rock', 'Zuma Rock is a 725 m monolith near Abuja.'),
  c('716', 'Zimbabwe', 'Africa', 'Harare', -17.8252, 31.0335, 'Great Zimbabwe', 'Great Zimbabwe gave the country its name.'),
  // North America
  c('840', 'United States', 'North America', 'Washington, D.C.', 38.9072, -77.0369, 'Statue of Liberty', 'The Statue of Liberty was a gift from France, dedicated in 1886.'),
  c('124', 'Canada', 'North America', 'Ottawa', 45.4215, -75.6972, 'Niagara Falls', 'Niagara Falls lies on the Canada–United States border.'),
  c('484', 'Mexico', 'North America', 'Mexico City', 19.4326, -99.1332, 'Chichén Itzá', 'El Castillo at Chichén Itzá has 365 steps, one for each day of the year.'),
  c('192', 'Cuba', 'North America', 'Havana', 23.1136, -82.3666, 'Old Havana', 'Old Havana’s colonial core is a World Heritage site.'),
  c('320', 'Guatemala', 'North America', 'Guatemala City', 14.6349, -90.5069, 'Tikal', 'Tikal’s Maya temples rise above the rainforest canopy.'),
  c('591', 'Panama', 'North America', 'Panama City', 8.9824, -79.5199, 'Panama Canal', 'The Panama Canal opened in 1914.'),
  // South America
  c('076', 'Brazil', 'South America', 'Brasília', -15.7975, -47.8919, 'Christ the Redeemer', 'Christ the Redeemer overlooks Rio de Janeiro from Corcovado.'),
  c('032', 'Argentina', 'South America', 'Buenos Aires', -34.6037, -58.3816, 'Perito Moreno Glacier', 'Perito Moreno is one of the few advancing glaciers in Patagonia.'),
  c('604', 'Peru', 'South America', 'Lima', -12.0464, -77.0428, 'Machu Picchu', 'Machu Picchu was built by the Inca around 1450.'),
  c('152', 'Chile', 'South America', 'Santiago', -33.4489, -70.6693, 'Moai of Rapa Nui', 'Rapa Nui (Easter Island) belongs to Chile.'),
  c('218', 'Ecuador', 'South America', 'Quito', -0.1807, -78.4678, 'Galápagos Islands', 'Darwin visited the Galápagos in 1835.'),
  c('170', 'Colombia', 'South America', 'Bogotá', 4.711, -74.0721, 'Cartagena Old Town', 'Cartagena’s walled old town is on the Caribbean coast.'),
  c('862', 'Venezuela', 'South America', 'Caracas', 10.4806, -66.9036, 'Angel Falls', 'Angel Falls (979 m) is the world’s highest uninterrupted waterfall.'),
  // Oceania
  c('036', 'Australia', 'Oceania', 'Canberra', -35.2809, 149.13, 'Sydney Opera House', 'Uluru, the great sandstone monolith, is sacred to the Aṉangu people.'),
  c('554', 'New Zealand', 'Oceania', 'Wellington', -41.2866, 174.7756, 'Milford Sound', 'Milford Sound is a fiord in Fiordland National Park.'),
  c('598', 'Papua New Guinea', 'Oceania', 'Port Moresby', -9.4438, 147.1803, 'Kokoda Track', 'More than 800 languages are spoken in Papua New Guinea.'),
  c('242', 'Fiji', 'Oceania', 'Suva', -18.1248, 178.4501, 'Sigatoka Sand Dunes', 'Fiji is made up of more than 300 islands.', false),
  c('090', 'Solomon Islands', 'Oceania', 'Honiara', -9.4456, 159.9729, 'Marovo Lagoon', 'Marovo Lagoon is one of the largest saltwater lagoons in the world.', false),
  c('548', 'Vanuatu', 'Oceania', 'Port Vila', -17.7333, 168.3273, 'Mount Yasur', 'Mount Yasur is one of the world’s most accessible active volcanoes.', false),
];

export const CONTINENTS: { id: Continent; focus: { lat: number; lon: number; zoom: number }; blurb: string }[] = [
  { id: 'Europe', focus: { lat: 52, lon: 12, zoom: 3.2 }, blurb: 'Capitals, cathedrals and ancient wonders.' },
  { id: 'Asia', focus: { lat: 28, lon: 95, zoom: 1.9 }, blurb: 'From the Great Wall to the temples of Java.' },
  { id: 'Africa', focus: { lat: 3, lon: 20, zoom: 2 }, blurb: 'Pyramids, savannahs and rock-hewn churches.' },
  { id: 'North America', focus: { lat: 30, lon: -95, zoom: 2 }, blurb: 'Maya cities, canals and great waterfalls.' },
  { id: 'South America', focus: { lat: -20, lon: -62, zoom: 2.2 }, blurb: 'Andes, glaciers and the Inca world.' },
  { id: 'Oceania', focus: { lat: -22, lon: 150, zoom: 2.4 }, blurb: 'Islands, fiords and the Australian outback.' },
];
