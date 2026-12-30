import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Markdown from "react-markdown";
import { loadTips } from "@/data/tips";
import release from "@/data/release.json";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import JsonLd from "../components/JsonLd";
import SubmitCaseStudyCta from "../components/SubmitCaseStudyCta";
import TipList from "./TipList";
import { website } from "../links";

export const metadata = buildPageMetadata({
  title: "Power-User Tips & Fleet Workflows",
  description:
    "Field-tested workflows for running multi-engine AI coding fleets: privacy mode, portable .fleet.json handoffs, workload receipts, and multi-engine routing.",
  path: "/tips",
  keywords: ["AI coding fleet tips", "Claude Code Codex workflow", "multi-agent handoff patterns"],
});

export default function Tips() {
  const tips = loadTips().map((t) => ({ ...t, content: <Markdown>{t.body}</Markdown> }));
  return (
    <div className="wrap collection">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Tips", path: "/tips" },
        ])}
      />
      <small>Field notes · {release.tag}</small>
      <h1>Power-user tips &amp; tricks</h1>
      <p className="lede">
        Short walkthroughs for running a fleet, sharing a demo and handing off a project.
      </p>
      <div className="actions">
        <a
          className="button primary"
          href={website + "/issues/new?template=tip-submission.yml&title=%5BTip%5D%20"}
        >
          Share a Tip <ArrowUpRight />
        </a>
        <Link className="inlineLink" href="/setup#walkthroughs">
          New to fleets? Follow the step-by-step walkthroughs →
        </Link>
        <p>Submissions are public GitHub issues. Remove private details before posting.</p>
      </div>
      <SubmitCaseStudyCta source="tips" compact />
      <TipList tips={tips} />
    </div>
  );
}
