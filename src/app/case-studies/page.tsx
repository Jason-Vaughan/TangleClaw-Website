import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  FileCheck,
  Rss,
  ShieldCheck,
} from "lucide-react";
import {
  formatPtDate,
  getNextScheduledTeaser,
  getPublishedCaseStudies,
  getVisibleCaseStudies,
  type VerificationStatus,
} from "@/data/case-studies";
import { buildBreadcrumbJsonLd, buildPageMetadata, SITE_URL } from "@/lib/seo";
import JsonLd from "../components/JsonLd";
import NewsletterSignup from "../components/NewsletterSignup";
import SubmitCaseStudyCta, { CASE_STUDY_SUBMIT_URL } from "../components/SubmitCaseStudyCta";
import CaseStudyList from "./CaseStudyList";
import css from "./CaseStudies.module.css";

export const metadata = buildPageMetadata({
  title: "TangleClaw in Action — Case Studies & Dispatches",
  description:
    "Evidence-backed engineering case studies, open-source benchmark audits, and weekly Tuesday field notes built by governed multi-engine AI fleets.",
  path: "/case-studies",
  keywords: [
    "AI coding fleet case studies",
    "multi-agent engineering benchmarks",
    "TangleClaw in Action",
    "governed AI fleet orchestration",
  ],
  ogImage: {
    url: "/case-studies/opengraph-image",
    width: 1200,
    height: 630,
    type: "image/png",
    alt: "TangleClaw in Action — Evidence-Backed Engineering Case Studies & Weekly Tuesday Dispatches",
  },
});

/**
 * Resolve provenance label and visual tone for index hero badge.
 *
 * @param {VerificationStatus} status - Post verification status.
 * @returns {{ label: string; isGold: boolean }} Display metadata.
 */
