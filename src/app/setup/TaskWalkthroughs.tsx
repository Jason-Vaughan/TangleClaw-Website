"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { atlasHref } from "@/data/atlas-links";
import css from "./TaskWalkthroughs.module.css";

/**
 * Subscribe to browser hashchange events for walkthrough deep-link tabs.
 * @param onChange - Callback invoked when the URL hash changes.
 * @returns Unsubscribe function.
 */
function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/**
 * Read the initial walkthrough track from the current browser hash.
 * @returns Active walkthrough track ID matching the URL hash.
 */
function readHashTrack(): string {
  return window.location.hash === "#walkthrough-sprint" ? "multi-agent-sprint" : "first-fleet";
}

interface WalkthroughStep {
  num: string;
  title: string;
  body: string;
  command?: string;
  linkHref: string;
  linkLabel: string;
}

interface WalkthroughTrack {
  id: string;
  anchor: string;
  label: string;
  summary: string;
  steps: WalkthroughStep[];
}

const TRACKS: WalkthroughTrack[] = [
  {
    id: "first-fleet",
    anchor: "walkthrough-first-fleet",
    label: "Launch your first fleet",
    summary:
      "Go from a fresh local install to a live four-seat starter fleet with verified engines, port leases and workload receipts.",
    steps: [
      {
        num: "01",
        title: "Confirm Detected Engines & Quotas",
        body: "Open Global Settings → Engines & Quotas and verify at least one signed-in CLI (Claude Code, Codex, Grok Build, Antigravity, Aider, or remote OpenClaw). Set default model and effort fallbacks before provisioning seats.",
        command: "tc capabilities",
        linkHref: atlasHref(9),
        linkLabel: "Inspect Engines & Quotas in Atlas",
      },
      {
        num: "02",
        title: "Import the 4-Seat Starter Pack",
        body: "Review the PM, Architect, Builder and Integrator seats in the Small 4-Seat Starter Pack. Instantiate small-4-seat.fleet.json inside Fleet Wizard after validating the spec.",
        linkHref: "/marketplace/small-4-seat",
        linkLabel: "Inspect Small 4-Seat Starter",
      },
      {
        num: "03",
        title: "Verify Workspace Authority & Launch Defaults",
        body: "Review per-seat engine overrides in Engine & Launch and confirm coordinator authority boundaries in Fleet & Authority so each role starts with the exact permissions you intend.",
        linkHref: atlasHref(16),
        linkLabel: "Inspect Engine & Launch in Atlas",
      },
      {
        num: "04",
        title: "Check PortHub Before Starting Services",
        body: "Inspect PortHub Ports & Leases or run tc ports before binding any local dev server or API. TangleClaw reserves 3100–3199 for core infrastructure and assigns 3200–3999 to project services.",
        command: "tc ports",
        linkHref: atlasHref(20),
        linkLabel: "Inspect PortHub Ports & Leases in Atlas",
      },
      {
        num: "05",
        title: "Launch & Confirm Live Receipts",
        body: "Launch the PM seat, walk through tc start next → tc start ready attestation, and confirm live tc workload receipts appear in Fleet View before dispatching work.",
        command: 'tc workload set working --clearance do-not-clear --summary "Fleet online"',
        linkHref: atlasHref(17),
        linkLabel: "Inspect Fleet & Authority in Atlas",
      },
    ],
  },
  {
    id: "multi-agent-sprint",
    anchor: "walkthrough-sprint",
    label: "Coordinate a multi-agent sprint",
    summary:
      "Run a governed PM → Architect → Builder → Integrator wave over the Medusa Switchboard, Decision Cards, holds and verified session wrap.",
    steps: [
      {
        num: "01",
        title: "Dispatch Over Medusa Switchboard",
        body: "The PM sends the scoped brief directly to the Architect over Medusa and tracks pending handshakes with tc message owed. Every peer replies with --in-reply-to before acknowledging.",
        command: 'tc message send <architect-id> "Scope sprint wave 1" && tc message owed',
        linkHref: atlasHref(26),
        linkLabel: "Inspect Platform & Medusa v2 in Atlas",
      },
      {
        num: "02",
        title: "Lock Design via Decision Cards",
        body: "The Architect returns constraints and acceptance criteria; the Human Operator reviews evidence and approves scope on the Decision Card before any build lane mutates code.",
        linkHref: "/setup#governance",
        linkLabel: "Review Governance Tour",
      },
      {
        num: "03",
        title: "Run Parallel Build Lanes with Receipts",
        body: "Each Builder acknowledges dispatch with a working workload receipt, claims isolated test ports through PortHub, runs verification locally, and opens a pull request tied to the exact commit SHA.",
        command: 'tc workload set working --clearance do-not-clear --summary "Building PR for wave 1"',
        linkHref: atlasHref(20),
        linkLabel: "Inspect PortHub Ports & Leases in Atlas",
      },
      {
        num: "04",
        title: "Enforce Holds, Rules & Quality Checks",
        body: "Check governance controls before mutating shared state, review project rules against global defaults, and inspect Eval Audit scores for participating lanes.",
        command: "tc control status && tc control ack <generation>",
        linkHref: atlasHref(24),
        linkLabel: "Inspect Eval Audit in Atlas",
      },
      {
        num: "05",
        title: "Verify Branches & Wrap Cleanly",
        body: "Once checks pass and the Integrator merges, confirm tc branch check returns safe before deleting local branches, then close the session cleanly with tc workload set complete and tc finalize.",
        command: 'tc branch check <branch> && tc finalize --reason "Sprint wave merged and drained"',
        linkHref: atlasHref(18),
        linkLabel: "Inspect Rules & Wrap in Atlas",
      },
    ],
  },
];

