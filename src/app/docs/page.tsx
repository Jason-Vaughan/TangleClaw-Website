import Link from "next/link";
import { quickStart, source } from "../links";
import { Gallery } from "../components/Captures";
import JsonLd from "../components/JsonLd";
import KnowledgeBase from "./KnowledgeBase";
import { pages, sections } from "@/data/help-kb";
import release from "@/data/release.json";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

const guideCount = pages.filter((p) => !p.pageId.startsWith("settings-")).length;
const registryCount = pages.filter((p) => p.pageId.startsWith("settings-")).length;
const settingCount = sections.filter((s) => Boolean(s.setting)).length;

export const metadata = buildPageMetadata({
  title: "Documentation, CLI & Settings Atlas",
  description: `1:1 synced TangleClaw Help documentation: search ${sections.length} sections across ${guideCount} guides and ${registryCount} registries (${settingCount} settings), API Guide, Atlas, and tc CLI reference.`,
  path: "/docs",
  keywords: [
    "TangleClaw documentation",
    "TangleClaw API Guide",
    "tc CLI reference",
    "AI fleet governance settings",
  ],
});

export default function Docs() {
  return (
    <div className="wrap collection">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Docs", path: "/docs" },
        ])}
      />
      <small className="sync">1:1 Synced with In-App Help · TangleClaw {release.tag}</small>
      <h1>Documentation</h1>
      <p className="lede">
        Agents read this same release of Help locally in TangleClaw. Search {sections.length}{" "}
        sections across {guideCount} guides (including the API Guide) and {registryCount}{" "}
        registries, covering {settingCount} settings. Browse CLI examples below.
      </p>
      <div className="actions">
        <a className="button primary" href="#atlas">
          Settings atlas ↓
        </a>
        <Link className="button" href="/agents">
          AI Agent Guide →
        </Link>
        <Link className="inlineLink" href="/setup#walkthroughs">
          Task Walkthroughs →
        </Link>
        <a className="inlineLink" href={quickStart}>
          Quick Start ↗
        </a>
        <a className="inlineLink" href={source + "/docs/tc-cli-reference.md"}>
          Full CLI reference ↗
        </a>
      </div>
      <KnowledgeBase />
      <Gallery docs />
    </div>
  );
}
