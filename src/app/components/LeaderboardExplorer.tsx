"use client";

import { useState, type KeyboardEvent } from "react";
import { ArrowRight } from "lucide-react";
import css from "./CaseStudyVisuals.module.css";

type TabId = "overall" | "classes" | "abstention";

interface OverallRow {
  rank: number;
  adapter: string;
  provenance: "self-reported" | "ci-reproduced";
  r5: string;
  r10: string;
  answer: number;
  verbatim: string;
  faithful: string;
  abstains: number;
  falseAbstain: string;
  highlight?: "primary" | "baseline";
  tag?: string;
}

const OVERALL_ROWS: OverallRow[] = [
  {
    rank: 1,
    adapter: "tangleclaw-hybrid",
    provenance: "ci-reproduced",
    r5: "1.00",
    r10: "1.00",
    answer: 0.96,
    verbatim: "0.96",
    faithful: "1.00",
    abstains: 1.0,
    falseAbstain: "0.01",
    highlight: "primary",
    tag: "PR #183 · CI #210",
  },
  {
    rank: 2,
    adapter: "plain-rag",
    provenance: "ci-reproduced",
    r5: "0.93",
    r10: "0.94",
    answer: 0.33,
    verbatim: "0.33",
    faithful: "1.00",
    abstains: 0.18,
    falseAbstain: "0.20",
  },
  {
    rank: 3,
    adapter: "sqlite-graph-memory-vector 0.3.0",
    provenance: "ci-reproduced",
    r5: "0.88",
    r10: "0.92",
    answer: 0.33,
    verbatim: "0.33",
    faithful: "1.00",
    abstains: 0.45,
    falseAbstain: "0.26",
  },
  {
    rank: 4,
    adapter: "mem0-local 2.2.1",
    provenance: "ci-reproduced",
    r5: "0.87",
    r10: "0.92",
    answer: 0.36,
    verbatim: "0.36",
    faithful: "1.00",
    abstains: 0.14,
    falseAbstain: "0.13",
  },
  {
    rank: 5,
    adapter: "fidelis 0.2.0",
    provenance: "ci-reproduced",
    r5: "0.86",
    r10: "0.93",
    answer: 0.42,
    verbatim: "0.42",
    faithful: "1.00",
    abstains: 0.18,
    falseAbstain: "0.16",
  },
  {
    rank: 6,
    adapter: "sqlite-graph-memory 0.3.0",
    provenance: "ci-reproduced",
    r5: "0.85",
    r10: "0.91",
    answer: 0.33,
    verbatim: "0.33",
    faithful: "1.00",
    abstains: 0.45,
    falseAbstain: "0.26",
  },
  {
    rank: 7,
    adapter: "mempalace 3.11.0",
    provenance: "self-reported",
    r5: "0.82",
    r10: "0.88",
    answer: 0.42,
    verbatim: "0.42",
    faithful: "1.00",
    abstains: 0.0,
    falseAbstain: "0.03",
  },
  {
    rank: 8,
    adapter: "tangleclaw-style",
    provenance: "ci-reproduced",
    r5: "0.80",
    r10: "0.80",
    answer: 0.42,
    verbatim: "0.42",
    faithful: "1.00",
    abstains: 0.45,
    falseAbstain: "0.04",
    highlight: "baseline",
    tag: "PR #177 · Zero-ML",
  },
  {
    rank: 9,
    adapter: "bm25",
    provenance: "ci-reproduced",
    r5: "0.77",
    r10: "0.79",
    answer: 0.42,
    verbatim: "0.42",
    faithful: "1.00",
    abstains: 0.36,
    falseAbstain: "0.04",
  },
  {
    rank: 10,
    adapter: "second-brain",
    provenance: "ci-reproduced",
    r5: "0.76",
    r10: "0.76",
    answer: 0.42,
    verbatim: "0.42",
    faithful: "1.00",
    abstains: 0.0,
    falseAbstain: "0.04",
  },
  {
    rank: 11,
    adapter: "sqlite-fts5",
    provenance: "ci-reproduced",
    r5: "0.76",
    r10: "0.76",
    answer: 0.42,
    verbatim: "0.42",
    faithful: "1.00",
    abstains: 0.0,
    falseAbstain: "0.04",
  },
];

