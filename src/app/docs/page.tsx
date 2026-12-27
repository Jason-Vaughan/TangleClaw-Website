import { quickStart, source } from "../links";
import { Gallery } from "../components/Captures";
import KnowledgeBase from "./KnowledgeBase";
export const metadata = { title: "Help, CLI & Settings", alternates: { canonical: "/docs" } };

export default function Docs() {
  return (
    <div className="wrap collection">
      <small>v6.9.0 · Public Help</small>
      <h1>Documentation</h1>
      <p className="lede">
        Search 132 sections across seven guides and two registries, including 86 settings. Browse
        CLI examples below.
      </p>
      <div className="actions">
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
