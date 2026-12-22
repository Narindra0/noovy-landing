/**
 * Administration du contenu : lecture brute du JSON JSONBin et écriture par
 * remplacement complet du bin. Authentification par jeton partagé.
 * Module partagé entre la fonction Netlify et le middleware Vite local.
 */

import { binHeaders, readBinUrl, unwrapBin, writeBinUrl } from './jsonbin.mjs';

export const CONTENT_SECTIONS = ['settings', 'projects', 'team', 'testimonials', 'offers', 'stats'];
export const ADMIN_TIMEOUT_MS = 15000;
const MAX_ROWS = 100;
const MAX_FIELDS = 40;
const MAX_VALUE_LEN = 5000;

/** Comparaison à temps constant de deux jetons. */
export function tokenMatches(provided, expected) {
  const a = String(provided ?? '');
  const b = String(expected ?? '');
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Ne garde que des lignes plates (texte, nombre, booléen). */
function cleanRow(row) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return null;
  const out = {};
  let count = 0;
  for (const rawKey of Object.keys(row)) {
    if (count >= MAX_FIELDS) break;
    const key = String(rawKey).replace(/\u0000/g, '').trim().slice(0, 80);
    if (!key) continue;
    const value = row[rawKey];
    if (value === null || value === undefined) {
      out[key] = '';
    } else if (typeof value === 'boolean') {
      out[key] = value;
    } else if (typeof value === 'number') {
      out[key] = Number.isFinite(value) ? value : '';
    } else if (typeof value === 'string') {
      out[key] = value.replace(/\u0000/g, '').slice(0, MAX_VALUE_LEN);
    } else {
      continue; // Les valeurs imbriquées ne sont pas acceptées.
    }
    count += 1;
  }
  return Object.keys(out).length > 0 ? out : null;
}

/** Valide la forme du contenu brut (les 6 listes de lignes). */
export function sanitizeRawContent(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const out = {};
  for (const section of CONTENT_SECTIONS) {
    const rows = Array.isArray(source[section]) ? source[section] : [];
    out[section] = rows.map(cleanRow).filter(Boolean).slice(0, MAX_ROWS);
  }
  return out;
}

const jsonResponse = (status, payload) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });

/** Extrait un message d'erreur lisible depuis une réponse JSONBin. */
async function binError(response) {
  let detail = '';
  try {
    const text = await response.text();
    try {
      const payload = JSON.parse(text);
      detail = payload?.message || payload?.error || '';
      if (typeof detail !== 'string') detail = '';
    } catch {
      detail = text.replace(/\s+/g, ' ').trim().slice(0, 160);
    }
  } catch {
    detail = '';
  }
  return `JSONBin HTTP ${response.status}${detail ? ` — ${detail}` : ''}`;
}

/**
 * Client d'administration.
 * @param {object} options
 * @param {() => string | undefined} options.getBinId Identifiant du bin (JSONBIN_BIN_ID)
 * @param {() => string | undefined} options.getMasterKey Clé maître JSONBin (JSONBIN_MASTER_KEY)
 * @param {() => string | undefined} options.getToken Jeton d'accès à l'interface (ADMIN_TOKEN)
 * @param {typeof fetch} [options.fetchImpl]
 */
export function createAdmin({
  getBinId,
  getMasterKey,
  getToken,
  fetchImpl = (...args) => fetch(...args),
} = {}) {
  async function fetchBin(url, init) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ADMIN_TIMEOUT_MS);
    try {
      return await fetchImpl(url, { redirect: 'follow', ...init, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  async function readRaw() {
    const response = await fetchBin(readBinUrl(getBinId?.()), {
      method: 'GET',
      headers: binHeaders(getMasterKey?.(), { 'X-Bin-Meta': 'false' }),
    });
    if (!response.ok) throw new Error(await binError(response));
    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error('JSONBin a renvoyé une réponse invalide');
    }
    return sanitizeRawContent(unwrapBin(payload));
  }

  async function writeRaw(content) {
    const sanitized = sanitizeRawContent(content);
    const response = await fetchBin(writeBinUrl(getBinId?.()), {
      method: 'PUT',
      headers: binHeaders(getMasterKey?.(), { 'Content-Type': 'application/json' }),
      body: JSON.stringify(sanitized),
    });
    if (!response.ok) throw new Error(await binError(response));
    return sanitized;
  }

  /** @param {Request} request */
  async function handle(request) {
    const token = String(getToken?.() || '').trim();
    if (!token) {
      return jsonResponse(503, { ok: false, error: 'admin_not_configured' });
    }
    if (!tokenMatches(request.headers.get('x-admin-token'), token)) {
      return jsonResponse(401, { ok: false, error: 'unauthorized' });
    }
    const method = request.method.toUpperCase();
    try {
      if (method === 'GET') {
        const content = await readRaw();
        return jsonResponse(200, { ok: true, content });
      }
      if (method === 'POST' || method === 'PUT') {
        let body;
        try {
          body = JSON.parse(await request.text());
        } catch {
          return jsonResponse(400, { ok: false, error: 'invalid_json' });
        }
        const saved = await writeRaw(body);
        return jsonResponse(200, { ok: true, content: saved });
      }
      return jsonResponse(405, { ok: false, error: 'method_not_allowed' });
    } catch (error) {
      return jsonResponse(502, {
        ok: false,
        error: 'upstream_error',
        detail: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return { handle, readRaw, writeRaw };
}
