/**
 * Browser-safe date formatting and shared types for TangleClaw in Action case studies.
 * Kept strictly free of Node.js built-ins so client components can import cleanly.
 */

export type ContentFormat = "case-study" | "field-note" | "dispatch";
export type VerificationStatus =
  | "ci-reproduced"
  | "self-reported"
  | "audited-internal"
  | "operator-verified";

/**
 * Format an ISO `YYYY-MM-DD` date string as a readable US English date (e.g. `Jan 5, 2027`).
 *
 * @param {string} isoDate - Calendar date string `YYYY-MM-DD`.
 * @returns {string} Human-readable date string anchored to America/Los_Angeles.
 */
export function formatPtDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 17, 0, 0));
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(dt);
}
