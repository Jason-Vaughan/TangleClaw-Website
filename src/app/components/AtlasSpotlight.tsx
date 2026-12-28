"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { screens, type Hotspot, type Screen } from "@/data/hotspots";
import { atlasHref } from "@/data/atlas-links";
import release from "@/data/release.json";
import css from "./AtlasSpotlight.module.css";

interface SpotlightTab {
  screenId: number;
  label: string;
  featuredIds: string[];
}

const TABS: SpotlightTab[] = [
  { screenId: 11, label: "General & Server", featuredIds: ["11-1", "11-5", "11-3"] },
  { screenId: 16, label: "Engine & Launch", featuredIds: ["16-1", "16-6", "16-7"] },
  { screenId: 20, label: "PortHub Leases", featuredIds: ["20-1", "20-2"] },
  { screenId: 24, label: "Eval Audit", featuredIds: ["24-1", "24-2"] },
];

const DEEP_LINKS: Array<{ label: string; screenId: number }> = [
  { label: "General & Server", screenId: 11 },
  { label: "Engine & Launch", screenId: 16 },
  { label: "PortHub Leases", screenId: 20 },
  { label: "Platform & Medusa v2", screenId: 26 },
];

/**
 * Resolve featured hotspots for a spotlight screen with safe fallback.
 * @param screen - Resolved atlas screen record.
 * @param featuredIds - Preferred hotspot IDs for the teaser tab.
 * @returns Featured hotspot items to display on the spotlight stage.
 */
function pickFeatured(screen: Screen, featuredIds: string[]): Hotspot[] {
  const matched = featuredIds
    .map((id) => screen.hotspots.find((h) => h.id === id))
    .filter((h): h is Hotspot => Boolean(h));
  return matched.length > 0 ? matched : screen.hotspots.slice(0, 3);
}

/**
 * Homepage interactive teaser for the 2:1 Settings Atlas.
 * Pulls live coordinates and plain-English descriptions directly from hotspots.json.
 */
export default function AtlasSpotlight() {
  const [tabIndex, setTabIndex] = useState(0);
  const [selectedByTab, setSelectedByTab] = useState<Record<number, number>>({});
  const [hovered, setHovered] = useState<number | null>(null);

  const tab = TABS[tabIndex];
  const screen = screens.find((s) => s.id === tab.screenId) ?? screens[0];
  const featured = pickFeatured(screen, tab.featuredIds);
  const pinnedIndex = Math.min(selectedByTab[tabIndex] ?? 0, featured.length - 1);
  const activeIndex = hovered ?? pinnedIndex;
  const activeHotspot = featured[activeIndex] ?? featured[0];

  function selectHotspot(index: number) {
    setSelectedByTab((prev) => ({ ...prev, [tabIndex]: index }));
    setHovered(null);
  }

  return (
    <section id="settings-atlas" className={css.section} aria-labelledby="atlas-spotlight-heading">
      <div className={css.header}>
        <small className={css.eyebrow}>
          {release.tag} · {release.counts.atlasScreens} Menus · {release.counts.hotspots} Controls
        </small>
        <h2 id="atlas-spotlight-heading">Click inside any real TangleClaw screen</h2>
        <p className={css.subtitle}>
          Inspect global defaults, workspace overrides, PortHub leases and Eval Audit in plain
          English — directly on live screenshots.
        </p>
      </div>

      <div className={css.tabs} role="tablist" aria-label="Featured Settings Atlas screens">
        {TABS.map((t, i) => (
          <button
            key={t.screenId}
            type="button"
            role="tab"
            id={`spotlight-tab-${t.screenId}`}
            aria-selected={tabIndex === i}
            aria-controls="spotlight-panel"
            className={css.tab}
            onClick={() => {
              setTabIndex(i);
              setHovered(null);
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div
        id="spotlight-panel"
        role="tabpanel"
        aria-labelledby={`spotlight-tab-${tab.screenId}`}
        className={css.panel}
        onPointerLeave={() => setHovered(null)}
      >
        <div className={css.stage}>
          <Image
            src={screen.src}
            alt={`${screen.title} — TangleClaw ${release.tag}`}
            width={2880}
            height={1800}
            loading="lazy"
            unoptimized
          />
          {featured.map((h, i) => (
            <button
              key={h.id}
              type="button"
              className={css.hotspot}
              data-lit={activeIndex === i}
              aria-label={`Inspect ${h.label}`}
              aria-pressed={pinnedIndex === i}
              style={{
                left: h.bounds.x + "%",
                top: h.bounds.y + "%",
                width: h.bounds.w + "%",
                height: h.bounds.h + "%",
              }}
              onPointerEnter={(e) => {
                if (e.pointerType !== "touch") setHovered(i);
              }}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
              onClick={() => selectHotspot(i)}
            />
          ))}
        </div>

        <aside className={css.preview} aria-live="polite">
          <div>
            <div className={css.chips} role="group" aria-label={`${screen.title} featured controls`}>
              {featured.map((h, i) => (
                <button
                  key={h.id}
                  type="button"
                  className={css.chip}
                  data-lit={activeIndex === i}
                  aria-pressed={pinnedIndex === i}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "touch") setHovered(i);
                  }}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered(null)}
                  onClick={() => selectHotspot(i)}
                >
                  {h.label}
                </button>
              ))}
            </div>

            {activeHotspot && (
              <div className={css.copy}>
                <h3>{activeHotspot.label}</h3>
                <div className={css.block}>
                  <span className={css.blockLabel}>What it does</span>
                  <p>{activeHotspot.plainEnglish}</p>
                </div>
                <div className={css.block}>
                  <span className={css.blockLabel}>When to use it</span>
                  <p>{activeHotspot.whenToChange}</p>
                </div>
              </div>
            )}
          </div>

          <Link prefetch={false} href={atlasHref(screen.id)} className={css.screenLink}>
            Inspect all {screen.hotspots.length} controls on {screen.title}{" "}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </aside>
      </div>

      <div className={css.footer}>
        <Link prefetch={false} href="/docs#atlas" className="button primary">
          Explore the Interactive Atlas <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <div className={css.jumpRow} aria-label="Jump directly to an Atlas screen">
          {DEEP_LINKS.map((item) => (
            <Link
              key={item.screenId}
              prefetch={false}
              href={atlasHref(item.screenId)}
              className={css.jumpChip}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
