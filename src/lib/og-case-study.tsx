import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { CaseStudyMetric, VerificationStatus } from "@/data/case-studies";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

interface OgAssets {
  geistRegular: Buffer;
  geistSemiBold: Buffer;
  geistBold: Buffer;
  monoMedium: Buffer;
  monoSemiBold: Buffer;
  monoBold: Buffer;
  logoDataUri: string;
}

let cachedAssets: OgAssets | null = null;

/**
 * Load local Geist Sans, Geist Mono TTF fonts and TangleClaw PNG emblem once from disk
 * with zero network fetches at build or request time.
 *
 * @returns {OgAssets} Cached binary font buffers and base64 emblem URI.
 */
function loadOgAssets(): OgAssets {
  if (cachedAssets) return cachedAssets;
  const cwd = process.cwd();
  const sansDir = join(cwd, "node_modules/geist/dist/fonts/geist-sans");
  const monoDir = join(cwd, "node_modules/geist/dist/fonts/geist-mono");
  const logoBytes = readFileSync(join(cwd, "public/tangleclaw-logo-real.png"));

  cachedAssets = {
    geistRegular: readFileSync(join(sansDir, "Geist-Regular.ttf")),
    geistSemiBold: readFileSync(join(sansDir, "Geist-SemiBold.ttf")),
    geistBold: readFileSync(join(sansDir, "Geist-Bold.ttf")),
    monoMedium: readFileSync(join(monoDir, "GeistMono-Medium.ttf")),
    monoSemiBold: readFileSync(join(monoDir, "GeistMono-SemiBold.ttf")),
    monoBold: readFileSync(join(monoDir, "GeistMono-Bold.ttf")),
    logoDataUri: `data:image/png;base64,${logoBytes.toString("base64")}`,
  };
  return cachedAssets;
}

/**
 * Truncate text cleanly at a character boundary with an ellipsis so Satori never clips.
 *
 * @param {string} text - Raw text string.
 * @param {number} max - Maximum characters.
 * @returns {string} Truncated string.
 */
