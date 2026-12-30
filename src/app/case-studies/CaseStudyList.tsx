"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, FileCheck, ShieldCheck } from "lucide-react";
import type { CaseStudyPost } from "@/data/case-studies";
import {
  formatPtDate,
  type ContentFormat,
  type VerificationStatus,
} from "@/lib/case-study-format";
import css from "./CaseStudies.module.css";

interface CaseStudyListProps {
  posts: CaseStudyPost[];
}

const FORMAT_FILTERS: Array<{ id: "all" | ContentFormat; label: string }> = [
  { id: "all", label: "All" },
  { id: "case-study", label: "Case Studies" },
  { id: "field-note", label: "Field Notes" },
  { id: "dispatch", label: "Dispatches" },
];

/**
 * Map verification status to human-readable label and color tone.
 *
 * @param {VerificationStatus} status - Case study provenance status.
 * @returns {{ label: string; isGold: boolean }} Display metadata.
 */
function getVerificationMeta(status: VerificationStatus): { label: string; isGold: boolean } {
  switch (status) {
    case "ci-reproduced":
      return { label: "CI-Reproduced", isGold: false };
    case "operator-verified":
      return { label: "Operator-Verified", isGold: false };
    case "audited-internal":
      return { label: "Audited Internal", isGold: true };
    default:
      return { label: "Self-Reported", isGold: true };
  }
}

/**
 * Render the provenance icon matching a verification status.
 *
 * @param {{ status: VerificationStatus }} props - Verification status.
 */
function VerificationIcon({ status }: { status: VerificationStatus }) {
  if (status === "ci-reproduced") return <ShieldCheck size={13} aria-hidden="true" />;
  if (status === "operator-verified") return <CheckCircle2 size={13} aria-hidden="true" />;
  if (status === "audited-internal") return <FileCheck size={13} aria-hidden="true" />;
  return <AlertTriangle size={13} aria-hidden="true" />;
}

/**
 * Interactive filterable list of case studies, field notes, and Tuesday dispatches
 * supporting Format + Category filters with accessible live counts and Stage ribbons.
 *
 * @param {CaseStudyListProps} props - Visible case study entries.
 */
export default function CaseStudyList({ posts }: CaseStudyListProps) {
  const [formatFilter, setFormatFilter] = useState<"all" | ContentFormat>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of posts) set.add(p.category);
    return ["all", ...Array.from(set).sort()];
  }, [posts]);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (formatFilter !== "all" && p.format !== formatFilter) return false;
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      return true;
    });
  }, [posts, formatFilter, categoryFilter]);

  if (posts.length === 0) return null;

  return (
    <section aria-label="Browse TangleClaw in Action dispatches">
      <div className={css.filterBlock}>
        <div className={css.filterRow} role="group" aria-label="Filter by format">
          {FORMAT_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={formatFilter === f.id}
              className={`${css.filterPill} ${formatFilter === f.id ? css.filterPillActive : ""}`}
              onClick={() => setFormatFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className={css.filterRow} role="group" aria-label="Filter by category">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={categoryFilter === cat}
              className={`${css.filterPill} ${categoryFilter === cat ? css.filterPillActive : ""}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat === "all" ? "All Categories" : cat}
            </button>
          ))}
        </div>

        <p className={css.countLine} aria-live="polite">
          Showing {filtered.length} of {posts.length} dispatch{posts.length === 1 ? "" : "es"}
        </p>
      </div>

      <div className={css.cardGrid}>
        {filtered.map((post) => {
          const vMeta = getVerificationMeta(post.verificationStatus);
          const formatLabel =
            post.format === "case-study"
              ? "Case Study"
              : post.format === "field-note"
                ? "Field Note"
                : "Dispatch";

          return (
            <article key={post.slug} className={css.card}>
              {post.visibility === "scheduled-preview" && (
                <div className={css.ribbonScheduled}>
                  SCHEDULED · GOES LIVE TUE {post.publishedAt} 06:00 PT (09:00 ET) · STAGE PREVIEW
                </div>
              )}
              {post.visibility === "draft-preview" && (
                <div className={css.ribbonDraft}>
                  DRAFT PLACEHOLDER · NOT QUEUED FOR PROD (TARGET {post.publishedAt})
                </div>
              )}

              <div className={css.cardMetaTop}>
                <span className={css.badgeFormat}>
                  {formatLabel} · {post.category}
                </span>
                <span className={vMeta.isGold ? css.badgeGold : css.badgeAcid}>
                  <VerificationIcon status={post.verificationStatus} />
                  {vMeta.label}
                </span>
              </div>

              <h3 className={css.cardTitle}>
                <Link href={`/case-studies/${post.slug}`}>{post.title}</Link>
              </h3>

              <span className={css.metaStamp}>
                {formatPtDate(post.publishedAt)} · {post.readTime}
              </span>

              <p className={css.cardSummary}>{post.summary}</p>

              <div className={css.cardMetrics}>
                {post.metrics.slice(0, 2).map((m) => (
                  <div key={m.label} className={css.cardMetricItem}>
                    <strong className={m.tone === "gold" ? css.goldVal : undefined}>
                      {m.value}
                    </strong>
                    <span>{m.label}</span>
                  </div>
                ))}
              </div>

              <div className={css.cardFooter}>
                <span className={css.metaStamp}>{post.tangleclawVersion}</span>
                <Link href={`/case-studies/${post.slug}`} className={css.readLink}>
                  Read dispatch <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
