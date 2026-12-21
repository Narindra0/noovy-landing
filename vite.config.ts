import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { createAdmin } from "./server/admin.mjs";
import { createContentLoader } from "./server/content.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ApiEnv {
  contentUrl: string;
  adminToken: string;
  writeToken: string;
}

/**
 * API locale (dev et préversion) :
 * - GET /api/content : même logique que la fonction Netlify (redirections suivies, validation, cache 5 min, repli).
 * - /api/admin : lecture et écriture du contenu distant (protégé par ADMIN_TOKEN).
 */
function contentApiPlugin({ contentUrl, adminToken, writeToken }: ApiEnv): Plugin {
  const getContent = createContentLoader({
    getUrl: () => process.env.CONTENT_URL || contentUrl,
  });
  const admin = createAdmin({
    getUrl: () => process.env.CONTENT_URL || contentUrl,
    getToken: () => process.env.ADMIN_TOKEN || adminToken,
    getWriteToken: () => process.env.SHEET_WRITE_TOKEN || writeToken || process.env.ADMIN_TOKEN || adminToken,
  });

  const contentMiddleware = (req: { url?: string }, res: any, next: () => void) => {
    const pathname = (req.url || "").split("?")[0];
    if (pathname !== "/api/content") return next();
    getContent()
      .then(({ data, source }) => {
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "public, max-age=60, s-maxage=300");
        res.setHeader("X-Content-Source", source);
        res.end(JSON.stringify(data));
      })
      .catch(() => {
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify({ settings: [], projects: [], team: [], testimonials: [], offers: [], stats: [] }));
      });
  };

  const adminMiddleware = async (req: any, res: any, next: () => void) => {
    const pathname = (req.url || "").split("?")[0];
    if (pathname !== "/api/admin") return next();
    try {
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers || {})) {
        if (typeof value === "string") headers.set(key, value);
      }
      const method = String(req.method || "GET").toUpperCase();
      let body: Buffer | undefined;
      if (method === "POST" || method === "PUT") {
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(Buffer.from(chunk));
        body = Buffer.concat(chunks);
      }
      const request = new Request(`http://localhost${req.url || "/api/admin"}`, {
        method,
        headers,
        body: body ? body.toString("utf8") : undefined,
      });
      const response = await admin.handle(request);
      res.statusCode = response.status;
      response.headers.forEach((value, key) => res.setHeader(key, value));
      res.end(await response.text());
      if (response.ok && method !== "GET") getContent.reset();
    } catch {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ ok: false, error: "server_error" }));
    }
  };

  return {
    name: "noovy-content-api",
    configureServer(server) {
      server.middlewares.use(contentMiddleware);
      server.middlewares.use(adminMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(contentMiddleware);
      server.middlewares.use(adminMiddleware);
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const contentUrl = env.CONTENT_URL || process.env.CONTENT_URL || "";
  const adminToken = env.ADMIN_TOKEN || process.env.ADMIN_TOKEN || "";
  const writeToken = env.SHEET_WRITE_TOKEN || process.env.SHEET_WRITE_TOKEN || "";
  return {
    plugins: [react(), tailwindcss(), viteSingleFile(), contentApiPlugin({ contentUrl, adminToken, writeToken })],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
  };
});