function clampText(text: string, max: number): string {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export interface CaseStudyOgCardInput {
  leftPill: string;
  verificationStatus: VerificationStatus;
  title: string;
  subtitle: string;
  metrics: CaseStudyMetric[];
  footerRight?: string;
}

/**
 * Render a 1200x630 TangleClaw-branded OpenGraph PNG card via next/og ImageResponse
 * following D_GATE_VISUAL_SPEC.md Section 4 tokens (>= 26px pill padding, visible
 * Gold SELF-REPORTED / Acid CI-REPRODUCED badge, top 3 metrics, legible at 300x157px).
 *
 * @param {CaseStudyOgCardInput} input - Card copy, provenance, and headline metrics.
 * @returns {ImageResponse} 1200x630 PNG response.
 */
export function renderCaseStudyOgCard(input: CaseStudyOgCardInput): ImageResponse {
  const assets = loadOgAssets();
  const isGold =
    input.verificationStatus === "self-reported" ||
    input.verificationStatus === "audited-internal";
  const rightPillText =
    input.verificationStatus === "ci-reproduced"
      ? "CI-REPRODUCED"
      : input.verificationStatus === "operator-verified"
        ? "OPERATOR-VERIFIED"
        : input.verificationStatus === "audited-internal"
          ? "AUDITED INTERNAL"
          : "SELF-REPORTED";

  const titleText = clampText(input.title, 74);
  const subtitleText = clampText(input.subtitle, 138);
  const titleSize = titleText.length > 50 ? 44 : 48;
  const topMetrics = input.metrics.slice(0, 3);

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          backgroundColor: "#070A08",
          display: "flex",
          flexDirection: "column",
          fontFamily: "Geist",
          position: "relative",
        }}
      >
        {/* Top 4px Acid Accent Bar */}
        <div
          style={{
            width: "1200px",
            height: "4px",
            backgroundColor: "#9CF732",
            display: "flex",
          }}
        />

        {/* Outer Frame Padding */}
        <div
          style={{
            flex: 1,
            display: "flex",
            padding: "32px 44px 32px 44px",
          }}
        >
          {/* Inner Surface-1 Card */}
          <div
            style={{
              flex: 1,
              backgroundColor: "#0E1410",
              border: "1px solid #233328",
              borderRadius: "18px",
              padding: "34px 44px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            {/* Row 1: Top Pill Rail */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                width: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: "#184D09",
                  border: "1.5px solid #52B818",
                  borderRadius: "999px",
                  padding: "10px 26px",
                  fontFamily: "GeistMono",
                  fontSize: "18px",
                  fontWeight: 600,
                  color: "#9CF732",
                  letterSpacing: "0.06em",
                }}
              >
                {input.leftPill.toUpperCase()}
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: isGold ? "#221A05" : "#184D09",
                  border: isGold ? "1.5px solid #FFB800" : "1.5px solid #52B818",
                  borderRadius: "999px",
                  padding: "10px 26px",
                  fontFamily: "GeistMono",
                  fontSize: "18px",
                  fontWeight: 600,
                  color: isGold ? "#FFB800" : "#9CF732",
                  letterSpacing: "0.06em",
                }}
              >
                {rightPillText}
              </div>
            </div>

            {/* Row 2: Title & Subtitle */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: "14px",
              }}
            >
              <div
                style={{
                  fontSize: `${titleSize}px`,
                  fontWeight: 700,
                  lineHeight: 1.12,
                  letterSpacing: "-0.025em",
                  color: "#E8F0E2",
                  display: "flex",
                }}
              >
                {titleText}
              </div>
              <div
                style={{
                  marginTop: "12px",
                  fontSize: "21px",
                  fontWeight: 400,
                  lineHeight: 1.38,
                  color: "#93A89A",
                  display: "flex",
                }}
              >
                {subtitleText}
              </div>
            </div>

            {/* Row 3: 3-Column Headline Metric Band */}
            <div
              style={{
                display: "flex",
                backgroundColor: "#151E18",
                border: "1px solid #233328",
                borderRadius: "14px",
                padding: "20px 28px",
                marginTop: "14px",
                width: "100%",
              }}
            >
              {topMetrics.map((m, idx) => (
                <div
                  key={m.label}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    paddingLeft: idx === 0 ? "0px" : "24px",
                    paddingRight: idx === topMetrics.length - 1 ? "0px" : "20px",
                    borderLeft: idx === 0 ? "none" : "1px solid #233328",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "GeistMono",
                      fontSize: "38px",
                      fontWeight: 700,
                      lineHeight: 1.05,
                      color: m.tone === "gold" ? "#FFB800" : "#9CF732",
                      display: "flex",
                    }}
                  >
                    {m.value}
                  </div>
                  <div
                    style={{
                      marginTop: "6px",
                      fontSize: "17px",
                      fontWeight: 600,
                      color: "#E8F0E2",
                      display: "flex",
                    }}
                  >
                    {m.label}
                  </div>
                  {m.qualifier && (
                    <div
                      style={{
                        marginTop: "4px",
                        fontFamily: "GeistMono",
                        fontSize: "12.5px",
                        lineHeight: 1.35,
                        fontWeight: 500,
                        color: "#93A89A",
                        display: "flex",
                      }}
                    >
                      {clampText(m.qualifier, 52)}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Row 4: Footer Identity Bar */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "16px",
                width: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={assets.logoDataUri}
                  alt=""
                  width={36}
                  height={36}
                  style={{ width: "36px", height: "36px", borderRadius: "999px" }}
                />
                <div
                  style={{
                    fontFamily: "GeistMono",
                    fontSize: "18px",
                    fontWeight: 600,
                    letterSpacing: "0.08em",
                    color: "#E8F0E2",
                    display: "flex",
                  }}
                >
                  TANGLECLAW IN ACTION
                </div>
              </div>

              <div
                style={{
                  fontFamily: "GeistMono",
                  fontSize: "18px",
                  fontWeight: 500,
                  color: "#93A89A",
                  display: "flex",
                }}
              >
                {input.footerRight ?? "tangleclaw.com/case-studies"}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Geist", data: assets.geistRegular, style: "normal", weight: 400 },
        { name: "Geist", data: assets.geistSemiBold, style: "normal", weight: 600 },
        { name: "Geist", data: assets.geistBold, style: "normal", weight: 700 },
        { name: "GeistMono", data: assets.monoMedium, style: "normal", weight: 500 },
        { name: "GeistMono", data: assets.monoSemiBold, style: "normal", weight: 600 },
        { name: "GeistMono", data: assets.monoBold, style: "normal", weight: 700 },
      ],
    },
  );
}