/**
 * Interactive 2-track task-oriented walkthrough switcher for /setup#walkthroughs.
 */
export default function TaskWalkthroughs() {
  const hashTrack = useSyncExternalStore(subscribeHash, readHashTrack, () => "first-fleet");
  const [selected, setSelected] = useState<string | null>(null);
  const activeId = selected ?? hashTrack;

  const active = TRACKS.find((t) => t.id === activeId) ?? TRACKS[0];

  return (
    <section id="walkthroughs" className={css.section} aria-labelledby="walkthroughs-heading">
      <div className={css.header}>
        <small className={css.eyebrow}>Task-Oriented Walkthroughs</small>
        <h2 id="walkthroughs-heading">End-to-end fleet workflows</h2>
        <p className={css.lede}>
          Follow step-by-step operator and agent workflows from initial starter import through
          multi-seat sprint execution and clean wrap.
        </p>
      </div>

      <div className={css.tabs} role="tablist" aria-label="Choose a walkthrough">
        {TRACKS.map((track) => (
          <button
            key={track.id}
            type="button"
            role="tab"
            id={`tab-${track.id}`}
            aria-selected={active.id === track.id}
            aria-controls={`panel-${track.id}`}
            className={css.tab}
            onClick={() => setSelected(track.id)}
          >
            {track.label}
          </button>
        ))}
      </div>

      <div
        id={`panel-${active.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${active.id}`}
        className={css.panel}
      >
        <p id={active.anchor} className={css.summary}>
          {active.summary}
        </p>
        <ol className={css.timeline}>
          {active.steps.map((step) => (
            <li key={step.num} className={css.step}>
              <span className={css.node} aria-hidden="true">
                {step.num}
              </span>
              <div className={css.content}>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                {step.command && (
                  <div className={css.cmd} tabIndex={0}>
                    <code>{step.command}</code>
                  </div>
                )}
                <div className={css.links}>
                  <Link prefetch={false} href={step.linkHref} className={css.atlasPill}>
                    {step.linkLabel} →
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
