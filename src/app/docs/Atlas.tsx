"use client";
import Image from "next/image";
import { Suspense, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { screenSlug } from "@/data/atlas-links";
import { atlas } from "@/data/atlas";
import release from "@/data/release.json";
import SettingsExplorer from "./SettingsExplorer";
import { matches } from "../components/Explorer";
import tour from "../components/FleetTour.module.css";
import styles from "./Atlas.module.css";

const windows = [
  { id: 11, label: "Global Settings" },
  { id: 16, label: "Workspace Settings" },
  { id: 20, label: "Top-Bar Panels" },
  { id: 26, label: "Platform Settings" },
];

export default function Atlas() {
  return (
    <Suspense fallback={<Stage number={11} />}>
      <LinkedStage />
    </Suspense>
  );
}

function LinkedStage() {
  const slug = useSearchParams().get("screen");
  const number = atlas.find((p) => screenSlug(p.number) === slug)?.number ?? 11;
  return <Stage number={number} />;
}

function Stage({ number }: { number: number }) {
  const [query, setQuery] = useState("");
  const restoreFocus = useRef(false);
  useLayoutEffect(() => {
    if (restoreFocus.current) {
      document
        .querySelector<HTMLButtonElement>("#atlas [data-nav][aria-current]")
        ?.focus({ preventScroll: true });
      restoreFocus.current = false;
    }
  }, [number]);

  function select(id: number, keepSearch = false) {
    if (!keepSearch) setQuery("");
    const url = new URL(window.location.href);
    url.searchParams.set("screen", screenSlug(id));
    url.hash = "atlas";
    if (url.href !== window.location.href) window.history.pushState(null, "", url);
  }
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(false);
  const results = atlas.filter((p) =>
    matches(
      query,
      p.title,
      p.group,
      p.note,
      ...p.screen.hotspots.flatMap((t) => [t.label, t.registryKey ?? ""]),
      ...p.settings.flatMap((s) => [s.title, s.key, s.scope, s.exposure]),
    ),
  );
  const index = Math.max(0, query.trim() ? 0 : results.findIndex((p) => p.number === number));
  const panel = results[index];
  const windowId =
    panel?.number === 26
      ? 26
      : panel?.group === "Utilities"
        ? 20
        : panel?.group === "Workspace"
          ? 16
          : 11;
  const first = panel?.screen.hotspots.findIndex((t) =>
    matches(query, t.label, t.registryKey ?? "", t.entry?.title ?? ""),
  );
  function step(by: number) {
    select(results[(index + by + results.length) % results.length].number);
  }
  return (
    <section id="atlas" className={styles.atlas}>
      <div className={styles.heading}>
        <h2>Visual Settings &amp; Menus Atlas</h2>
        <small>
          {release.tag} · {atlas.length} menus
        </small>
      </div>
      <div className={styles.bar}>
        <div className={styles.groups} role="group" aria-label="Main window">
          {windows.map(({ id, label }) => (
            <button key={id} aria-pressed={!!panel && windowId === id} onClick={() => select(id)}>
              {label}
            </button>
          ))}
        </div>
        <div className={styles.picker}>
          <button aria-label="Previous menu" disabled={results.length < 2} onClick={() => step(-1)}>
            <ChevronLeft size={18} />
          </button>
          <select
            aria-label="Switch menu"
            disabled={!panel}
            value={panel?.number ?? ""}
            onChange={(e) => select(Number(e.target.value))}
          >
            {!panel && <option value="">No matching menus</option>}
            {results.map((p) => (
              <option key={p.number} value={p.number}>
                {p.title}
              </option>
            ))}
          </select>
          <button aria-label="Next menu" disabled={results.length < 2} onClick={() => step(1)}>
            <ChevronRight size={18} />
          </button>
        </div>
        <label className={styles.search}>
          <Search size={16} />
          <input
            type="search"
            onKeyDown={(e) => {
              if (e.key === "Enter" && panel) select(panel.number, true);
            }}
            placeholder="Find a setting"
            aria-label="Find a menu or setting key"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <button
          className={styles.zoom}
          aria-haspopup="dialog"
          disabled={!panel}
          onClick={() => {
            setZoom(true);
            dialog.current?.showModal();
          }}
        >
          <Expand size={15} /> Raw Zoom <span>(2880×1800)</span>
        </button>
      </div>
      {panel ? (
        <>
          <div className={styles.caption}>
            <strong role="status">
              {panel.title} · {panel.screen.hotspots.length} controls
            </strong>
            <span>Select a tab or control in the image</span>
          </div>
          <SettingsExplorer
            key={panel.number + ":" + first}
            onNavigate={(id, keyboard) => {
              restoreFocus.current = keyboard && id !== number;
              select(id);
            }}
            screen={panel.screen}
            initial={Math.max(0, first)}
          />
          <div className={styles.footer}>
            <p>{panel.note}</p>
            <a className="inlineLink" href={"/docs/" + panel.guide}>
              Related guide →
            </a>
          </div>
          {panel.settings.length > 0 && (
            <details className={styles.related}>
              <summary>Related registry keys ({panel.settings.length})</summary>
              <p>Includes related settings on other screens and in files or APIs.</p>
              {panel.settings.map((s) => (
                <a key={s.citation} href={"/docs/" + s.citation}>
                  <code>
                    {s.scope}.{s.key} ↗
                  </code>{" "}
                  {s.title}
                </a>
              ))}
            </details>
          )}
          <dialog
            ref={dialog}
            className={tour.tour}
            aria-label="Raw Zoom"
            onClose={() => setZoom(false)}
          >
            <header>
              <strong>{panel.title}</strong>
              <button
                className="iconBtn"
                aria-label="Close raw zoom"
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </header>
            {zoom && (
              <div className={tour.raw}>
                <div
                  className={tour.viewport}
                  role="region"
                  aria-label="Original screenshot"
                  tabIndex={0}
                >
                  <div className={tour.canvas}>
                    <Image
                      src={panel.screen.src}
                      width={2880}
                      height={1800}
                      alt={panel.title}
                      unoptimized
                    />
                  </div>
                </div>
              </div>
            )}
          </dialog>
        </>
      ) : (
        <div role="status">
          No matching menus.{" "}
          <button
            className="inlineLink"
            onClick={() => {
              setQuery("");
            }}
          >
            Clear atlas filters
          </button>
        </div>
      )}
    </section>
  );
}
