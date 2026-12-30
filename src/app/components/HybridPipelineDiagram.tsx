import css from "./CaseStudyVisuals.module.css";

const STAGES = [
  {
    num: "01",
    title: "1. Find",
    role: "Scans local notes to surface the right passages.",
    model: "multilingual-e5-base",
    accentTitle: false,
  },
  {
    num: "02",
    title: "2. Connect",
    role: "Links related notes and ranks 1–3 sentence paths.",
    model: "gte-reranker-modernbert-base",
    accentTitle: false,
  },
  {
    num: "03",
    title: "3. Verify or Say \"I Don't Know\"",
    role: "Quotes an exact sentence — or refuses.",
    model: "deberta-v3-base-squad2",
    accentTitle: true,
  },
];

const TELEMETRY = [
  { label: "RUNTIME", value: "Runs locally on CPU · Zero LLMs or API keys", accent: false },
  { label: "SPEED & RAM", value: "~3.4 s/question · 3.1 GiB RAM", accent: false },
  { label: "REPEATABILITY", value: "0.0000 drift (ubuntu-latest)", accent: true },
];

/**
 * Plain-English 3-step local pipeline architecture diagram for tangleclaw-hybrid (PR #183),
 * matching D_GATE_VISUAL_SPEC.md Section 8.2: human-scannable steps ("1. Find" -> "2. Connect"
 * -> "3. Verify or Say 'I Don't Know'") with quiet mono open-weight model captions underneath.
 */
