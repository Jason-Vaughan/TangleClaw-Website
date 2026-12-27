"use client";

import { useState } from "react";
import {
  Boxes,
  Network,
  ShieldCheck,
  Settings2,
  CircleHelp,
  Play,
  Activity,
  CheckCheck,
  LockKeyhole,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";

const screens = [
  {
    name: "Admin Fleet",
    icon: Boxes,
    title: "Admin-PM",
    note: "Fleet coordination",
    status: "Monitoring",
  },
  {
    name: "Admin Fleet Settings",
    icon: Settings2,
    title: "Project permissions",
    note: "May set up projects and fleets",
    status: "Off",
  },
  {
    name: "Medusa Switchboard",
    icon: Network,
    title: "Medusa Switchboard",
    note: "Review evidence delivered to Fleet PM",
    status: "Acknowledged",
  },
  {
    name: "Fleet Packs",
    icon: ShieldCheck,
    title: "Small 4-Seat Starter",
    note: "PM · Architect · Builder · Integrator",
    status: "Built in",
  },
  {
    name: "Help (?)",
    icon: CircleHelp,
    title: "Screen sharing",
    note: "Privacy Mode hides machine and account details on the dashboard.",
    status: "Enabled",
  },
];
const seats = [
  ["Architect", "Claude Code", "Plan ready"],
  ["Builder", "OpenAI Codex", "Working"],
  ["Reviewer", "Grok", "Reviewing"],
  ["Verifier", "Gemini", "Checks passed"],
  ["Observer", "Antigravity", "Monitoring"],
];

/** Interactive illustration until the captioned flagship reel is published. */
export default function CommandBridgeShowcase() {
  const [active, setActive] = useState(0);
  const screen = screens[active];
  return (
    <section className="bridge" aria-label="Interactive Command Bridge preview">
      <div className="chrome">
        <span className="dots" aria-hidden="true">
          ● ● ●
        </span>
        <span>Command Bridge · v6.9.0</span>
        <span className="privacy">
          <LockKeyhole size={13} /> Privacy Mode: ON
        </span>
        <span className="host">Host: [redacted]</span>
      </div>
      <div className="bridgeStage">
        <div className="rail" role="group" aria-label="Preview panels">
          {screens.map(({ name, icon: Icon }, i) => (
            <button key={name} aria-pressed={i === active} onClick={() => setActive(i)}>
              <Icon size={17} />
              {name}
            </button>
          ))}
        </div>
        <div className="consolePane">
          <div aria-live="polite" className="operator">
            <div>
              <small>Illustrative workspace</small>
              <h3>{screen.title}</h3>
              <p>{screen.note}</p>
            </div>
            <span className="tag">
              <i />
              {screen.status}
            </span>
          </div>
          <div className="seatHead">
            <Activity size={16} /> Execution seats <span>05</span>
          </div>
          {seats.map(([seat, engine, state], i) => (
            <div className="seat" key={seat}>
              <span>
                <i />
                {seat}
              </span>
              <span>{engine}</span>
              <svg aria-hidden="true" viewBox="0 0 110 22">
                {Array.from({ length: 22 }, (_, j) => {
                  const h = 3 + Math.round(16 * Math.sin((j + 3) * (i + 2) * 0.43) ** 4);
                  return <rect key={j} x={j * 5} y={(22 - h) / 2} width="3" height={h} rx="1" />;
                })}
              </svg>
              <span>{state}</span>
            </div>
          ))}
          <div className="receipt">
            <CheckCheck size={16} /> Workload receipts{" "}
            <Link href="/docs">
              Explore Help <ChevronRight size={14} />
            </Link>
          </div>
        </div>
        <div className="reel">
          <Play aria-hidden="true" size={17} /> Flagship Product Reel{" "}
          <span>Coming soon · 1080p 60fps</span>
        </div>
      </div>
    </section>
  );
}
