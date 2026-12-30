import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  FileCheck,
  ShieldCheck,
} from "lucide-react";
import {
  formatPtDate,
  getCaseStudyBySlug,
  getVisibleCaseStudies,
  type VerificationStatus,
} from "@/data/case-studies";
import {
  extractStoryHeadings,
  parseAppendixSections,
  parseStoryBlocks,
  slugifyHeading,
  splitStoryAndAppendix,
} from "@/lib/case-study-parser";
import { buildBreadcrumbJsonLd, buildPageMetadata, SITE_URL } from "@/lib/seo";
import JsonLd from "../../components/JsonLd";
import CaseStudyChart from "../../components/CaseStudyChart";
import HybridPipelineDiagram from "../../components/HybridPipelineDiagram";
import LeaderboardExplorer from "../../components/LeaderboardExplorer";
import NewsletterSignup from "../../components/NewsletterSignup";
import SubmitCaseStudyCta from "../../components/SubmitCaseStudyCta";
import CaseStudyTracker from "./CaseStudyTracker";
import css from "../CaseStudies.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

/**
 * Generate static route params for all case studies visible in the current environment.
 * Production builds exclude drafts and future scheduled posts automatically.
 *
 * @returns {Array<{ slug: string }>} Static route slugs.
 */
export function generateStaticParams() {
  return getVisibleCaseStudies().map((p) => ({ slug: p.slug }));
}

/**
 * Extract plain text from React children inside a rendered Markdown heading.
 *
 * @param {ReactNode} node - React children.
 * @returns {string} Concatenated plain text.
 */
function nodeToText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeToText).join("");
  if (node && typeof node === "object" && "props" in node) {
    const props = (node as { props?: { children?: ReactNode } }).props;
    return nodeToText(props?.children ?? "");
  }
  return "";
}

/**
 * Generate per-article SEO metadata including dynamic 1200x630 OpenGraph image card.
 *
 * @param {Props} props - Route parameters.
 */
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = getCaseStudyBySlug(slug);
  if (!post) return {};

  return buildPageMetadata({
    title: post.title,
    description: post.summary,
    path: `/case-studies/${post.slug}`,
    keywords: post.seoKeywords ?? post.tags,
    ogType: "article",
    publishedTime: `${post.publishedAt}T06:00:00-08:00`,
    modifiedTime: `${post.updatedAt ?? post.publishedAt}T06:00:00-08:00`,
    ogImage: {
      url: `/case-studies/${post.slug}/opengraph-image`,
      width: 1200,
      height: 630,
      type: "image/png",
      alt: `${post.title} — TangleClaw in Action`,
    },
  });
}

/**
 * Map verification status to label and tone.
 *
 * @param {VerificationStatus} status - Post provenance status.
 * @returns {{ label: string; isGold: boolean }} Display label and tone.
 */
