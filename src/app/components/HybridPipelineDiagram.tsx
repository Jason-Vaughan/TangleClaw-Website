import css from "./CaseStudyVisuals.module.css";

const STAGES = [
  {
    num: "01",
    title: "Dense Retrieval",
    model: "intfloat/multilingual-e5-base",
    role: "Candidate note & passage recall across SQLite/Markdown vaults.",
  },
  {
    num: "02",
    title: "Path Reranker",
    model: "gte-reranker-modernbert-base",
    role: "Ranks 1–3 sentence & 1-link paths with grammatical-subject hop binding.",
  },
  {
    num: "03",
    title: "Extractive Gate",
    model: "deepset/deberta-v3-base-squad2",
    role: "Accepts verbatim span OR abstains cleanly (CC-BY-4.0 · 0 made-up quotes).",
  },
];

const TELEMETRY = [
  { label: "LATENCY", value: "~3.4 s/question (5m50s cold)", accent: false },
  { label: "MEMORY", value: "3.1 GiB peak RSS", accent: false },
  { label: "REPRODUCIBILITY", value: "0.0000 drift (ubuntu-latest)", accent: true },
  { label: "RUNTIME", value: "4-vCPU CPU-only · Zero LLMs", accent: false },
];

/**
 * Pure-vector TangleClaw-branded 3-model local pipeline architecture diagram for
 * tangleclaw-hybrid (PR #183) with responsive vertical mobile fallback and hardware telemetry.
 */
