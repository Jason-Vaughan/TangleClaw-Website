"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import css from "./Brand.module.css";

interface SwatchItem {
  name: string;
  hex: string;
  token: string;
  rgb: string;
  role: string;
  contrast: string;
  chipInk: string;
  bordered?: boolean;
}

interface StatusPair {
  label: string;
  bg: string;
  ink: string;
  border: string;
  dot: string;
}

const DARK_SWATCHES: SwatchItem[] = [
  {
    name: "Obsidian Void",
    hex: "#070A08",
    token: "--tc-bg-canvas",
    rgb: "7, 10, 8",
    role: "Primary dark canvas & CTA ink.",
    contrast: "17.0:1 AAA",
    chipInk: "#E8F0E2",
  },
  {
    name: "Venom Acid Green",
    hex: "#9CF732",
    token: "--tc-cta-bg",
    rgb: "156, 247, 50",
    role: "Primary CTA fill, focus ring & active signal.",
    contrast: "14.9:1 AAA",
    chipInk: "#070A08",
  },
  {
    name: "Viper Emerald",
    hex: "#52B818",
    token: "--tc-border-hover",
    rgb: "82, 184, 24",
    role: "Hover borders & active brand rim.",
    contrast: "7.8:1 AAA",
    chipInk: "#070A08",
  },
  {
    name: "Deep Jungle Shadow",
    hex: "#184D09",
    token: "--tc-active-bg",
    rgb: "24, 77, 9",
    role: "Active pill fills & recessed green depth.",
    contrast: "8.6:1 AAA",
    chipInk: "#E8F0E2",
  },
  {
    name: "Fang Ivory",
    hex: "#E8F0E2",
    token: "--tc-text-primary",
    rgb: "232, 240, 226",
    role: "Primary dark-mode ink (never harsh #FFFFFF).",
    contrast: "16.0:1 AAA",
    chipInk: "#070A08",
  },
  {
    name: "Predator Eye Gold",
    hex: "#FFB800",
    token: "--tc-brand-gold",
    rgb: "255, 184, 0",
    role: "Decision gates & operator warnings (hover #D4FF2A).",
    contrast: "11.5:1 AAA",
    chipInk: "#070A08",
  },
  {
    name: "Surface 1 · Elevated",
    hex: "#0E1410",
    token: "--tc-bg-surface-1",
    rgb: "14, 20, 16",
    role: "Primary panels, cards & modals.",
    contrast: "16.0:1 AAA",
    chipInk: "#E8F0E2",
  },
  {
    name: "Surface 2 · Control",
    hex: "#151E18",
    token: "--tc-bg-surface-2",
    rgb: "21, 30, 24",
    role: "Secondary buttons, inputs & hover fills.",
    contrast: "14.7:1 AAA",
    chipInk: "#E8F0E2",
  },
  {
    name: "Hairline / Strong Border",
    hex: "#233328",
    token: "--tc-border-hairline",
    rgb: "35, 51, 40",
    role: "1px structural dividers (strong inputs #5C7562).",
    contrast: "3.7:1 AA UI",
    chipInk: "#E8F0E2",
  },
  {
    name: "Muted Copy",
    hex: "#93A89A",
    token: "--tc-text-muted",
    rgb: "147, 168, 154",
    role: "Secondary metadata, captions & labels.",
    contrast: "7.4:1 AAA",
    chipInk: "#070A08",
  },
];

const LIGHT_SWATCHES: SwatchItem[] = [
  {
    name: "Mineral Alabaster",
    hex: "#F4F7F2",
    token: "--tc-bg-canvas",
    rgb: "244, 247, 242",
    role: "Primary light canvas background.",
    contrast: "17.1:1 AAA",
    chipInk: "#0D1610",
    bordered: true,
  },
  {
    name: "Surface 1 · Pure Panel",
    hex: "#FFFFFF",
    token: "--tc-bg-surface-1",
    rgb: "255, 255, 255",
    role: "Elevated cards, tables & dialogs.",
    contrast: "18.4:1 AAA",
    chipInk: "#0D1610",
    bordered: true,
  },
  {
    name: "Surface 2 · Soft Sage",
    hex: "#E9F0E6",
    token: "--tc-bg-surface-2",
    rgb: "233, 240, 230",
    role: "Secondary controls, tags & muted fills.",
    contrast: "15.8:1 AAA",
    chipInk: "#0D1610",
    bordered: true,
  },
  {
    name: "Obsidian Ink",
    hex: "#0D1610",
    token: "--tc-text-primary",
    rgb: "13, 22, 16",
    role: "Primary light-mode headings & body copy.",
    contrast: "18.4:1 AAA",
    chipInk: "#F4F7F2",
  },
  {
    name: "Slate Forest Muted",
    hex: "#3E5245",
    token: "--tc-text-muted",
    rgb: "62, 82, 69",
    role: "Secondary captions, timestamps & labels.",
    contrast: "8.4:1 AAA",
    chipInk: "#FFFFFF",
  },
  {
    name: "Forest Emerald Accent",
    hex: "#1D5C0A",
    token: "--tc-text-accent",
    rgb: "29, 92, 10",
    role: "Links, kickers & accessible focus ring.",
    contrast: "8.1:1 AAA",
    chipInk: "#FFFFFF",
  },
  {
    name: "Active Pill Fill",
    hex: "#DFF5CA",
    token: "--tc-active-bg",
    rgb: "223, 245, 202",
    role: "Selected tabs & online pill background (#184D09 ink).",
    contrast: "8.6:1 AAA",
    chipInk: "#184D09",
    bordered: true,
  },
  {
    name: "Primary CTA Fill",
    hex: "#9CF732",
    token: "--tc-cta-bg",
    rgb: "156, 247, 50",
    role: "Signature Acid CTA with #070A08 ink + #2A7010 keyline.",
    contrast: "14.9:1 AAA",
    chipInk: "#070A08",
  },
  {
    name: "Light Hairline Border",
    hex: "#CDD9C9",
    token: "--tc-border-hairline",
    rgb: "205, 217, 201",
    role: "1px panel borders (strong inputs #5A7060).",
    contrast: "5.4:1 AA UI",
    chipInk: "#0D1610",
    bordered: true,
  },
  {
    name: "Forest Keyline Hover",
    hex: "#2A7010",
    token: "--tc-border-hover",
    rgb: "42, 112, 16",
    role: "Interactive border hover & CTA keyline.",
    contrast: "6.1:1 AA UI",
    chipInk: "#FFFFFF",
  },
];

