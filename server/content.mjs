/**
 * Chargement, validation et cache du contenu distant (bin JSONBin.io).
 * Module partagé entre la fonction Netlify et le serveur de développement Vite.
 * Aucune donnée d'exemple : le repli est un contenu vide.
 */

import { binHeaders, readBinUrl, unwrapBin } from './jsonbin.mjs';

export const CACHE_TTL_MS = 5 * 60 * 1000;
export const FETCH_TIMEOUT_MS = 8000;
export const MAX_ITEMS = 100;

export const FALLBACK_CONTENT = {
  settings: [],
  projects: [],
  team: [],
  testimonials: [],
  offers: [],
  stats: [],
};

const ALLOWED_SETTING_KEYS = new Set([
  'company_name',
  'city',
  'publication_director',
  'email',
  'phone',
  'whatsapp',
  'address',
  'postal_code',
  'country',
  'website',
  'nif',
  'stat',
  'rcs',
  'legal_form',
  'linkedin',
  'instagram',
  'github',
  'facebook',
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (value, max = 2000) => {
  if (typeof value === 'number' && Number.isFinite(value)) value = String(value);
  if (typeof value !== 'string') return '';
  // Texte brut uniquement : jamais interprété comme HTML côté client.
  return value.replace(/\u0000/g, '').trim().slice(0, max);
};

const list = (value, max = 40, maxLen = 500) => {
  const source = Array.isArray(value) ? value : typeof value === 'string' ? value.split(';') : [];
  return source.map((item) => text(item, maxLen)).filter(Boolean).slice(0, max);
};

const safeUrl = (value) => {
  const raw = text(value, 1000);
  if (!raw) return '';
  if (raw.startsWith('/')) return raw;
  if (/^https?:\/\//i.test(raw)) return raw;
  return '';
};

/** Liens externes de projets : HTTPS uniquement. */
const httpsUrl = (value) => {
  const raw = text(value, 1000);
  return /^https:\/\//i.test(raw) ? raw : '';
};

const published = (row) => Boolean(row) && typeof row === 'object' && row.published !== false;

const slug = (value, fallback) => {
  const base = text(value, 80).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return base || fallback;
};

function normalizeSettings(rows) {
  if (!Array.isArray(rows)) return [];
  const seen = new Set();
  const out = [];
  for (const row of rows) {
    if (!published(row)) continue;
    const key = text(row.key, 60);
    if (!ALLOWED_SETTING_KEYS.has(key) || seen.has(key)) continue;
    let value = text(row.value, 500);
    if (!value) continue;
    if (key === 'email' && !EMAIL_RE.test(value)) continue;
    if (key === 'website') value = safeUrl(value);
    if (key === 'whatsapp') value = value.replace(/\D/g, '').slice(0, 20);
    if (!value) continue;
    seen.add(key);
    out.push({ key, value });
  }
  return out;
}

function normalizeProjects(rows) {
  if (!Array.isArray(rows)) return [];
  const out = [];
  for (const row of rows) {
    if (!published(row)) continue;
    const title = text(row.title ?? row.name, 160);
    if (!title) continue;
    const image = safeUrl(row.image_url ?? row.image);
    const deliverables = list(row.deliverables ?? row.livrables, 20, 300);
    const stack = list(row.stack ?? row.technologies, 20, 80);
    out.push({
      id: slug(row.id ?? row.slug, `projet-${out.length + 1}`),
      title,
      clientLocation: text(row.client_location ?? row.clientLocation ?? row.location ?? row.city, 120),
      year: text(row.year, 12),
      category: text(row.category, 80),
      role: text(row.role, 200),
      result: text(row.result, 200),
      image,
      imageAlt: text(row.image_alt ?? row.imageAlt, 300) || title,
      summary: text(row.summary ?? row.description, 3000),
      deliverables,
      stack,
      url: httpsUrl(row.url),
    });
    if (out.length >= MAX_ITEMS) break;
  }
  return out;
}

function normalizeTeam(rows) {
  if (!Array.isArray(rows)) return [];
  const out = [];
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
      photo_url: safeUrl(row.photo_url ?? row.photo ?? row.photoUrl),
      photo_alt: text(row.photo_alt ?? row.photoAlt, 300) || name,
    });
    if (out.length >= MAX_ITEMS) break;
  }
  return out;
}

function normalizeTestimonials(rows) {
  if (!Array.isArray(rows)) return [];
  const out = [];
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
      projectTag: text(row.project_tag ?? row.projectTag, 120),
    });
    if (out.length >= MAX_ITEMS) break;
  }
  return out;
}

