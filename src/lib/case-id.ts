import { customAlphabet } from 'nanoid';

// Crockford base32 excluding easily confused characters: I, O, 1, 0
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const nanoid = customAlphabet(ALPHABET, 6);

/**
 * Generates an opaque, human-readable, non-sequential Case ID.
 * Format: CRS-XXXXXX (e.g., CRS-7K3NPR)
 */
export function generateCaseId(): string {
  return `CRS-${nanoid()}`;
}

export function isValidCaseId(id: string): boolean {
  return /^CRS-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/.test(id);
}

