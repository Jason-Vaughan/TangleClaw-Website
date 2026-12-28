"use client";

import Image from "next/image";
import { Expand, X } from "lucide-react";
import { useRef, useState } from "react";
import manifest from "../../../public/screenshots/v6.9.0/manifest.json";
import { atlasHref } from "@/data/atlas-links";
import release from "@/data/release.json";
import styles from "./FleetTour.module.css";

// Bounds in the original 2880 × 1800 capture, before responsive scaling.
// Separate rectangles keep unrelated controls out of each highlight.
const zones = [
  {
    label: "Fleet sidebar",
    title: "Switch between fleets",
    href: "/docs/help-fleets-and-roles#groups-and-shared-documents",
    body: "Acme is expanded. Atlas and Orbit are collapsed below it. Expand a fleet to see its seats. Collapsing it leaves running sessions active.",
    boxes: [
      [0, 382, 494, 144],
      [0, 796, 494, 102],
    ],
  },
  {
    label: "Acme roster",
    title: "Five seats, five engines",
    href: "/docs/help-engines",
    body: "The highlighted PM uses Claude Code (CC). The other seats use Codex (CX), Grok Build (GK), Antigravity (AG) and Aider (AI). Select a seat in Fleet View to follow its work.",
    boxes: [[42, 526, 452, 270]],
  },
  {
    label: "Workspace tabs",
    title: "Nine ways to view a workspace",
    href: "/setup#first-fleet",
    body: "Chat opens the conversation. Sprint & Cars, Charter, Roadmap, Reports and Kaizen track work and decisions. Docs, Wizard and Help provide references and setup tools.",
    boxes: [[552, 170, 1904, 90]],
  },
  {
    label: "Command bar",
    title: "Admin Fleet and global controls",
    href: "/setup#governance",
    body: "Open Admin Fleet to review the managing seats. The gear opens Global Settings and the question mark opens Help. Privacy Mode masks the operator name at the left.",
    boxes: [
      [1236, 10, 1612, 56],
      [392, 16, 222, 42],
    ],
  },
  {
    label: "Chat & Medusa",
    title: "Follow direct coordination",
    href: "/docs/help-advisor-and-discord#switchboard-messages",
    body: "The PM dispatches checks through the Medusa Switchboard. The @ badge counts unread messages. Its left and right indicators flash for incoming and outgoing traffic. In this example, Atlas and Orbit stay idle with zero background token use while Acme works.",
    boxes: [
      [552, 284, 2328, 588],
      [1566, 84, 132, 64],
      [552, 1494, 2328, 186],
    ],
  },
  {
    label: "Session status",
    title: "Check scope and activity",
    href: "/docs/help-fleets-and-roles#workload-receipts-and-nudges",
    body: "The header identifies Acme-PM, its fleet, active state and branch. The bottom counter shows five active sessions. A running session alone does not tell you whether its work is complete.",
    boxes: [
      [26, 92, 720, 50],
      [904, 1688, 214, 32],
    ],
  },
] as const;

