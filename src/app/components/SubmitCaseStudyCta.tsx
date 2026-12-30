"use client";

import { ArrowUpRight } from "lucide-react";
import { website } from "../links";
import { trackEvent } from "@/lib/analytics";

export const CASE_STUDY_SUBMIT_URL =
  website + "/issues/new?template=case-study-submission.yml&title=%5BCase%20Study%5D%20";

interface SubmitCaseStudyCtaProps {
  source: "article_footer" | "index_footer" | "marketplace" | "tips";
  sourceSlug?: string;
  compact?: boolean;
}

/**
 * Tasteful community submission CTA routing builders to the structured GitHub
 * case-study-submission issue template with zero-PII PostHog click tracking.
 *
 * @param {SubmitCaseStudyCtaProps} props - Surface context and optional compact layout mode.
 */
export default function SubmitCaseStudyCta({
  source,
  sourceSlug,
  compact = false,
}: SubmitCaseStudyCtaProps) {
  const onClick = () =>
    trackEvent("case_study_submit_click", {
      source_surface: source,
      source_slug: sourceSlug,
    });

  if (compact) {
    return (
      <p style={{ marginTop: "20px", fontSize: "0.9rem" }}>
        {source === "marketplace"
          ? "Shipped a milestone with one of these packs? "
          : "Have a full multi-session build or benchmark story? "}
        <a
          className="inlineLink"
          href={CASE_STUDY_SUBMIT_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClick}
        >
          Submit a Case Study <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </p>
    );
  }

  return (
    <aside className="panel" aria-label="Submit a Case Study">
      <small>COMMUNITY QUEUE</small>
      <h3 style={{ marginTop: "8px" }}>Built something verifiable with a TangleClaw fleet?</h3>
      <p>
        We publish one evidence-backed case study or field note every Tuesday. Open a GitHub
        submission with your fleet setup, real metrics, and honest trade-offs.
      </p>
      <div className="actions" style={{ marginTop: "18px" }}>
        <a
          className="button"
          href={CASE_STUDY_SUBMIT_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClick}
        >
          Submit a Case Study <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
