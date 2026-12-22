/**
 * Petits utilitaires pour l'API JSONBin.io v3.
 * Le bin contient l'objet brut { settings, projects, team, testimonials, offers, stats }.
 * La clé maître reste côté serveur (jamais exposée au navigateur).
 */

export const JSONBIN_API_BASE = 'https://api.jsonbin.io/v3/b';

/** URL de lecture du dernier contenu du bin. */
export function readBinUrl(binId) {
  const id = String(binId ?? '').trim();
  if (!id) throw new Error('JSONBIN_BIN_ID manquante');
  return `${JSONBIN_API_BASE}/${encodeURIComponent(id)}/latest`;
}

/** URL de remplacement complet du contenu du bin. */
export function writeBinUrl(binId) {
  const id = String(binId ?? '').trim();
  if (!id) throw new Error('JSONBIN_BIN_ID manquante');
  return `${JSONBIN_API_BASE}/${encodeURIComponent(id)}`;
}

/** En-têtes JSONBin : clé maître obligatoire. */
export function binHeaders(masterKey, extra = {}) {
  const key = String(masterKey ?? '').trim();
  if (!key) throw new Error('JSONBIN_MASTER_KEY manquante');
  return { Accept: 'application/json', 'X-Master-Key': key, ...extra };
}

/** Retire l'enveloppe { record, metadata } si elle est présente. */
export function unwrapBin(payload) {
  if (
    payload &&
    typeof payload === 'object' &&
    !Array.isArray(payload) &&
    payload.record &&
    typeof payload.record === 'object' &&
    !Array.isArray(payload.record) &&
    'metadata' in payload
  ) {
    return payload.record;
  }
  return payload;
}