const DARK_STATUS: StatusPair[] = [
  { label: "Online · Ready", bg: "#184D09", ink: "#9CF732", border: "#52B818", dot: "#9CF732" },
  { label: "Decision Gate", bg: "#221A05", ink: "#FFB800", border: "#6B4F08", dot: "#FFB800" },
  { label: "Blocked / Error", bg: "#2A1112", ink: "#FF7A7A", border: "#7D2A2E", dot: "#FF7A7A" },
  { label: "Info / Notice", bg: "#0D1F2D", ink: "#6BC0FF", border: "#235174", dot: "#6BC0FF" },
];

const LIGHT_STATUS: StatusPair[] = [
  { label: "Online · Ready", bg: "#DFF5CA", ink: "#184D09", border: "#3D8C16", dot: "#2A7010" },
  { label: "Decision Gate", bg: "#FFF4D6", ink: "#7A4E00", border: "#B87800", dot: "#D98C00" },
  { label: "Blocked / Error", bg: "#FDE8E9", ink: "#A61C24", border: "#D6454D", dot: "#C2252D" },
  { label: "Info / Notice", bg: "#E3F1FD", ink: "#0F4C81", border: "#2B74B5", dot: "#1D64A3" },
];

const CONTRAST_ROWS = [
  { pair: "Fang Ivory on Obsidian Void", fg: "#E8F0E2", bg: "#070A08", ratio: "17.0:1", grade: "AAA · Dark body & headings" },
  { pair: "Venom Acid on Obsidian Void", fg: "#9CF732", bg: "#070A08", ratio: "14.9:1", grade: "AAA · Accent labels & focus rings" },
  { pair: "Obsidian Ink on Venom Acid", fg: "#070A08", bg: "#9CF732", ratio: "14.9:1", grade: "AAA · Primary CTA (never white!)" },
  { pair: "Obsidian Ink on Mineral Alabaster", fg: "#0D1610", bg: "#F4F7F2", ratio: "17.1:1", grade: "AAA · Light canvas copy" },
  { pair: "Forest Accent on Pure Panel", fg: "#1D5C0A", bg: "#FFFFFF", ratio: "8.1:1", grade: "AAA · Light links & kickers" },
];

/**
 * Copy a string to the clipboard with an execCommand fallback for restricted contexts.
 *
 * @param {string} value - Text value to copy.
 * @returns {Promise<boolean>} True if the copy operation succeeded.
 */
async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to textarea fallback
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = value;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Interactive Dark & WCAG-AA Light palette browser with 1-click hex/CSS variable
 * copying, proportion bar, semantic status preview, and verified contrast table.
 */
