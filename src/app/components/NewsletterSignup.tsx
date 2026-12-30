"use client";

import { useState, type FormEvent } from "react";
import { Rss } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import css from "./NewsletterSignup.module.css";

interface NewsletterSignupProps {
  source: "case_studies_index" | "case_study_footer" | "homepage";
  sourceSlug?: string;
  heading?: string;
  subcopy?: string;
  buttonLabel?: string;
  id?: string;
}

/**
 * Tasteful Tuesday Dispatch newsletter signup strip backed by POST /api/newsletter/subscribe
 * (Resend Audiences + instant operator notification) with honeypot protection and zero-PII PostHog tracking.
 *
 * @param {NewsletterSignupProps} props - Surface context and optional copy overrides.
 */
export default function NewsletterSignup({
  source,
  sourceSlug,
  heading = "One evidence-backed case study every Tuesday",
  subcopy = "Published at 6:00 AM PT. No hype, no drip sequences — unsubscribe in one click, or follow via RSS.",
  buttonLabel = "Subscribe",
  id,
}: NewsletterSignupProps) {
  const [email, setEmail] = useState("");
  const [botField, setBotField] = useState("");
  const [state, setState] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  /**
   * Submit email to /api/newsletter/subscribe and emit non-PII analytics events.
   *
   * @param {FormEvent<HTMLFormElement>} event - Form submit event.
   */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setState("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setState("submitting");
    setMessage("");
    trackEvent("newsletter_signup_submit", {
      source_surface: source,
      source_slug: sourceSlug,
    });

    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          sourceSurface: source,
          sourcePath: typeof window !== "undefined" ? window.location.pathname : "/case-studies",
          sourceSlug,
          bot_field: botField,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        status?: string;
        error?: string;
      };

      if (res.ok && data.ok) {
        const resultStatus = data.status === "already_subscribed" ? "already_subscribed" : "success";
        setState("success");
        setMessage(
          resultStatus === "already_subscribed"
            ? "You are already on the Tuesday Dispatch list."
            : "Subscribed. Next evidence-backed dispatch lands Tuesday at 6:00 AM PT.",
        );
        setEmail("");
        trackEvent("newsletter_signup_result", {
          source_surface: source,
          source_slug: sourceSlug,
          status: resultStatus,
        });
      } else {
        setState("error");
        setMessage(
          data.error || "Could not complete signup right now. You can follow via /rss.xml.",
        );
        trackEvent("newsletter_signup_result", {
          source_surface: source,
          source_slug: sourceSlug,
          status: "error",
          error_code: data.status || String(res.status),
        });
      }
    } catch {
      setState("error");
      setMessage("Network error during signup. Follow every Tuesday drop via /rss.xml.");
      trackEvent("newsletter_signup_result", {
        source_surface: source,
        source_slug: sourceSlug,
        status: "error",
        error_code: "network",
      });
    }
  }

  return (
    <section id={id} className={css.card} aria-label="Tuesday Dispatch newsletter signup">
      <small>TUESDAY DISPATCH · 06:00 PT</small>
      <h3>{heading}</h3>
      <p className={css.copy}>{subcopy}</p>

      <form className={css.form} onSubmit={handleSubmit} noValidate>
        <label className={css.srOnly} htmlFor={`nl-email-${source}`}>
          Email address
        </label>
        <input
          id={`nl-email-${source}`}
          type="email"
          name="email"
          autoComplete="email"
          required
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={state === "submitting"}
          className={css.input}
        />
        <input
          type="text"
          name="company_website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={botField}
          onChange={(e) => setBotField(e.target.value)}
          className={css.honeypot}
        />
        <button
          type="submit"
          className="button primary"
          disabled={state === "submitting"}
        >
          {state === "submitting" ? "Joining..." : buttonLabel}
        </button>
      </form>

      <div className={css.footerRow}>
        <p
          role="status"
          aria-live="polite"
          className={
            state === "success"
              ? css.statusOk
              : state === "error"
                ? css.statusErr
                : css.statusIdle
          }
        >
          {message}
        </p>
        <a
          href="/rss.xml"
          className={css.rssLink}
          onClick={() => trackEvent("rss_subscribe_click", { source_surface: source })}
        >
          <Rss size={13} aria-hidden="true" />
          <span>or follow /rss.xml</span>
        </a>
      </div>
    </section>
  );
}
