"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { screens, type Screen, type Hotspot } from "@/data/hotspots";
import tour from "../components/FleetTour.module.css";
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
    <section data-help={target.id} className={css.help} aria-live="polite" aria-atomic="true">
      <small>{entry ? "Settings registry" : "Panel guide"}</small>
      <h3>{entry?.title ?? target.label}</h3>
      {entry && <code className={css.key}>{entry.key}</code>}
      <p>{entry?.summary ?? target.description}</p>
      <dl>
        <div>
          <dt>Scope</dt>
          <dd>{target.scope}</dd>
        </div>
        {entry && (
          <>
            <div>
              <dt>Type</dt>
              <dd>{entry.type}</dd>
            </div>
            <div>
              <dt>Default</dt>
              <dd>
                {value && value.length > 60 ? (
                  <details>
                    <summary>Show value</summary>
                    <pre>{value}</pre>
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
          </>
        )}
      </dl>
      {target.safety && <p className={css.note}>{target.safety}</p>}
      <a className="inlineLink" href={target.docHref}>
        {entry ? "Open registry entry" : "Read the guide"} →
      </a>
    </section>
  );
}

function Annotated({
  screen,
  selected,
  onPick,
  inline = false,
}: {
  screen: Screen;
  selected: number;
  onPick: (n: number) => void;
  inline?: boolean;
}) {
  const [preview, hover] = useState<number | null>(null);
  const index = preview ?? selected;
  const targets = screen.hotspots;
  function sync(i: number) {
    return {
      "data-lit": index === i,
      "aria-pressed": selected === i,
      onPointerMove: () => hover(i),
      onPointerLeave: () => hover(null),
      onFocus: () => hover(i),
      onBlur: () => hover(null),
      onClick: () => {
        hover(null);
        onPick(i);
      },
    };
  }
  return (
    <div className={inline ? css.inline : css.layout}>
      <div className={css.left}>
        <div className={css.canvas}>
          <Image
            width={2880}
            height={1800}
            alt={screen.title}
            src={screen.src}
            unoptimized={!inline}
            sizes={inline ? "(max-width:760px) 95vw, 740px" : undefined}
          />
          <button
            className={css.backdrop}
            tabIndex={-1}
            aria-label={inline ? "Inspect " + screen.title : "Select highlighted setting"}
            onClick={() => onPick(index)}
          />
          {targets.map(({ bounds: b, label, id }, i) => (
            <button
              key={id}
              className={css.hotspot}
              data-region={id}
              aria-label={label}
              style={{ left: b.x + "%", top: b.y + "%", width: b.w + "%", height: b.h + "%" }}
              {...sync(i)}
            />
          ))}
        </div>
        {inline && (
          <button
            className={"button " + css.inspect}
            aria-haspopup="dialog"
            onClick={() => onPick(selected)}
          >
            <Expand size={16} /> Inspect settings →
          </button>
        )}
        <div className={css.chips} role="group" aria-label="Interactive controls">
          {targets.map((t, i) => (
            <button key={t.id} data-chip={t.id} {...sync(i)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <HelpCard key={targets[index].id} target={targets[index]} />
    </div>
  );
}

export default function SettingsExplorer({ screen }: { screen: Screen }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pinned, pin] = useState(0);
  const [page, setPage] = useState(screen);
  const [selected, pick] = useState(0);
  const [raw, zoom] = useState(false);
  const [opened, setOpen] = useState(false);
  function open(i: number) {
    pin(i);
    setPage(screen);
    pick(i);
    zoom(false);
    setOpen(true);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }
  const total = page.hotspots.length;
  return (
    <>
      <Annotated screen={screen} selected={pinned} inline onPick={open} />
      <dialog
        ref={dialog}
        className={tour.tour + " " + css.dialog}
        aria-label="Annotated Settings Explorer"
        onClose={() => {
          setOpen(false);
          if (page.id === screen.id) pin(selected);
        }}
      >
        <header>
          <select
            aria-label="Switch screen"
            value={page.id}
            onChange={(e) => {
              const next = screens.find((s) => s.id === Number(e.target.value));
              if (next) {
                dialog.current?.scrollTo(0, 0);
                setPage(next);
                pick(0);
                zoom(false);
              }
            }}
          >
            {screens.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
          <button className="button small" aria-pressed={raw} onClick={() => zoom(!raw)}>
            Raw Zoom <span>(2880×1800)</span>
          </button>
          <button
            className="iconBtn"
            aria-label="Close settings explorer"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </header>
        {opened &&
          (raw ? (
            <div className={tour.raw}>
              <div
                className={tour.viewport}
                role="region"
                aria-label="Original screenshot"
                tabIndex={0}
              >
                <div className={tour.canvas}>
                  <Image src={page.src} width={2880} height={1800} alt={page.title} unoptimized />
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className={css.stepper}>
                <button onClick={() => pick((selected + total - 1) % total)}>
                  <ChevronLeft size={16} />
                  Prev
                </button>
                <button
                  className={css.jump}
                  onClick={() =>
                    dialog.current?.querySelector("[data-help]")?.scrollIntoView({ block: "start" })
                  }
                  title="Jump to selected help"
                >
                  {selected + 1}/{total} · {page.hotspots[selected].label} ↓
                </button>
                <button onClick={() => pick((selected + 1) % total)}>
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
              <Annotated key={page.id} screen={page} selected={selected} onPick={pick} />
            </>
          ))}
      </dialog>
    </>
  );
}