const CLASS_ROWS = [
  {
    cls: "single_fact",
    hybrid: "1.00",
    style: "0.87",
    note: "Direct entity-attribute recall; hybrid lifts lexical misses via multilingual-e5-base.",
  },
  {
    cls: "multi_hop",
    hybrid: "1.00",
    style: "0.75",
    note: "Mycroft's PR #177 zero-overlap 1-hop fix lifted style; PR #183 adds 1-to-3 sentence path reranking.",
  },
  {
    cls: "temporal",
    hybrid: "1.00",
    style: "1.00",
    note: "YAML superseded_by lineage ordering achieved 10/10 in both zero-ML style and hybrid.",
  },
  {
    cls: "absent_entity",
    hybrid: "1.00",
    style: "1.00",
    note: "Clean refusal on non-existent vault entities (10/10 in both PR #177 and PR #183).",
  },
  {
    cls: "absent_attribute",
    hybrid: "1.00",
    style: "0.00",
    note: "Key unsolved gap flagged by Mycroft; PR #183 cleared 12/12 absent_attribute with DeBERTa squad2 + subject-hop binding.",
  },
];

const REAL_DOCS_ROWS = [
  {
    system: "tangleclaw-hybrid (PR #183)",
    syntheticAns: "0.96 (0.927 unseen)",
    syntheticAbs: "1.00 (0.01 false)",
    realAns: "32/60 (53%; 12/20 ChatGPT)",
    realRefuse: "22/30 (21/28 w/o errata)",
    realNote:
      "Self-reported real-docs track (PR #204, not rerun in upstream CI): 2x next best on real docs, missed 26/30 refusal bar, 20/52 wrong, lowest R@5 (0.683).",
    highlight: true,
  },
  {
    system: "plain-rag / bm25 / sqlite-fts5",
    syntheticAns: "0.33 – 0.42",
    syntheticAbs: "0.00 – 0.36",
    realAns: "16/60 (27%)",
    realRefuse: "0/30 refused",
    realNote: "Never refused unanswerable SilverBullet questions (R@5 0.700 – 0.742).",
  },
  {
    system: "tangleclaw-style v2 (PR #177)",
    syntheticAns: "0.42",
    syntheticAbs: "0.45 (0.04 false)",
    realAns: "11/60 (18%)",
    realRefuse: "1/30 refused",
    realNote: "Zero-ML baseline (R@5 0.767); T1-A synthetic upgrade dropped to 10/60 and was held back.",
  },
  {
    system: "sqlite-graph-memory (both rows)",
    syntheticAns: "0.33",
    syntheticAbs: "0.45 (0.26 false)",
    realAns: "7/60 (12%)",
    realRefuse: "30/30 (over-refused)",
    realNote: "Refused 30/30 unanswerable by wrongly refusing 38/60 answerable questions (37/90 total).",
  },
];

const TABS: Array<{ id: TabId; label: string; meta: string }> = [
  { id: "overall", label: "Overall", meta: "11 Systems" },
  { id: "classes", label: "Recall@5 by Question Class", meta: "5 Classes" },
  { id: "abstention", label: "Abstention Matrix", meta: "Synthetic vs. Real Docs" },
];

interface LeaderboardExplorerProps {
  headingLevel?: "h2" | "h3";
}

/**
 * Interactive 3-tab benchmark explorer for Case Study #1 (sqlite-graph-memory memory-bench v0.1)
 * tracing the progression from #8 tangleclaw-style (CI-reproduced) to #1 tangleclaw-hybrid
 * (first or tied for first in every column, CI-reproduced since PR #210) alongside the
 * self-reported SilverBullet real-docs reality check (PR #204).
 *
 * @param {LeaderboardExplorerProps} [props] - Optional heading level override when nested inside `#appendix`.
 */
