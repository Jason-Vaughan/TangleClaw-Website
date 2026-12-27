import { quickStart, source } from "../links";
import { help } from "@/data/help-kb";
import KnowledgeBase from "./KnowledgeBase";
export const metadata = { title: "Help, CLI & Settings", alternates: { canonical: "/docs" } };

export default function Docs() {
  return (
    <div className="wrap collection">
      <small>{help.version} Help KB &amp; settings registry preview</small>
      <h1>Documentation</h1>
      <p className="lede">
        Look up a command, find a dashboard control or walk through a common task.
      </p>
      <div className="actions">
        <a className="inlineLink" href={quickStart}>
          Quick Start ↗
        </a>
        <a className="inlineLink" href={source + "/docs/tc-cli-reference.md"}>
          Full CLI reference ↗
        </a>
      </div>
      <KnowledgeBase bundle={help} />
      <p className="caption">{help.sourceNote} This page shows examples, never your live values.</p>
    </div>
  );
}
