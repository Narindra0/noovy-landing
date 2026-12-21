export const CONTENT_SECTIONS: string[];
export const ADMIN_TIMEOUT_MS: number;
export function tokenMatches(provided: unknown, expected: unknown): boolean;
export function sanitizeRawContent(raw: unknown): Record<string, Record<string, unknown>[]>;
export interface AdminClient {
  handle: (request: Request) => Promise<Response>;
  readRaw: () => Promise<Record<string, Record<string, unknown>[]>>;
  writeRaw: (content: unknown) => Promise<Record<string, Record<string, unknown>[]>>;
}
export function createAdmin(options: {
  getUrl?: () => string | undefined;
  getToken?: () => string | undefined;
  getWriteToken?: () => string | undefined;
  fetchImpl?: typeof fetch;
}): AdminClient;
