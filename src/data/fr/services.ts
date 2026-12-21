import type { ServiceItem } from '../types';

/** Les quatre expertises du studio, éditables indépendamment des composants. */
export const services: ServiceItem[] = [
  { id: 'developpement', index: '01', title: 'Développement', description: 'Des sites rapides, des applications solides. Du sur-mesure qui grandit avec vous.', icon: 'code', accent: 'indigo', deliverables: ['Sites vitrines & institutionnels rapides', 'E-commerce et applications web sur mesure', 'Intégration front-end & renfort d’agence'] },
  { id: 'design', index: '02', title: 'Design', description: 'Une identité singulière. Des interfaces qu’on aime utiliser, et qui donnent envie d’agir.', icon: 'palette', accent: 'turquoise', deliverables: ['Maquettes UI/UX & prototypes Figma', 'Identité visuelle digitale & charte web', 'Design systems et composants réutilisables'] },
  { id: 'contenu-marketing', index: '03', title: 'Contenu et marketing', description: 'Les bons mots, au bon endroit. Soyez compris, trouvé et choisi.', icon: 'megaphone', accent: 'corail', deliverables: ['Rédaction web claire et structurée en français', 'Référencement naturel (SEO technique & local)', 'Visuels de lancement & pages de campagne'] },
  { id: 'conseil-formation', index: '04', title: 'Conseil et formation', description: 'Les bons outils, les bons choix. Et une équipe autonome après la mise en ligne.', icon: 'compass', accent: 'encre', deliverables: ['Audit UX, performance et accessibilité', 'Cadrage de projet & cahier des charges', 'Formation à la prise en main de vos outils'] },
];
