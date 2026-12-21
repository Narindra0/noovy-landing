import { createAdmin } from '../../server/admin.mjs';

/**
 * Fonction Netlify : GET / POST /api/admin
 * - GET : lit le contenu brut du Google Sheet.
 * - POST : écrit le contenu via le script Apps Script (doPost).
 * Protégée par l'en-tête X-Admin-Token (variable ADMIN_TOKEN côté serveur).
 */
const admin = createAdmin({
  getUrl: () => process.env.CONTENT_URL,
  getToken: () => process.env.ADMIN_TOKEN,
  getWriteToken: () => process.env.SHEET_WRITE_TOKEN || process.env.ADMIN_TOKEN,
});

export default async (request) => admin.handle(request);
