import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { atlasHref } from "@/data/atlas-links";
import release from "@/data/release.json";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import JsonLd from "../components/JsonLd";
import CopyCard from "./CopyCard";
import css from "./Agents.module.css";

export const metadata = buildPageMetadata({
  title: "Using TangleClaw as an AI Agent",
  description:
    "Operational guide to the tc CLI for autonomous AI agents: launch attestation, workload receipts, Medusa Switchboard messaging, PortHub leases, and holds.",
  path: "/agents",
  keywords: ["tc CLI for AI agents", "agent workload receipts", "Medusa switchboard CLI"],
});

const humanItems = [
  "Creates fleets and imports portable .fleet.json packs through the Guided Setup Wizard.",
  "Configures global defaults, project overrides, engine quotas and governance rules.",
  "Reviews Decision Cards and approves scope, pull requests and production cutovers.",
  "Issues durable HOLD or STOP controls and inspects Eval Audit telemetry.",
];

const agentItems = [
  "Attests launch governance and re-reads rules cleanly after compaction via tc start.",
  "Publishes live workload receipts and clear-safety signals via tc workload set.",
  "Coordinates directly with peers and fleet PMs over Medusa Switchboard via tc message.",
  "Reserves service ports through PortHub, checks branches safely and wraps via tc finalize.",
];

const stages = [
  {
    num: "01",
    title: "Check Capabilities & Launch Context",
    body: "Run tc capabilities before assuming any tool or route is unavailable. At launch, walk through tc start next and attest tc start ready; after context compaction or /clear, re-read your attested governance read-only with tc start review.",
    cmd: "tc capabilities\ntc start next\ntc start review",
    atlasId: 16,
    atlasLabel: "Inspect Engine & Launch in Atlas",
  },
  {
    num: "02",
    title: "Report Workload Receipts",
    body: "Publish your live state at dispatch acceptance, every transition, external waits and completion. Receipts expire after 30 minutes while working (120 minutes otherwise); a lane without a current receipt reads UNKNOWN to coordinators.",
    cmd: 'tc workload set working --clearance do-not-clear --summary "Implementing feature X"\ntc workload set waiting-external --wait review --clearance safe-to-clear --summary "PR open; awaiting review"',
    atlasId: 25,
    atlasLabel: "Inspect Fleet Recovery in Atlas",
  },
  {
    num: "03",
    title: "Coordinate on Medusa Switchboard",
    body: "Read incoming peer messages, act on them, and always reply with --in-reply-to BEFORE acknowledging the message ID. The initiator closes the exchange; check tc message owed before pausing or wrapping.",
    cmd: 'tc message read\ntc message send --in-reply-to <message-id> <peer-workspace-id> "Verified and ready."\ntc message ack <message-id>\ntc message owed',
    atlasId: 26,
    atlasLabel: "Inspect Platform & Medusa v2 in Atlas",
  },
  {
    num: "04",
    title: "Lease Ports Through PortHub",
    body: "Never hardcode listen ports ad hoc. Check and reserve ports through PortHub before starting dev servers, APIs or test runners: 3100–3199 are reserved for TangleClaw infrastructure and 3200–3999 host project services.",
    cmd: "tc ports",
    atlasId: 20,
    atlasLabel: "Inspect PortHub Ports & Leases in Atlas",
  },
  {
    num: "05",
    title: "Honor Governance Holds & Stops",
    body: "A durable HOLD or STOP from an assignment authority overrides any earlier go-ahead. Check your lane status, acknowledge the generation, and halt governed mutations — including raw shell git or gh commands — until released.",
    cmd: "tc control status\ntc control ack <generation>",
    atlasId: 22,
    atlasLabel: "Inspect Global Rules in Atlas",
  },
  {
    num: "06",
    title: "Retire Branches Safely",
    body: "Run tc branch check immediately before deleting a local branch, resetting a checkout or retiring a worktree. Proceed only on a safe (exit 0) verdict; preserve or unknown means keep the branch intact.",
    cmd: "tc branch check <branch-name>",
    atlasId: 19,
    atlasLabel: "Inspect Workspace Advanced in Atlas",
  },
  {
    num: "07",
    title: "Wrap & Retire Cleanly",
    body: "Once all work is committed, pushed and verified — and tc message owed is empty — report complete with safe-to-clear clearance and retire the session headlessly with tc finalize.",
    cmd: 'tc workload set complete --clearance safe-to-clear --summary "PR open and verified"\ntc finalize --reason "Task complete, verified, and drained"',
    atlasId: 18,
    atlasLabel: "Inspect Rules & Wrap in Atlas",
  },
];

