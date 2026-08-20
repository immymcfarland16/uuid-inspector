import { randomUUID } from 'node:crypto';

export interface UuidInfo {
  canonical: string;
  version: number;
  versionLabel: string;
  variant: string;
  variantBits: string;
  timestamp: string | null;
}

export interface VariantInfo {
  label: string;
  bits: string;
}

const CANONICAL_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const VERSION_LABELS: Record<number, string> = {
  0: 'nil or unknown (v0)',
  1: 'time-based (v1)',
  2: 'DCE security (v2)',
  3: 'name-based MD5 (v3)',
  4: 'random (v4)',
  5: 'name-based SHA-1 (v5)',
  6: 'reordered time (v6)',
  7: 'Unix epoch time (v7)',
  8: 'custom (v8)',
};

export class UuidParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UuidParseError';
  }
}

function stripUrn(value: string): string {
  return value.toLowerCase().startsWith('urn:uuid:') ? value.slice(9) : value;
}

export function normalizeUuid(input: string): string {
  const candidate = stripUrn(input.trim());
  if (!CANONICAL_PATTERN.test(candidate)) {
    throw new UuidParseError(`invalid UUID: ${input}`);
  }
  return candidate.toLowerCase();
}

export function isUuid(input: string): boolean {
  try {
    normalizeUuid(input);
    return true;
  } catch {
    return false;
  }
}

export function decodeVariant(canonical: string): VariantInfo {
  const nibble = canonical[19].toLowerCase();
  const value = Number.parseInt(nibble, 16);
  if ((value & 0x8) === 0) {
    return { label: 'NCS backward compatibility', bits: '0xxx' };
  }
  if ((value & 0xc) === 0x8) {
    return { label: 'RFC 4122', bits: '10xx' };
  }
  if ((value & 0xe) === 0xc) {
    return { label: 'Microsoft GUID', bits: '110x' };
  }
  return { label: 'future reserved', bits: '111x' };
}

function safeIso(ms: number): string | null {
  const limit = 8_640_000_000_000_000;
  if (!Number.isFinite(ms) || ms < -limit || ms > limit) {
    return null;
  }
  return new Date(ms).toISOString();
}

function decodeTimestamp(canonical: string, version: number): string | null {
  const hex = canonical.replaceAll('-', '');
  if (version === 1) {
    const timeLow = BigInt(`0x${hex.slice(0, 8)}`);
    const timeMid = BigInt(`0x${hex.slice(8, 12)}`);
    const timeHigh = BigInt(`0x${hex.slice(12, 16)}`) & 0x0fffn;
    const ticks = (timeHigh << 48n) | (timeMid << 32n) | timeLow;
    const unixMs = Number(ticks / 10_000n) - 12_219_292_800_000;
    return safeIso(unixMs);
  }
  if (version === 7) {
    const unixMs = Number(BigInt(`0x${hex.slice(0, 12)}`));
    return safeIso(unixMs);
  }
  return null;
}

export function inspectUuid(input: string): UuidInfo {
  const canonical = normalizeUuid(input);
  const version = Number.parseInt(canonical[14], 16);
  const variant = decodeVariant(canonical);
  return {
    canonical,
    version,
    versionLabel: VERSION_LABELS[version] ?? 'unknown',
    variant: variant.label,
    variantBits: variant.bits,
    timestamp: decodeTimestamp(canonical, version),
  };
}

export function generateUuid(): string {
  return randomUUID();
}
