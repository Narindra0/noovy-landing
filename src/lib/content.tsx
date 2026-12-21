import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import fallbackJson from '@/data/fallback-content.json';
import { siteConfig } from '@/config/site';
import type { OfferItem, ProjectItem, TeamMember, TestimonialItem, TrustMetric } from '@/data/types';

export interface SiteSettings {
  name: string;
  slogan: string;
  url: string;
  email: string;
  phoneDisplay: string;
  whatsapp: { number: string; defaultMessage: string };
  location: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
    timezone: string;
    timezoneNote: string;
  };
  legal: {
    companyName: string;
    publicationDirector: string;
    nif: string;
    stat: string;
    rcs: string;
    legalForm: string;
    host: typeof siteConfig.legal.host;
  };
  socials: { id: string; label: string; href: string }[];
}

export interface SiteContent {
  settings: SiteSettings;
  projects: ProjectItem[];
  team: TeamMember[];
  testimonials: TestimonialItem[];
  offers: OfferItem[];
  stats: TrustMetric[];
}

interface RawContent {
  settings?: unknown;
  projects?: unknown;
  team?: unknown;
  testimonials?: unknown;
  offers?: unknown;
  stats?: unknown;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STORAGE_KEY = 'noovy-content-v1';

const text = (value: unknown, max = 2000): string => {
  if (typeof value === 'number' && Number.isFinite(value)) value = String(value);
  if (typeof value !== 'string') return '';
  return value.replace(/\u0000/g, '').trim().slice(0, max);
};

const strList = (value: unknown, max = 40, maxLen = 500): string[] => {
  const source = Array.isArray(value) ? value : typeof value === 'string' ? value.split(';') : [];
  return source.map((item) => text(item, maxLen)).filter(Boolean).slice(0, max);
};

const safeUrl = (value: unknown): string => {
  const raw = text(value, 1000);
  if (!raw) return '';
  if (raw.startsWith('/')) return raw;
  if (/^https?:\/\//i.test(raw)) return raw;
  return '';
};

/** Liens externes de projets : HTTPS uniquement. */
const httpsUrl = (value: unknown): string => {
  const raw = text(value, 1000);
  return /^https:\/\//i.test(raw) ? raw : '';
};

const published = (row: unknown): row is Record<string, unknown> =>
  Boolean(row) && typeof row === 'object' && (row as { published?: unknown }).published !== false;

const slug = (value: unknown, fallback: string): string => {
  const base = text(value, 80).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return base || fallback;
};

const SOCIAL_KEYS: Record<string, string> = {
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  github: 'GitHub',
  facebook: 'Facebook',
};

function buildSettings(rows: unknown): SiteSettings {
  const settings: SiteSettings = {
    name: siteConfig.name,
    slogan: siteConfig.slogan,
    url: siteConfig.url,
    email: siteConfig.email,
    phoneDisplay: siteConfig.phoneDisplay,
    whatsapp: { ...siteConfig.whatsapp },
    location: { ...siteConfig.location },
    legal: {
      companyName: siteConfig.legal.companyName,
      publicationDirector: siteConfig.legal.publicationDirector,
      nif: '',
      stat: '',
      rcs: '',
      legalForm: '',
      host: siteConfig.legal.host,
    },
    socials: [],
  };
  if (!Array.isArray(rows)) return settings;
  const seen = new Set<string>();
  for (const row of rows) {
    if (!published(row)) continue;
    const key = text(row.key, 60);
    if (!key || seen.has(key)) continue;
    let value = text(row.value, 500);
    if (!value) continue;
    if (key === 'email' && !EMAIL_RE.test(value)) continue;
    if (key === 'website') { value = safeUrl(value); if (!value) continue; }
    if (key === 'whatsapp') { value = value.replace(/\D/g, '').slice(0, 20); if (!value) continue; }
    seen.add(key);
    switch (key) {
      case 'company_name':
        settings.name = value;
        settings.legal.companyName = value;
        break;
      case 'city':
        settings.location.city = value;
        break;
      case 'publication_director':
        settings.legal.publicationDirector = value;
        break;
      case 'email':
        settings.email = value;
        break;
      case 'phone':
        settings.phoneDisplay = value;
        break;
      case 'whatsapp':
        settings.whatsapp = { ...settings.whatsapp, number: value };
        break;
      case 'address':
        settings.location.street = value;
        break;
      case 'postal_code':
        settings.location.postalCode = value;
        break;
      case 'country':
        settings.location.country = value;
        break;
      case 'website':
        settings.url = value.replace(/\/$/, '');
        break;
      case 'nif':
        settings.legal.nif = value;
        break;
      case 'stat':
        settings.legal.stat = value;
        break;
      case 'rcs':
        settings.legal.rcs = value;
        break;
      case 'legal_form':
        settings.legal.legalForm = value;
        break;
      default:
        if (SOCIAL_KEYS[key]) {
          const href = safeUrl(value);
          if (href) settings.socials.push({ id: key, label: SOCIAL_KEYS[key], href });
        }
    }
  }
  return settings;
}

function buildProjects(rows: unknown): ProjectItem[] {
  if (!Array.isArray(rows)) return [];
  const out: ProjectItem[] = [];
  for (const row of rows) {
    if (!published(row)) continue;
    const title = text(row.title ?? row.name, 160);
    if (!title) continue;
    out.push({
      id: slug(row.id ?? row.slug, `projet-${out.length + 1}`),
      title,
      clientLocation: text(row.clientLocation ?? row.client_location ?? row.location ?? row.city, 120),
      year: text(row.year, 12),
      category: text(row.category, 80),
      role: text(row.role, 200),
      result: text(row.result, 200),
      image: safeUrl(row.image ?? row.image_url),
      imageAlt: text(row.imageAlt ?? row.image_alt, 300) || title,
      summary: text(row.summary ?? row.description, 3000),
      deliverables: strList(row.deliverables ?? row.livrables, 20, 300),
      stack: strList(row.stack ?? row.technologies, 20, 80),
      url: httpsUrl(row.url),
    });
    if (out.length >= 100) break;
  }
  return out;
}

function buildTeam(rows: unknown): TeamMember[] {
  if (!Array.isArray(rows)) return [];
  const out: TeamMember[] = [];
  for (const row of rows) {
    if (!published(row)) continue;
    const name = text(row.name, 120);
    const role = text(row.role, 160);
    if (!name || !role) continue;
    out.push({
      id: slug(row.id ?? row.slug, `membre-${out.length + 1}`),
      name,
      role,
      specialty: text(row.specialty, 200),
      photo: safeUrl(row.photo_url ?? row.photo ?? row.photoUrl),
      photoAlt: text(row.photo_alt ?? row.photoAlt, 300) || name,
    });
    if (out.length >= 100) break;
  }
  return out;
}

function buildTestimonials(rows: unknown): TestimonialItem[] {
  if (!Array.isArray(rows)) return [];
  const out: TestimonialItem[] = [];
  for (const row of rows) {
    if (!published(row)) continue;
    const quote = text(row.quote ?? row.text, 3000);
    const author = text(row.author ?? row.name, 120);
    if (!quote || !author) continue;
    out.push({
      id: slug(row.id ?? row.slug, `temoignage-${out.length + 1}`),
      quote,
      author,
      role: text(row.role, 160),
      organization: text(row.organization ?? row.company, 160),
      location: text(row.location ?? row.city, 120),
      projectTag: text(row.projectTag ?? row.project_tag, 120),
    });
    if (out.length >= 100) break;
  }
  return out;
}

const price = (source: unknown): Record<'EUR' | 'MGA', string> => {
  if (!source || typeof source !== 'object') return { EUR: '', MGA: '' };
  const s = source as Record<string, unknown>;
  return { EUR: text(s.EUR ?? s.eur, 40), MGA: text(s.MGA ?? s.mga, 40) };
};

function buildOffers(rows: unknown): OfferItem[] {
  if (!Array.isArray(rows)) return [];
  const out: OfferItem[] = [];
  for (const row of rows) {
    if (!published(row)) continue;
    const name = text(row.name ?? row.title, 160);
    if (!name) continue;
    const priceSource = row.startingPrice ?? row.starting_price ?? { EUR: row.priceEUR ?? row.price_eur, MGA: row.priceMGA ?? row.price_mga };
    const linesRaw = Array.isArray(row.quoteLines ?? row.quote_lines) ? (row.quoteLines ?? row.quote_lines) as unknown[] : [];
    const instRaw = Array.isArray(row.quoteInstalments ?? row.quote_instalments) ? (row.quoteInstalments ?? row.quote_instalments) as unknown[] : [];
    const quoteLines = linesRaw.slice(0, 30).map((line) => {
      const l = (line && typeof line === 'object' ? line : {}) as Record<string, unknown>;
      return { label: text(l.label, 200), amount: price(l.amount) };
    }).filter((line) => line.label);
    const quoteInstalments = instRaw.slice(0, 10).map((inst) => {
      const i = (inst && typeof inst === 'object' ? inst : {}) as Record<string, unknown>;
      return { label: text(i.label, 160), share: text(i.share, 20), amount: price(i.amount) };
    }).filter((inst) => inst.label);
    const tagline = text(row.tagline ?? row.description, 400);
    const timeline = text(row.timeline ?? row.duration, 80);
    const explicitFrom = row.price_from ?? row.priceFrom ?? row.starting_price_from;
    const priceFrom = explicitFrom === true || (explicitFrom !== false && /à partir de/i.test(`${tagline} ${timeline}`));
    out.push({
      id: slug(row.id ?? row.slug, `offre-${out.length + 1}`),
      shortName: text(row.short_name ?? row.shortName, 60) || name,
      name,
      tagline,
      audience: text(row.audience, 200),
      startingPrice: price(priceSource),
      timeline,
      priceFrom,
      highlighted: row.highlighted === true,
      features: strList(row.features, 30, 300),
      quoteLines,
      quoteInstalments,
      formNeedValue: text(row.form_need_value ?? row.formNeedValue, 160) || name,
      formBudgetValue: text(row.form_budget_value ?? row.formBudgetValue, 120),
    });
    if (out.length >= 100) break;
  }
  return out;
}

function buildStats(rows: unknown): TrustMetric[] {
  if (!Array.isArray(rows)) return [];
  const out: TrustMetric[] = [];
  for (const row of rows) {
    if (!published(row)) continue;
    const key = slug(row.key, `stat-${out.length + 1}`);
    const label = text(row.label, 120);
    const value = text(row.value, 40);
    if (!key || !label || !value) continue;
    out.push({ id: key, value, label, detail: text(row.detail, 160) });
    if (out.length >= 30) break;
  }
  return out;
}

/** Valide et convertit le JSON brut en contenu utilisable par le site. */
export function normalizeSiteContent(raw: unknown): SiteContent {
  const source: RawContent = raw && typeof raw === 'object' ? (raw as RawContent) : {};
  return {
    settings: buildSettings(source.settings),
    projects: buildProjects(source.projects),
    team: buildTeam(source.team),
    testimonials: buildTestimonials(source.testimonials),
    offers: buildOffers(source.offers),
    stats: buildStats(source.stats),
  };
}

const FALLBACK: SiteContent = normalizeSiteContent(fallbackJson);

function readStoredContent(): unknown {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function writeStoredContent(raw: unknown) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
  } catch {
    /* Stockage indisponible : le contenu reste en mémoire. */
  }
}

const ContentContext = createContext<SiteContent>(FALLBACK);

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(() => {
    if (typeof window === 'undefined') return FALLBACK;
    const stored = readStoredContent();
    return stored ? normalizeSiteContent(stored) : FALLBACK;
  });

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch('/api/content', { headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const raw: unknown = await response.json();
        const next = normalizeSiteContent(raw);
        if (cancelled) return;
        setContent(next);
        writeStoredContent(raw);
      } catch {
        // Conserve le contenu en mémoire (dernière version valide ou JSON de secours).
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}

export function useSiteContent(): SiteContent {
  return useContext(ContentContext);
}

export function buildWhatsAppLink(settings: SiteSettings, customMessage?: string): string {
  if (!settings.whatsapp.number) return '';
  const message = encodeURIComponent(customMessage ?? settings.whatsapp.defaultMessage);
  return `https://wa.me/${settings.whatsapp.number}?text=${message}`;
}
