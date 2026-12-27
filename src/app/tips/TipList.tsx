"use client";
import { ChevronDown } from "lucide-react";
import { tips } from "@/data/tips";
import { Command, Explorer, matches } from "../components/Explorer";

const related: Record<string, string> = {
  "privacy-mode": "help-settings",
  "workload-receipts": "help-continuity",
  "multi-engine": "help-engines",
  "portable-fleet": "help-fleets-and-roles",
};
export default function TipList() {
  return (
    <Explorer
      filters={[
        "Privacy & Demos",
        "Continuity",
        "Multi-Engine",
        "Fleet Packs",
        "CLI",
        "Governance",
      ]}
      placeholder="Search tips, topics or commands"
    >
      {(q, filter) => {
        const items = tips.filter(
          (t) =>
            (filter === "All" || [t.category, ...t.tags].includes(filter)) &&
            matches(q, t.title, t.category, t.summary, ...t.tags, ...t.steps, t.snippet ?? ""),
        );
        return {
          count: items.length,
          content: (
            <div className="pair cards">
              {items.map((t) => (
                <article key={t.slug} id={t.slug} className="panel tip">
                  <div className="meta">
                    <small>{t.category}</small>
                    <span>
                      {t.readTime} read · {t.versionTag}
                    </span>
                  </div>
                  <h2>{t.title}</h2>
                  <p>{t.summary}</p>
                  <details>
                    <summary>
                      Read tip <ChevronDown />
                    </summary>
                    <ol>
                      {t.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                    {t.snippet && <Command text={t.snippet} />}
                    <a className="inlineLink" href={"/docs/" + related[t.slug]}>
                      Read the guide →
                    </a>
                    {t.slug === "portable-fleet" && (
                      <a className="inlineLink" href="/marketplace#small-4-seat">
                        Inspect the starter →
                      </a>
                    )}
                  </details>
                </article>
              ))}
            </div>
          ),
        };
      }}
    </Explorer>
  );
}
