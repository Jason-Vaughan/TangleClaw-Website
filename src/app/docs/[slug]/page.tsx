import Link from "next/link";
import { readFileSync } from "node:fs";
import Markdown from "react-markdown";
import { notFound } from "next/navigation";
import { pages, release, sections } from "@/data/help-kb";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { source } from "../../links";
import { Capture } from "../../components/Captures";
import JsonLd from "../../components/JsonLd";

export const dynamicParams = false;
export function generateStaticParams() {
  return pages.map((p) => ({ slug: p.pageId }));
}
type Props = { params: Promise<{ slug: string }> };

/**
 * Derive a clean 155-char meta description from the first substantive paragraph of a Help KB page.
 *
 * @param {string} slug - Help KB page ID.
 * @param {string} fallbackTitle - Fallback page title.
 * @returns {string} Unique meta description.
 */
function deriveDocDescription(slug: string, fallbackTitle: string): string {
  try {
    const raw = readFileSync(release.helpKbDir + "/pages/" + slug + ".md", "utf8");
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#") && !l.startsWith("|") && !l.startsWith("```") && !l.startsWith("- "));
    const first = (lines[0] ?? "").replace(/[`*_[\]()]/g, "").trim();
    if (first.length >= 40) {
      return first.length > 155 ? `${first.slice(0, 152).trimEnd()}...` : first;
    }
  } catch {
    // Fall through to deterministic description
  }
  return `TangleClaw ${release.tag} Help documentation for ${fallbackTitle} — 1:1 synced with in-app Help.`;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const page = pages.find((p) => p.pageId === slug);
  if (!page) return {};
  return buildPageMetadata({
    title: `${page.pageTitle} — Docs`,
    description: deriveDocDescription(slug, page.pageTitle),
    path: `/docs/${slug}`,
    keywords: [`TangleClaw ${page.pageTitle}`, "TangleClaw docs", "tc CLI"],
  });
}
const captures: Record<string, number> = {
  "help-settings": 5,
  "help-troubleshooting": 6,
  "help-fleets-and-roles": 7,
  "help-engines": 9,
  "help-models-and-quota": 9,
  "settings-registry-global": 9,
  "settings-registry-project": 6,
};
export default async function Guide({ params }: Props) {
  const { slug } = await params;
  const entries = sections.filter((s) => s.pageId === slug);
  if (!entries.length) notFound();
  const markdown = readFileSync(release.helpKbDir + "/pages/" + slug + ".md", "utf8");
  const blocks = markdown.trim().split(/\n(?=## )/);
  if (blocks.length !== entries.length) throw Error("Mismatched Help index for " + slug);
  const pageTitle = pages.find((p) => p.pageId === slug)?.pageTitle ?? slug;
  return (
    <article className="wrap collection manual">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Docs", path: "/docs" },
          { name: pageTitle, path: `/docs/${slug}` },
        ])}
      />
      <Link className="inlineLink" prefetch={false} href="/docs">
        ← All documentation
      </Link>
      <p className="sync">1:1 Synced with In-App Help · TangleClaw {release.tag}</p>
      {blocks.map((block, i) => {
        const entry = entries[i];
        if (!block.startsWith((i ? "## " : "# ") + entry.heading))
          throw Error("Unexpected heading " + entry.citation);
        return (
          <section key={entry.anchor} id={entry.anchor}>
            <Markdown
              components={{
                a: ({ href, children }) => (
                  <a href={href?.replace("../", source + "/docs/")}>{children}</a>
                ),
              }}
            >
              {block}
            </Markdown>
            {!i && slug === "help-engines" && (
              <p>
                Antigravity succeeded Gemini CLI and runs Gemini models. OpenClaw connects sessions
                on a remote host.
              </p>
            )}
            {!i && captures[slug] && <Capture number={captures[slug]} />}
            {entry.setting && (
              <a className="inlineLink" href={"/docs/" + entry.setting.help}>
                Related guide →
              </a>
            )}
          </section>
        );
      })}
    </article>
  );
}
