"use client";
import { useState } from "react";
import fleet from "../../../public/small-4-seat.fleet.json";

const engines: Record<string, string> = {
  claude: "Claude Code",
  codex: "Codex",
  antigravity: "Antigravity (Gemini)",
};
export default function Inspector({ raw }: { raw: string }) {
  const [current, select] = useState(0);
  const [status, setStatus] = useState("");
  const { metadata: m, seats } = fleet;
  const seat = seats[current];
  return (
    <section className="inspector panel" id={m.id}>
      <small>Included fleet pack · Template inspector</small>
      <h2>{m.name}</h2>
      <p>{m.description}</p>
      <div className="tags">
        {[
          m.category,
          m.author,
          "v" + m.version,
          m.license,
          "Schema " + fleet.schemaVersion,
          ...m.tags,
        ].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <div className="filters" role="group" aria-label="Inspect a seat">
        {seats.map((s, i) => (
          <button key={s.seatId} aria-pressed={current === i} onClick={() => select(i)}>
            {s.role}
          </button>
        ))}
      </div>
      <div className="seatInfo" aria-live="polite">
        <h3>
          {seat.role}
          {seat.supervisory ? " · Supervisor" : ""}
        </h3>
        <p>{seat.primingPrompt}</p>
        <dl>
          {[
            ["Launch", seat.launchPolicy],
            ["Recommended", engines[seat.recommendedEngine]],
            ["Fallback", seat.fallbackEngines.map((e) => engines[e]).join(", ")],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <details>
        <summary>
          View small-4-seat.fleet.json <span aria-hidden="true">⌄</span>
        </summary>
        <pre tabIndex={0}>{raw}</pre>
      </details>
      <div className="actions">
        <a href="/small-4-seat.fleet.json" download className="button primary">
          Download .fleet.json
        </a>
        <button
          className="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(raw);
              setStatus("Copied");
            } catch {
              setStatus("Open the file above to copy manually.");
            }
          }}
        >
          Copy JSON
        </button>
        <span role="status">{status}</span>
      </div>
    </section>
  );
}
