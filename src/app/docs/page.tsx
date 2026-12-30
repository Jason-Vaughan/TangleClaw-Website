import Link from "next/link";
import { quickStart, source } from "../links";
import { Gallery } from "../components/Captures";
import JsonLd from "../components/JsonLd";
import KnowledgeBase from "./KnowledgeBase";
import release from "@/data/release.json";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Documentation, CLI & Settings Atlas",
  description:
    "1:1 synced TangleClaw Help documentation: search 132 sections across 7 guides, 59+ global and project settings, interactive Atlas, and tc CLI reference.",
  path: "/docs",
  keywords: ["TangleClaw documentation", "tc CLI reference", "AI fleet governance settings"],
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
        Agents read this same release of Help locally in TangleClaw. Search 132 sections across
        seven guides and two registries, including 86 settings. Browse CLI examples below.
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
