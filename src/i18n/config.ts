/**
 * Configuration i18n.
 * Le site est actuellement en français ('fr').
 * Pour ajouter l'anglais plus tard :
 * 1. Ajoutez 'en' à SUPPORTED_LOCALES et LOCALE_LABELS.
 * 2. Créez src/i18n/en.ts en implémentant le type Dictionary.
 * 3. Dupliquez src/data/fr/ vers src/data/en/ et enregistrez 'en' dans src/i18n/index.ts.
 */
export const SUPPORTED_LOCALES = ['fr'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'fr';

export const LOCALE_LABELS: Record<Locale, string> = {
  fr: 'Français',
};
