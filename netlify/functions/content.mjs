import { createContentLoader } from '../../server/content.mjs';

/**
 * Fonction Netlify : GET /api/content
 * Récupère le JSON du bin JSONBin, valide les champs et met en cache 5 minutes.
 */
const getContent = createContentLoader({
  getBinId: () => process.env.JSONBIN_BIN_ID,
  getMasterKey: () => process.env.JSONBIN_MASTER_KEY,
});

export default async () => {
  const { data, source } = await getContent();
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=60, s-maxage=300',
      'X-Content-Source': source,
    },
  });
};
