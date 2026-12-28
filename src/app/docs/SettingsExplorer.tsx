"use client";
import Image from "next/image";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { type Screen, type Hotspot } from "@/data/hotspots";
import css from "./SettingsExplorer.module.css";

/**
 * Clamp a numeric value into [min, max].
 * @param val - Input value.
 * @param min - Lower bound.
 * @param max - Upper bound.
 * @returns Clamped value.
 */
function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Compute clamped CSS scale and translation percentages for the <768px Focused Control Lens.
 * Ensures zero exposed black margins around the 8:5 capture inside the 16:9 lens frame.
 * @param b - Active hotspot bounds in [0, 100] percentage coordinates.
 * @returns Clamped scale factor and top-left percentage offsets.
 */
function computeLensTransform(b: { x: number; y: number; w: number; h: number }) {
  const padX = Math.max(8, b.w * 0.35);
  const padY = Math.max(10, b.h * 0.65);
  const winW = Math.min(100, Math.max(38, b.w + padX * 2));
  const winH = Math.min(90, Math.max(32, b.h + padY * 2));
  const scale = Math.min(2.8, Math.max(1.45, Math.min(100 / winW, 90 / winH)));
  const visW = 100 / scale;
  const visH = 90 / scale;
  const leftPct =
    b.w + 6 > visW
      ? clamp(b.x - 3, 0, Math.max(0, 100 - visW))
      : clamp(b.x + b.w / 2 - visW / 2, 0, Math.max(0, 100 - visW));
  const topPct =
    b.h + 6 > visH
      ? clamp(b.y - 3, 0, Math.max(0, 100 - visH))
      : clamp(b.y + b.h / 2 - visH / 2, 0, Math.max(0, 100 - visH));
  return { scale, leftPct, topPct };
}

function HelpCard({ target }: { target: Hotspot }) {
  const { entry } = target;
  const value = entry?.secret
    ? "Redacted"
    : entry?.noDefault
      ? "No stored default"
      : JSON.stringify(entry?.default, null, 2);
  const options =
    target.uiHint ??
    (entry?.type === "boolean"
      ? "true · false"
      : entry?.type === "boolean|null"
        ? "true · false · null"
        : null);
  return (
    <div data-help={target.id} className={css.help}>
      <div className={css.block}>
        <h3>What it does</h3>
        <p>{target.plainEnglish}</p>
      </div>
      <div className={css.block}>
        <h3>When to use it</h3>
        <p>{target.whenToChange}</p>
      </div>
      <div className={css.block}>
        <h3>{entry ? "Options & defaults" : "Example"}</h3>
        <p>{target.optionsExplained}</p>
      </div>
      {entry && (
        <details className={css.technical}>
          <summary>
            Technical details <code>{entry.key}</code>
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <strong>{entry.title}</strong>
          <dl>
            <div>
              <dt>Scope</dt>
              <dd>{target.scope}</dd>
            </div>
            <div>
              <dt>Type</dt>
              <dd>{entry.type}</dd>
            </div>
            <div>
              <dt>Default</dt>
              <dd>
                {value && value.length > 60 ? (
                  <details>
                    <summary>
                      Show value <ChevronDown size={16} aria-hidden="true" />
                    </summary>
                    <pre tabIndex={0}>{value}</pre>
                  </details>
                ) : (
                  <code>{value}</code>
                )}
              </dd>
            </div>
            {options && (
              <div>
                <dt>{target.uiHint ? "Form options" : "Options"}</dt>
                <dd>{options}</dd>
              </div>
            )}
            <div>
              <dt>Access</dt>
              <dd>
                {entry.exposure === "ui" ? "Dashboard" : entry.exposure} · {entry.riskLevel}
              </dd>
            </div>
            {entry.restart && (
              <div>
                <dt>Restart</dt>
                <dd>Required</dd>
              </div>
            )}
          </dl>
        </details>
      )}
      {target.watchOut && (
        <p className={css.note}>
          <strong>Good to know</strong> {target.watchOut}
        </p>
      )}
      <a className="inlineLink" href={target.docHref}>
        Read full guide →
      </a>
    </div>
  );
}

