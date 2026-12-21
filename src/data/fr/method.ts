import type { MethodStep } from '../types';

/**
 * Méthode de travail en 4 étapes (affichées en 4 panneaux horizontaux interactifs).
 */
export const methodSteps: MethodStep[] = [
  {
    id: 'decouverte',
    number: '01',
    title: 'Découverte',
    leadWord: 'Échangez',
    duration: 'Jours 1 – 3',
    description:
      'avec l’équipe sans vous perdre dans vos e-mails. Le cadrage, vos objectifs et le planning restent partagés avec tous dès les premiers jours.',
    deliverable: 'Note de cadrage & devis détaillé',
    accent: 'indigo',
  },
  {
    id: 'conception',
    number: '02',
    title: 'Conception',
    leadWord: 'Visualisez',
    duration: 'Semaines 1 – 2',
    description:
      'vos maquettes avant la première ligne de code. La même équipe passe ensuite du design au développement, sans perte de fidélité.',
    deliverable: 'Maquettes Figma validées',
    accent: 'turquoise',
  },
  {
    id: 'production',
    number: '03',
    title: 'Production',
    leadWord: 'Retrouvez',
    duration: 'Semaines 2 – 5',
    description:
      'devis, factures, maquettes et lien de préproduction au même endroit, datés et rangés. Vous testez le site réel tout au long de la production.',
    deliverable: 'Site en préproduction & tests qualité',
    accent: 'corail',
  },
  {
    id: 'suivi',
    number: '04',
    title: 'Suivi',
    leadWord: 'Suivez',
    duration: 'Lancement & après',
    description:
      'chaque étape en temps réel jusqu’à la mise en ligne. Nous formons votre équipe et restons disponibles pour faire évoluer le projet.',
    deliverable: 'Mise en ligne, guide & support',
    accent: 'encre',
  },
];