function normalizePrice(source) {
  if (!source || typeof source !== 'object') return { EUR: '', MGA: '' };
  return { EUR: text(source.EUR ?? source.eur, 40), MGA: text(source.MGA ?? source.mga, 40) };
}

function normalizeOffers(rows) {
  if (!Array.isArray(rows)) return [];
  const out = [];
  for (const row of rows) {
    if (!published(row)) continue;
    const name = text(row.name ?? row.title, 160);
    if (!name) continue;
    const priceSource =
      row.startingPrice && typeof row.startingPrice === 'object'
        ? row.startingPrice
        : row.starting_price && typeof row.starting_price === 'object'
          ? row.starting_price
          : { EUR: row.price_eur ?? row.priceEUR, MGA: row.price_mga ?? row.priceMGA };
    const quoteLines = Array.isArray(row.quoteLines ?? row.quote_lines)
      ? (row.quoteLines ?? row.quote_lines)
          .slice(0, 30)
          .map((line) => ({
            label: text(line?.label, 200),
            amount: normalizePrice(line?.amount),
          }))
          .filter((line) => line.label)
      : [];
    const quoteInstalments = Array.isArray(row.quoteInstalments ?? row.quote_instalments)
      ? (row.quoteInstalments ?? row.quote_instalments)
          .slice(0, 10)
          .map((inst) => ({
            label: text(inst?.label, 160),
            share: text(inst?.share, 20),
            amount: normalizePrice(inst?.amount),
          }))
          .filter((inst) => inst.label)
      : [];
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
      startingPrice: normalizePrice(priceSource),
      timeline,
      priceFrom,
      highlighted: row.highlighted === true,
      features: list(row.features, 30, 300),
      quoteLines,
      quoteInstalments,
      formNeedValue: text(row.form_need_value ?? row.formNeedValue, 160) || name,
      formBudgetValue: text(row.form_budget_value ?? row.formBudgetValue, 120),
    });
    if (out.length >= MAX_ITEMS) break;
  }
  return out;
}

function normalizeStats(rows) {
  if (!Array.isArray(rows)) return [];
  const out = [];
  for (const row of rows) {
    if (!published(row)) continue;
    const key = slug(row.key, `stat-${out.length + 1}`);
    const label = text(row.label, 120);
    const value = text(row.value, 40);
    if (!key || !label || !value) continue;
    out.push({ key, label, value, detail: text(row.detail, 160) });
    if (out.length >= 30) break;
  }
  return out;
}

/** Valide et nettoie le contenu brut. Ne lève jamais d'exception. */
export function normalizeContent(raw) {
  if (!raw || typeof raw !== 'object') return { ...FALLBACK_CONTENT };
  return {
    settings: normalizeSettings(raw.settings),
    projects: normalizeProjects(raw.projects),
    team: normalizeTeam(raw.team),
    testimonials: normalizeTestimonials(raw.testimonials),
    offers: normalizeOffers(raw.offers),
    stats: normalizeStats(raw.stats),
  };
}

/**
 * Crée un chargeur avec cache mémoire de 5 minutes.
 * - Succès : met en cache la version valide et la garde comme dernière version valide.
 * - Erreur : renvoie la dernière version valide, sinon le JSON de secours vide.
 */
export function createContentLoader({
  getBinId,
  getMasterKey,
  ttlMs = CACHE_TTL_MS,
  timeoutMs = FETCH_TIMEOUT_MS,
  now = () => Date.now(),
  fetchImpl = (...args) => fetch(...args),
} = {}) {
  let cache = null;
  let lastValid = null;

  async function getContent() {
    const current = now();
    if (cache && current - cache.at < ttlMs) {
      return { data: cache.data, source: 'cache' };
    }
    const binId = String(getBinId?.() ?? '').trim();
    const masterKey = String(getMasterKey?.() ?? '').trim();
    if (!binId || !masterKey) {
      return { data: lastValid ?? FALLBACK_CONTENT, source: 'fallback' };
    }
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      let response;
      try {
        response = await fetchImpl(readBinUrl(binId), {
          method: 'GET',
          redirect: 'follow',
          headers: binHeaders(masterKey, { 'X-Bin-Meta': 'false' }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const raw = unwrapBin(await response.json());
      const data = normalizeContent(raw);
      cache = { data, at: current };
      lastValid = data;
      return { data, source: 'live' };
    } catch {
      if (lastValid) return { data: lastValid, source: 'stale' };
      return { data: FALLBACK_CONTENT, source: 'fallback' };
    }
  }
  /** Vide le cache mémoire (utilisé après une écriture depuis l'administration). */
  getContent.reset = () => {
    cache = null;
  };
  return getContent;
}
