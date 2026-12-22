export const JSONBIN_API_BASE: string;
export function readBinUrl(binId: unknown): string;
export function writeBinUrl(binId: unknown): string;
export function binHeaders(masterKey: unknown, extra?: Record<string, string>): Record<string, string>;
export function unwrapBin(payload: unknown): unknown;
