/**
 * Configuration globale du studio Noovy.
 * Les informations non confirmées (téléphone, e-mail, domaine, adresse complète,
 * NIF/STAT/RCS, réseaux sociaux) restent vides et ne s'affichent pas.
 * Renseignez-les ici ou via les variables VITE_* une fois confirmées.
 */

const envWhatsApp = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.trim();
const envEmail = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim();
const envUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();

export const siteConfig = {
  name: 'Noovy',
  slogan: 'Noovy, du design au code.',
  /** URL canonique du site — vide tant que le domaine n'est pas confirmé. */
  url: envUrl ? envUrl.replace(/\/$/, '') : '',
  /** Adresse e-mail de contact — vide tant qu'elle n'est pas confirmée. */
  email: envEmail ?? '',
  /** Téléphone affiché — vide tant qu'il n'est pas confirmé. */
  phoneDisplay: '',
  whatsapp: {
    /** Numéro au format international sans "+" ni espaces (modifiable via VITE_WHATSAPP_NUMBER) */
    number: (envWhatsApp ?? '').replace(/\D/g, ''),
    defaultMessage:
      'Bonjour Noovy, je souhaite échanger au sujet d’un projet digital.',
  },
  location: {
    /** Adresse complète — à renseigner quand elle sera confirmée. */
    street: '',
    city: 'Antananarivo',
    postalCode: '',
    country: 'Madagascar',
    timezone: 'EAT (UTC+3)',
    timezoneNote: '1 à 2 h de décalage avec Paris',
  },
  legal: {
    companyName: 'Noovy',
    publicationDirector: 'Narindra Ranjalahy',
    /** Forme juridique, NIF, STAT et RCS : à renseigner quand les numéros seront disponibles. */
    host: {
      name: 'Netlify, Inc.',
      address: '512 2nd Street, Suite 200, San Francisco, CA 94107, États-Unis',
      website: 'https://www.netlify.com',
    },
  },
  socials: [] as { id: string; label: string; href: string }[],
};

export function buildWhatsAppUrl(customMessage?: string): string {
  if (!siteConfig.whatsapp.number) return '';
  const text = encodeURIComponent(
    customMessage ?? siteConfig.whatsapp.defaultMessage,
  );
  return `https://wa.me/${siteConfig.whatsapp.number}?text=${text}`;
}