export default function HybridPipelineDiagram() {
  return (
    <figure
      className={css.pipelineCard}
      aria-label="Zero-LLM local 3-model pipeline for tangleclaw-hybrid"
    >
      <div className={css.pipelineHead}>
        <small>ARCHITECTURE · ZERO-LLM LOCAL PIPELINE (PR #183)</small>
        <span className={css.miniAcid}>0 API KEYS · 0 NEW DEPS</span>
      </div>

      {/* Desktop Pure Vector SVG */}
      <div className={css.pipelineDesktop}>
        <svg
          viewBox="0 0 960 270"
          role="img"
          aria-label="Query and SQLite Markdown vault feed into multilingual-e5-base dense retrieval, gte-reranker-modernbert-base path reranker, and deberta-v3-base-squad2 extractive gate, outputting either Cite Span or Abstain."
        >
          <defs>
            <marker
              id="tc-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#9CF732" />
            </marker>
          </defs>

          {/* Input Box */}
          <rect
            x="16"
            y="82"
            width="126"
            height="76"
            rx="10"
            fill="#070A08"
            stroke="#5C7562"
            strokeWidth="1.2"
          />
          <text x="79" y="114" fill="#E8F0E2" fontSize="13" fontWeight="600" textAnchor="middle">
            Query + Vault
          </text>
          <text
            x="79"
            y="136"
            fill="#93A89A"
            fontSize="11"
            fontFamily="var(--mono)"
            textAnchor="middle"
          >
            SQLite · Markdown
          </text>

          {/* Arrow Input -> Stage 1 */}
          <line
            x1="142"
            y1="120"
            x2="170"
            y2="120"
            stroke="#52B818"
            strokeWidth="2"
            markerEnd="url(#tc-arrow)"
          />

          {/* Stage 1 */}
          <rect
            x="176"
            y="56"
            width="206"
            height="128"
            rx="10"
            fill="#151E18"
            stroke="#233328"
            strokeWidth="1.2"
          />
          <rect x="176" y="56" width="206" height="3" rx="1.5" fill="#52B818" />
          <text
            x="192"
            y="82"
            fill="#93A89A"
            fontSize="10.5"
            fontFamily="var(--mono)"
            fontWeight="600"
          >
            STAGE 01 · DENSE RETRIEVAL
          </text>
          <text
            x="192"
            y="108"
            fill="#9CF732"
            fontSize="12"
            fontFamily="var(--mono)"
            fontWeight="700"
          >
            multilingual-e5-base
          </text>
          <text x="192" y="134" fill="#E8F0E2" fontSize="12">
            Candidate note &amp; passage
          </text>
          <text x="192" y="152" fill="#93A89A" fontSize="11.5">
            recall (intfloat/)
          </text>

          {/* Arrow Stage 1 -> Stage 2 */}
          <line
            x1="382"
            y1="120"
            x2="410"
            y2="120"
            stroke="#52B818"
            strokeWidth="2"
            markerEnd="url(#tc-arrow)"
          />

          {/* Stage 2 */}
          <rect
            x="416"
            y="56"
            width="216"
            height="128"
            rx="10"
            fill="#151E18"
            stroke="#52B818"
            strokeWidth="1.2"
          />
          <rect x="416" y="56" width="216" height="3" rx="1.5" fill="#9CF732" />
          <text
            x="432"
            y="82"
            fill="#93A89A"
            fontSize="10.5"
            fontFamily="var(--mono)"
            fontWeight="600"
          >
            STAGE 02 · PATH RERANKER
          </text>
          <text
            x="432"
            y="108"
            fill="#9CF732"
            fontSize="11.5"
            fontFamily="var(--mono)"
            fontWeight="700"
          >
            gte-reranker-modernbert
          </text>
          <text x="432" y="134" fill="#E8F0E2" fontSize="12">
            Ranks 1–3 sentence &amp; 1-link
          </text>
          <text x="432" y="152" fill="#93A89A" fontSize="11.5">
            paths + subject-hop binding
          </text>

          {/* Arrow Stage 2 -> Stage 3 */}
          <line
            x1="632"
            y1="120"
            x2="660"
            y2="120"
            stroke="#52B818"
            strokeWidth="2"
            markerEnd="url(#tc-arrow)"
          />

          {/* Stage 3 */}
          <rect
            x="666"
            y="56"
            width="196"
            height="128"
            rx="10"
            fill="#151E18"
            stroke="#52B818"
            strokeWidth="1.2"
          />
          <rect x="666" y="56" width="196" height="3" rx="1.5" fill="#9CF732" />
          <text
            x="682"
            y="82"
            fill="#93A89A"
            fontSize="10.5"
            fontFamily="var(--mono)"
            fontWeight="600"
          >
            STAGE 03 · EXTRACTIVE GATE
          </text>
          <text
            x="682"
            y="108"
            fill="#9CF732"
            fontSize="11.5"
            fontFamily="var(--mono)"
            fontWeight="700"
          >
            deberta-v3-base-squad2
          </text>
          <text x="682" y="134" fill="#E8F0E2" fontSize="12">
            Span accept OR abstention
          </text>
          <text x="682" y="152" fill="#93A89A" fontSize="11.5">
            CC-BY-4.0 · 0 made-up quotes
          </text>

          {/* Output Split Arrows */}
          <path
            d="M 862 104 L 882 104"
            stroke="#52B818"
            strokeWidth="2"
            markerEnd="url(#tc-arrow)"
          />
          <path
            d="M 862 138 L 882 138"
            stroke="#FFB800"
            strokeWidth="2"
          />

          {/* Output Pills */}
          <rect
            x="886"
            y="86"
            width="62"
            height="32"
            rx="16"
            fill="#184D09"
            stroke="#52B818"
            strokeWidth="1.2"
          />
          <text
            x="917"
            y="106"
            fill="#9CF732"
            fontSize="10.5"
            fontFamily="var(--mono)"
            fontWeight="700"
            textAnchor="middle"
          >
            Cite
          </text>

          <rect
            x="886"
            y="124"
            width="62"
            height="32"
            rx="16"
            fill="#221A05"
            stroke="#FFB800"
            strokeWidth="1.2"
          />
          <text
            x="917"
            y="144"
            fill="#FFB800"
            fontSize="10.5"
            fontFamily="var(--mono)"
            fontWeight="700"
            textAnchor="middle"
          >
            Abstain
          </text>

          {/* Bottom Hardware Telemetry Strip */}
          <rect
            x="16"
            y="212"
            width="928"
            height="42"
            rx="8"
            fill="#070A08"
            stroke="#233328"
            strokeWidth="1.2"
          />
          <text x="34" y="237" fill="#E8F0E2" fontSize="11.5" fontFamily="var(--mono)">
            LATENCY: ~3.4 s/q (5m50s cold)
          </text>
          <line x1="274" y1="222" x2="274" y2="244" stroke="#233328" strokeWidth="1" />
          <text x="290" y="237" fill="#E8F0E2" fontSize="11.5" fontFamily="var(--mono)">
            MEMORY: 3.1 GiB peak RSS
          </text>
          <line x1="484" y1="222" x2="484" y2="244" stroke="#233328" strokeWidth="1" />
          <text x="500" y="237" fill="#9CF732" fontSize="11.5" fontFamily="var(--mono)">
            DRIFT: 0.0000 (ubuntu-latest)
          </text>
          <line x1="726" y1="222" x2="726" y2="244" stroke="#233328" strokeWidth="1" />
          <text x="742" y="237" fill="#93A89A" fontSize="11.5" fontFamily="var(--mono)">
            4-vCPU CPU · Zero LLMs
          </text>
        </svg>
      </div>

      {/* Mobile Vertical Stack */}
      <div className={css.pipelineMobile}>
        <div className={css.pipeInputBox}>
          <strong>Query + Vault</strong>
          <span>SQLite · Markdown</span>
        </div>
        <ol className={css.pipeStageList}>
          {STAGES.map((s) => (
            <li key={s.num} className={css.pipeStageItem}>
              <span className={css.pipeStageKicker}>
                STAGE {s.num} · {s.title.toUpperCase()}
              </span>
              <code>{s.model}</code>
              <p>{s.role}</p>
            </li>
          ))}
        </ol>
        <div className={css.pipeOutputRow}>
          <span className={css.miniAcid}>Cite Verbatim Span</span>
          <span className={css.miniGold}>Abstain Cleanly</span>
        </div>
        <div className={css.pipeTelemetryGrid}>
          {TELEMETRY.map((t) => (
            <div key={t.label} className={css.pipeTelItem}>
              <span>{t.label}</span>
              <strong className={t.accent ? css.numAcid : undefined}>{t.value}</strong>
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}
