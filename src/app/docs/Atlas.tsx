"use client";
import { useState } from "react";
import { atlas } from "@/data/atlas";
import SettingsExplorer from "./SettingsExplorer";
import { matches } from "../components/Explorer";
import styles from "./Atlas.module.css";

export default function Atlas({ initial }: { initial: number }) {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [number, select] = useState(initial);
  const results = atlas.filter(
    (p) =>
      (filter === "All" || p.group === filter) &&
      matches(
        query,
        p.title,
        p.group,
        p.note,
        ...p.screen.hotspots.map((t) => t.label),
        ...p.settings.flatMap((s) => [s.title, s.key, s.scope, s.exposure]),
      ),
  );
  const panel = results.find((p) => p.number === number) ?? results[0];
  return (
    <section id="atlas" className={styles.atlas}>
      <small>v6.9.0 · {atlas.length} screens</small>
      <h2>Visual Settings &amp; Menus Atlas</h2>
      <p>
        Hover over a control or its label to preview Help. Select it to inspect the full screenshot
        and pin its details. Related keys can include controls on other screens and file or API
        settings.
      </p>
      <div className="tools">
        <div className="search">
          <input
            type="search"
            placeholder="Find a screen or setting key"
            aria-label="Find a screen or setting key"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="filters" role="group" aria-label="Filter settings screens">
          {["All", "Global", "Workspace", "Utilities"].map((group) => (
            <button key={group} aria-pressed={filter === group} onClick={() => setFilter(group)}>
              {group}
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="count">
        {results.length} matching {results.length === 1 ? "screen" : "screens"}
      </p>
      {panel ? (
        <div className={styles.grid}>
          <div
            role="tablist"
            aria-label="Settings screens"
            aria-orientation="vertical"
            className={styles.list}
          >
            {results.map((p, i) => (
              <button
                key={p.number}
                id={"screen-" + p.number}
                role="tab"
                aria-selected={p === panel}
                tabIndex={p === panel ? 0 : -1}
                aria-controls="atlas-panel"
                onClick={() => select(p.number)}
                onKeyDown={(e) => {
                  const next = (
                    {
                      ArrowDown: i + 1,
                      ArrowUp: i - 1,
                      Home: 0,
                      End: results.length - 1,
                    } as Record<string, number>
                  )[e.key];
                  if (next === undefined) return;
                  e.preventDefault();
                  const chosen = results[(next + results.length) % results.length];
                  select(chosen.number);
                  document.getElementById("screen-" + chosen.number)?.focus();
                }}
              >
                {p.title}
                <span className={styles.badge}>
                  {p.screen.hotspots.length} interactive controls
                </span>
              </button>
            ))}
          </div>
          <article
            className="panel"
            role="tabpanel"
            tabIndex={0}
            aria-labelledby={"screen-" + panel.number}
            id="atlas-panel"
          >
            <small>{panel.group}</small>
            <h3>{panel.title}</h3>
            <p>{panel.note}</p>
            <SettingsExplorer key={panel.number} screen={panel.screen} />
            <h4>Related registry keys</h4>
            {panel.settings.map((s) => (
              <a key={s.citation} className={styles.key} href={"/docs/" + s.citation}>
                <code>{s.key} ↗</code>
                <span>
                  {s.scope} · {s.exposure}
                </span>
                <strong>{s.title}</strong>
              </a>
            ))}
            <a className="inlineLink" href={"/docs/" + panel.guide}>
              Read the related guide →
            </a>
          </article>
        </div>
      ) : (
        <button
          className="button"
          onClick={() => {
            setFilter("All");
            setQuery("");
          }}
        >
          Clear atlas filters
        </button>
      )}
    </section>
  );
}
