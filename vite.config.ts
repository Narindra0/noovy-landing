import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { createAdmin } from "./server/admin.mjs";
import { createContentLoader } from "./server/content.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Lecture brute d'un fichier .env, sans expansion des `$`.
 * Les clés JSONBin commencent par `$2a$10$…` : l'expansion de loadEnv les tronque.
 */
function readRawEnvFile(file: string): Record<string, string> {
  try {
    const out: Record<string, string> = {};
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
      if (!match) continue;
      let value = match[2].trim();
      if (
        value.length >= 2 &&
        ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))
      ) {
        value = value.slice(1, -1);
      }
      out[match[1]] = value;
    }
    return out;
  } catch {
    return {};
  }
}

/** Variables serveur lues dans .env / .env.local / .env.[mode] / .env.[mode].local. */
function readServerEnv(mode: string): Record<string, string> {
  const merged: Record<string, string> = {};
  for (const file of [".env", ".env.local", `.env.${mode}`, `.env.${mode}.local`]) {
    Object.assign(merged, readRawEnvFile(path.resolve(__dirname, file)));
  }
  return merged;
}

interface ApiEnv {
  binId: string;
  masterKey: string;
  adminToken: string;
}

/**
 * API locale (dev et préversion) :
 * - GET /api/content : même logique que la fonction Netlify (redirections suivies, validation, cache 5 min, repli).
 * - /api/admin : lecture et écriture du contenu distant (protégé par ADMIN_TOKEN).
 */
function contentApiPlugin({ binId, masterKey, adminToken }: ApiEnv): Plugin {
  const getContent = createContentLoader({
    getBinId: () => process.env.JSONBIN_BIN_ID || binId,
    getMasterKey: () => process.env.JSONBIN_MASTER_KEY || masterKey,
  });
  const admin = createAdmin({
    getBinId: () => process.env.JSONBIN_BIN_ID || binId,
    getMasterKey: () => process.env.JSONBIN_MASTER_KEY || masterKey,
    getToken: () => process.env.ADMIN_TOKEN || adminToken,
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
  const env = readServerEnv(mode);
  const binId = env.JSONBIN_BIN_ID || process.env.JSONBIN_BIN_ID || "";
  const masterKey = env.JSONBIN_MASTER_KEY || process.env.JSONBIN_MASTER_KEY || "";
  const adminToken = env.ADMIN_TOKEN || process.env.ADMIN_TOKEN || "";
  return {
    plugins: [react(), tailwindcss(), viteSingleFile(), contentApiPlugin({ binId, masterKey, adminToken })],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
  };
});
