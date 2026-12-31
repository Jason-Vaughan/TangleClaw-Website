import Link from "next/link";
import { ArrowRight, Check, X, Boxes, BookOpen, Lightbulb, Compass } from "lucide-react";
import { Brand } from "./components/Brand";
import AtlasSpotlight from "./components/AtlasSpotlight";
import InActionSpotlight from "./components/InActionSpotlight";
import JsonLd from "./components/JsonLd";
import FleetTour from "./components/FleetTour";
import FleetTopologyDiagram from "./components/FleetTopologyDiagram";
import release from "@/data/release.json";
import {
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
  DEFAULT_SITE_DESCRIPTION,
} from "@/lib/seo";

export const metadata = buildPageMetadata({
  description: DEFAULT_SITE_DESCRIPTION,
  path: "/",
  keywords: [
    "multi-engine AI coding fleet",
    "AI agent orchestration macOS",
    "Claude Code Codex orchestrator",
    "TangleClaw",
  ],
});

const portals = [
  [Compass, "Setup", "Install and launch a fleet", "/setup"],
  [Boxes, "Starter pack", "Inspect the four seats", "/marketplace/small-4-seat"],
  [BookOpen, "Docs", "Find a setting or command", "/docs"],
  [Lightbulb, "Tips", "Try a field-tested workflow", "/tips"],
] as const;
const plans = [
  [
    "v6.9.2 · Shipped",
    "API Guide & docs parity",
    "Check each release against the CLI, API Guide, settings registries and public Help export.",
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
    ],
  ],
  [
    "After",
    "One shared workspace",
    [
      "Start from a recorded handoff and workload receipt.",
      "Route work through the Medusa Switchboard.",
      "Check approval evidence against the exact commit.",
    ],
  ],
] as const;

export default function Home() {
  return (
    <div className="wrap landing">
      <JsonLd data={buildSoftwareApplicationJsonLd()} />
      <div className="firstLook">
        <div className="hero">
          <Brand hero />
          <div className="version">{release.tag} · Multi-Engine AI Fleet OS</div>
          <h1>
            Human-directed. <br />
            Agent-executed. <br />
            <span>Evidence-backed.</span>
          </h1>
          <p className="lede">
            Coordinate Claude Code, Codex, Grok Build, Antigravity and Aider on your Mac. Connect
            remote OpenClaw sessions and review work in one place.
          </p>
          <div className="actions">
            <Link href="/setup" className="button primary">
              Get started <ArrowRight />
            </Link>
            <Link href="/marketplace" className="button">
              Explore packs
            </Link>
          </div>
        </div>
        <FleetTour />
      </div>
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
      <AtlasSpotlight />
      <InActionSpotlight />
      <nav aria-label="Explore TangleClaw" className="portals">
        {portals.map(([Icon, title, copy, href]) => (
          <Link
            prefetch={href === "/docs" ? false : null}
            href={href}
            key={href}
            className="panel"
          >
            <Icon className="accent" />
            <h2>{title} →</h2>
            <p>{copy}</p>
          </Link>
        ))}
      </nav>
      <aside className="agentBanner" aria-label="Using TangleClaw as an AI Agent">
        <div>
          <small>FOR AI AGENTS &amp; DEVELOPERS</small>
          <h2>Using TangleClaw as an AI Agent</h2>
          <p>
            Attest launch context, report workload receipts, coordinate via Medusa, reserve ports
            and wrap cleanly with the <code>tc</code> CLI.
          </p>
        </div>
        <Link href="/agents" className="button">
          Read the Agent Guide <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </aside>
      <section id="architecture">
        <small>Architecture</small>
        <h2>How a governed fleet coordinates</h2>
        <FleetTopologyDiagram />
      </section>
      <section>
        <small className="gold">Roadmap · {release.tag} / v6.10.0</small>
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
