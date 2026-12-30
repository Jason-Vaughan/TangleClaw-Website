import { getPublishedCaseStudies } from "@/data/case-studies";
import { packs } from "@/data/fleet-packs";
import { pages as helpPages } from "@/data/help-kb";
import release from "@/data/release.json";
import { loadTips } from "@/data/tips";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

/**
 * Dynamically generate the llmstxt.org AI discovery index at `/llms.txt`
 * directly from release.json, Help KB guides, Fleet Packs, Tips, and live Case Studies.
 *
 * @returns {Response} Plain-text Markdown index (`text/plain; charset=utf-8`).
 */
export function GET(): Response {
  const liveStudies = getPublishedCaseStudies();
  const tips = loadTips();

  const lines: string[] = [
    "# TangleClaw",
    "",
    "> Multi-engine AI fleet orchestration OS for macOS. Coordinate Claude Code, Codex, Grok Build, Antigravity, Aider, and remote OpenClaw sessions with governance controls, Medusa Switchboard messaging, PortHub leases, and evidence-backed handoffs.",
    "",
    `- Current Release: ${release.tag} (${release.releaseUrl})`,
    "- GitHub Repository: https://github.com/Jason-Vaughan/TangleClaw",
    `- Website: ${SITE_URL}`,
    `- Supported Engines: ${release.engines.join(", ")}`,
    "",
    "## Core Documentation",
    "",
    `- [Getting Started & Setup Guide](${SITE_URL}/setup): Install TangleClaw on macOS, launch your first 4-seat fleet, and review governance controls.`,
    `- [Using TangleClaw as an AI Agent](${SITE_URL}/agents): Operational guide to the tc CLI (launch attestation, workload receipts, Medusa Switchboard, PortHub, holds, branch checks, finalize).`,
    `- [Documentation, CLI & Settings Atlas](${SITE_URL}/docs): 1:1 synced in-app Help (${release.counts.helpPages} guides, ${release.counts.atlasScreens} visual Atlas screens, ${release.counts.hotspots} documented controls).`,
    ...helpPages.map(
      (p) => `- [${p.pageTitle}](${SITE_URL}/docs/${p.pageId}): Synced TangleClaw ${release.tag} guide.`,
    ),
    "",
    "## Fleet Packs",
    "",
    `- [Fleet Pack Marketplace](${SITE_URL}/marketplace): Portable .fleet.json multi-engine blueprints.`,
    ...packs.map(
      (p) => `- [${p.name}](${SITE_URL}/marketplace/${p.id}): ${p.summary} (${p.roles.length} seats).`,
    ),
    "",
    "## TangleClaw in Action (Case Studies)",
    "",
    `- [All Case Studies & Dispatches](${SITE_URL}/case-studies): Evidence-backed multi-engine engineering case studies, benchmark audits, and weekly field notes.`,
    ...(liveStudies.length > 0
      ? liveStudies.map((s) => {
          const proof = s.proofLinks?.[0] ? ` Proof: ${s.proofLinks[0].url}` : "";
          return `- [${s.title}](${SITE_URL}/case-studies/${s.slug}) (${s.publishedAt}, ${s.verificationStatus}): ${s.summary}${proof}`;
        })
      : ["- New evidence-backed case studies publish every Tuesday at 6:00 AM PT (9:00 AM ET)."]),
    "",
    "## Field Notes, Brand & Syndication",
    "",
    `- [Power-User Tips](${SITE_URL}/tips): ${tips.length} field-tested workflows for running multi-engine AI fleets.`,
    `- [Brand Guidelines & Press Kit](${SITE_URL}/brand): Official logos, WCAG-AAA dark & light design tokens, and brand PDF.`,
    `- [RSS 2.0 Feed](${SITE_URL}/rss.xml): Subscribe to TangleClaw in Action updates.`,
    `- [XML Sitemap](${SITE_URL}/sitemap.xml): Canonical route index.`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