function getVerifMeta(status: VerificationStatus): { label: string; isGold: boolean } {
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
 * Render verification icon for provenance badge.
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
 * Render Markdown prose with responsive GFM tables and safe external link attributes.
 *
 * @param {{ content: string; inAppendix?: boolean }} props - Markdown source and heading nesting flag.
 */
function ArticleMarkdown({
  content,
  inAppendix = false,
}: {
  content: string;
  inAppendix?: boolean;
}) {
  return (
    <div className={`${css.prose} ${inAppendix ? "" : css.storyBody}`}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => {
            const id = slugifyHeading(nodeToText(children));
            return inAppendix ? <h3 id={id}>{children}</h3> : <h2 id={id}>{children}</h2>;
          },
          h3: ({ children }) => {
            const id = slugifyHeading(nodeToText(children));
            return inAppendix ? <h4 id={id}>{children}</h4> : <h3 id={id}>{children}</h3>;
          },
          table: ({ children }) => (
            <div
              className={css.dataTableWrap}
              tabIndex={0}
              aria-label="Scrollable comparison table"
            >
              <table>{children}</table>
            </div>
          ),
          a: ({ href, children }) => {
            const isExternal = href?.startsWith("http");
            return (
              <a
                href={href}
                {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}

/**
 * Individual "TangleClaw in Action" case study / field note article route.
 * Implements D_GATE_VISUAL_SPEC.md Section 8 (Story-First + Technical Receipts Appendix):
 * Clean Editorial Hero + 1-line clickable Provenance pill -> 4 Plain-English Stat Cards ->
 * Straight into Paragraph 1 (68ch 17px/1.75 #C7D4C9 prose, Acid-rail pull-quotes) with ONLY
 * 2 interleaved visuals (`<!-- visual:pipeline -->` & `<!-- visual:headline-chart -->`) ->
 * Recessed `#appendix` ("Show the Receipts") housing open Gold Peer-Review Ledger, 3-Tab
 * Leaderboard Explorer, collapsible `<details>` deep audit panels, and Proof Links.
 *
 * @param {Props} props - Route parameters.
 */
export default async function CaseStudyDetailPage({ params }: Props) {
  const { slug } = await params;
  const post = getCaseStudyBySlug(slug);
  if (!post) notFound();

  const vMeta = getVerifMeta(post.verificationStatus);
  const formatLabel =
    post.format === "case-study"
      ? "Case Study"
      : post.format === "field-note"
        ? "Field Note"
        : "Dispatch";
  const isSgmFlagship = post.slug === "sqlite-graph-memory-benchmark-leadership";

  const { story, appendix } = splitStoryAndAppendix(post.body);
  const storyBlocks = parseStoryBlocks(story);
  const parsedAppendix = parseAppendixSections(appendix);

  // Track which charts are rendered inline in the story so #appendix never duplicates them.
  const charts = post.charts ?? [];
  const renderedChartIds = new Set<string>();
  for (const block of storyBlocks) {
    if (block.type === "visual" && block.slot === "headline-chart" && charts[0]) {
      renderedChartIds.add(charts[0].id);
    } else if (block.type === "visual" && block.slot === "chart" && block.chartId) {
      const found = charts.find((c) => c.id.toLowerCase() === block.chartId);
      if (found) renderedChartIds.add(found.id);
    }
  }
  const appendixCharts = charts.filter((c) => !renderedChartIds.has(c.id));

  const hasAppendix = Boolean(
    isSgmFlagship ||
      appendix ||
      (post.caveats && post.caveats.length > 0) ||
      appendixCharts.length > 0 ||
      (post.proofLinks && post.proofLinks.length > 0),
  );

  const headings = extractStoryHeadings(story, hasAppendix);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Case Studies", path: "/case-studies" },
    { name: post.title, path: `/case-studies/${post.slug}` },
  ]);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: post.title,
    description: post.summary,
    datePublished: `${post.publishedAt}T06:00:00-08:00`,
    dateModified: `${post.updatedAt ?? post.publishedAt}T06:00:00-08:00`,
    author: {
      "@type": "Organization",
      name: post.author,
    },
    publisher: {
      "@type": "Organization",
      name: "Visual Works, LLC",
      url: "https://visualworksllc.com/",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon.png`,
      },
    },
    mainEntityOfPage: `${SITE_URL}/case-studies/${post.slug}`,
    image: `${SITE_URL}/case-studies/${post.slug}/opengraph-image`,
    keywords: (post.seoKeywords ?? post.tags).join(", "),
    articleSection: post.category,
    proficiencyLevel: "Expert",
  };

  return (
    <article className="wrap collection">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={articleJsonLd} />

      <nav className={css.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/case-studies">Case Studies</Link>
        <span aria-hidden="true">/</span>
        <span>{post.category}</span>
      </nav>

      {post.visibility === "scheduled-preview" && (
        <div className={css.ribbonScheduled}>
          SCHEDULED · GOES LIVE TUE {post.publishedAt} 06:00 PT (09:00 ET) · STAGE PREVIEW ONLY
        </div>
      )}
      {post.visibility === "draft-preview" && (
        <div className={css.ribbonDraft}>
          DRAFT PLACEHOLDER · NOT QUEUED FOR PROD (TARGET {post.publishedAt})
        </div>
      )}

      <header className={css.articleHeader}>
        <div className={css.badgeRow}>
          <span className={css.badgeFormat}>
            {formatLabel} · {post.category}
          </span>
        </div>

        <h1>{post.title}</h1>
        <p className={css.articleSubtitle}>{post.subtitle}</p>

        {hasAppendix ? (
          <a
            href="#appendix"
            className={vMeta.isGold ? css.provenancePillGold : css.provenancePillAcid}
          >
            <VerifIcon status={post.verificationStatus} />
            <span>
              {vMeta.label} · Full caveats &amp; real-world limits in Technical Appendix
            </span>
            <ArrowDown size={13} aria-hidden="true" />
          </a>
        ) : (
          <div className={css.badgeRow} style={{ marginTop: "14px" }}>
            <span className={vMeta.isGold ? css.badgeGold : css.badgeAcid}>
              <VerifIcon status={post.verificationStatus} />
              {vMeta.label}
            </span>
          </div>
        )}

        <div className={css.bylineRow}>
          <span>By {post.author}</span>
          <span>Published {formatPtDate(post.publishedAt)}</span>
          <span>{post.readTime}</span>
          <span className="version">{post.tangleclawVersion}</span>
        </div>
      </header>

      <section className={css.metricsStrip} aria-label="Plain-English headline outcomes">
        {post.metrics.map((m) => (
          <div
            key={m.label}
            className={`${css.metricCard} ${
              m.tone === "gold"
                ? css.metricCardGold
                : m.tone === "accent"
                  ? css.metricCardAccent
                  : ""
            }`}
          >
            <span className={css.metricVal}>{m.value}</span>
            <span className={css.metricLabel}>{m.label}</span>
            {m.qualifier && <span className={css.metricQualifier}>{m.qualifier}</span>}
          </div>
        ))}
      </section>

      {headings.length > 0 && (
        <details className={css.mobileToc}>
          <summary>On This Page ({headings.length} sections)</summary>
          <ul>
            {headings.map((h) => (
              <li key={h.id}>
                <a href={`#${h.id}`} className={css.tocLink}>
                  {h.text}
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className={css.articleGrid}>
        <div id="case-study-body" className={css.articleMain}>
          {/* STORY-FIRST NARRATIVE WITH INTERLEAVED VISUAL SLOTS */}
          {storyBlocks.map((block, idx) => {
            if (block.type === "markdown") {
              return <ArticleMarkdown key={`md-${idx}`} content={block.content} />;
            }
            if (block.slot === "pipeline") {
              return isSgmFlagship ? <HybridPipelineDiagram key={`vis-pipe-${idx}`} /> : null;
            }
            if (block.slot === "headline-chart" && charts[0]) {
              return <CaseStudyChart key={`vis-head-${idx}`} chart={charts[0]} headingLevel="h2" />;
            }
            if (block.slot === "chart" && block.chartId) {
              const found = charts.find((c) => c.id.toLowerCase() === block.chartId);
              if (found) {
                return <CaseStudyChart key={`vis-chart-${idx}`} chart={found} headingLevel="h2" />;
              }
            }
            return null;
          })}

          {/* DEDICATED #APPENDIX: SHOW THE RECEIPTS */}
          {hasAppendix && (
            <section
              id="appendix"
              className={css.appendixBand}
              aria-labelledby="appendix-heading"
            >
              <div className={css.appendixHeader}>
                <small>SHOW THE RECEIPTS · FULL TECHNICAL APPENDIX</small>
                <h2 id="appendix-heading">
                  Show the Receipts: Technical Appendix &amp; Full Audit Ledger
                </h2>
                <p className={css.appendixLead}>
                  Every raw leaderboard table, real-world failure mode, errata disclosure, and
                  verifiable upstream link lives here in full.
                </p>
                <p className={css.verifNoteBox}>{post.verificationNote}</p>

                {post.fleetRoles && post.fleetRoles.length > 0 && (
                  <div className={css.seatChips} aria-label="Participating fleet seats">
                    {post.fleetRoles.map((role) => (
                      <span key={role} className={css.seatChip}>
                        {role}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {post.caveats && post.caveats.length > 0 && (
                <section
                  id="known-limits-caveats"
                  className={css.ledger}
                  aria-labelledby="ledger-heading"
                >
                  <div className={css.ledgerHead}>
                    <AlertTriangle size={18} aria-hidden="true" />
                    <small>
                      PEER-REVIEW LEDGER · METHODOLOGICAL QUALIFICATIONS &amp; HONEST FAILURE MODES
                    </small>
                  </div>
                  <h3 id="ledger-heading">Known Limits, Provenance &amp; Where It Breaks</h3>
                  <ol className={css.ledgerList}>
                    {post.caveats.map((item, idx) => (
                      <li key={item} className={css.ledgerItem}>
                        <span className={css.ledgerNum}>0{idx + 1}</span>
                        <div>{item}</div>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {isSgmFlagship && <LeaderboardExplorer headingLevel="h3" />}

              {appendixCharts.map((chart) => (
                <details key={chart.id} className={css.appendixDetails}>
                  <summary>
                    <span>{chart.title}</span>
                    <ChevronDown size={18} className={css.appendixChevron} aria-hidden="true" />
                  </summary>
                  <div className={css.appendixDetailsBody}>
                    <CaseStudyChart chart={chart} headingLevel="h3" />
                  </div>
                </details>
              ))}

              {parsedAppendix.intro && (
                <ArticleMarkdown content={parsedAppendix.intro} inAppendix />
              )}

              {parsedAppendix.sections.map((sec) => (
                <details key={sec.id} id={sec.id} className={css.appendixDetails}>
                  <summary>
                    <span>{sec.title}</span>
                    <ChevronDown size={18} className={css.appendixChevron} aria-hidden="true" />
                  </summary>
                  <div className={css.appendixDetailsBody}>
                    <ArticleMarkdown content={sec.content} inAppendix />
                  </div>
                </details>
              ))}

              {post.proofLinks && post.proofLinks.length > 0 && (
                <section className={css.proofBar} aria-label="Verifiable public proof links">
                  <small>VERIFIABLE PUBLIC EVIDENCE</small>
                  <h3>Inspect Upstream Commits, PRs &amp; Leaderboards</h3>
                  <div className={css.proofList}>
                    {post.proofLinks.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={css.proofPill}
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </section>
              )}
            </section>
          )}

          <div className={css.communityBand}>
            <NewsletterSignup
              source="case_study_footer"
              sourceSlug={post.slug}
              heading="Get next Tuesday’s engineering dispatch"
            />
            <SubmitCaseStudyCta source="article_footer" sourceSlug={post.slug} />
          </div>
        </div>

        <CaseStudyTracker
          slug={post.slug}
          format={post.format}
          category={post.category}
          verificationStatus={post.verificationStatus}
          publishedAt={post.publishedAt}
          headings={headings}
          proofLinks={post.proofLinks ?? []}
        />
      </div>
    </article>
  );
}
