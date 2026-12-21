export interface TrustMetric {
  id: string;
  value: string;
  label: string;
  detail: string;
}

export type ServiceIconName = 'code' | 'palette' | 'megaphone' | 'compass';

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  description: string;
  icon: ServiceIconName;
  accent: 'indigo' | 'turquoise' | 'corail' | 'encre';
  deliverables: string[];
}

export type Currency = 'EUR' | 'MGA';

export interface QuoteLineItem {
  label: string;
  amount: Record<Currency, string>;
}

export interface QuoteInstalment {
  label: string;
  share: string;
  amount: Record<Currency, string>;
}

export interface OfferItem {
  id: string;
  shortName: string;
  name: string;
  tagline: string;
  audience: string;
  /** Prix de départ modifiables facilement (affichés après « Sur devis, à partir de ») */
  startingPrice: Record<Currency, string>;
  timeline: string;
  /** Affiche « À partir de » devant le prix. */
  priceFrom: boolean;
  highlighted?: boolean;
  features: string[];
  /** Détail indicatif affiché dans l'aperçu de devis transparent */
  quoteLines: QuoteLineItem[];
  quoteInstalments: QuoteInstalment[];
  /** Valeurs pré-remplies dans le formulaire de contact au clic */
  formNeedValue: string;
  formBudgetValue: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  clientLocation: string;
  year: string;
  category: string;
  role: string;
  result: string;
  image: string;
  imageAlt: string;
  summary: string;
  deliverables: string[];
  stack: string[];
  /** Lien externe du projet (HTTPS uniquement), vide s'il n'y en a pas. */
  url: string;
}

export interface MethodStep {
  id: string;
  number: string;
  title: string;
  leadWord: string;
  duration: string;
  description: string;
  deliverable: string;
  accent: 'indigo' | 'turquoise' | 'corail' | 'encre';
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  specialty?: string;
  /** Vide tant que la vraie photo n'est pas disponible : les initiales sont affichées. */
  photo?: string;
  photoAlt?: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  organization: string;
  location: string;
  projectTag: string;
}

export interface FaqItem {
  id: string;
  topic: string;
  question: string;
  answer: string;
}
