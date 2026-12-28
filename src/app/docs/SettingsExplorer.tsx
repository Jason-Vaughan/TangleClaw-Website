"use client";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { type Screen, type Hotspot } from "@/data/hotspots";
import css from "./SettingsExplorer.module.css";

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
        <h4>What it does</h4>
        <p>{target.plainEnglish}</p>
      </div>
      <div className={css.block}>
        <h4>When to use it</h4>
        <p>{target.whenToChange}</p>
      </div>
      <div className={css.block}>
        <h4>{entry ? "Options & defaults" : "Example"}</h4>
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
  const active = preview?.index ?? selected;
  // Preserve the pinned card above a list preview so its collapse can't
  // move the hovered button away from the pointer before activation.
  function expanded(i: number) {
    return active === i || (preview?.region === false && selected === i && selected < active);
  }
  const list = useRef<HTMLDivElement>(null);
  const reveal = useRef(true);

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
      onPointerLeave={reset}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) reset();
      }}
    >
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
