"use client";
import { useState } from "react";
import Atlas from "./Atlas";
import { atlas } from "@/data/atlas";
import { Command, Explorer, matches } from "../components/Explorer";
import { cliVerbs, pages, sections } from "@/data/help-kb";

export default function KnowledgeBase() {
  const [target, setTarget] = useState({ number: atlas[0].number, revision: 0 });
  return (
    <>
      <Explorer
        filters={["Guides", "CLI Verbs", "Settings Registry"]}
        placeholder="Search guides, commands and settings"
      >
        {(q, filter) => {
          const show = (type: string) => filter === "All" || filter === type;
          const search = q.trim().length > 0;
          const results = (search ? sections : pages).filter(
            (s) =>
              show(s.pageId.startsWith("settings-") ? "Settings Registry" : "Guides") &&
              matches(
                q,
                s.pageTitle,
                s.heading,
                s.text,
                s.citation,
                s.citation === "help-engines#engines" ? "Gemini" : "",
                "setting" in s && s.setting ? JSON.stringify(s.setting) : "",
              ),
          );
          const settings = sections.filter((s) => s.setting && (!search || results.includes(s)));
          const verbs = cliVerbs.filter(
            (v) => show("CLI Verbs") && matches(q, v.usage, v.summary, v.verb),
          );
          return {
            count: results.length + verbs.length,
            content: (
              <div className="kb">
                {results.length > 0 && (
                  <section>
                    <h2>{search ? "Matching sections" : "Help library"}</h2>
                    <div className="trio">
                      {results.map((s) => (
                        <a
                          className="panel result"
                          key={s.citation}
                          href={"/docs/" + (search ? s.citation : s.pageId)}
                        >
                          <small>
                            {search
                              ? s.pageTitle
                              : sections.filter((a) => a.pageId === s.pageId).length + " sections"}
                          </small>
                          <h3>{(search ? s.heading : s.pageTitle).replaceAll("`", "")} →</h3>
                        </a>
                      ))}
                    </div>
                  </section>
                )}
                {show("Settings Registry") && settings.length > 0 && (
                  <details className="registry">
                    <summary>
                      Settings table · {settings.length} entries <span aria-hidden="true">⌄</span>
                    </summary>
                    <table>
                      <thead>
                        <tr>
                          <th>Setting</th>
                          <th>Scope</th>
                          <th>Exposure</th>
                          <th>Risk</th>
                        </tr>
                      </thead>
                      <tbody>
                        {settings.map(
                          ({ citation, setting }) =>
                            setting && (
                              <tr key={citation}>
                                <th scope="row">
                                  <a className="accent" href={"/docs/" + citation}>
                                    {setting.title} · <code>{setting.key}</code>
                                  </a>
                                  {atlas
                                    .filter((p) => p.settings.some((s) => s.citation === citation))
                                    .map((p) => (
                                      <a
                                        key={p.number}
                                        className="screenLink"
                                        href="#atlas"
                                        onClick={() =>
                                          setTarget({
                                            number: p.number,
                                            revision: target.revision + 1,
                                          })
                                        }
                                      >
                                        {p.title} ↓
                                      </a>
                                    ))}
                                </th>
                                <td>{setting.scope}</td>
                                <td>{setting.exposure}</td>
                                <td>{setting.riskLevel}</td>
                              </tr>
                            ),
                        )}
                      </tbody>
                    </table>
                  </details>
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
              </div>
            ),
          };
        }}
      </Explorer>
      <Atlas key={target.revision} initial={target.number} />
    </>
  );
}
