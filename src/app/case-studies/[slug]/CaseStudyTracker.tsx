"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import type { ProofLink } from "@/data/case-studies";
import css from "../CaseStudies.module.css";

export interface TocHeading {
  id: string;
  text: string;
  isAppendix?: boolean;
}

interface CaseStudyTrackerProps {
  slug: string;
  format: string;
  category: string;
  verificationStatus: string;
  publishedAt: string;
  headings: TocHeading[];
  proofLinks: ProofLink[];
}

/**
 * Client-side telemetry + sticky Table of Contents rail for `/case-studies/[slug]`.
 * Tracks initial view, scroll-depth milestones (25/50/75/100%), active heading highlight,
 * and external proof-link clicks with zero cookies or PII.
 *
 * @param {CaseStudyTrackerProps} props - Article metadata, extracted H2 headings, and proof links.
 */
export default function CaseStudyTracker({
  slug,
  format,
  category,
  verificationStatus,
  publishedAt,
  headings,
  proofLinks,
}: CaseStudyTrackerProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    trackEvent("case_study_view", {
      slug,
      format,
      category,
      verification_status: verificationStatus,
      published_at: publishedAt,
    });
  }, [slug, format, category, verificationStatus, publishedAt]);

  useEffect(() => {
    if (headings.length === 0) return;
    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0.1 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);

  useEffect(() => {
    const fired = new Set<number>();
    const thresholds = [25, 50, 75, 100];

    /**
     * Evaluate scroll depth inside the article body and emit each threshold once.
     */
    function onScroll() {
      const article = document.getElementById("case-study-body");
      if (!article) return;
      const rect = article.getBoundingClientRect();
      const total = Math.max(1, article.offsetHeight - window.innerHeight * 0.5);
      const progressed = Math.max(0, -rect.top + window.innerHeight * 0.35);
      const pct = Math.min(100, Math.round((progressed / total) * 100));

      for (const mark of thresholds) {
        if (pct >= mark && !fired.has(mark)) {
          fired.add(mark);
          trackEvent("case_study_scroll_depth", {
            slug,
            depth_pct: mark,
            format,
          });
        }
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug, format]);

  return (
    <aside className={css.tocRail} aria-label="On this page and proof links">
      {headings.length > 0 && (
        <nav aria-label="Table of contents">
          <span className={css.tocKicker}>ON THIS PAGE</span>
          <ul className={css.tocList}>
            {headings.map((h) => (
              <li key={h.id} className={h.isAppendix ? css.tocDivider : undefined}>
                <a
                  href={`#${h.id}`}
                  className={`${css.tocLink} ${activeId === h.id ? css.tocLinkActive : ""}`}
                >
                  {h.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {proofLinks.length > 0 && (
        <div>
          <span className={css.tocKicker}>PROOF LINKS</span>
          <ul className={css.railProofList}>
            {proofLinks.slice(0, 5).map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("case_study_external_proof_click", {
                      slug,
                      link_kind: link.kind,
                      target_url: link.url,
                    })
                  }
                >
                  <span>{link.label}</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
