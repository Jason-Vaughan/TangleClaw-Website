"use client";
import { Boxes, ChevronDown, FlaskConical, GitBranch, PenTool } from "lucide-react";
import { packs } from "@/data/fleet-packs";
import { Explorer, matches } from "../components/Explorer";
import { source } from "../links";

const icons = [Boxes, GitBranch, PenTool, FlaskConical];

export default function Catalog() {
  return (
    <Explorer
      filters={["Engineering", "Creative Studio", "Research"]}
      placeholder="Search packs, roles or engines"
    >
      {(q, filter) => {
        const items = packs.filter(
          (p) =>
            (filter === "All" || p.category === filter) &&
            matches(
              q,
              p.name,
              p.id,
              p.category,
              p.summary,
              ...p.roles,
              ...p.engines,
              p.builtIn ? "built in free starter" : "TangleStore preview",
            ),
        );
        return {
          count: items.length,
          content: (
            <div className="pair cards">
              {items.map((pack) => {
                const Icon = icons[packs.indexOf(pack)];
                const excerpt = {
                  schemaVersion: "1.0",
                  metadata: { id: pack.id, name: pack.name },
                  seats: pack.roles.map((role) => ({ role })),
                };
                return (
                  <article className="panel pack" key={pack.id}>
                    <div className="meta">
                      <Icon size={26} className="accent" />
                      <span className={pack.builtIn ? "tag accent" : "tag gold"}>
                        {pack.builtIn ? "Free · Built in" : "TangleStore preview"}
                      </span>
                    </div>
                    <h2>{pack.name}</h2>
                    <small>
                      {pack.category} · {pack.roles.length} roles
                    </small>
                    <p>{pack.summary}</p>
                    <div className="tags">
                      {pack.engines.map((e) => (
                        <span key={e}>{e}</span>
                      ))}
                    </div>
                    <details>
                      <summary>
                        Preview blueprint &amp; import <ChevronDown />
                      </summary>
                      <code>{pack.id}.fleet.json</code>
                      <p>
                        {pack.builtIn
                          ? "Open the Guided Setup Wizard and choose Fleet Spec. Select the Small 4-Seat Starter, validate it and review the import plan before applying it."
                          : "This concept is not available for download. To try the workflow today, open Fleet Spec in the Guided Setup Wizard and select the built-in starter or paste your own blueprint. Validate it and review the import plan."}
                      </p>
                      <p>Illustrative excerpt · incomplete file</p>
                      <pre>{JSON.stringify(excerpt, null, 2)}</pre>
                      <a className="inlineLink" href={source + "/lib/v6/fleet-template-spec.js"}>
                        View the import schema ↗
                      </a>
                    </details>
                  </article>
                );
              })}
            </div>
          ),
        };
      }}
    </Explorer>
  );
}
