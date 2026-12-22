export interface LoadedContent {
  data: {
    settings: { key: string; value: string }[];
    projects: Record<string, unknown>[];
    team: Record<string, unknown>[];
    testimonials: Record<string, unknown>[];
    offers: Record<string, unknown>[];
    stats: { key: string; label: string; value: string; detail: string }[];
  };
  source: 'live' | 'cache' | 'stale' | 'fallback';
}

export const CACHE_TTL_MS: number;
export const FALLBACK_CONTENT: LoadedContent['data'];
export function normalizeContent(raw: unknown): LoadedContent['data'];
export interface ContentLoader {
  (): Promise<LoadedContent>;
  reset: () => void;
}
export function createContentLoader(options: {
  getBinId?: () => string | undefined;
  getMasterKey?: () => string | undefined;
  ttlMs?: number;
  timeoutMs?: number;
  now?: () => number;
  fetchImpl?: typeof fetch;
}): ContentLoader;
