"use client";
import { ChevronDown } from "lucide-react";
import { Command, Explorer, matches } from "../components/Explorer";
import type { PublicHelpKbBundle } from "@/data/help-kb";

export default function KnowledgeBase({ bundle }: { bundle: PublicHelpKbBundle }) {
  return (
    <Explorer
      filters={["Guides", "CLI Verbs", "Settings Registry"]}
      placeholder="Search docs, tc CLI verbs or settings keys"
    >
      {(q, filter) => {
        const show = (type: string) => filter === "All" || filter === type;
        const guides = bundle.articles.filter(
          (a) =>
            show("Guides") &&
            matches(q, a.category, a.title, a.summary, ...a.body, ...a.tags, a.cliExample ?? ""),
        );
        const verbs = bundle.cliVerbs.filter(
          (v) => show("CLI Verbs") && matches(q, v.usage, v.summary, v.verb, v.category),
        );
        const settings = bundle.settings.filter(
          (s) =>
            show("Settings Registry") &&
            matches(q, s.key, s.label, s.scope, s.description, s.showMeTarget),
        );
        return {
          count: guides.length + verbs.length + settings.length,
          content: (
            <div className="kb">
              {guides.length > 0 && (
                <section>
                  <h2>Guides</h2>
                  <div className="pair cards">
                    {guides.map((a) => (
                      <details className="panel guide" key={a.id}>
                        <summary>
                          <span>
                            <small>{a.category}</small>
                            <strong>{a.title}</strong>
                            <span>{a.summary}</span>
                          </span>
                          <ChevronDown />
                        </summary>
                        {a.body.map((p) => (
                          <p key={p}>{p}</p>
                        ))}
                        {a.cliExample && <Command text={a.cliExample} />}
                      </details>
                    ))}
                  </div>
                </section>
              )}
              {verbs.length > 0 && (
                <section>
                  <h2>CLI verbs</h2>
                  <table>
                    <thead>
                      <tr>
                        <th>Command</th>
                        <th>Usage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {verbs.map((v) => (
                        <tr key={v.verb}>
                          <td>
                            <Command text={v.usage} />
                          </td>
                          <td>{v.summary}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              )}
              {settings.length > 0 && (
                <section>
                  <h2>Settings registry</h2>
                  <table>
                    <thead>
                      <tr>
                        <th>Control</th>
                        <th>Scope &amp; default</th>
                        <th>What it does</th>
                        <th>Show me</th>
                      </tr>
                    </thead>
                    <tbody>
                      {settings.map((s) => (
                        <tr key={s.key}>
                          <th scope="row">{s.label}</th>
                          <td>
                            {s.scope} · {s.defaultValue}
                          </td>
                          <td>{s.description}</td>
                          <td>
                            <span className="tag">{s.showMeTarget}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              )}
            </div>
          ),
        };
      }}
    </Explorer>
  );
}
