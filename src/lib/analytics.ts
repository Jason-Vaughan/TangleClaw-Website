"use client";

import posthog from "posthog-js";

export type AnalyticsEventName =
  | "cta_click"
  | "case_study_view"
  | "case_study_scroll_depth"
  | "case_study_external_proof_click"
  | "case_study_submit_click"
  | "newsletter_signup_submit"
  | "newsletter_signup_result"
  | "rss_subscribe_click"
  | "cli_command_copy"
  | "fleet_pack_download";

const hasPostHogKey = Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim());

/**
 * Capture a cookieless, zero-PII custom conversion or engagement event via PostHog.
 * Safely no-ops on the server or when NEXT_PUBLIC_POSTHOG_KEY is not configured.
 *
 * @param {AnalyticsEventName} name - Canonical event name from the TangleClaw taxonomy.
 * @param {Record<string, string | number | boolean | undefined>} [props] - Non-PII event properties.
 */
export function trackEvent(
  name: AnalyticsEventName,
  props?: Record<string, string | number | boolean | undefined>,
): void {
  if (typeof window === "undefined" || !hasPostHogKey) return;
  try {
    const clean: Record<string, string | number | boolean> = {};
    if (props) {
      for (const [key, val] of Object.entries(props)) {
        if (val !== undefined) clean[key] = val;
      }
    }
    posthog.capture(name, clean);
  } catch {
    // Analytics must never interrupt UX
  }
}
