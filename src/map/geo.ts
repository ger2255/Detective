import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type { Topology, GeometryCollection } from 'topojson-specification';
import atlas from 'world-atlas/countries-110m.json';
import type { LatLon } from '../game/types';
import { COUNTRY_NAMES_HE } from './country-names-he';
import { getLang } from '../i18n';

export type CountryFeature = Feature<Geometry, { name: string }> & { id: string };

let cache: CountryFeature[] | null = null;

/** All country shapes from the bundled Natural Earth 110m atlas (offline). */
export function countries(): CountryFeature[] {
  if (cache) return cache;
  const topo = atlas as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
  const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry, { name: string }>;
  cache = fc.features
    .filter((f) => f.properties?.name !== 'Antarctica')
    .map((f) => ({ ...f, id: String(f.id ?? `x-${f.properties.name}`) }) as CountryFeature);
  return cache;
}

export function countryName(id: string): string {
  return (getLang() === 'he' ? COUNTRY_NAMES_HE[id] : undefined) ?? countries().find((f) => f.id === id)?.properties.name ?? id;
}

export function countryAt(p: LatLon): CountryFeature | undefined {
  return countries().find((f) => geoContains(f, [p.lon, p.lat]));
}
