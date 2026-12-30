import { NextResponse } from "next/server";
import { Resend } from "resend";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Escape HTML special characters before interpolating user input into email templates.
 *
 * @param {string | undefined | null} value - Untrusted input string.
 * @returns {string} HTML-escaped string.
 */
function escapeHtml(value: string | undefined | null): string {
  if (!value) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Format current timestamp in both Pacific Time and UTC for operator notifications.
 *
 * @returns {{ pt: string; utc: string }} Dual formatted timestamps.
 */
function formatTimestamps(): { pt: string; utc: string } {
  const now = new Date();
  const pt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(now);
  return { pt: `${pt} PT`, utc: now.toISOString() };
}

/**
 * Handle TangleClaw Tuesday Dispatch newsletter signups via Resend.
 * - Rejects honeypot bots silently (`bot_field` or `company_website`)
 * - Validates and normalizes subscriber email
 * - Upserts into Resend Audiences when `RESEND_AUDIENCE_ID` is configured
 * - Immediately notifies the operator via Resend email (`NEWSLETTER_NOTIFY_EMAIL`)
 * - Fails gracefully with HTTP 503 if `RESEND_API_KEY` is unset (zero build/runtime crashes)
 *
 * @param {Request} request - Incoming POST JSON request.
 * @returns {Promise<NextResponse>} JSON status response.
 */
export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
    }

    // Honeypot check (accepts both bot_field and company_website silently to fool bots)
    const honeypot = String(body.bot_field ?? body.company_website ?? "").trim();
    if (honeypot) {
      return NextResponse.json({ ok: true, status: "subscribed" });
    }

    const email = String(body.email ?? "")
      .trim()
      .toLowerCase();
    if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    const sourcePath = String(body.sourcePath ?? body.sourceSurface ?? "/case-studies")
      .trim()
      .slice(0, 160);
    const sourceSlug = String(body.sourceSlug ?? "")
      .trim()
      .slice(0, 120);

    const apiKey = process.env.RESEND_API_KEY?.trim();
    if (!apiKey || apiKey === "re_dummy_build_key") {
      return NextResponse.json(
        {
          ok: false,
          status: "unconfigured",
          error:
            "Newsletter signup is not active in this environment yet. You can follow every Tuesday release via /rss.xml.",
        },
        { status: 503 },
      );
    }

    const resend = new Resend(apiKey);
    const audienceId = process.env.RESEND_AUDIENCE_ID?.trim();
    let audienceStatus: "added" | "already_subscribed" | "skipped" | "failed" = "skipped";

    if (audienceId) {
      try {
        const contactRes = await resend.contacts.create({
          audienceId,
          email,
          unsubscribed: false,
        });
        if (contactRes.error) {
          const msg = contactRes.error.message.toLowerCase();
          audienceStatus = msg.includes("already") ? "already_subscribed" : "failed";
        } else {
          audienceStatus = "added";
        }
      } catch {
        audienceStatus = "failed";
      }
    }

    const notifyTo =
      process.env.NEWSLETTER_NOTIFY_EMAIL?.trim() ||
      process.env.NEWSLETTER_ALERT_TO?.trim() ||
      "support@visualworksav.com";
    const fromEmail =
      process.env.RESEND_FROM_EMAIL?.trim() || "TangleClaw <onboarding@resend.dev>";

    const { pt, utc } = formatTimestamps();
    const safeEmail = escapeHtml(email);
    const safeSource = escapeHtml(sourcePath);
    const safeSlug = escapeHtml(sourceSlug || "—");
    const safeAudience = escapeHtml(audienceStatus);

    const { error: sendError } = await resend.emails.send({
      from: fromEmail,
      to: [notifyTo],
      replyTo: email,
      subject: `TangleClaw Newsletter Signup — ${email}`,
      text: [
        "New TangleClaw Tuesday Dispatch signup:",
        `Email: ${email}`,
        `Source: ${sourcePath}${sourceSlug ? ` (${sourceSlug})` : ""}`,
        `Time (PT): ${pt}`,
        `Time (UTC): ${utc}`,
        `Resend Audience: ${audienceStatus}`,
      ].join("\n"),
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; color: #102b55;">
          <h2 style="margin-bottom: 12px;">TangleClaw Newsletter Signup</h2>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;"><strong>Subscriber</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;"><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;"><strong>Source Path</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${safeSource}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;"><strong>Article Slug</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${safeSlug}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;"><strong>Timestamp (PT)</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${escapeHtml(pt)}</td></tr>
            <tr><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;"><strong>Timestamp (UTC)</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${escapeHtml(utc)}</td></tr>
            <tr><td style="padding: 8px 0;"><strong>Resend Audience</strong></td><td style="padding: 8px 0;">${safeAudience}</td></tr>
          </table>
        </div>
      `,
    });

    if (sendError && audienceStatus !== "added" && audienceStatus !== "already_subscribed") {
      return NextResponse.json(
        { ok: false, error: "Could not complete signup right now. Try again or use /rss.xml." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      ok: true,
      status: audienceStatus === "already_subscribed" ? "already_subscribed" : "subscribed",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unexpected error processing signup. Follow via /rss.xml anytime." },
      { status: 500 },
    );
  }
}