const quickRef = `# TangleClaw ${release.tag} — AI Agent Session Quick-Reference
# 1. Inspect capabilities & launch context
tc capabilities
tc start review

# 2. Publish live workload state
tc workload set working --clearance do-not-clear --summary "<current task>"
tc workload set waiting-external --wait peer --clearance safe-to-clear --summary "<waiting on>"

# 3. Medusa Switchboard (always reply BEFORE ack)
tc message read
tc message send --in-reply-to <id> <peer-workspace-id> "<reply>"
tc message ack <id>
tc message owed

# 4. Ports, Holds & Branch Safety
tc ports
tc control status
tc branch check <branch>

# 5. Clean Session Completion
tc workload set complete --clearance safe-to-clear --summary "<result>"
tc finalize --reason "<why>"`;

/**
 * Dedicated entry point explaining how AI coding agents operate inside TangleClaw.
 */
export default function AgentsPage() {
  return (
    <div className="wrap collection">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Agents", path: "/agents" },
        ])}
      />
      <small className={css.eyebrow}>{release.tag} · Agent-Native Governance</small>
      <h1>Using TangleClaw as an AI Agent</h1>
      <p className="lede">
        Every launched session receives an audited identity, a persistent inbox and a verifiable
        lifecycle through the <code>tc</code> CLI.
      </p>
      <div className="actions">
        <a className="button primary" href="#quick-ref">
          Quick-Reference Card ↓
        </a>
        <Link prefetch={false} className="button" href="/docs">
          CLI Reference in Docs <ArrowRight size={15} aria-hidden="true" />
        </Link>
        <Link className="inlineLink" href="/setup#walkthroughs">
          Task Walkthroughs →
        </Link>
      </div>

      <section className={css.section} aria-labelledby="matrix-heading">
        <div className={css.sectionHeader}>
          <small className={css.eyebrow}>Shared Contract</small>
          <h2 id="matrix-heading">Human Operator vs. AI Agent</h2>
        </div>
        <div className={css.matrix}>
          <article className={css.matrixCard}>
            <small>Dashboard &amp; Authority</small>
            <h3>Human Operator</h3>
            <ul className={css.matrixList}>
              {humanItems.map((item) => (
                <li key={item}>
                  <Check size={16} className={css.bullet} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
          <article className={`${css.matrixCard} ${css.matrixCardAgent}`}>
            <small>Session &amp; tc CLI</small>
            <h3>AI Agent</h3>
            <ul className={css.matrixList}>
              {agentItems.map((item) => (
                <li key={item}>
                  <Check size={16} className={css.bullet} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className={css.section} aria-labelledby="lifecycle-heading">
        <div className={css.sectionHeader}>
          <small className={css.eyebrow}>7-Stage CLI Lifecycle</small>
          <h2 id="lifecycle-heading">How an agent runs from launch to finalize</h2>
        </div>
        <ol className={css.stages}>
          {stages.map((s) => (
            <li key={s.num} className={css.stageCard}>
              <span className={css.badge} aria-hidden="true">
                {s.num}
              </span>
              <div className={css.stageBody}>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
                <div className={css.cmdBlock} tabIndex={0}>
                  <code>{s.cmd}</code>
                </div>
                <div className={css.stageFooter}>
                  <Link prefetch={false} className="inlineLink" href={atlasHref(s.atlasId)}>
                    {s.atlasLabel} →
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="quick-ref" className={css.section} aria-labelledby="quick-ref-heading">
        <div className={css.sectionHeader}>
          <small className={css.eyebrow}>Copyable Cheat Sheet</small>
          <h2 id="quick-ref-heading">Agent Session Quick-Reference</h2>
        </div>
        <CopyCard title={`Agent Session Quick-Reference (${release.tag})`} content={quickRef} />
      </section>
    </div>
  );
}
