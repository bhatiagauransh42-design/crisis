/**
 * Security Rule: Strictly Prohibit PII in text fields.
 * Scans user input for potential personal identifiers:
 * - Email addresses
 * - Phone numbers (common international/domestic formats)
 * - Roll numbers / Student IDs (e.g., standard academic pattern matches)
 */

const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
const PHONE_REGEX = /\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/;
const STUDENT_ID_REGEX = /\b(?:[A-Z0-9]{2,4}[-_\s]?)?\d{6,10}\b/;

export interface PiiScanResult {
  hasPii: boolean;
  warnings: string[];
}

export function scanForPii(text: string): PiiScanResult {
  const warnings: string[] = [];

  if (EMAIL_REGEX.test(text)) {
    warnings.push('Possible email address detected. Please remove all personal identifiers.');
  }

  if (PHONE_REGEX.test(text)) {
    warnings.push('Possible phone number detected. Please remove contact details.');
  }

  if (STUDENT_ID_REGEX.test(text)) {
    warnings.push('Possible student roll number / registration number detected. All records must remain strictly anonymous.');
  }

  return {
    hasPii: warnings.length > 0,
    warnings,
  };
}