function verificationDisplay(status: VerificationStatus): { label: string; isGold: boolean } {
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
 * Render verification icon for hero provenance badge.
 *
 * @param {{ status: VerificationStatus }} props - Verification status.
 */
function VerifIcon({ status }: { status: VerificationStatus }) {
  if (status === "ci-reproduced") return <ShieldCheck size={13} aria-hidden="true" />;
  if (status === "operator-verified") return <CheckCircle2 size={13} aria-hidden="true" />;
  if (status === "audited-internal") return <FileCheck size={13} aria-hidden="true" />;
  return <AlertTriangle size={13} aria-hidden="true" />;
}

/**
 * "TangleClaw in Action" (/case-studies) editorial landing page.
 * Renders the Featured Hero + filterable card grid when posts are visible, and falls back
 * cleanly to a zero-empty-state Pre-Launch "Next Drop" teaser on Production prior to
 * Tuesday, Jan 5, 2027 · 6:00 AM PT without leaking unpublished body prose.
 */
export default function CaseStudiesPage() {
  const visible = getVisibleCaseStudies();
  const liveForSchema = getPublishedCaseStudies();
  const featured = visible.find((p) => p.featured) ?? visible[0] ?? null;
  const nextDrop = getNextScheduledTeaser();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Case Studies", path: "/case-studies" },
  ]);

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "TangleClaw in Action — Case Studies & Dispatches",
    url: `${SITE_URL}/case-studies`,
    description:
      "Evidence-backed engineering case studies, open-source benchmark audits, and weekly Tuesday field notes built by governed multi-engine AI fleets.",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: liveForSchema.map((post, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${SITE_URL}/case-studies/${post.slug}`,
        name: post.title,
      })),
    },
  };

  const dropDateLabel = nextDrop ? formatPtDate(nextDrop.publishedAt) : "Jan 5, 2027";
  const dropTitle = nextDrop?.title ?? "From Fleet Orchestration to Benchmark Leadership";
  const dropCategory = nextDrop?.category ?? "Benchmarks";

  return (
    <div className="wrap collection">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={collectionJsonLd} />

      <small>TANGLECLAW IN ACTION · EVIDENCE-BACKED DISPATCHES</small>
      <h1>TangleClaw in Action</h1>
      <p className="lede">
        Engineering case studies, open-source benchmark audits, and weekly Tuesday field notes built
        by governed multi-engine AI fleets — published with real metrics, reproducible links, and
        honest limits.
      </p>

      <div className="actions">
        <a className="button small primary" href="#newsletter">
          Subscribe to Tuesday Dispatch
        </a>
        <a className="button small" href="/rss.xml">
          <Rss size={14} aria-hidden="true" />
          RSS Feed
        </a>
        <a
          className="ghost"
          href={CASE_STUDY_SUBMIT_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Submit a Case Study <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>

      {featured ? (
        <section className={css.caseHero} aria-label="Featured case study">
          <div className={css.heroLeft}>
            {featured.visibility === "scheduled-preview" && (
              <div className={css.ribbonScheduled}>
                SCHEDULED · GOES LIVE TUE {featured.publishedAt} 06:00 PT (09:00 ET) · STAGE PREVIEW
              </div>
            )}
            {featured.visibility === "draft-preview" && (
              <div className={css.ribbonDraft}>
                DRAFT PLACEHOLDER · NOT QUEUED FOR PROD (TARGET {featured.publishedAt})
              </div>
            )}

            <div className={css.badgeRow}>
              <span className={css.badgeFeatured}>Featured</span>
              <span className={css.badgeFormat}>
                {featured.format === "case-study"
                  ? "Case Study"
                  : featured.format === "field-note"
                    ? "Field Note"
                    : "Dispatch"}
              </span>
              {(() => {
                const vm = verificationDisplay(featured.verificationStatus);
                return (
                  <span className={vm.isGold ? css.badgeGold : css.badgeAcid}>
                    <VerifIcon status={featured.verificationStatus} />
                    {vm.label}
                  </span>
                );
              })()}
              <span className={css.metaStamp}>
                {formatPtDate(featured.publishedAt)} · {featured.readTime}
              </span>
            </div>

            <h2>{featured.title}</h2>
            <p className={css.heroSummary}>{featured.summary}</p>

            <div className={css.heroActions}>
              <Link href={`/case-studies/${featured.slug}`} className="button primary">
                Read Case Study <ArrowRight size={15} aria-hidden="true" />
              </Link>
              {featured.projectUrl && (
                <a
                  href={featured.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ghost"
                >
                  Upstream Repo <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
            </div>

            <p className={css.heroVerifNote}>{featured.verificationNote}</p>
          </div>

          <div className={css.heroRight}>
            <div className={css.heroProofWell}>
              {featured.metrics.slice(0, 3).map((m) => (
                <div key={m.label} className={css.heroMetricRow}>
                  <span
                    className={
                      m.tone === "gold" ? css.heroMetricValGold : css.heroMetricValAcid
                    }
                  >
                    {m.value}
                  </span>
                  <div className={css.heroMetricText}>
                    <strong>{m.label}</strong>
                    {m.qualifier && <span>{m.qualifier}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className={css.prelaunchHero} aria-label="Next scheduled case study drop">
          <div className={css.heroLeft}>
            <div className={css.badgeRow}>
              <span className={css.badgeGold}>
                <CalendarClock size={13} aria-hidden="true" />
                NEXT DROP · TUE, {dropDateLabel.toUpperCase()} · 6:00 AM PT
              </span>
              <span className={css.badgeFormat}>CASE STUDY #01 · {dropCategory}</span>
            </div>

            <h2>{dropTitle}</h2>
            <p className={css.heroSummary}>
              First Tuesday dispatch drops January 5 at 6:00 AM PT (9:00 AM ET): how seven
              TangleClaw agent seats and a Linux compute node with sealed holdout audits built a
              zero-LLM memory adapter — published with full benchmark tables, public PR proof, and
              honest real-docs limits.
            </p>

            <div className={css.heroActions}>
              <a href="#newsletter" className="button primary">
                Get Notified at 6:00 AM PT <ArrowRight size={15} aria-hidden="true" />
              </a>
              <a href="/rss.xml" className="button">
                <Rss size={15} aria-hidden="true" />
                Subscribe via RSS
              </a>
              <a
                href={CASE_STUDY_SUBMIT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="ghost"
              >
                Submit a Case Study <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className={css.heroRight}>
            <div className={css.heroProofWell}>
              <ul className={css.cadenceList}>
                <li>
                  <strong>Weekly Tuesdays · 6:00 AM PT (9:00 AM ET)</strong>
                  <span>One audited case study or field note released on schedule.</span>
                </li>
                <li>
                  <strong>Verifiable PRs &amp; Benchmarks</strong>
                  <span>Every claim linked to exact commits, leaderboards, and CI runs.</span>
                </li>
                <li>
                  <strong>Zero Hype · Honest Limits</strong>
                  <span>Full failure modes, provenance badges, and anti-benchmaxing notes.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      )}

      <CaseStudyList posts={visible} />

      <div className={css.communityBand}>
        <NewsletterSignup id="newsletter" source="case_studies_index" />
        <SubmitCaseStudyCta source="index_footer" />
      </div>
    </div>
  );
}
