import Link from "next/link";
import { ArrowRight, CalendarClock } from "lucide-react";
import {
  formatPtDate,
  getNextScheduledTeaser,
  getVisibleCaseStudies,
} from "@/data/case-studies";
import css from "./InActionSpotlight.module.css";

/**
 * Compact Homepage `/` "TangleClaw in Action" spotlight strip placed directly after
 * AtlasSpotlight and before the portals grid. Automatically renders the latest live
 * case study once published (or on Stage preview), and falls back cleanly to a
 * zero-empty-state "Next Drop" teaser prior to launch without leaking body prose.
 */
export default function InActionSpotlight() {
  const visible = getVisibleCaseStudies();
  const featured =
    visible.find((p) => p.visibility === "live" && p.featured) ??
    visible.find((p) => p.visibility === "live") ??
    visible.find((p) => p.visibility === "scheduled-preview" && p.featured) ??
    visible.find((p) => p.visibility === "scheduled-preview") ??
    visible[0] ??
    null;

  if (featured) {
    const isSelfReported =
      featured.verificationStatus === "self-reported" ||
      featured.verificationStatus === "audited-internal";
    const badgeLabel =
      featured.verificationStatus === "self-reported"
        ? "Self-Reported"
        : featured.verificationStatus === "ci-reproduced"
          ? "CI-Reproduced"
          : featured.verificationStatus === "operator-verified"
            ? "Operator-Verified"
            : "Audited Internal";

    return (
      <aside className={css.spotlight} aria-label="TangleClaw in Action featured case study">
        <div className={css.left}>
          <div className={css.kickerRow}>
            <small>TANGLECLAW IN ACTION</small>
            <span className={isSelfReported ? css.badgeGold : css.badgeAcid}>{badgeLabel}</span>
            {featured.visibility !== "live" && (
              <span className={css.badgeGold}>Stage Preview</span>
            )}
          </div>
          <h2>{featured.title}</h2>
          <p>{featured.summary}</p>
        </div>

        <div className={css.right}>
          <div className={css.metrics}>
            {featured.metrics.slice(0, 3).map((m) => (
              <div key={m.label} className={css.metricTile}>
                <strong className={m.tone === "gold" ? css.valGold : css.valAcid}>
                  {m.value}
                </strong>
                <span>{m.label}</span>
              </div>
            ))}
          </div>
          <div className={css.actions}>
            <Link href={`/case-studies/${featured.slug}`} className="button small primary">
              Read Case Study <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/case-studies" className="ghost">
              All Case Studies →
            </Link>
          </div>
        </div>
      </aside>
    );
  }

  const nextDrop = getNextScheduledTeaser();
  const dropDateLabel = nextDrop ? formatPtDate(nextDrop.publishedAt) : "Jan 5, 2027";
  const dropHeading = nextDrop
    ? `First Case Study Drops Tue, ${dropDateLabel}`
    : "First Case Study Drops Tuesday, Jan 5";
  const dropSummary =
    nextDrop?.summary ??
    "How seven TangleClaw agent seats and a Linux compute node with sealed holdout audits built a zero-LLM memory adapter — plus weekly Tuesday dispatches.";

  return (
    <aside className={css.spotlight} aria-label="Upcoming TangleClaw in Action release">
      <div className={css.left}>
        <div className={css.kickerRow}>
          <small>TANGLECLAW IN ACTION</small>
          <span className={css.badgeGold}>
            <CalendarClock size={12} aria-hidden="true" />
            NEXT DROP · TUE, {dropDateLabel.toUpperCase()} · 6:00 AM PT
          </span>
        </div>
        <h2>{dropHeading}</h2>
        <p>{dropSummary}</p>
      </div>

      <div className={css.right}>
        <div className={css.teaserNote}>
          <strong>{nextDrop?.category ?? "Benchmarks"}</strong> ·{" "}
          {nextDrop?.title ?? "From Fleet Orchestration to Benchmark Leadership"} — published at
          6:00 AM PT (9:00 AM ET) with reproducible links and honest failure limits.
        </div>
        <div className={css.actions}>
          <Link href="/case-studies#newsletter" className="button small primary">
            Notify Me (Tuesday Dispatch) <ArrowRight size={14} aria-hidden="true" />
          </Link>
          <Link href="/case-studies" className="ghost">
            Preview Series &amp; RSS →
          </Link>
        </div>
      </div>
    </aside>
  );
}
