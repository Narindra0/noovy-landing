import { createAdmin } from '../../server/admin.mjs';

/**
 * Fonction Netlify : GET / POST /api/admin
 * - GET : lit le contenu brut du bin JSONBin.
 * - POST : remplace le contenu du bin JSONBin.
 * Protégée par l'en-tête X-Admin-Token (variable ADMIN_TOKEN côté serveur).
 */
const admin = createAdmin({
  getBinId: () => process.env.JSONBIN_BIN_ID,
  getMasterKey: () => process.env.JSONBIN_MASTER_KEY,
  getToken: () => process.env.ADMIN_TOKEN,
});

export default async (request) => admin.handle(request);
