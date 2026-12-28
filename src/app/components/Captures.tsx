"use client";
import Image from "next/image";

import { Expand, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import menus from "../../../public/screenshots/v6.9.0/settings-atlas/manifest.json";
import manifest from "../../../public/screenshots/v6.9.0/manifest.json";
import release from "@/data/release.json";

const names = [
  "Multi-engine dashboard",
  "Template preview",
  "Validate and import a fleet spec",
  "Four-seat fleet overview",
  "Help & Screen-Share Privacy Mode",
  "Show me spotlight",
  "Admin Fleet Settings",
  "Decision card & Medusa Switchboard",
  "Global Settings · Engines & Quotas",
  "Fleet View · Acme",
];

export function Capture({
  number,
  thumbnail = false,
  title,
}: {
  number: number;
  thumbnail?: boolean;
  title?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const name = title ?? names[number - 1];
  const file =
    number <= 10 ? manifest[number - 1].file : "settings-atlas/" + menus[number - 11].file;
  const src = release.screenshotsBase + "/" + file;
  const dimensions = { width: 2880, height: 1800 };
  return (
    <>
      <button
        className="capture"
        aria-label={"Enlarge " + name}
        aria-haspopup="dialog"
        onClick={() => {
          setLoaded(true);
          dialog.current?.showModal();
        }}
      >
        <Image
          {...dimensions}
          alt={name}
          src={src}
          sizes={thumbnail ? "(max-width:800px) 95vw, 360px" : "(max-width:1152px) 95vw, 1104px"}
        />
        <span>
          <Expand size={16} />
        </span>
      </button>
      <dialog ref={dialog} className="lightbox" aria-label={name} onClose={() => setZoom(false)}>
        <div>
          <strong>{name}</strong>
          <button className="ghost" onClick={() => setZoom(!zoom)}>
            {zoom ? "Fit" : "Actual size"}
          </button>
          <button
            className="iconBtn"
            aria-label="Close image"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        {loaded && (
          <div
            className={zoom ? "actual" : "fit"}
            tabIndex={0}
            role="region"
            aria-label="Screenshot"
          >
            <Image {...dimensions} alt={name} src={src} unoptimized />
          </div>
        )}
      </dialog>
    </>
  );
}

export function Gallery({ docs = false }: { docs?: boolean }) {
  const items = docs ? [5, 6, 7, 9] : [1, 8, 7, 5, 6, 9];
  const [selected, setSelected] = useState(items[0]);
  const id = useId();
  return (
    <section className="gallery" aria-label="TangleClaw screenshots">
      <small>{release.tag} · Privacy Mode captures</small>
      <div className="filters" role="tablist" aria-label="Explore screenshots">
        {items.map((n, i) => (
          <button
            key={n}
            id={id + n}
            role="tab"
            aria-selected={selected === n}
            aria-controls={id}
            tabIndex={selected === n ? 0 : -1}
            onClick={() => setSelected(n)}
            onKeyDown={(e) => {
              const next = (
                { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: items.length - 1 } as Record<
                  string,
                  number
                >
              )[e.key];
              if (next === undefined) return;
              e.preventDefault();
              const choice = items[(next + items.length) % items.length];
              setSelected(choice);
              document.getElementById(id + choice)?.focus();
            }}
          >
            {names[n - 1]}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={id} aria-labelledby={id + selected}>
        <Capture key={selected} number={selected} />
      </div>
    </section>
  );
}

const steps = [
  [
    "Preview the plan",
    "Open Wizard → Template and select Small 4-Seat Fleet. Review the launch plan before provisioning.",
  ],
  [
    "Validate the file",
    "Switch to Fleet Spec and choose Use this template or paste the .fleet.json. Name your fleet, select Validate and check the four seats. Choose Import & Provision once.",
  ],
  [
    "Check the roster",
    "In Fleet & Workspace Overview, confirm the PM is online. Start the Architect, Builder and Integrator as needed.",
  ],
];
export function Walkthrough() {
  return (
    <section className="walk" id="first-fleet">
      <small>Guided Setup Wizard</small>
      <h2>Create your first small-4-seat fleet</h2>
      <ol className="trio">
        {steps.map(([title, body], i) => (
          <li key={title}>
            <Capture number={i + 2} thumbnail />
            <h3>
              <span className="accent">0{i + 1}</span> {title}
            </h3>
            <p>{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
