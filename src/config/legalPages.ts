/**
 * Pages légales du site.
 * Une page n'est publiée (liens visibles + route active) que si `published` vaut true.
 * Passez `published` à true quand le contenu de la page est complété et vérifié.
 */
export const legalPages = {
  mentions: {
    published: true,
    href: '/mentions-legales',
    label: 'Mentions légales',
  },
  conditions: {
    published: false,
    href: '/conditions-de-prestation',
    label: 'Conditions de prestation',
  },
} as const;
