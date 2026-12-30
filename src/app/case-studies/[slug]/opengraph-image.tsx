import { getCaseStudyBySlug, getVisibleCaseStudies } from "@/data/case-studies";
import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  renderCaseStudyOgCard,
} from "@/lib/og-case-study";

export const runtime = "nodejs";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "TangleClaw in Action Case Study Card";

type Props = { params: Promise<{ slug: string }> };

/**
 * Pre-generate OG image routes for all visible case studies at build time.
 *
 * @returns {Array<{ slug: string }>} Visible case study slugs.
 */
export function generateStaticParams() {
  return getVisibleCaseStudies().map((p) => ({ slug: p.slug }));
}

/**
 * Render the 1200x630 OpenGraph social preview PNG for a specific case study slug.
 *
 * @param {Props} props - Route parameters.
 */
export default async function CaseStudySlugOgImage({ params }: Props) {
  const { slug } = await params;
  const post = getCaseStudyBySlug(slug);

  if (!post) {
    return renderCaseStudyOgCard({
      leftPill: "CASE STUDY · TANGLECLAW IN ACTION",
      verificationStatus: "operator-verified",
      title: "TangleClaw in Action",
      subtitle: "Evidence-backed engineering case studies and weekly Tuesday dispatches.",
      metrics: [
        { label: "Cadence", value: "Tue 06:00", qualifier: "Pacific Time", tone: "accent" },
        { label: "Evidence", value: "Public PRs", qualifier: "Pinned commits", tone: "accent" },
        { label: "Limits", value: "Disclosed", qualifier: "Zero hype", tone: "gold" },
      ],
    });
  }

  const formatLabel =
    post.format === "case-study"
      ? "CASE STUDY"
      : post.format === "field-note"
        ? "FIELD NOTE"
        : "DISPATCH";

  return renderCaseStudyOgCard({
    leftPill: `${formatLabel} · ${post.category}`,
    verificationStatus: post.verificationStatus,
    title: post.title,
    subtitle: post.summary,
    metrics: post.ogMetrics && post.ogMetrics.length >= 3 ? post.ogMetrics : post.metrics,
    footerRight: "tangleclaw.com/case-studies",
  });
}
