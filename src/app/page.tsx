import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Check,
  Cpu,
  History,
  Layers,
  Network,
  ShieldCheck,
  ScanEye,
  X,
} from "lucide-react";
import { Brand } from "./components/Brand";
import { Gallery, Walkthrough } from "./components/Captures";
import FleetTopologyDiagram from "./components/FleetTopologyDiagram";
import { repo } from "./links";

export const metadata = { alternates: { canonical: "/" } };

const pillars = [
  [
    Cpu,
    "Multi-engine orchestration",
    "Choose an engine per project. Follow Aider edits and Codex reviews from the same dashboard.",
  ],
  [
    Layers,
    "Admin Fleet & Admin-PM",
    "You decide whether Admin-PM can provision projects and fleets. “May set up projects and fleets” starts off in Admin Fleet Settings.",
  ],
  [
    Network,
    "Medusa Switchboard",
    "Send work directly between agents, confirm who supervises each role and see which requests still need a reply.",
  ],
  [
    History,
    "Session continuity",
    "A handoff records the next action. A workload receipt tells the coordinator whether a seat is working, waiting or safe to clear.",
  ],
  [
    ShieldCheck,
    "Governance & merge gates",
    "Tie reviews to specific commits, keep approval decisions on record and apply updates without blocking the workspace.",
  ],
  [
    ScanEye,
    "Help & Privacy Mode",
    "Open Help and choose “Show me” to locate a setting. Mask dashboard details before sharing your screen.",
  ],
  [
    Boxes,
    "Portable Fleet Packs",
    "Reuse a working setup. Export roles as a .fleet.json blueprint, validate it and preview the import in the Guided Setup Wizard.",
  ],
] as const;
const plans = [
  [
    "v6.9.1 · Queued",
    "Docs parity checks",
    "Check each change against the CLI, API references and public Help export.",
  ],
  [
    "v6.9.x · Planned",
    "Live Help updates",
    "Refresh website search from the sanitized in-product Help bundle.",
  ],
  [
    "v6.10.0 · Planned",
    "Fleet Pack store & telemetry",
    "Distribute community and commercial blueprints and compare activity across fleets.",
  ],
];
const comparisons = [
  [
    "Before",
    "Scattered terminal tabs",
    [
      "The next session starts without the last decision.",
      "You copy instructions and logs between terminals.",
      "A review loses its connection to the commit.",
      "One provider’s quota can stall the team.",
    ],
  ],
  [
    "After",
    "One shared workspace",
    [
      "Start from a recorded handoff and workload receipt.",
      "Route work through the Medusa Switchboard.",
      "Check approval evidence against the exact commit.",
      "Choose a different engine for each role.",
    ],
  ],
] as const;

export default function Home() {
  return (
    <div className="wrap landing">
      <div>
        <div className="hero">
          <Brand hero />
          <div className="version">v6.9.0 · Multi-Engine AI Fleet OS</div>
          <h1>
            Human-directed. <br />
            Agent-executed. <br />
            <span>Evidence-backed.</span>
          </h1>
          <p className="lede">
            Run Claude Code, Codex, Grok Build, Antigravity (Gemini) and Aider on your Mac. Connect
            remote OpenClaw sessions. TangleClaw is an open-source, local-first workspace for
            assigning work, reviewing evidence and deciding what ships.
          </p>
          <div className="actions">
            <a href={repo} className="button primary">
              View on GitHub <ArrowUpRight />
            </a>
            <Link href="/marketplace" className="button">
              <Boxes />
              Explore Fleet Packs
            </Link>
            <Link href="/docs" className="ghost">
              Browse v6.9.0 Docs <ArrowRight />
            </Link>
          </div>
        </div>
        <Gallery />
      </div>
      <Walkthrough home />
      <section>
        <small>Why TangleClaw</small>
        <h2>From scattered terminals to one workspace</h2>
        <div className="pair">
          {comparisons.map(([stage, title, items], i) => (
            <article className={"panel " + (i ? "highlight" : "")} key={stage}>
              <small>{stage}</small>
              <h3>{title}</h3>
              <ul>
                {items.map((text) => (
                  <li key={text}>
                    {i ? <Check size={18} /> : <X size={18} />}
                    {text}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
      <section>
        <small>Available in v6.9.0</small>
        <h2>Seven tools for coordinating a fleet</h2>
        <div className="bento">
          {pillars.map(([Icon, title, body], i) => (
            <article className="panel" key={title}>
              <Icon className="accent" />
              <h3>{title}</h3>
              <p>{body}</p>
              {i === 0 && (
                <div className="tags">
                  {[
                    "Claude Code",
                    "Codex",
                    "OpenClaw",
                    "Aider",
                    "Grok Build",
                    "Antigravity (Gemini)",
                  ].map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </div>
              )}
              {i >= 5 && (
                <Link className="inlineLink" href={i === 5 ? "/docs" : "/marketplace"}>
                  {i === 5 ? "Browse Help" : "Preview packs"} <ArrowRight size={16} />
                </Link>
              )}
            </article>
          ))}
        </div>
      </section>
      <section id="architecture">
        <small>Architecture</small>
        <h2>How a governed fleet coordinates</h2>
        <FleetTopologyDiagram />
      </section>
      <section>
        <small className="gold">Coming soon · v6.9.1 / v6.10.0</small>
        <h2>What’s on the roadmap</h2>
        <div className="trio">
          {plans.map(([v, t, d]) => (
            <article className="panel plan" key={v}>
              <span className="tag gold">{v}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
        <div className="actions">
          <a className="ghost" href="/roadmap/">
            View live roadmap <ArrowRight />
          </a>
          <a className="ghost" href="/reports/">
            Browse sprint reports <ArrowRight />
          </a>
        </div>
      </section>
    </div>
  );
}
