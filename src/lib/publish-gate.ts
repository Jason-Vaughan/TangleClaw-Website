/**
 * Pacific Time (America/Los_Angeles) editorial publish gate & staging preview guard.
 *
 * Ensures Tuesday 9:00 AM PT scheduled releases evaluate strictly in Pacific Time
 * (never drifting across UTC midnight) while allowing stage.tangleclaw.com and local
 * dev to preview scheduled and draft posts with explicit status banners.
 */

export type PublishStatus = "published" | "scheduled" | "draft";

/**
 * Return today's calendar date (`YYYY-MM-DD`) in `America/Los_Angeles` (Pacific Time).
 *
 * @param {Date} [now=new Date()] - Reference instant (injectable for deterministic tests).
 * @returns {string} ISO date string `YYYY-MM-DD` in Pacific Time.
 */
export function getTodayPT(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * Determine whether scheduled/draft editorial previews are enabled in the current runtime.
 * ALWAYS returns `false` on Production (`tangleclaw.com`) unless explicitly overridden.
 *
 * @returns {boolean} True on `stage.tangleclaw.com`, Vercel preview deployments, or local dev.
 */
export function isPreviewQueueEnabled(): boolean {
  if (
    process.env.SHOW_SCHEDULED_POSTS === "true" ||
    process.env.NEXT_PUBLIC_PREVIEW_SCHEDULED === "true"
  ) {
    return true;
  }
  if (
    process.env.SHOW_SCHEDULED_POSTS === "false" ||
    process.env.NEXT_PUBLIC_PREVIEW_SCHEDULED === "false"
  ) {
    return false;
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL?.includes("stage.")) return true;
  if (process.env.VERCEL_URL?.includes("stage")) return true;
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return true;
  return process.env.NODE_ENV === "development";
}

/**
 * Check whether an editorial post is live for public production consumption
 * (used by sitemap.xml, rss.xml, llms.txt, and Production routes).
 *
 * @param {PublishStatus} status - Post status (`published`, `scheduled`, or `draft`).
 * @param {string} publishedAt - Scheduled/published PT date (`YYYY-MM-DD`).
 * @param {string} [todayPT] - Optional override for current PT date (`YYYY-MM-DD`).
 * @returns {boolean} True when the post is publicly live.
 */
export function isLiveInProduction(
  status: PublishStatus,
  publishedAt: string,
  todayPT: string = getTodayPT(),
): boolean {
  if (status === "draft") return false;
  if (status === "published") return publishedAt <= todayPT;
  if (status === "scheduled") return publishedAt <= todayPT;
  return false;
}

/**
 * Classify how a post should render in the current environment (`live`, `scheduled-preview`,
 * `draft-preview`, or `hidden`).
 *
 * @param {PublishStatus} status - Post status.
 * @param {string} publishedAt - Post PT date (`YYYY-MM-DD`).
 * @param {{ includePreview?: boolean; todayPT?: string }} [opts] - Gate options.
 * @returns {"live" | "scheduled-preview" | "draft-preview" | "hidden"} Visibility state.
 */
export function resolvePostVisibility(
  status: PublishStatus,
  publishedAt: string,
  opts?: { includePreview?: boolean; todayPT?: string },
): "live" | "scheduled-preview" | "draft-preview" | "hidden" {
  const todayPT = opts?.todayPT ?? getTodayPT();
  const includePreview = opts?.includePreview ?? isPreviewQueueEnabled();

  if (isLiveInProduction(status, publishedAt, todayPT)) {
    return "live";
  }
  if (!includePreview) {
    return "hidden";
  }
  return status === "draft" ? "draft-preview" : "scheduled-preview";
}
