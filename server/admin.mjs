/**
 * Administration du contenu : lecture brute du JSON distant et écriture via
 * le script Apps Script (doPost). Authentification par jeton partagé.
 * Module partagé entre la fonction Netlify et le middleware Vite local.
 */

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

/**
 * Client d'administration.
 * @param {object} options
 * @param {() => string | undefined} options.getUrl URL JSON (CONTENT_URL)
 * @param {() => string | undefined} options.getToken Jeton d'accès à l'interface (ADMIN_TOKEN)
 * @param {() => string | undefined} [options.getWriteToken] Jeton envoyé au script (SHEET_WRITE_TOKEN, sinon ADMIN_TOKEN)
 * @param {typeof fetch} [options.fetchImpl]
 */
export function createAdmin({
  getUrl,
  getToken,
  getWriteToken,
  fetchImpl = (...args) => fetch(...args),
} = {}) {
  const writeToken = () => String(getWriteToken?.() || getToken?.() || '');

  async function fetchRemote(method, body) {
    const url = String(getUrl?.() || '').trim();
    if (!url) throw new Error('CONTENT_URL manquante');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ADMIN_TIMEOUT_MS);
    try {
      return await fetchImpl(url, {
        method,
        redirect: 'follow',
        headers: { Accept: 'application/json', 'Content-Type': 'text/plain;charset=utf-8' },
        body,
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  async function readRaw() {
    const response = await fetchRemote('GET');
    if (!response.ok) {
      let snippet = '';
      try {
        snippet = (await response.text()).replace(/\s+/g, ' ').trim().slice(0, 160);
      } catch {
        snippet = '';
      }
      throw new Error(`HTTP ${response.status}${snippet ? ` — ${snippet}` : ''}`);
    }
    const raw = await response.json();
    return sanitizeRawContent(raw);
  }

  async function writeRaw(content) {
    const sanitized = sanitizeRawContent(content);
    const response = await fetchRemote(
      'POST',
      JSON.stringify({ token: writeToken(), content: sanitized }),
    );
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    if (!response.ok || !payload || payload.ok !== true) {
      const reason = payload && typeof payload.error === 'string' ? payload.error : `HTTP ${response.status}`;
      throw new Error(reason);
    }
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
