import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  renderCaseStudyOgCard,
} from "@/lib/og-case-study";

export const runtime = "nodejs";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt =
  "TangleClaw in Action — Evidence-Backed Engineering Case Studies & Weekly Tuesday Dispatches";

/**
 * Generate the 1200x630 OpenGraph PNG card for the /case-studies landing page.
 */
export default function CaseStudiesIndexOgImage() {
  return renderCaseStudyOgCard({
    leftPill: "TANGLECLAW IN ACTION · WEEKLY TUESDAYS",
    verificationStatus: "operator-verified",
    title: "Evidence-Backed Case Studies & Fleet Audits",
    subtitle:
      "Multi-engine AI fleet dispatches published with real metrics, public PR links, and honest failure limits.",
    metrics: [
      { label: "Release Cadence", value: "Tue 06:00", qualifier: "Pacific Time · 09:00 ET", tone: "accent" },
      { label: "Proof Standard", value: "Public PRs", qualifier: "Pinned SHAs & CI runs", tone: "accent" },
      { label: "Audit Policy", value: "Zero Hype", qualifier: "Full failure modes", tone: "gold" },
    ],
    footerRight: "tangleclaw.com/case-studies",
  });
}
