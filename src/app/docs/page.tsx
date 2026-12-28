import Link from "next/link";
import { quickStart, source } from "../links";
import { Gallery } from "../components/Captures";
import KnowledgeBase from "./KnowledgeBase";
import release from "@/data/release.json";
export const metadata = { title: "Help, CLI & Settings", alternates: { canonical: "/docs" } };

export default function Docs() {
  return (
    <div className="wrap collection">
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
