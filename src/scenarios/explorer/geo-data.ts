import { L } from '../../i18n';
import * as he from './he/geo-data';
import * as en from './en/geo-data';

export type { CountryInfo } from './he/geo-data';

/** Both language editions, for tests. */
export const GEO_EDITIONS = { he, en } as const;

/** Explorer countries in the active language. */
export const countries = () => L(he.COUNTRIES, en.COUNTRIES);
/** Explorer continents in the active language. */
export const continents = () => L(he.CONTINENTS, en.CONTINENTS);
