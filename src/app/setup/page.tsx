import Link from "next/link";
import { Capture, Walkthrough } from "../components/Captures";
import { quickStart } from "../links";
import release from "@/data/release.json";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import JsonLd from "../components/JsonLd";
import TaskWalkthroughs from "./TaskWalkthroughs";

export const metadata = buildPageMetadata({
  title: "Getting Started & Setup Guide",
  description:
    "Install TangleClaw on macOS, configure supported AI coding CLIs, launch your first 4-seat fleet, and verify governance and approval controls.",
  path: "/setup",
  keywords: ["install TangleClaw", "AI coding fleet setup macOS", "multi-agent CLI setup"],
});
const tour = [
  [
    "Share your screen privately",
    "Open Help (?) and enable Privacy Mode. Check terminals, images and the address bar separately before sharing.",
  ],
  [
    "Find a control",
    "Choose Show me on a supported Help result to highlight its dashboard control.",
  ],
  [
    "Check provisioning permissions",
    "In Admin Fleet Settings, review whether Admin-PM may set up projects and fleets. Leave it off unless you intend to delegate that work.",
  ],
  [
    "Review a decision",
    "Read the request and evidence in the decision card. Check the Medusa Switchboard for messages that still need a reply.",
  ],
  [
    "Check engines and quotas",
    "Open Global Settings to review detected engines and quota options before assigning work.",
  ],
];
export default function Setup() {
  return (
    <div className="wrap collection">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Setup", path: "/setup" },
        ])}
      />
      <small>{release.tag} · macOS</small>
      <h1>Getting Started &amp; Setup Guide</h1>
      <p className="lede">
        Set up TangleClaw locally, start your first fleet and check who can approve changes.
      </p>
      <section className="walk">
        <h2>Start on your Mac</h2>
        <ol className="trio">
          <li className="panel">
            <small>01 · Prerequisites</small>
            <h3>Prepare your tools</h3>
            <p>
              Install Git through Xcode Command Line Tools. Install and sign in to at least one
              supported AI CLI before launching a session.
            </p>
          </li>
          <li className="panel">
            <small>02 · Install</small>
            <h3>Get the release</h3>
            <p>
              Follow the{" "}
              <a className="accent underline" href={quickStart}>
                Quick Start ↗
              </a>{" "}
              to clone {release.tag} and run <code>./deploy/install.sh</code> from the repository. The
              installer sets up dependencies and checks the services.
            </p>
          </li>
          <li className="panel">
            <small>03 · Local start</small>
            <h3>Open the dashboard</h3>
            <p>
              Start at <code>http://localhost:3102</code>. Choose your projects folder and follow
              the final address shown by setup. With the default login gate it changes to{" "}
              <code>https://localhost:8443</code>.
            </p>
          </li>
        </ol>
      </section>
      <Walkthrough />
      <TaskWalkthroughs />
      <section className="panel walk">
        <small>Visual reference</small>
        <h2>Visual Settings &amp; Menus Atlas</h2>
        <p>
          Compare global defaults and workspace overrides, locate utility panels and look up the
          setting keys behind each screen.
        </p>
        <Link prefetch={false} href="/docs#atlas" className="button">
          Open the atlas →
        </Link>
      </section>
      <section className="walk" id="governance">
        <small>First five minutes</small>
        <h2>Governance tour</h2>
        <ol className="trio">
          {tour.map(([title, description], i) => (
            <li key={title}>
              <Capture number={i + 5} thumbnail />
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
        <div className="actions">
          <Link href="/marketplace/small-4-seat" className="button primary">
            Inspect the starter →
          </Link>
          <Link className="button" prefetch={false} href="/docs">
            Browse Help →
          </Link>
        </div>
      </section>
    </div>
  );
}