export default function LeaderboardExplorer({
  headingLevel = "h2",
}: LeaderboardExplorerProps = {}) {
  const [tab, setTab] = useState<TabId>("overall");

  /**
   * Support keyboard Left/Right navigation across the 3 benchmark tabs.
   *
   * @param {KeyboardEvent<HTMLButtonElement>} e - Keyboard event on tab button.
   * @param {number} idx - Active tab index.
   */
  function onTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setTab(TABS[(idx + 1) % TABS.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setTab(TABS[(idx - 1 + TABS.length) % TABS.length].id);
    }
  }

  return (
    <section className={css.explorerCard} aria-label="memory-bench v0.1 interactive leaderboard">
      <div className={css.explorerTop}>
        <div>
          <small>INTERACTIVE BENCHMARK LEDGER · MEMORY-BENCH V0.1</small>
          {headingLevel === "h3" ? (
            <h3>Upstream Leaderboard &amp; Real-Docs Reality Check</h3>
          ) : (
            <h2>Upstream Leaderboard &amp; Real-Docs Reality Check</h2>
          )}
        </div>
        <div className={css.tabBar} role="tablist" aria-label="memory-bench v0.1 leaderboard views">
          {TABS.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              tabIndex={tab === t.id ? 0 : -1}
              className={`${css.tabBtn} ${tab === t.id ? css.tabBtnActive : ""}`}
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => onTabKeyDown(e, idx)}
            >
              <span>{t.label}</span>
              <span className={css.tabMeta}>{t.meta}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={css.progressionRail}>
        <span className={css.progChipBase}>tangleclaw-style (#8 · CI-reproduced · zero-ML)</span>
        <ArrowRight size={15} className={css.progArrow} aria-hidden="true" />
        <span className={css.progChipTop}>
          tangleclaw-hybrid (#1 · first or tied for first in every column · CI-reproduced)
        </span>
      </div>

      {tab === "overall" && (
        <>
          <p className={css.scrollHint} aria-hidden="true">
            10 columns · scroll horizontally →
          </p>
          <div
            className={css.dataTableWrap}
            role="tabpanel"
            tabIndex={0}
            aria-label="Scrollable overall memory-bench v0.1 leaderboard table"
          >
            <table className={css.dataTable}>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Adapter</th>
                <th>Provenance</th>
                <th>R@5</th>
                <th>R@10</th>
                <th>Answer</th>
                <th>Verbatim</th>
                <th>Faithful Quotes</th>
                <th>Abstains</th>
                <th>False Abstain</th>
              </tr>
            </thead>
            <tbody>
              {OVERALL_ROWS.map((r) => (
                <tr
                  key={r.adapter}
                  className={
                    r.highlight === "primary"
                      ? css.rowPrimary
                      : r.highlight === "baseline"
                        ? css.rowBaseline
                        : undefined
                  }
                >
                  <td className={css.monoCell}>#{r.rank}</td>
                  <td className={css.adapterCell}>
                    <strong>{r.adapter}</strong>
                    {r.tag && <span className={css.rowTag}>{r.tag}</span>}
                  </td>
                  <td>
                    <span
                      className={
                        r.provenance === "self-reported" ? css.miniGold : css.miniAcid
                      }
                    >
                      {r.provenance === "self-reported" ? "Self-Reported" : "CI-Reproduced"}
                    </span>
                  </td>
                  <td className={r.highlight === "primary" ? css.numAcid : css.monoCell}>
                    {r.r5}
                  </td>
                  <td className={r.highlight === "primary" ? css.numAcid : css.monoCell}>
                    {r.r10}
                  </td>
                  <td className={css.monoCell}>
                    <div className={css.cellBarStack}>
                      <span className={r.highlight === "primary" ? css.numAcid : undefined}>
                        {r.answer.toFixed(2)}
                      </span>
                      <span className={css.miniTrack} aria-hidden="true">
                        <span
                          className={
                            r.highlight === "primary"
                              ? css.miniFillAcid
                              : r.highlight === "baseline"
                                ? css.miniFillEmerald
                                : css.miniFillMuted
                          }
                          style={{ width: `${Math.round(r.answer * 100)}%` }}
                        />
                      </span>
                    </div>
                  </td>
                  <td className={r.highlight === "primary" ? css.numAcid : css.monoCell}>
                    {r.verbatim}
                  </td>
                  <td className={css.monoCell}>{r.faithful}</td>
                  <td className={css.monoCell}>
                    <div className={css.cellBarStack}>
                      <span className={r.highlight === "primary" ? css.numAcid : undefined}>
                        {r.abstains.toFixed(2)}
                      </span>
                      <span className={css.miniTrack} aria-hidden="true">
                        <span
                          className={
                            r.highlight === "primary"
                              ? css.miniFillAcid
                              : r.highlight === "baseline"
                                ? css.miniFillEmerald
                                : css.miniFillMuted
                          }
                          style={{ width: `${Math.round(r.abstains * 100)}%` }}
                        />
                      </span>
                    </div>
                  </td>
                  <td className={css.monoCell}>{r.falseAbstain}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      {tab === "classes" && (
        <div
          className={`${css.dataTableWrap} ${css.compactTableWrap}`}
          role="tabpanel"
          tabIndex={0}
          aria-label="Scrollable Recall@5 by question class table"
        >
          <table className={css.dataTable}>
            <thead>
              <tr>
                <th>Question Class</th>
                <th>style (CI)</th>
                <th>hybrid (CI)</th>
                <th>Engineering Driver</th>
              </tr>
            </thead>
            <tbody>
              {CLASS_ROWS.map((c) => (
                <tr key={c.cls}>
                  <td className={css.monoCell}>
                    <code>{c.cls}</code>
                  </td>
                  <td className={css.monoCell}>{c.style}</td>
                  <td className={css.numAcid}>{c.hybrid}</td>
                  <td className={css.wrapCell}>{c.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "abstention" && (
        <div
          className={`${css.dataTableWrap} ${css.compactTableWrap}`}
          role="tabpanel"
          tabIndex={0}
          aria-label="Scrollable synthetic versus SilverBullet real-docs abstention table"
        >
          <table className={css.dataTable}>
            <thead>
              <tr>
                <th>System</th>
                <th>Synth Ans</th>
                <th>Synth Abs</th>
                <th>Real-Docs (60)</th>
                <th>Refused (30)</th>
                <th>Diagnostic Note</th>
              </tr>
            </thead>
            <tbody>
              {REAL_DOCS_ROWS.map((r) => (
                <tr key={r.system} className={r.highlight ? css.rowPrimary : undefined}>
                  <td className={`${css.adapterCell} ${css.wrapCellSm}`}>
                    <strong>{r.system}</strong>
                  </td>
                  <td className={`${r.highlight ? css.numAcid : css.monoCell} ${css.wrapCellSm}`}>
                    {r.syntheticAns}
                  </td>
                  <td className={`${r.highlight ? css.numAcid : css.monoCell} ${css.wrapCellSm}`}>
                    {r.syntheticAbs}
                  </td>
                  <td className={`${r.highlight ? css.numGold : css.monoCell} ${css.wrapCellSm}`}>
                    {r.realAns}
                  </td>
                  <td className={`${r.highlight ? css.numGold : css.monoCell} ${css.wrapCellSm}`}>
                    {r.realRefuse}
                  </td>
                  <td className={css.wrapCell}>{r.realNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className={css.explorerFoot}>
        As of January 1, 2027: first or tied for first in every column (
        <code>faithful quotes</code> ties at <code>1.00</code> across all 11 rows; zero made-up
        quotes, never &ldquo;zero hallucinations&rdquo;). <code>tangleclaw-hybrid</code> (CI-reproduced
        since PR #210 when an input changes), <code>tangleclaw-style</code>, and{" "}
        <code>plain-rag</code> are CI-reproduced; <code>mempalace</code> and the PR #204
        SilverBullet real-docs track are self-reported.
      </p>
    </section>
  );
}