export default function HybridPipelineDiagram() {
  return (
    <figure
      className={css.pipelineCard}
      aria-label="How the zero-LLM 3-step local memory pipeline works"
    >
      <div className={css.pipelineHead}>
        <small>HOW IT WORKS · 3-STEP LOCAL PIPELINE (ZERO LLMS)</small>
        <span className={css.miniAcid}>0 API KEYS · 0 NEW DEPS</span>
      </div>

      {/* Desktop Pure Vector SVG */}
      <div className={css.pipelineDesktop}>
        <svg
          viewBox="0 0 960 278"
          role="img"
          aria-label="Question and Vault feed into 1. Find (multilingual-e5-base), 2. Connect (gte-reranker-modernbert-base), and 3. Verify or Say I Don't Know (deberta-v3-base-squad2), outputting either Exact Quote or I Don't Know."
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
            x="14"
            y="84"
            width="110"
            height="76"
            rx="10"
            fill="#070A08"
            stroke="#5C7562"
            strokeWidth="1.2"
          />
          <text x="69" y="116" fill="#E8F0E2" fontSize="13" fontWeight="600" textAnchor="middle">
            Question
          </text>
          <text
            x="69"
            y="138"
            fill="#93A89A"
            fontSize="11"
            fontFamily="var(--mono)"
            textAnchor="middle"
          >
            + Local Vault
          </text>

          {/* Arrow Input -> Stage 1 */}
          <line
            x1="124"
            y1="122"
            x2="146"
            y2="122"
            stroke="#52B818"
            strokeWidth="2"
            markerEnd="url(#tc-arrow)"
          />

          {/* Stage 1: Find */}
          <rect
            x="152"
            y="54"
            width="198"
            height="136"
            rx="10"
            fill="#151E18"
            stroke="#233328"
            strokeWidth="1.2"
          />
          <rect x="152" y="54" width="198" height="3" rx="1.5" fill="#52B818" />
          <text x="168" y="84" fill="#E8F0E2" fontSize="15" fontWeight="700">
            1. Find
          </text>
          <text x="168" y="110" fill="#C7D4C9" fontSize="12.5">
            Scans local notes to surface
          </text>
          <text x="168" y="128" fill="#C7D4C9" fontSize="12.5">
            the right passages.
          </text>
          <text x="168" y="168" fill="#93A89A" fontSize="11" fontFamily="var(--mono)">
            multilingual-e5-base
          </text>

          {/* Arrow Stage 1 -> Stage 2 */}
          <line
            x1="350"
            y1="122"
            x2="372"
            y2="122"
            stroke="#52B818"
            strokeWidth="2"
            markerEnd="url(#tc-arrow)"
          />

          {/* Stage 2: Connect */}
          <rect
            x="378"
            y="54"
            width="206"
            height="136"
            rx="10"
            fill="#151E18"
            stroke="#52B818"
            strokeWidth="1.2"
          />
          <rect x="378" y="54" width="206" height="3" rx="1.5" fill="#9CF732" />
          <text x="394" y="84" fill="#E8F0E2" fontSize="15" fontWeight="700">
            2. Connect
          </text>
          <text x="394" y="110" fill="#C7D4C9" fontSize="12.5">
            Links related notes and ranks
          </text>
          <text x="394" y="128" fill="#C7D4C9" fontSize="12.5">
            1–3 sentence paths.
          </text>
          <text x="394" y="168" fill="#93A89A" fontSize="10.5" fontFamily="var(--mono)">
            gte-reranker-modernbert-base
          </text>

          {/* Arrow Stage 2 -> Stage 3 */}
          <line
            x1="584"
            y1="122"
            x2="606"
            y2="122"
            stroke="#52B818"
            strokeWidth="2"
            markerEnd="url(#tc-arrow)"
          />

          {/* Stage 3: Verify or Say "I Don't Know" */}
          <rect
            x="612"
            y="54"
            width="226"
            height="136"
            rx="10"
            fill="#151E18"
            stroke="#52B818"
            strokeWidth="1.2"
          />
          <rect x="612" y="54" width="226" height="3" rx="1.5" fill="#9CF732" />
          <text x="626" y="84" fill="#9CF732" fontSize="13.5" fontWeight="700">
            3. Verify or Say &ldquo;I Don&apos;t Know&rdquo;
          </text>
          <text x="626" y="110" fill="#C7D4C9" fontSize="12.5">
            Quotes an exact sentence —
          </text>
          <text x="626" y="128" fill="#C7D4C9" fontSize="12.5">
            or refuses.
          </text>
          <text x="626" y="168" fill="#93A89A" fontSize="11" fontFamily="var(--mono)">
            deberta-v3-base-squad2
          </text>

          {/* Output Split Arrows */}
          <path
            d="M 838 104 L 854 104"
            stroke="#52B818"
            strokeWidth="2"
            markerEnd="url(#tc-arrow)"
          />
          <path d="M 838 142 L 854 142" stroke="#FFB800" strokeWidth="2" />

          {/* Output Pills */}
          <rect
            x="858"
            y="86"
            width="92"
            height="32"
            rx="16"
            fill="#184D09"
            stroke="#52B818"
            strokeWidth="1.2"
          />
          <text
            x="904"
            y="106"
            fill="#9CF732"
            fontSize="10.5"
            fontFamily="var(--mono)"
            fontWeight="700"
            textAnchor="middle"
          >
            Exact Quote
          </text>

          <rect
            x="858"
            y="126"
            width="92"
            height="32"
            rx="16"
            fill="#221A05"
            stroke="#FFB800"
            strokeWidth="1.2"
          />
          <text
            x="904"
            y="146"
            fill="#FFB800"
            fontSize="10"
            fontFamily="var(--mono)"
            fontWeight="700"
            textAnchor="middle"
          >
            &ldquo;I Don&apos;t Know&rdquo;
          </text>

          {/* Bottom Hardware Caption Bar */}
          <rect
            x="14"
            y="218"
            width="936"
            height="42"
            rx="8"
            fill="#070A08"
            stroke="#233328"
            strokeWidth="1.2"
          />
          <text
            x="482"
            y="243"
            fill="#93A89A"
            fontSize="12"
            fontFamily="var(--mono)"
            textAnchor="middle"
          >
            Runs locally on CPU · ~3.4 s/question · 3.1 GiB RAM · Zero LLMs or API keys · 0.0000 drift
          </text>
        </svg>
      </div>

      {/* Mobile Vertical Stack */}
      <div className={css.pipelineMobile}>
        <div className={css.pipeInputBox}>
          <strong>Question + Local Vault</strong>
          <span>SQLite · Markdown</span>
        </div>
        <ol className={css.pipeStageList}>
          {STAGES.map((s) => (
            <li key={s.num} className={css.pipeStageItem}>
              <strong
                style={{
                  color: s.accentTitle ? "var(--tc-acid)" : "var(--tc-ivory)",
                  fontSize: "0.95rem",
                }}
              >
                {s.title}
              </strong>
              <p>{s.role}</p>
              <code style={{ color: "var(--tc-muted)", fontSize: "0.75rem" }}>{s.model}</code>
            </li>
          ))}
        </ol>
        <div className={css.pipeOutputRow}>
          <span className={css.miniAcid}>Exact Quote</span>
          <span className={css.miniGold}>&ldquo;I Don&apos;t Know&rdquo;</span>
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