export default function BrandSwatches() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [copiedKey, setCopiedKey] = useState<string>("");
  const [liveStatus, setLiveStatus] = useState<string>("");

  const swatches = theme === "dark" ? DARK_SWATCHES : LIGHT_SWATCHES;
  const statuses = theme === "dark" ? DARK_STATUS : LIGHT_STATUS;

  /**
   * Copy a swatch hex or CSS custom property and announce confirmation via aria-live.
   *
   * @param {string} key - Unique button identifier.
   * @param {string} value - Exact value copied to clipboard.
   */
  async function handleCopy(key: string, value: string) {
    const ok = await copyText(value);
    if (ok) {
      setCopiedKey(key);
      setLiveStatus(`Copied ${value} to clipboard`);
      setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? "" : curr));
      }, 2000);
    }
  }

  return (
    <div className={css.swatchShell}>
      <div className={css.themeToolbar}>
        <div className="filters" role="group" aria-label="Color theme preview">
          <button
            type="button"
            aria-pressed={theme === "dark"}
            onClick={() => setTheme("dark")}
          >
            Dark Theme (Default)
          </button>
          <button
            type="button"
            aria-pressed={theme === "light"}
            onClick={() => setTheme("light")}
          >
            Light Theme (WCAG-AA)
          </button>
        </div>
        <span className={css.swatchHint}>
          Click any hex code or CSS variable to copy
        </span>
      </div>

      <span className={css.srOnly} role="status" aria-live="polite">
        {liveStatus}
      </span>

      <div className={`${css.swatchStage} ${theme === "light" ? css.swatchStageLight : ""}`}>
        <div className={css.swatchGrid}>
          {swatches.map((s) => {
            const hexKey = `${theme}-${s.name}-hex`;
            const varKey = `${theme}-${s.name}-var`;
            return (
              <article
                key={`${theme}-${s.name}`}
                className={`${css.swatchCard} ${theme === "light" ? css.swatchCardLight : ""}`}
              >
                <div
                  className={`${css.swatchWell} ${s.bordered ? css.swatchWellBordered : ""}`}
                  style={{ backgroundColor: s.hex, color: s.chipInk }}
                >
                  <span className={css.swatchHexLabel}>{s.hex}</span>
                  <span className={css.swatchRatioBadge}>{s.contrast}</span>
                </div>
                <div className={css.swatchBody}>
                  <h3>{s.name}</h3>
                  <p className={css.swatchRole}>{s.role}</p>
                  <div className={css.swatchRgb}>RGB {s.rgb}</div>
                  <div className={css.swatchActions}>
                    <button
                      type="button"
                      className={`${css.copyChip} ${theme === "light" ? css.copyChipLight : ""}`}
                      onClick={() => handleCopy(hexKey, s.hex)}
                      aria-label={`Copy hex ${s.hex} for ${s.name}`}
                    >
                      {copiedKey === hexKey ? (
                        <>
                          <Check size={13} aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} aria-hidden="true" />
                          <span>{s.hex}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className={`${css.copyChip} ${theme === "light" ? css.copyChipLight : ""}`}
                      onClick={() => handleCopy(varKey, s.token)}
                      aria-label={`Copy CSS variable ${s.token} for ${s.name}`}
                    >
                      {copiedKey === varKey ? (
                        <>
                          <Check size={13} aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} aria-hidden="true" />
                          <span>{s.token}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className={`${css.statusStrip} ${theme === "light" ? css.statusStripLight : ""}`}>
          <span className={css.statusStripLabel}>
            {theme === "dark" ? "Dark Semantic Status" : "Light Semantic Status"}
          </span>
          <div className={css.statusPills}>
            {statuses.map((st) => (
              <span
                key={st.label}
                className={css.statusPill}
                style={{
                  backgroundColor: st.bg,
                  color: st.ink,
                  borderColor: st.border,
                }}
              >
                <span
                  className={css.statusDot}
                  style={{ backgroundColor: st.dot }}
                  aria-hidden="true"
                />
                {st.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className={css.colorRulesGrid}>
        <article className="panel">
          <small>Surface Budget</small>
          <h3>&ldquo;Acid is a scalpel, never a flood&rdquo;</h3>
          <div className={css.ratioBar} aria-label="Surface color balance: at least 80% quiet canvas, about 15% ink, at most 5% accent signal">
            <div className={css.ratioCanvas}>&ge;80% Canvas</div>
            <div className={css.ratioInk}>~15% Ink</div>
            <div className={css.ratioAccent}>&le;5%</div>
          </div>
          <p>
            Keep <code>#9CF732</code> surgical (<code>&le;5%</code> typical, hard cap{" "}
            <code>&le;12%</code>). Reserve it for primary CTAs, live status dots, active indicators,
            and focus rings so Gold Decision Cards pull the eye immediately.
          </p>
        </article>

        <article className="panel">
          <small>WCAG 2.1 Verification</small>
          <h3>Verified Contrast Pairings</h3>
          <div className={css.tableWrap} tabIndex={0}>
            <table className={css.contrastTable}>
              <thead>
                <tr>
                  <th>Pairing</th>
                  <th>Ratio</th>
                  <th>Rule</th>
                </tr>
              </thead>
              <tbody>
                {CONTRAST_ROWS.map((r) => (
                  <tr key={r.pair}>
                    <td>
                      <span
                        className={css.colorDot}
                        style={{ backgroundColor: r.fg }}
                        aria-hidden="true"
                      />
                      <code>{r.fg}</code> /{" "}
                      <span
                        className={css.colorDot}
                        style={{ backgroundColor: r.bg }}
                        aria-hidden="true"
                      />
                      <code>{r.bg}</code>
                    </td>
                    <td className={css.ratioCell}>{r.ratio}</td>
                    <td>{r.grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </div>
    </div>
  );
}
