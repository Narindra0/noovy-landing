import { DEFAULT_LOCALE, type Locale } from './config';
import { fr } from './fr';
import type { Dictionary } from './types';

const dictionaries: Record<Locale, Dictionary> = {
  fr,
  // en: en, // À décommenter lors de l'ajout de la version anglaise
};

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

export { DEFAULT_LOCALE, SUPPORTED_LOCALES, type Locale } from './config';
export type { Dictionary } from './types';