export default function SettingsExplorer({
  screen,
  initial,
  onNavigate,
}: {
  screen: Screen;
  initial: number;
  onNavigate: (id: number, keyboard: boolean) => void;
}) {
  const [selected, pin] = useState(initial);
  const [preview, hover] = useState<{ index: number; region: boolean } | null>(null);
  const [view, setView] = useState<"lens" | "full">("lens");
  const active = preview?.index ?? selected;
  const activeHotspot = screen.hotspots[active] ?? screen.hotspots[0];
  const lens = computeLensTransform(activeHotspot.bounds);
  const pillTop =
    activeHotspot.bounds.y + activeHotspot.bounds.h / 2 > lens.topPct + (90 / lens.scale) * 0.55;

  // Preserve the pinned card above a list preview so its collapse can't
  // move the hovered button away from the pointer before activation.
  function expanded(i: number) {
    return active === i || (preview?.region === false && selected === i && selected < active);
  }
  const list = useRef<HTMLDivElement>(null);
  const reveal = useRef(true);

  function stepControl(delta: number) {
    const count = screen.hotspots.length;
    if (count < 2) return;
    reveal.current = true;
    pin((prev) => (prev + delta + count) % count);
    hover(null);
  }

  // Scroll the list alone so inspecting a region never moves the page.
  useLayoutEffect(() => {
    const pane = list.current;
    const card = pane?.children[active] as HTMLElement | undefined;
    if (!pane || !card || !reveal.current) return;
    const top = card.offsetTop;
    const bottom = top + card.offsetHeight;
    if (top < pane.scrollTop || bottom > pane.scrollTop + pane.clientHeight) {
      pane.scrollTo({
        top,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }
  }, [active, selected]);

  function sync(i: number, region: boolean) {
    return {
      "data-lit": active === i,
      "aria-pressed": selected === i,
      onPointerMove: (e: React.PointerEvent) => {
        if (e.pointerType === "touch" || (preview?.index === i && preview.region === region))
          return;
        reveal.current = region;
        hover({ index: i, region });
      },
      onFocus: () => {
        reveal.current = region;
        hover({ index: i, region });
      },
      onClick: () => {
        reveal.current = true;
        pin(i);
        hover(null);
      },
    };
  }
  function reset() {
    reveal.current = true;
    hover(null);
  }
  return (
    <div
      className={css.stage}
      data-view={view}
      onPointerLeave={reset}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) reset();
      }}
    >
      <div className={css.visual}>
        <div className={css.lensToolbar}>
          <div className={css.modeToggle} role="group" aria-label="Screenshot view mode">
            <button
              type="button"
              aria-pressed={view === "lens"}
              onClick={() => setView("lens")}
            >
              Focused crop
            </button>
            <button
              type="button"
              aria-pressed={view === "full"}
              onClick={() => setView("full")}
            >
              Full screen
            </button>
          </div>
          <div className={css.stepper}>
            <button
              type="button"
              aria-label="Previous control"
              disabled={screen.hotspots.length < 2}
              onClick={() => stepControl(-1)}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <span className={css.counter} aria-live="polite">
              {active + 1}/{screen.hotspots.length}
            </span>
            <button
              type="button"
              aria-label="Next control"
              disabled={screen.hotspots.length < 2}
              onClick={() => stepControl(1)}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className={css.lens} aria-label={`Focused view of ${activeHotspot.label}`}>
          <div
            className={css.lensStage}
            style={{
              transform: `scale(${lens.scale.toFixed(4)}) translate3d(${(-lens.leftPct).toFixed(3)}%, ${(-lens.topPct).toFixed(3)}%, 0)`,
            }}
          >
            <Image
              src={screen.src}
              alt={screen.title}
              width={2880}
              height={1800}
              loading="eager"
              unoptimized
            />
            <div
              className={css.lensRing}
              aria-hidden="true"
              style={{
                left: activeHotspot.bounds.x + "%",
                top: activeHotspot.bounds.y + "%",
                width: activeHotspot.bounds.w + "%",
                height: activeHotspot.bounds.h + "%",
                borderWidth: `${(2 / lens.scale).toFixed(2)}px`,
              }}
            />
          </div>
          <span className={css.lensPill} data-pos={pillTop ? "top" : "bottom"}>
            {lens.scale.toFixed(1)}× · {activeHotspot.label}
          </span>
        </div>

        <div className={css.canvas}>
          <Image
            src={screen.src}
            alt={screen.title}
            width={2880}
            height={1800}
            loading="eager"
            unoptimized
          />
          {screen.navRegions.map(({ label, target, bounds: b }) => (
            <button
              key={label}
              className={css.nav}
              data-nav={target}
              aria-label={"Switch tab: " + label}
              aria-current={target === screen.id ? "page" : undefined}
              title={"Switch tab: " + label}
              onClick={(e) => onNavigate(target, e.detail === 0)}
              style={{ left: b.x + "%", top: b.y + "%", width: b.w + "%", height: b.h + "%" }}
            />
          ))}
          {screen.hotspots.map(({ bounds: b, label, id }, i) => (
            <button
              key={id}
              className={css.hotspot}
              data-region={id}
              aria-label={label}
              aria-controls={"card-" + id}
              style={{ left: b.x + "%", top: b.y + "%", width: b.w + "%", height: b.h + "%" }}
              {...sync(i, true)}
            />
          ))}
        </div>
      </div>
      <div className={css.sidebar}>
        <div className={css.list} ref={list} role="region" aria-label={screen.title + " controls"}>
          {screen.hotspots.map((t, i) => (
            <article
              key={t.id}
              id={"card-" + t.id}
              data-card={t.id}
              data-lit={active === i}
              className={css.card}
            >
              <button {...sync(i, false)} aria-expanded={expanded(i)}>
                <span className={css.title}>
                  <strong>{t.label}</strong>
                </span>
                <span className={css.summary}>{t.shortSummary}</span>
              </button>
              {expanded(i) && <HelpCard target={t} />}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
