import type { FaqItem } from '../types';

/**
 * Foire aux questions (délais, prix, paiement, maintenance, hébergement, collaboration).
 */
export const faqItems: FaqItem[] = [
  {
    id: 'delais',
    topic: 'Délais',
    question: 'Combien de temps faut-il pour créer mon site ou mon application ?',
    answer:
      'Comptez 2 à 3 semaines pour un Pack Lancement, 4 à 6 semaines pour un Pack Digital PME (site complet ou e-commerce) et 6 à 10 semaines pour une application web sur mesure. Le planning précis est fixé dès le départ et dépend aussi de la rapidité de validation des maquettes et de transmission de vos contenus.',
  },
  {
    id: 'prix',
    topic: 'Prix',
    question: 'Comment sont calculés vos tarifs et que comprend le devis ?',
    answer:
      'Nos offres sont proposées sur devis. Après un premier échange gratuit, nous vous envoyons un devis forfaitaire détaillé poste par poste : conception, design, développement, optimisation SEO et mise en ligne. Aucun coût caché : toute évolution hors périmètre est discutée et chiffrée avant réalisation.',
  },
  {
    id: 'paiement',
    topic: 'Paiement',
    question: 'Quelles sont les modalités et devises de paiement acceptées ?',
    answer:
      'Le règlement s’effectue généralement en trois étapes : 40 % d’acompte au démarrage, 30 % à la validation des maquettes et 30 % à la mise en ligne (ou 50 / 50 pour les petits projets). Nous facturons en ariary (MGA) pour les structures basées à Madagascar (virement bancaire ou Mobile Money) et en euros (EUR) par virement international pour nos clients francophones à l’étranger.',
  },
  {
    id: 'maintenance',
    topic: 'Maintenance',
    question: 'Assurez-vous la maintenance et les mises à jour après la livraison ?',
    answer:
      'Oui. Chaque projet inclut une période de garantie pour corriger tout éventuel souci après la mise en ligne. Ensuite, vous restez libre : nous proposons des forfaits de maintenance mensuels sans engagement long (mises à jour, sauvegardes, petites évolutions de contenu, support prioritaire) ou des interventions ponctuelles sur demande.',
  },
  {
    id: 'hebergement',
    topic: 'Hébergement',
    question: 'Qui gère l’hébergement, le nom de domaine et la propriété du site ?',
    answer:
      'Vous êtes 100 % propriétaire de votre nom de domaine, de vos contenus et du code livré une fois le projet soldé. Nous déployons vos sites sur des hébergements modernes, rapides et sécurisés par HTTPS (comme Netlify, avec un palier souvent gratuit pour les sites vitrines à trafic modéré) et nous vous aidons à configurer votre domaine et vos e-mails professionnels.',
  },
  {
    id: 'distance',
    topic: 'Collaboration',
    question: 'Comment travaillez-vous avec des clients hors de Madagascar ?',
    answer:
      'Antananarivo est sur le fuseau UTC+3, soit seulement 1 heure d’avance sur Paris en été et 2 heures en hiver. Nous travaillons quotidiennement en français par visioconférence, e-mail, WhatsApp et sur des liens partagés (Figma et prévisualisation web) : nos journées se recoupent presque entièrement avec l’Europe, La Réunion et Maurice.',
  },
];
