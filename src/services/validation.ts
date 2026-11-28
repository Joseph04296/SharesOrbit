export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Accepts Malawian mobile numbers (8 or 9 prefixes) and 7-digit landlines.
 * Examples: 0991234567, 0912345678, 0881234567, +265812345678, 265991234567,
 * 012345678 (landline).
 */
export function isValidMalawiPhone(phone: string): boolean {
  let normalized = phone.replace(/[\s()-]/g, '');
  if (normalized.startsWith('+')) normalized = normalized.slice(1);
  if (normalized.startsWith('265')) normalized = normalized.slice(3);
  if (normalized.startsWith('0')) normalized = normalized.slice(1);

  return /^[89]\d{8}$/.test(normalized) || /^1\d{6}$/.test(normalized);
}

export function isStrongPassword(password: string): boolean {
  return password.length >= 8 && /[a-zA-Z]/.test(password) && /\d/.test(password);
}