// Fleet View uses a different header from the classic dashboard.
// Links without a captured panel name the related public resource explicitly.
const destinations: [string, string, number, number, number, number][] = [
  ["Classic View · Top-Bar Panels", atlasHref(20), 1236, 14, 170, 48],
  ["Admin Fleet · Governance tour", "/setup#governance", 1412, 14, 208, 48],
  ["Ports", atlasHref(20), 1626, 14, 124, 48],
  ["Usage", atlasHref(23), 1756, 14, 100, 48],
  ["Groups", atlasHref(21), 1862, 14, 146, 48],
  ["OpenClaw · Platform Settings", atlasHref(26), 2014, 14, 176, 48],
  ["Audit", atlasHref(24), 2196, 14, 122, 48],
  ["Recovery", atlasHref(25), 2324, 14, 130, 48],
  ["Leases", atlasHref(20), 2460, 14, 106, 48],
  ["Global Rules", atlasHref(22), 2572, 14, 162, 48],
  ["Help · Documentation", "/docs", 2738, 14, 54, 48],
  ["Global Settings", atlasHref(11), 2796, 14, 48, 48],
  ["Under the Hood · Platform Settings", atlasHref(26), 1714, 72, 278, 88],
  ["Engine · Engine & Launch", atlasHref(16), 2424, 72, 198, 88],
  ["Edit Session · Workspace Settings", atlasHref(16), 2638, 72, 210, 88],
  ["Chat · Medusa messaging", atlasHref(26), 552, 170, 168, 88],
  ["Sprint & Cars · Sprint reports", "/reports/", 728, 170, 288, 88],
  ["Charter · Related team rules", atlasHref(18), 1024, 170, 204, 88],
  ["Roadmap", "/roadmap/", 1236, 170, 236, 88],
  ["Reports", "/reports/", 1480, 170, 212, 88],
  ["Kaizen · Related quality checks", atlasHref(24), 1700, 170, 188, 88],
  ["Docs", "/docs", 1896, 170, 174, 88],
  ["Wizard · First fleet", "/setup#first-fleet", 2078, 170, 194, 88],
  ["Help · Settings atlas", atlasHref(11), 2280, 170, 176, 88],
];
const src = release.screenshotsBase + "/" + manifest[9].file;
export default function FleetTour() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mounted, setMounted] = useState(false);
  const [raw, setRaw] = useState(false);
  const [selected, setSelected] = useState(1);
  const [preview, setPreview] = useState<number | null>(null);
  const active = zones[selected];
  function open() {
    setMounted(true);
    setRaw(false);
    setPreview(null);
    setSelected(1);
    dialog.current?.showModal();
  }
  function choose(index: number) {
    setSelected(index);
    setPreview(null);
  }
  return (
    <figure>
      <button
        className="capture"
        aria-haspopup="dialog"
        aria-label="Explore Fleet View screenshot"
        onClick={open}
      >
        <Image
          src={src}
          alt="Acme fleet with five seats in TangleClaw Fleet View"
          width={2880}
          height={1800}
          priority
          sizes="(min-width:960px) 590px, 95vw"
        />
        <span>
          <Expand size={16} />
        </span>
      </button>
      <figcaption>
        Fleet View · {release.tag}{" "}
        <button className={styles.launch} aria-haspopup="dialog" onClick={open}>
          Explore Interactive Tour →
        </button>
      </figcaption>
      <dialog className={styles.tour} ref={dialog} aria-label="Interactive Fleet View tour">
        <header>
          <strong>Fleet View</strong>
          <button
            className="button small"
            aria-pressed={raw}
            onClick={() => {
              setRaw(!raw);
              setPreview(null);
            }}
          >
            Raw Zoom
          </button>
          <button
            className="iconBtn"
            aria-label="Close tour"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </header>
        {mounted && (
          <div className={raw ? styles.raw : styles.layout}>
            <div
              key={raw ? "raw" : "tour"}
              className={styles.viewport}
              tabIndex={raw ? 0 : undefined}
              role="region"
              aria-label={raw ? "Original image, scroll to inspect" : "Fleet View controls"}
            >
              <div className={styles.canvas}>
                <Image
                  src={src}
                  width={2880}
                  height={1800}
                  alt="Fleet View showing the Acme release checklist"
                  unoptimized
                />
                {!raw &&
                  zones.map((zone, i) =>
                    zone.boxes.map(([x, y, w, h], j) => (
                      <button
                        key={i + "-" + j}
                        className={styles.hotspot}
                        data-lit={(preview ?? selected) === i}
                        aria-label={zone.label + " · region " + (j + 1)}
                        aria-pressed={selected === i}
                        tabIndex={j === 0 ? 0 : -1}
                        aria-controls="tour-details"
                        style={{
                          left: x / 28.8 + "%",
                          top: y / 18 + "%",
                          width: w / 28.8 + "%",
                          height: h / 18 + "%",
                        }}
                        onPointerEnter={() => setPreview(i)}
                        onPointerLeave={() => setPreview(null)}
                        onFocus={() => setPreview(i)}
                        onBlur={() => setPreview(null)}
                        onClick={() => choose(i)}
                      />
                    )),
                  )}
                {destinations.map(([label, href, x, y, w, h]) => (
                  <a
                    className={styles.destination}
                    key={x + "-" + y}
                    href={href}
                    title={label}
                    aria-label={"Open " + label}
                    style={{
                      left: x / 28.8 + "%",
                      top: y / 18 + "%",
                      width: w / 28.8 + "%",
                      height: h / 18 + "%",
                    }}
                  />
                ))}
              </div>
            </div>
            {!raw && (
              <aside className={styles.sidebar}>
                <div className={styles.choices} role="group" aria-label="Tour topics">
                  {zones.map((z, i) => (
                    <button
                      key={z.label}
                      aria-pressed={selected === i}
                      aria-controls="tour-details"
                      onPointerEnter={() => setPreview(i)}
                      onPointerLeave={() => setPreview(null)}
                      onClick={() => choose(i)}
                    >
                      {z.label}
                    </button>
                  ))}
                </div>
                <details className={styles.shortcuts}>
                  <summary>Open a Fleet View destination</summary>
                  {destinations.map(([label, href, x, y]) => (
                    <a key={x + "-" + y} href={href}>
                      {label} →
                    </a>
                  ))}
                </details>
                <section id="tour-details" aria-live="polite" className="panel">
                  <small>
                    0{selected + 1} / 0{zones.length} · {active.label}
                  </small>
                  <h2>{active.title}</h2>
                  <p>{active.body}</p>
                  <a className="inlineLink" href={active.href}>
                    {active.href.startsWith("/setup") ? "Open setup guide" : "Read the guide"} →
                  </a>
                </section>
              </aside>
            )}
          </div>
        )}
      </dialog>
    </figure>
  );
}
