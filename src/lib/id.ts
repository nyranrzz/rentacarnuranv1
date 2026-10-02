/**
 * Collision-resistant id for client-side records.
 *
 * `crypto.randomUUID` only exists in a secure context (https or localhost), so
 * a deployment served over plain http would otherwise crash the booking flow
 * the moment it tried to save. The fallback is not cryptographically random —
 * it only has to be unique among the records in one browser.
 */
export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
