#!/usr/bin/env node
/**
 * TangleClaw Brand Guidelines v1.0 PDF Generator (Open-Source Edition)
 *
 * Self-contained, repo-local 6-page US Letter PDF generator using headless
 * Google Chrome (--print-to-pdf). Reads ONLY committed files inside this
 * repository (public/ assets, src/data/release.json, and node_modules/geist)
 * so any contributor can rebuild the authoritative PDF cleanly.
 *
 * Usage:
 *   node scripts/build-brand-pdf.mjs
 */

import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUTPUT_PDF = path.join(ROOT, "public", "brand", "TangleClaw_Brand_Guidelines_v1.0.pdf");

const ASSET_PATHS = {
  emblem: path.join(ROOT, "public", "tangleclaw-logo-real.png"),
  wordmark: path.join(ROOT, "public", "logo-text.png"),
  appleIcon: path.join(ROOT, "public", "apple-touch-icon.png"),
  vwRibbon: path.join(ROOT, "public", "visual-works-ribbon.svg"),
  ogCard: path.join(ROOT, "public", "og", "tangleclaw-og-v1.png"),
  fleetView: path.join(ROOT, "public", "screenshots", "v6.9.0", "10-fleet-view-acme-focused.png"),
  settingsAtlas: path.join(
    ROOT,
    "public",
    "screenshots",
    "v6.9.0",
    "settings-atlas",
    "11-global-settings-general.png",
  ),
};

const FONT_PATHS = {
  geistSans: path.join(
    ROOT,
    "node_modules",
    "geist",
    "dist",
    "fonts",
    "geist-sans",
    "Geist-Variable.woff2",
  ),
  geistMono: path.join(
    ROOT,
    "node_modules",
    "geist",
    "dist",
    "fonts",
    "geist-mono",
    "GeistMono-Variable.woff2",
  ),
};

/**
 * Locate a Chromium / Google Chrome executable on macOS or Linux.
 *
 * @returns {string} Absolute path to the Chrome executable.
 */
function findChromeBin() {
  const candidates = [
    process.env.CHROME_BIN,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);

  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  throw new Error(
    "Chrome/Chromium binary not found. Set CHROME_BIN to your Google Chrome or Chromium executable.",
  );
}

/**
 * Load the current TangleClaw release metadata from src/data/release.json.
 *
 * @returns {{ version: string; tag: string }} Release version and tag.
 */
function loadRelease() {
  const relPath = path.join(ROOT, "src", "data", "release.json");
  return JSON.parse(fs.readFileSync(relPath, "utf8"));
}

/**
 * Convert a 6-digit hex color string to RGB channels.
 *
 * @param {string} hex - Color in `#RRGGBB` format.
 * @returns {{ r: number; g: number; b: number }} RGB values (0-255).
 */
function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

/**
 * Compute WCAG 2.1 relative luminance for a hex color.
 *
 * @param {string} hex - Color in `#RRGGBB` format.
 * @returns {number} Relative luminance between 0 and 1.
 */
function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Compute formatted WCAG 2.1 contrast ratio between two hex colors.
 *
 * @param {string} hexA - Foreground hex color.
 * @param {string} hexB - Background hex color.
 * @returns {string} Contrast ratio string (e.g. `17.0:1`).
 */
function wcagContrast(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return `${((bright + 0.05) / (dark + 0.05)).toFixed(1)}:1`;
}

/**
 * Encode a local file as a base64 data URI.
 *
 * @param {string} filePath - Absolute path to file.
 * @param {string} mimeType - MIME type string.
 * @returns {string} Base64 data URI.
 */
function loadDataUri(filePath, mimeType) {
  const buf = fs.readFileSync(filePath);
  return `data:${mimeType};base64,${buf.toString("base64")}`;
}

/**
 * Resize a large raster image into a compact print-DPI copy inside tmpDir
 * using Pillow (or sips on macOS, or raw fallback) without modifying originals.
 *
 * @param {string} srcPath - Source image path.
 * @param {string} tmpDir - Temporary staging directory.
 * @param {string} outName - Output filename inside tmpDir.
 * @param {number} maxPx - Maximum pixel width/height.
 * @param {"png"|"jpeg"} format - Target output format.
 * @returns {string} Base64 data URI.
 */
function optimizeImageToDataUri(srcPath, tmpDir, outName, maxPx, format) {
  const outPath = path.join(tmpDir, outName);
  const mime = format === "jpeg" ? "image/jpeg" : "image/png";
  const py = [
    "from PIL import Image",
    "import sys",
    "im = Image.open(sys.argv[1])",
    "max_px = int(sys.argv[3])",
    "fmt = sys.argv[4]",
    "im.thumbnail((max_px, max_px), Image.Resampling.LANCZOS)",
    "if fmt == 'jpeg':",
    "    im = im.convert('RGB')",
    "    im.save(sys.argv[2], 'JPEG', quality=90, optimize=True)",
    "else:",
    "    im.save(sys.argv[2], 'PNG', optimize=True)",
  ].join("\n");

  try {
    execFileSync("python3", ["-c", py, srcPath, outPath, String(maxPx), format], {
      stdio: "ignore",
    });
    return loadDataUri(outPath, mime);
  } catch {
    if (fs.existsSync("/usr/bin/sips")) {
      const args = ["-Z", String(maxPx), "-s", "format", format];
      if (format === "jpeg") args.push("-s", "formatOptions", "90");
      args.push(srcPath, "--out", outPath);
      execFileSync("/usr/bin/sips", args, { stdio: "ignore" });
      return loadDataUri(outPath, mime);
    }
    return loadDataUri(srcPath, "image/png");
  }
}

/**
 * Convert the dark-background raster wordmark into a clean true-alpha Ivory
 * (#E8F0E2) PNG so PDF compositing has zero dark bounding box on any surface.
 *
 * @param {string} srcPath - Path to public/logo-text.png.
 * @param {string} tmpDir - Temporary staging directory.
 * @returns {string} Base64 PNG data URI with crisp alpha channel.
 */
function prepareTransparentWordmark(srcPath, tmpDir) {
  const outPath = path.join(tmpDir, "wordmark-ivory-alpha.png");
  const py = [
    "from PIL import Image",
    "import sys",
    "im = Image.open(sys.argv[1]).convert('RGB')",
    "w, h = im.size",
    "target_w = min(w, 1000)",
    "target_h = int(round(h * (target_w / w)))",
    "im = im.resize((target_w, target_h), Image.Resampling.LANCZOS)",
    "luma = im.convert('L')",
    "alpha = luma.point(lambda p: 0 if p < 18 else min(255, int((p - 18) * 255 / 225)))",
    "out = Image.new('RGBA', im.size, (232, 240, 226, 255))",
    "out.putalpha(alpha)",
    "out.save(sys.argv[2], 'PNG', optimize=True)",
  ].join("\n");

  try {
    execFileSync("python3", ["-c", py, srcPath, outPath], { stdio: "ignore" });
    return loadDataUri(outPath, "image/png");
  } catch {
    return loadDataUri(srcPath, "image/png");
  }
}

/**
 * Load all repo-local visual assets and embedded Geist fonts.
 *
 * @param {string} tmpDir - Temporary staging directory for optimized print assets.
 * @returns {Record<string, string>} Map of prepared data URIs.
 */
function prepareAssets(tmpDir) {
  for (const [key, assetPath] of Object.entries(ASSET_PATHS)) {
    if (!fs.existsSync(assetPath)) {
      throw new Error(`Missing required repo-local asset (${key}): ${assetPath}`);
    }
  }

  return {
    emblem: optimizeImageToDataUri(ASSET_PATHS.emblem, tmpDir, "emblem-768.png", 768, "png"),
    wordmark: prepareTransparentWordmark(ASSET_PATHS.wordmark, tmpDir),
    appleIcon: loadDataUri(ASSET_PATHS.appleIcon, "image/png"),
    vwRibbon: loadDataUri(ASSET_PATHS.vwRibbon, "image/svg+xml"),
    ogCard: loadDataUri(ASSET_PATHS.ogCard, "image/png"),
    fleetView: optimizeImageToDataUri(ASSET_PATHS.fleetView, tmpDir, "fleet-1280.jpg", 1280, "jpeg"),
    settingsAtlas: optimizeImageToDataUri(
      ASSET_PATHS.settingsAtlas,
      tmpDir,
      "settings-1280.png",
      1280,
      "png",
    ),
    geistSansFont: fs.existsSync(FONT_PATHS.geistSans)
      ? loadDataUri(FONT_PATHS.geistSans, "font/woff2")
      : "",
    geistMonoFont: fs.existsSync(FONT_PATHS.geistMono)
      ? loadDataUri(FONT_PATHS.geistMono, "font/woff2")
      : "",
  };
}

/**
 * Render consistent running header and footer chrome for interior pages 02-06.
 *
 * @param {Record<string, string>} assets - Prepared asset data URIs.
 * @param {string} releaseTag - Current release tag (e.g. `v6.9.0`).
 * @param {string} pageNum - Zero-padded page number (`02`..`06`).
 * @param {string} sectionLabel - Uppercase running header section label.
 * @param {string} title - Page heading.
 * @param {string} subtitle - Single-line summary.
 * @param {string} bodyHtml - Inner page HTML.
 * @returns {string} Complete `.page.interior` section HTML.
 */
function renderInteriorPage(assets, releaseTag, pageNum, sectionLabel, title, subtitle, bodyHtml) {
  return `
  <section class="page interior">
    <header class="running-header">
      <div class="rh-left">
        <img src="${assets.wordmark}" alt="TangleClaw" class="rh-wordmark" />
        <span class="rh-sep">/</span>
        <span class="rh-doc">BRAND GUIDELINES v1.0</span>
      </div>
      <div class="rh-right">${sectionLabel}</div>
    </header>

    <div class="page-head">
      <div class="eyebrow">SECTION ${pageNum}</div>
      <h1 class="page-title">${title}</h1>
      <p class="page-sub">${subtitle}</p>
    </div>

    <main class="page-body">
      ${bodyHtml}
    </main>

    <footer class="running-footer">
      <div class="rf-left">TangleClaw Brand Guidelines · v1.0 Open-Source Edition · Release ${releaseTag}+</div>
      <div class="rf-right"><span class="rf-num">${pageNum}</span> / 06</div>
    </footer>
  </section>`;
}

/**
 * Build Page 01: Cover & Brand Essence.
 *
 * @param {Record<string, string>} assets - Prepared asset data URIs.
 * @param {string} releaseTag - Current release tag.
 * @returns {string} Page 01 HTML.
 */
function buildPage1Cover(assets, releaseTag) {
  return `
  <section class="page cover">
    <div class="cover-grid-bg"></div>
    <div class="cover-glow"></div>

    <div class="cover-top-bar">
      <div class="mono-tag">TANGLECLAW · VISUAL IDENTITY SYSTEM</div>
      <div class="mono-tag accent-dim">v1.0 OPEN-SOURCE EDITION · RELEASE ${releaseTag}+</div>
    </div>

    <div class="cover-hero">
      <div class="emblem-stage">
        <div class="emblem-ring-outer"></div>
        <img src="${assets.emblem}" alt="TangleClaw Ouroboros Emblem" class="cover-emblem" />
      </div>

      <img src="${assets.wordmark}" alt="TangleClaw Wordmark" class="cover-wordmark" />

      <div class="cover-pill">TANGLECLAW BRAND GUIDELINES · v1.0</div>

      <h1 class="cover-tagline">
        Human-directed.<br />
        Agent-executed.<br />
        <span class="acid">Evidence-backed.</span>
      </h1>
    </div>

    <div class="cover-essence">
      <div class="essence-col">
        <div class="card-kicker">01 · OPEN-SOURCE MISSION</div>
        <h2 class="essence-heading">Multi-Engine AI Fleet Orchestration OS</h2>
        <p class="essence-copy">
          TangleClaw (<strong>${releaseTag}+</strong>) is an open-source, local-first orchestration operating system
          for multi-agent software engineering. It coordinates <strong>Claude Code, Codex, Grok Build, Antigravity,
          Aider, and remote OpenClaw</strong> sessions side-by-side under explicit human approval gates, governed
          continuity, and verifiable evidence trails.
        </p>
        <div class="cover-stats">
          <div class="stat-chip"><strong>${releaseTag}+</strong><span>Shipped</span></div>
          <div class="stat-chip"><strong>MIT</strong><span>Open Source</span></div>
          <div class="stat-chip"><strong>Local-First</strong><span>6 Engines</span></div>
        </div>
      </div>

      <div class="essence-divider"></div>

      <div class="essence-col">
        <div class="card-kicker">02 · VISUAL CHARACTER</div>
        <div class="pillar-list">
          <div class="pillar-item">
            <span class="pillar-dot"></span>
            <div>
              <strong>Predatory Precision</strong>
              <p>Coiled kinetic tension, razor-sharp geometry, and disciplined circular Ouroboros containment.</p>
            </div>
          </div>
          <div class="pillar-item">
            <span class="pillar-dot"></span>
            <div>
              <strong>Obsidian Command</strong>
              <p>High-contrast dark-first surfaces where Venom Acid Green acts strictly as surgical signal.</p>
            </div>
          </div>
          <div class="pillar-item">
            <span class="pillar-dot"></span>
            <div>
              <strong>Evidence Over Hype</strong>
              <p>Builder-to-builder clarity — real UI proof, verifiable state receipts, zero ornamental noise.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <footer class="cover-footer">
      <div class="vw-cobrand">
        <span>Brought to you by</span>
        <img src="${assets.vwRibbon}" alt="Visual Works, LLC" class="vw-ribbon-sm" />
        <strong>Visual Works, LLC</strong>
        <span class="mono-dim">· visualworksllc.com</span>
      </div>
      <span class="mono-tag"><span class="acid">01</span> / 06</span>
    </footer>
  </section>`;
}

/**
 * Build Page 02: Logo, Mark, Icon & Co-Branding.
 *
 * @param {Record<string, string>} assets - Prepared asset data URIs.
 * @param {string} releaseTag - Current release tag.
 * @returns {string} Page 02 HTML.
 */
function buildPage2Logos(assets, releaseTag) {
  const body = `
    <div class="logo-trio">
      <div class="asset-card">
        <div class="asset-stage checker-dark">
          <img src="${assets.emblem}" alt="Primary Ouroboros Emblem" class="asset-img-emblem" />
        </div>
        <div class="asset-meta">
          <div class="asset-title-row">
            <span class="asset-name">Primary Ouroboros Emblem</span>
            <span class="chip">1024×1024 RGBA</span>
          </div>
          <p class="asset-desc">
            Canonical crest (<code>tangleclaw-logo-real.png</code>) for standalone avatars, app marks, and hero crests.
          </p>
        </div>
      </div>

      <div class="asset-card">
        <div class="asset-stage obsidian-stage">
          <div class="lockup-stage">
            <img src="${assets.emblem}" alt="" class="lockup-emblem" />
            <img src="${assets.wordmark}" alt="TangleClaw Wordmark" class="lockup-wordmark" />
          </div>
        </div>
        <div class="asset-meta">
          <div class="asset-title-row">
            <span class="asset-name">Official Wordmark Lockup</span>
            <span class="chip">1668×292 PNG</span>
          </div>
          <p class="asset-desc">
            Horizontal lockup pairing emblem + Ivory wordmark (<code>logo-text.png</code>) for headers, docs, and video end-cards.
          </p>
        </div>
      </div>

      <div class="asset-card">
        <div class="asset-stage obsidian-stage">
          <div class="ios-diagram">
            <div class="ios-frame">
              <img src="${assets.appleIcon}" alt="Apple Touch Icon" class="ios-icon-img" />
              <div class="ios-squircle-mask"></div>
              <div class="ios-safe-box"></div>
            </div>
            <div class="ios-callout mono">24px (13.3%) safe inset · 132px crest</div>
          </div>
        </div>
        <div class="asset-meta">
          <div class="asset-title-row">
            <span class="asset-name">Apple Touch / App Icon</span>
            <span class="chip">180×180 PNG</span>
          </div>
          <p class="asset-desc">
            Opaque icon (<code>apple-touch-icon.png</code>) clears the ~22.37% iOS squircle mask with zero alpha corners.
          </p>
        </div>
      </div>
    </div>

    <div class="clearspace-bar">
      <div class="cs-col">
        <div class="card-kicker">CLEAR-SPACE &amp; MINIMUM SIZE RULES</div>
        <div class="cs-metrics">
          <div class="cs-metric">
            <span class="cs-val mono">&ge; 0.25&times;</span>
            <span class="cs-label">Emblem diameter clear-space (<code>&ge;13.3%</code> on square app icons)</span>
          </div>
          <div class="cs-metric">
            <span class="cs-val mono">&ge; 1&times;</span>
            <span class="cs-label">Wordmark cap-height clear-space on all four sides</span>
          </div>
          <div class="cs-metric">
            <span class="cs-val mono">24px / 16px</span>
            <span class="cs-label">Minimum UI size: Emblem <code>24px</code> (<code>16px</code> favicon); Wordmark <code>16px</code> height</span>
          </div>
        </div>
      </div>
    </div>

    <div class="section-label-row" style="margin-top: 10px;">
      <span class="card-kicker">USAGE DISCIPLINE &amp; VISUAL WORKS CO-BRANDING (DO / DON&apos;T)</span>
      <span class="mono-mini">Apply across tangleclaw.com, GitHub, docs, and video</span>
    </div>

    <div class="dodont-grid">
      <div class="dodont-card do-card">
        <div class="dodont-head"><span class="badge-do mono">DO</span> Mount on Approved Surfaces</div>
        <p class="dodont-copy">
          Place marks on <code>#070a08</code> / <code>#0e1410</code> matte dark surfaces or clean WCAG-AA Light
          <code>#f4f7f2</code> / <code>#ffffff</code> cards while preserving clear-space and exact aspect ratio.
        </p>
      </div>

      <div class="dodont-card do-card">
        <div class="dodont-head"><span class="badge-do mono">DO</span> Visual Works, LLC Co-Brand Lockup</div>
        <div class="vw-specimen">
          <span>Brought to you by</span>
          <img src="${assets.vwRibbon}" alt="Visual Works, LLC Ribbon" class="vw-ribbon-md" />
          <strong>Visual Works, LLC ↗</strong>
        </div>
        <p class="dodont-copy">
          Pair pure-vector ribbon (<code>visual-works-ribbon.svg</code>, <code>2.95:1</code> SVG, rendered
          <code>42×14</code>, zero box/backdrop) with Ivory link to <code>visualworksllc.com</code>.
        </p>
      </div>

      <div class="dodont-card dont-card">
        <div class="dodont-head"><span class="badge-dont mono">DON&apos;T</span> Distort, Recolor, or Box the Mark</div>
        <p class="dodont-copy">
          Never stretch, rotate, add neon outer strokes, tint outside the locked palette, or mount the Ouroboros
          emblem inside an opaque white rectangle on dark backgrounds.
        </p>
      </div>

      <div class="dodont-card dont-card">
        <div class="dodont-head"><span class="badge-dont mono">DON&apos;T</span> Break Contrast or Alter Anatomy</div>
        <p class="dodont-copy">
          Never place white text on <code>#9cf732</code> Venom Acid Green fills, crop the Ouroboros head or fangs,
          or invent unapproved custom mascot variants.
        </p>
      </div>
    </div>
  `;

  return renderInteriorPage(
    assets,
    releaseTag,
    "02",
    "02 · LOGO, MARK & CO-BRANDING",
    "Logo, Mark, Icon & Co-Branding",
    "Canonical Ouroboros marks, iOS safe-zone geometry, clear-space locks, DO/DON'T guardrails, and Visual Works, LLC ribbon attribution.",
    body,
  );
}

/**
 * Build Page 03: Dual-Mode Color System (Dark + WCAG-AA Light).
 *
 * @param {Record<string, string>} assets - Prepared asset data URIs.
 * @param {string} releaseTag - Current release tag.
 * @returns {string} Page 03 HTML.
 */
function buildPage3Colors(assets, releaseTag) {
  const darkCore = [
    {
      name: "Obsidian Void",
      hex: "#070A08",
      varName: "--tc-bg-canvas",
      rgb: "7, 10, 8",
      role: "Primary dark canvas & CTA ink.",
      chipInk: "#E8F0E2",
      ratio: `${wcagContrast("#E8F0E2", "#070A08")} AAA`,
    },
    {
      name: "Venom Acid Green",
      hex: "#9CF732",
      varName: "--tc-cta-bg",
      rgb: "156, 247, 50",
      role: "Primary CTA fill, focus ring & signal.",
      chipInk: "#070A08",
      ratio: `${wcagContrast("#9CF732", "#070A08")} AAA`,
    },
    {
      name: "Viper Emerald",
      hex: "#52B818",
      varName: "--tc-border-hover",
      rgb: "82, 184, 24",
      role: "Hover borders & active brand rim.",
      chipInk: "#070A08",
      ratio: `${wcagContrast("#52B818", "#070A08")} AAA`,
    },
    {
      name: "Deep Jungle Shadow",
      hex: "#184D09",
      varName: "--tc-active-bg",
      rgb: "24, 77, 9",
      role: "Active pill fills & recessed glows.",
      chipInk: "#E8F0E2",
      ratio: `${wcagContrast("#E8F0E2", "#184D09")} AAA`,
    },
    {
      name: "Fang Ivory",
      hex: "#E8F0E2",
      varName: "--tc-text-primary",
      rgb: "232, 240, 226",
      role: "Primary text (never harsh #FFFFFF).",
      chipInk: "#070A08",
      ratio: `${wcagContrast("#E8F0E2", "#0E1410")} AAA`,
    },
    {
      name: "Predator Eye Gold",
      hex: "#FFB800",
      altHex: "#D4FF2A",
      varName: "--tc-brand-gold",
      rgb: "255, 184, 0",
      role: "Decision gates & warnings (hover #D4FF2A).",
      chipInk: "#070A08",
      ratio: `${wcagContrast("#FFB800", "#070A08")} AAA`,
    },
  ];

  const darkNeutrals = [
    { name: "Surface 1", hex: "#0E1410", varName: "--tc-bg-surface-1", use: "Cards & panels" },
    { name: "Surface 2", hex: "#151E18", varName: "--tc-bg-surface-2", use: "Buttons & controls" },
    { name: "Hairline / Strong", hex: "#233328", alt: "#5C7562", varName: "--tc-border-hairline", use: "1px dividers / inputs" },
    { name: "Muted Copy", hex: "#93A89A", varName: "--tc-text-muted", use: "Secondary labels (7.4:1)" },
  ];

  const lightChips = [
    { name: "Canvas", hex: "#F4F7F2", ink: "#0D1610", note: "Alabaster" },
    { name: "Surface 1", hex: "#FFFFFF", ink: "#0D1610", note: "Elevated card" },
    { name: "Surface 2", hex: "#E9F0E6", ink: "#0D1610", note: "Controls" },
    { name: "Primary Ink", hex: "#0D1610", ink: "#F4F7F2", note: "17.1:1 AAA" },
    { name: "Muted Ink", hex: "#3E5245", ink: "#F4F7F2", note: "8.4:1 AAA" },
    { name: "Forest Accent", hex: "#1D5C0A", ink: "#FFFFFF", note: "8.1:1 AAA" },
  ];

  const body = `
    <div class="section-label-row">
      <span class="card-kicker">SECTION A · CORE LOCKED DARK PALETTE</span>
      <span class="mono-mini">:root / [data-theme=&quot;dark&quot;] · 6 Brand Primitives + 4 Dark Surfaces</span>
    </div>

    <div class="swatch-grid">
      ${darkCore
        .map(
          (c) => `
        <div class="swatch-card">
          <div class="swatch-well" style="background:${c.hex}; color:${c.chipInk};">
            <span class="swatch-hex-badge">${c.hex}${c.altHex ? ` / ${c.altHex}` : ""}</span>
            ${c.altHex ? `<span class="swatch-alt-dot" style="background:${c.altHex};"></span>` : `<span class="swatch-ratio mono">${c.ratio}</span>`}
          </div>
          <div class="swatch-info">
            <div class="swatch-name">${c.name}</div>
            <div class="swatch-codes mono">${c.varName} · RGB ${c.rgb}</div>
            <p class="swatch-role">${c.role}</p>
          </div>
        </div>`,
        )
        .join("")}
    </div>

    <div class="neutral-grid" style="margin-top: 7px;">
      ${darkNeutrals
        .map(
          (n) => `
        <div class="neutral-card">
          <div class="neutral-bar" style="background:${n.hex};">
            ${n.alt ? `<span class="neutral-alt-chip" style="background:${n.alt};"></span>` : ""}
          </div>
          <div class="neutral-meta">
            <div class="neutral-name">${n.name}</div>
            <div class="neutral-hex mono">${n.hex}${n.alt ? ` / ${n.alt}` : ""}</div>
            <div class="neutral-use">${n.use}</div>
          </div>
        </div>`,
        )
        .join("")}
    </div>

    <div class="section-label-row" style="margin-top: 9px;">
      <span class="card-kicker">SECTION B · CERTIFIED WCAG-AA LIGHT THEME &amp; SEMANTIC STATUS</span>
      <span class="mono-mini">[data-theme=&quot;light&quot;] · Active #DFF5CA · Border #CDD9C9</span>
    </div>

    <div class="light-band">
      <div class="light-swatches">
        ${lightChips
          .map(
            (l) => `
          <div class="light-chip">
            <div class="lc-bar" style="background:${l.hex}; color:${l.ink};">${l.hex}</div>
            <div class="lc-meta"><strong>${l.name}</strong><span>${l.note}</span></div>
          </div>`,
          )
          .join("")}
      </div>
      <div class="status-pairs">
        <div class="sp-row">
          <span class="sp-label mono">DARK</span>
          <span class="sp-pill" style="background:#184D09;color:#9CF732;border-color:#52B818;">● Online</span>
          <span class="sp-pill" style="background:#221A05;color:#FFB800;border-color:#6B4F08;">● Decision</span>
          <span class="sp-pill" style="background:#2A1112;color:#FF7A7A;border-color:#7D2A2E;">● Danger</span>
          <span class="sp-pill" style="background:#0D1F2D;color:#6BC0FF;border-color:#235174;">● Info</span>
        </div>
        <div class="sp-row">
          <span class="sp-label mono">LIGHT</span>
          <span class="sp-pill" style="background:#DFF5CA;color:#184D09;border-color:#3D8C16;">● Online</span>
          <span class="sp-pill" style="background:#FFF4D6;color:#7A4E00;border-color:#B87800;">● Decision</span>
          <span class="sp-pill" style="background:#FDE8E9;color:#A61C24;border-color:#D6454D;">● Danger</span>
          <span class="sp-pill" style="background:#E3F1FD;color:#0F4C81;border-color:#2B74B5;">● Info</span>
        </div>
      </div>
    </div>

    <div class="color-bottom-grid">
      <div class="info-box">
        <div class="card-kicker">SECTION C · &ldquo;ACID IS A SCALPEL, NEVER A FLOOD&rdquo;</div>
        <div class="ratio-bar">
          <div class="ratio-seg" style="width:74%; background:#0E1410; border-right:1px solid #233328;">&ge;80% Quiet Canvas &amp; Surfaces</div>
          <div class="ratio-seg" style="width:17%; background:#233328; color:#E8F0E2;">~15% Ink</div>
          <div class="ratio-seg" style="width:9%; background:#9CF732; color:#070A08; font-weight:700;">&le;5%</div>
        </div>
        <p class="tight-copy">
          Keep <strong>#9CF732</strong> surgical (<code>&le;5%</code> typical, hard cap <code>&le;12%</code>). Reserve
          it for primary CTAs, live status dots, active indicators, and focus rings so <strong>Gold Decision Cards</strong>
          pull the eye in &lt;200ms.
        </p>
      </div>

      <div class="info-box">
        <div class="card-kicker">VERIFIED WCAG 2.1 CONTRAST TABLE</div>
        <table class="contrast-table">
          <thead>
            <tr><th>FG / BG Pair</th><th>Ratio</th><th>Grade &amp; Rule</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><span class="dot" style="background:#E8F0E2"></span>#E8F0E2 on <span class="dot" style="background:#070A08"></span>#070A08</td>
              <td class="mono acid">${wcagContrast("#E8F0E2", "#070A08")}</td>
              <td>AAA · Dark body &amp; headings</td>
            </tr>
            <tr>
              <td><span class="dot" style="background:#9CF732"></span>#9CF732 on <span class="dot" style="background:#070A08"></span>#070A08</td>
              <td class="mono acid">${wcagContrast("#9CF732", "#070A08")}</td>
              <td>AAA · Accent labels &amp; icons</td>
            </tr>
            <tr>
              <td><span class="dot" style="background:#070A08"></span>#070A08 on <span class="dot" style="background:#9CF732"></span>#9CF732</td>
              <td class="mono acid">${wcagContrast("#070A08", "#9CF732")}</td>
              <td>AAA · CTA ink (NEVER white!)</td>
            </tr>
            <tr>
              <td><span class="dot" style="background:#0D1610"></span>#0D1610 on <span class="dot" style="background:#F4F7F2"></span>#F4F7F2</td>
              <td class="mono acid">${wcagContrast("#0D1610", "#F4F7F2")}</td>
              <td>AAA · Light canvas copy</td>
            </tr>
            <tr>
              <td><span class="dot" style="background:#1D5C0A"></span>#1D5C0A on <span class="dot" style="background:#FFFFFF"></span>#FFFFFF</td>
              <td class="mono acid">${wcagContrast("#1D5C0A", "#FFFFFF")}</td>
              <td>AAA · Light forest accent</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  return renderInteriorPage(
    assets,
    releaseTag,
    "03",
    "03 · DUAL-MODE COLOR SYSTEM",
    "Dual-Mode Color System (Dark + WCAG-AA Light)",
    "Locked Obsidian & Venom Acid palette paired with certified WCAG-AA Light tokens, semantic status pairs, and surgical accent budgets.",
    body,
  );
}

/**
 * Build Page 04: Typography, Voice, Terminology & Ecosystem Locks.
 *
 * @param {Record<string, string>} assets - Prepared asset data URIs.
 * @param {string} releaseTag - Current release tag.
 * @returns {string} Page 04 HTML.
 */
function buildPage4TypeVoice(assets, releaseTag) {
  const engines = [
    { name: "Claude Code", code: "CC", note: "Anthropic CLI agent" },
    { name: "Codex", code: "CX", note: "OpenAI coding agent" },
    { name: "Grok Build", code: "GK", note: "xAI build agent" },
    { name: "Antigravity", code: "AG", note: "Gemini agentic CLI" },
    { name: "Aider", code: "AI", note: "Git-native pair agent" },
    { name: "OpenClaw", code: "OC", note: "Remote agent transport" },
  ];

  const body = `
    <div class="section-label-row">
      <span class="card-kicker">TYPOGRAPHY SYSTEM &amp; TOKEN SCALE (tokens.css)</span>
      <span class="mono-mini">Geist Sans + Geist Mono · Zero Arial Fallbacks</span>
    </div>

    <div class="type-stack">
      <div class="type-row">
        <div class="type-label-col">
          <span class="chip acid-chip">UI &amp; EDITORIAL SANS</span>
          <div class="type-family">Geist Sans</div>
          <div class="type-meta mono">--tc-font-sans · 400/500/600/700</div>
          <div class="type-meta mono">Display tracking: -0.025em</div>
        </div>
        <div class="type-sample-col">
          <div class="sample-sans">Run multi-engine AI coding fleets with explicit human authority and verifiable receipts.</div>
          <p class="type-note">
            Headings, navigation, buttons, settings descriptions, and plain-English Help. Pair <code>#E8F0E2</code>
            primary copy with <code>#93A89A</code> secondary captions.
          </p>
        </div>
      </div>

      <div class="type-row">
        <div class="type-label-col">
          <span class="chip">CLI &amp; TELEMETRY MONO</span>
          <div class="type-family">Geist Mono</div>
          <div class="type-meta mono">--tc-font-mono · tabular-nums</div>
          <div class="type-meta mono">Kicker tracking: 0.14em</div>
        </div>
        <div class="type-sample-col">
          <div class="sample-mono">tc workload set · tc message read · ${releaseTag} · .fleet.json · #9CF732</div>
          <p class="type-note">
            Reserved strictly for section kickers, CLI verbs, version chips, <code>.fleet.json</code> filenames,
            hex tokens, settings registry keys, and SHA-256 digests.
          </p>
        </div>
      </div>
    </div>

    <div class="scale-strip mono">
      <span><strong>2xs</strong> 11px</span>
      <span><strong>xs</strong> 12px</span>
      <span><strong>sm</strong> 14px</span>
      <span><strong>base</strong> 15px</span>
      <span><strong>lg</strong> 18px</span>
      <span><strong>2xl</strong> 28px</span>
      <span><strong>hero</strong> clamp(2.25rem, 5vw, 3.75rem)</span>
    </div>

    <div class="section-label-row" style="margin-top: 10px;">
      <span class="card-kicker">VOICE &amp; TONE — BUILDER-TO-BUILDER</span>
      <span class="mono-mini">Sharp, concrete, evidence-first engineering communication</span>
    </div>

    <div class="voice-grid">
      <div class="voice-card">
        <div class="voice-head"><span class="voice-num">01</span> Direct &amp; Concrete</div>
        <p>Name exact mechanisms — approval gates, workload receipts, PortHub leases — never vague AI buzzwords.</p>
      </div>
      <div class="voice-card">
        <div class="voice-head"><span class="voice-num">02</span> Calm Command Authority</div>
        <p>Write like a seasoned systems architect: composed, scannable, and crisp. Zero hype adjectives.</p>
      </div>
      <div class="voice-card">
        <div class="voice-head"><span class="voice-num">03</span> Evidence Over Hype</div>
        <p>Anchor every public claim in shipped release docs, verified UI captures, and inspectable SHA-256 artifacts.</p>
      </div>
      <div class="voice-card">
        <div class="voice-head"><span class="voice-num">04</span> Human-in-Command</div>
        <p>Frame agents as disciplined executors and the operator as final authority over architecture and merges.</p>
      </div>
    </div>

    <div class="section-label-row" style="margin-top: 10px;">
      <span class="card-kicker">LOCKED TERMINOLOGY &amp; ALL 6 SHIPPED ${releaseTag}+ ENGINES</span>
      <span class="mono-mini">Zero retired legacy controller terminology anywhere</span>
    </div>

    <div class="engine-grid">
      ${engines
        .map(
          (e) => `
        <div class="engine-chip">
          <span class="eng-code mono">${e.code}</span>
          <div><strong>${e.name}</strong><span>${e.note}</span></div>
        </div>`,
        )
        .join("")}
    </div>

    <div class="guardrail-grid" style="margin-top: 9px;">
      <div class="guardrail-box green-left">
        <div class="card-kicker acid">CANONICAL NAMING LOCKS (${releaseTag}+)</div>
        <ul class="tight-list">
          <li><strong>Top-Level Coordination:</strong> Always use <code>Admin Fleet</code>, <code>Admin Fleet Settings</code>, and <code>Admin-PM</code> — never legacy controller terminology.</li>
          <li><strong>Core Subsystems:</strong> Standardize on <code>Medusa Switchboard</code>, <code>PortHub</code>, <code>Fleet Packs (.fleet.json)</code>, and <code>Privacy Mode</code>.</li>
        </ul>
      </div>

      <div class="guardrail-box gold-left">
        <div class="card-kicker gold">STRICT ECOSYSTEM SEPARATION</div>
        <ul class="tight-list">
          <li><strong>Standalone Identity:</strong> TangleClaw (Obsidian <code>#070a08</code> + Venom Acid <code>#9cf732</code>, Ouroboros crest) is strictly separate from sibling Visual Works, LLC products.</li>
          <li><strong>Zero Cross-Leakage:</strong> Never cross-brand, mix palettes or marks, or reference sibling product names inside TangleClaw sites, docs, screenshots, or videos.</li>
        </ul>
      </div>
    </div>
  `;

  return renderInteriorPage(
    assets,
    releaseTag,
    "04",
    "04 · TYPOGRAPHY, VOICE & LOCKS",
    "Typography, Voice, Terminology & Locks",
    "Geist Sans & Mono type scale, builder-to-builder editorial voice, canonical Admin Fleet naming, 6-engine roster, and ecosystem isolation.",
    body,
  );
}

/**
 * Build Page 05: Real-UI Product Proof & Social Surfaces.
 *
 * @param {Record<string, string>} assets - Prepared asset data URIs.
 * @param {string} releaseTag - Current release tag.
 * @returns {string} Page 05 HTML.
 */
function buildPage5RealUi(assets, releaseTag) {
  const body = `
    <div class="section-label-row">
      <span class="card-kicker">REAL ${releaseTag} RETINA PRODUCT CAPTURES</span>
      <span class="mono-mini">2880×1800 Privacy Mode · Zero Fabricated UI</span>
    </div>

    <div class="proof-grid">
      <div class="proof-card">
        <div class="proof-img-stage">
          <img src="${assets.fleetView}" alt="Real v6.9.0 Fleet View Privacy Mode Capture" class="proof-img" />
        </div>
        <div class="proof-meta">
          <div class="asset-title-row">
            <span class="asset-name">Fleet View Hero Capture</span>
            <span class="chip">10-fleet-view-acme-focused.png</span>
          </div>
          <p class="asset-desc">
            Real 5-seat Acme Fleet Privacy-Mode screenshot showing live local engines (<code>GK / CX / CC / AI / AG</code>)
            and Medusa coordination with zero hand-drawn overlays.
          </p>
        </div>
      </div>

      <div class="proof-card">
        <div class="proof-img-stage">
          <img src="${assets.settingsAtlas}" alt="Real v6.9.0 Global Settings Atlas Capture" class="proof-img" />
        </div>
        <div class="proof-meta">
          <div class="asset-title-row">
            <span class="asset-name">Settings Atlas Capture</span>
            <span class="chip">11-global-settings-general.png</span>
          </div>
          <p class="asset-desc">
            Real Privacy-Mode Global Settings screen driving the interactive 2:1 Settings Atlas on
            <code>tangleclaw.com</code>, anchored directly to shipped Help KB citations.
          </p>
        </div>
      </div>
    </div>

    <div class="section-label-row" style="margin-top: 11px;">
      <span class="card-kicker">OPENGRAPH / iMESSAGE SOCIAL PREVIEW CARD</span>
      <span class="mono-mini">public/og/tangleclaw-og-v1.png · 1200×630 Opaque PNG</span>
    </div>

    <div class="og-showcase">
      <div class="og-stage">
        <img src="${assets.ogCard}" alt="TangleClaw 1200x630 OpenGraph Social Card" class="og-img" />
      </div>
      <div class="og-specs">
        <div class="asset-name" style="margin-bottom: 6px;">Social Preview Contract</div>
        <ul class="tight-list">
          <li><strong>Format &amp; Budget:</strong> <code>1200×630</code> opaque PNG (<code>171 KB</code>, hard ceiling <code>&lt; 300 KB</code>), <code>twitter:card = summary_large_image</code>.</li>
          <li><strong>Straight Product Framing:</strong> <code>0°</code> straight glass frame cropped cleanly at <code>(0, 0, 2400, 1500)</code> — never skewed 3D tilts.</li>
          <li><strong>Thumbnail Legibility:</strong> High-contrast Ouroboros lockup and bold headline remain legible down to <code>300×157px</code> iMessage bubbles.</li>
          <li><strong>Zero Metadata Clobber:</strong> Route metadata files never shallow-override root <code>openGraph</code> or <code>twitter</code> keys.</li>
        </ul>
      </div>
    </div>

    <div style="margin-top: auto;">
      <div class="section-label-row">
        <span class="card-kicker">NON-NEGOTIABLE CAPTURE &amp; PRIVACY HYGIENE CONTRACT</span>
        <span class="mono-mini">Enforced in CI via npm run check:parity</span>
      </div>

      <div class="contract-trio">
      <div class="contract-card">
        <div class="contract-num mono">01</div>
        <div class="contract-title">Zero Fabricated UI</div>
        <p>
          Never invent fake terminals, fake dashboards, or hand-drawn product mockups on <code>tangleclaw.com</code>
          or video overlays — ship real <code>${releaseTag}+</code> Retina captures only.
        </p>
      </div>

      <div class="contract-card">
        <div class="contract-num mono">02</div>
        <div class="contract-title">Mandatory Privacy Mode</div>
        <p>
          Toggle TangleClaw Privacy Mode (<code>--tc-privacy-blur: 6px</code>) before every capture; scrub
          <code>.ts.net</code> hostnames, local workstation home paths, LAN IPs, emails, and internal lane IDs.
        </p>
      </div>

      <div class="contract-card">
        <div class="contract-num mono">03</div>
        <div class="contract-title">Zero EXIF / Metadata</div>
        <p>
          Every shipped PNG contains critical/palette chunks only (<code>IHDR</code>, <code>PLTE</code>,
          <code>tRNS</code>, <code>IDAT</code>, <code>IEND</code>) — zero <code>eXIf</code>, <code>tEXt</code>,
          <code>iTXt</code>, <code>zTXt</code>, or <code>tIME</code> chunks.
        </p>
      </div>
    </div>
    </div>
  `;

  return renderInteriorPage(
    assets,
    releaseTag,
    "05",
    "05 · REAL-UI PROOF & SOCIAL",
    "Real-UI Product Proof & Social Surfaces",
    "Shipped v6.9.0 Retina captures, live 1200×630 OpenGraph card contract, and CI-enforced zero-fabrication & metadata-strip rules.",
    body,
  );
}

/**
 * Build Page 06: Motion, Video & Open-Source Asset Kit.
 *
 * @param {Record<string, string>} assets - Prepared asset data URIs.
 * @param {string} releaseTag - Current release tag.
 * @returns {string} Page 06 HTML.
 */
function buildPage6MotionKit(assets, releaseTag) {
  const inventory = [
    ["public/brand/TangleClaw_Brand_Guidelines_v1.0.pdf", "6-page US Letter print & digital master"],
    ["public/brand/tokens.css", "Zero-dependency Dark + WCAG-AA Light CSS variables"],
    ["public/brand/tokens.json", "Machine-readable design token spec (v1.0.0)"],
    ["docs/BRAND_GUIDELINES.md", "GitHub-native Markdown companion guide"],
    ["public/tangleclaw-logo-real.png", "1024×1024 RGBA canonical Ouroboros emblem"],
    ["public/logo-text.png", "1668×292 official TangleClaw wordmark master"],
    ["public/apple-touch-icon.png", "180×180 opaque iOS icon (24px safe inset)"],
    ["public/og/tangleclaw-og-v1.png", "1200×630 OpenGraph & iMessage preview card"],
    ["public/visual-works-ribbon.svg", "Pure flat vector Visual Works, LLC ribbon (2.95:1 SVG)"],
  ];

  const body = `
    <div class="motion-two-col">
      <div class="info-box">
        <div class="card-kicker">UI MOTION CHOREOGRAPHY (tokens.css)</div>
        <div class="timing-chips">
          <div class="tchip"><strong class="mono acid">150ms</strong><span>Fast · hover &amp; blur</span></div>
          <div class="tchip"><strong class="mono acid">180ms</strong><span>Base · fills &amp; pills</span></div>
          <div class="tchip"><strong class="mono acid">220ms</strong><span>Slow · panels &amp; modals</span></div>
        </div>
        <ul class="tight-list" style="margin-top: 7px;">
          <li><strong>Precision Curve:</strong> <code>cubic-bezier(0.2, 0, 0, 1)</code> (<code>--tc-ease-standard</code>) — crisp telemetry deceleration with zero overshoot or bouncy springs.</li>
          <li><strong>Reduced Motion Mandatory:</strong> <code>@media (prefers-reduced-motion: reduce)</code> collapses every duration token to <code>0ms</code> and disables smooth scroll automatically.</li>
        </ul>
      </div>

      <div class="info-box">
        <div class="card-kicker">BROADCAST &amp; VIDEO #1 MOTION STANDARDS</div>
        <ul class="tight-list">
          <li><strong>Delivery Spec:</strong> <code>Rec.709 (BT.709)</code> color space, <code>1920×1080</code> or <code>3840×2160 (4K)</code>, <code>30fps</code> editorial (<code>60fps</code> raw UI capture), <code>#070A08</code> OLED canvas, <code>64px</code> (1080p) title-safe margins.</li>
        </ul>
        <div class="lower-third-stage">
          <div class="lt-label mono">LOWER-THIRD SPECIMEN (1080p / 4K)</div>
          <div class="lt-card">
            <div class="lt-title">Medusa Switchboard · Live Fleet Routing</div>
            <div class="lt-sub mono">RELEASE ${releaseTag} · EVIDENCE-BACKED ORCHESTRATION</div>
          </div>
        </div>
      </div>
    </div>

    <div class="section-label-row" style="margin-top: 11px;">
      <span class="card-kicker">PUBLIC OPEN-SOURCE ASSET KIT INVENTORY</span>
      <span class="mono-mini">Jason-Vaughan/TangleClaw-Website · Live at https://tangleclaw.com/brand</span>
    </div>

    <table class="kit-table">
      <thead>
        <tr><th>Repository Path</th><th>Role &amp; Specification</th></tr>
      </thead>
      <tbody>
        ${inventory
          .map(
            ([p, role]) => `
          <tr>
            <td class="mono kit-path">${p}</td>
            <td>${role}</td>
          </tr>`,
          )
          .join("")}
      </tbody>
    </table>

    <div class="license-box">
      <div class="license-left">
        <div class="card-kicker acid">OPEN-SOURCE LICENSE &amp; BRAND ATTRIBUTION</div>
        <p class="tight-copy">
          TangleClaw source code is open-source under the <strong>MIT License</strong>. The <strong>TangleClaw</strong>
          name, Ouroboros emblem, wordmark, and <strong>Visual Works, LLC</strong> ribbon mark are brand assets
          attributed to <strong>Visual Works, LLC</strong> (<code>https://visualworksllc.com/</code>). Community
          contributors, press, and integrations may use these assets unmodified for accurate attribution and
          documentation without implying official endorsement.
        </p>
      </div>
      <div class="license-badge">
        <img src="${assets.vwRibbon}" alt="Visual Works, LLC" class="vw-ribbon-lg" />
        <span class="mono">Visual Works, LLC</span>
        <span class="mono-dim">visualworksllc.com</span>
      </div>
    </div>
  `;

  return renderInteriorPage(
    assets,
    releaseTag,
    "06",
    "06 · MOTION, VIDEO & ASSET KIT",
    "Motion, Video & Open-Source Asset Kit",
    "Precision UI motion tokens, BT.709 video lower-third specs, public repository asset inventory, and MIT vs. brand attribution terms.",
    body,
  );
}

/**
 * Assemble the complete self-contained HTML document for headless Chrome rendering.
 *
 * @param {Record<string, string>} assets - Prepared asset and font data URIs.
 * @param {string} releaseTag - Current release tag.
 * @returns {string} Full HTML5 string for all 6 pages.
 */
function buildHtml(assets, releaseTag) {
  const fontFaceCss = `
    ${
      assets.geistSansFont
        ? `@font-face {
      font-family: "Geist";
      src: url("${assets.geistSansFont}") format("woff2");
      font-weight: 100 900;
      font-style: normal;
      font-display: block;
    }`
        : ""
    }
    ${
      assets.geistMonoFont
        ? `@font-face {
      font-family: "Geist Mono";
      src: url("${assets.geistMonoFont}") format("woff2");
      font-weight: 100 900;
      font-style: normal;
      font-display: block;
    }`
        : ""
    }`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>TangleClaw Brand Guidelines — v1.0 Open-Source Edition</title>
  <style>
    ${fontFaceCss}

    @page {
      size: 8.5in 11in;
      margin: 0;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    :root {
      --obsidian: #070A08;
      --surface-1: #0E1410;
      --surface-2: #151E18;
      --border: #233328;
      --muted: #93A89A;
      --ivory: #E8F0E2;
      --acid: #9CF732;
      --emerald: #52B818;
      --jungle: #184D09;
      --gold: #FFB800;
      --danger: #FF7A7A;
      --sans: "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --mono: "Geist Mono", ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace;
    }

    html, body {
      background: var(--obsidian);
      color: var(--ivory);
      font-family: var(--sans);
      font-size: 9.8pt;
      line-height: 1.44;
      -webkit-font-smoothing: antialiased;
    }

    .mono { font-family: var(--mono); font-variant-numeric: tabular-nums; }
    .mono-dim { font-family: var(--mono); color: var(--muted); font-size: 7.4pt; }
    .acid { color: var(--acid); }
    .gold { color: var(--gold); }

    code {
      font-family: var(--mono);
      font-size: 7.8pt;
      background: var(--surface-2);
      border: 1px solid var(--border);
      color: var(--ivory);
      padding: 0.5px 4px;
      border-radius: 3px;
    }

    .page {
      width: 8.5in;
      height: 11in;
      position: relative;
      overflow: hidden;
      background: var(--obsidian);
      color: var(--ivory);
      page-break-after: always;
      break-after: page;
      display: flex;
      flex-direction: column;
    }

    .page:last-child {
      page-break-after: auto;
      break-after: auto;
    }

    /* ==================== PAGE 1: COVER ==================== */
    .cover {
      padding: 0.5in 0.58in 0.44in;
      justify-content: space-between;
    }

    .cover-grid-bg {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, rgba(35, 51, 40, 0.28) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(35, 51, 40, 0.28) 1px, transparent 1px);
      background-size: 36px 36px;
      mask-image: radial-gradient(circle at 50% 34%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.16) 72%, transparent 100%);
      pointer-events: none;
    }

    .cover-glow {
      position: absolute;
      top: 0.95in;
      left: 50%;
      transform: translateX(-50%);
      width: 5.0in;
      height: 5.0in;
      background: radial-gradient(circle, rgba(82, 184, 24, 0.16) 0%, rgba(24, 77, 9, 0.12) 40%, rgba(7, 10, 8, 0) 70%);
      pointer-events: none;
    }

    .cover-top-bar {
      position: relative;
      z-index: 2;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border);
    }

    .mono-tag {
      font-family: var(--mono);
      font-size: 7.8pt;
      letter-spacing: 0.12em;
      color: var(--muted);
      text-transform: uppercase;
    }

    .accent-dim { color: var(--acid); }

    .cover-hero {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .emblem-stage {
      position: relative;
      width: 2.68in;
      height: 2.68in;
      border-radius: 50%;
      background: radial-gradient(circle, #0e1610 0%, #070a08 72%);
      border: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;
      box-shadow: 0 0 42px rgba(24, 77, 9, 0.34);
    }

    .emblem-ring-outer {
      position: absolute;
      inset: -8px;
      border-radius: 50%;
      border: 1px solid rgba(82, 184, 24, 0.3);
    }

    .cover-emblem {
      width: 2.34in;
      height: 2.34in;
      object-fit: contain;
    }

    .cover-wordmark {
      height: 0.44in;
      width: auto;
      margin-bottom: 14px;
    }

    .cover-pill {
      font-family: var(--mono);
      font-size: 8pt;
      letter-spacing: 0.12em;
      color: var(--acid);
      background: #184D09;
      border: 1px solid #52B818;
      padding: 5px 14px;
      border-radius: 999px;
      margin-bottom: 16px;
    }

    .cover-tagline {
      font-size: 27pt;
      font-weight: 700;
      line-height: 1.12;
      letter-spacing: -0.025em;
      color: var(--ivory);
    }

    .cover-essence {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: 1fr 1px 1fr;
      gap: 20px;
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 18px 20px;
      margin-top: 8px;
    }

    .essence-divider {
      background: var(--border);
      width: 1px;
    }

    .card-kicker {
      font-family: var(--mono);
      font-size: 7.3pt;
      letter-spacing: 0.12em;
      color: var(--acid);
      text-transform: uppercase;
      margin-bottom: 6px;
    }

    .card-kicker.gold { color: var(--gold); }

    .essence-heading {
      font-size: 11.8pt;
      font-weight: 700;
      color: var(--ivory);
      margin-bottom: 6px;
      letter-spacing: -0.02em;
    }

    .essence-copy {
      font-size: 8.6pt;
      color: var(--muted);
      line-height: 1.48;
      margin-bottom: 12px;
    }

    .essence-copy strong { color: var(--ivory); }

    .cover-stats {
      display: flex;
      gap: 8px;
    }

    .stat-chip {
      flex: 1;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 6px 8px;
      display: flex;
      flex-direction: column;
    }

    .stat-chip strong {
      font-family: var(--mono);
      font-size: 8.8pt;
      color: var(--acid);
    }

    .stat-chip span {
      font-size: 7.2pt;
      color: var(--muted);
    }

    .pillar-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 4px;
    }

    .pillar-item {
      display: flex;
      gap: 10px;
      align-items: flex-start;
    }

    .pillar-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--acid);
      margin-top: 5px;
      flex-shrink: 0;
    }

    .pillar-item strong {
      font-size: 9pt;
      color: var(--ivory);
      display: block;
      margin-bottom: 1px;
    }

    .pillar-item p {
      font-size: 8.2pt;
      color: var(--muted);
      line-height: 1.38;
    }

    .cover-footer {
      position: relative;
      z-index: 2;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 10px;
      border-top: 1px solid var(--border);
      font-size: 8pt;
      color: var(--muted);
    }

    .vw-cobrand {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .vw-cobrand strong {
      color: var(--ivory);
      font-weight: 600;
    }

    .vw-ribbon-sm {
      width: 33px;
      height: 11px;
      object-fit: contain;
    }

    /* ==================== INTERIOR CHROME ==================== */
    .interior {
      padding: 0.4in 0.54in 0.36in;
    }

    .running-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 9px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 13px;
    }

    .rh-left {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .rh-wordmark {
      height: 11px;
      width: auto;
    }

    .rh-sep {
      color: var(--border);
      font-family: var(--mono);
      font-size: 8.5pt;
    }

    .rh-doc, .rh-right {
      font-family: var(--mono);
      font-size: 7.3pt;
      letter-spacing: 0.1em;
      color: var(--muted);
    }

    .page-head {
      margin-bottom: 12px;
    }

    .eyebrow {
      font-family: var(--mono);
      font-size: 7.2pt;
      letter-spacing: 0.14em;
      color: var(--acid);
      margin-bottom: 2px;
    }

    .page-title {
      font-size: 18.5pt;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: var(--ivory);
      line-height: 1.14;
      margin-bottom: 3px;
    }

    .page-sub {
      font-size: 8.8pt;
      color: var(--muted);
      line-height: 1.38;
    }

    .page-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;
    }

    .running-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 8px;
      margin-top: 10px;
      border-top: 1px solid var(--border);
      font-size: 7.6pt;
      color: var(--muted);
    }

    .rf-right {
      font-family: var(--mono);
      font-size: 8pt;
    }

    .rf-num {
      color: var(--acid);
      font-weight: 700;
    }

    .section-label-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
      margin-bottom: 6px;
    }

    .section-label-row .card-kicker { margin-bottom: 0; }

    .mono-mini {
      font-family: var(--mono);
      font-size: 7.1pt;
      color: var(--muted);
    }

    .chip {
      font-family: var(--mono);
      font-size: 6.7pt;
      padding: 2px 5px;
      border-radius: 4px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      color: var(--muted);
      white-space: nowrap;
    }

    .acid-chip {
      background: #184D09;
      border-color: #52B818;
      color: var(--acid);
    }

    .info-box {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 12px;
    }

    .tight-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 4.5px;
    }

    .tight-list li {
      font-size: 7.8pt;
      color: var(--muted);
      line-height: 1.38;
      padding-left: 10px;
      position: relative;
    }

    .tight-list li::before {
      content: "▪";
      position: absolute;
      left: 0;
      color: var(--acid);
      font-size: 6.6pt;
      top: 1px;
    }

    .gold-left .tight-list li::before { color: var(--gold); }
    .tight-list strong { color: var(--ivory); }

    .tight-copy {
      font-size: 7.8pt;
      color: var(--muted);
      line-height: 1.4;
    }

    .tight-copy strong { color: var(--ivory); }

    /* ==================== PAGE 2: LOGOS & CO-BRANDING ==================== */
    .logo-trio {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-bottom: 10px;
    }

    .asset-card {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .asset-stage {
      height: 2.18in;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      border-bottom: 1px solid var(--border);
    }

    .checker-dark {
      background-color: #0b110d;
      background-image:
        linear-gradient(45deg, #131c16 25%, transparent 25%),
        linear-gradient(-45deg, #131c16 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, #131c16 75%),
        linear-gradient(-45deg, transparent 75%, #131c16 75%);
      background-size: 14px 14px;
      background-position: 0 0, 0 7px, 7px -7px, -7px 0;
    }

    .obsidian-stage { background: #050806; }

    .asset-img-emblem {
      width: 1.48in;
      height: 1.48in;
      object-fit: contain;
    }

    .lockup-stage {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 12px 14px;
      background: #070A08;
      border: 1px dashed rgba(156, 247, 50, 0.3);
      border-radius: 8px;
    }

    .lockup-emblem {
      width: 34px;
      height: 34px;
      object-fit: contain;
      flex-shrink: 0;
    }

    .lockup-wordmark {
      height: 18px;
      width: auto;
    }

    .ios-diagram {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 7px;
    }

    .ios-frame {
      position: relative;
      width: 1.24in;
      height: 1.24in;
      border: 1px solid var(--border);
      overflow: hidden;
    }

    .ios-icon-img {
      width: 100%;
      height: 100%;
      display: block;
    }

    .ios-squircle-mask {
      position: absolute;
      inset: 0;
      border-radius: 22.37%;
      border: 1.2px dashed rgba(255, 184, 0, 0.85);
      pointer-events: none;
    }

    .ios-safe-box {
      position: absolute;
      inset: 13.33%;
      border: 1px dashed rgba(156, 247, 50, 0.85);
      pointer-events: none;
    }

    .ios-callout {
      font-size: 6.4pt;
      color: var(--acid);
      text-align: center;
    }

    .asset-meta {
      padding: 9px 10px;
      flex: 1;
    }

    .asset-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 5px;
      margin-bottom: 4px;
    }

    .asset-name {
      font-size: 8.6pt;
      font-weight: 700;
      color: var(--ivory);
    }

    .asset-desc {
      font-size: 7.5pt;
      color: var(--muted);
      line-height: 1.36;
    }

    .clearspace-bar {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-left: 3px solid var(--acid);
      border-radius: 8px;
      padding: 10px 13px;
    }

    .cs-metrics {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-top: 4px;
    }

    .cs-metric {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .cs-val {
      font-size: 11pt;
      font-weight: 700;
      color: var(--acid);
    }

    .cs-label {
      font-size: 7.6pt;
      color: var(--muted);
      line-height: 1.35;
    }

    .dodont-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      align-content: start;
    }

    .dodont-card {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 13px 14px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .do-card { border-top: 2px solid var(--emerald); }
    .dont-card { border-top: 2px solid var(--danger); }

    .dodont-head {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 8.8pt;
      font-weight: 700;
      color: var(--ivory);
    }

    .badge-do {
      font-size: 6.8pt;
      padding: 1.5px 6px;
      border-radius: 4px;
      background: #184D09;
      border: 1px solid #52B818;
      color: var(--acid);
    }

    .badge-dont {
      font-size: 6.8pt;
      padding: 1.5px 6px;
      border-radius: 4px;
      background: #2A1112;
      border: 1px solid #7D2A2E;
      color: var(--danger);
    }

    .dodont-copy {
      font-size: 7.8pt;
      color: var(--muted);
      line-height: 1.4;
    }

    .vw-specimen {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #070A08;
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 6px 10px;
      font-size: 8pt;
      color: var(--muted);
      width: fit-content;
    }

    .vw-specimen strong { color: var(--ivory); font-weight: 600; }

    .vw-ribbon-md {
      width: 42px;
      height: 14px;
      object-fit: contain;
    }

    /* ==================== PAGE 3: COLORS ==================== */
    .swatch-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .swatch-card {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 7px;
      overflow: hidden;
    }

    .swatch-well {
      height: 0.56in;
      padding: 6px 8px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      border-bottom: 1px solid var(--border);
    }

    .swatch-hex-badge {
      font-family: var(--mono);
      font-size: 7.8pt;
      font-weight: 700;
    }

    .swatch-ratio {
      font-size: 6.5pt;
      opacity: 0.9;
    }

    .swatch-alt-dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      border: 1.5px solid #070A08;
    }

    .swatch-info {
      padding: 6px 8px 7px;
    }

    .swatch-name {
      font-size: 8.6pt;
      font-weight: 700;
      color: var(--ivory);
    }

    .swatch-codes {
      font-size: 6.6pt;
      color: var(--acid);
      margin: 1px 0 2px;
    }

    .swatch-role {
      font-size: 7.3pt;
      color: var(--muted);
      line-height: 1.3;
    }

    .neutral-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
    }

    .neutral-card {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 7px;
      overflow: hidden;
    }

    .neutral-bar {
      height: 0.28in;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: flex-end;
      align-items: center;
      padding-right: 6px;
    }

    .neutral-alt-chip {
      width: 24px;
      height: 10px;
      border-radius: 3px;
      border: 1px solid rgba(255,255,255,0.2);
    }

    .neutral-meta {
      padding: 5px 7px;
    }

    .neutral-name {
      font-size: 7.8pt;
      font-weight: 700;
      color: var(--ivory);
    }

    .neutral-hex {
      font-size: 6.6pt;
      color: var(--acid);
    }

    .neutral-use {
      font-size: 7pt;
      color: var(--muted);
    }

    .light-band {
      background: #F4F7F2;
      color: #0D1610;
      border: 1px solid #CDD9C9;
      border-radius: 8px;
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .light-swatches {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 6px;
    }

    .light-chip {
      background: #FFFFFF;
      border: 1px solid #CDD9C9;
      border-radius: 5px;
      overflow: hidden;
    }

    .lc-bar {
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: var(--mono);
      font-size: 6.6pt;
      font-weight: 700;
      border-bottom: 1px solid #CDD9C9;
    }

    .lc-meta {
      padding: 4px 5px;
      display: flex;
      flex-direction: column;
    }

    .lc-meta strong {
      font-size: 7pt;
      color: #0D1610;
    }

    .lc-meta span {
      font-size: 6.4pt;
      color: #3E5245;
    }

    .status-pairs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .sp-row {
      display: flex;
      align-items: center;
      gap: 5px;
      background: #FFFFFF;
      border: 1px solid #CDD9C9;
      border-radius: 5px;
      padding: 4px 7px;
    }

    .sp-row:first-child {
      background: #0E1410;
      border-color: #233328;
    }

    .sp-label {
      font-size: 6.4pt;
      font-weight: 700;
      color: #93A89A;
      width: 34px;
    }

    .sp-row:last-child .sp-label { color: #3E5245; }

    .sp-pill {
      font-family: var(--mono);
      font-size: 6.3pt;
      font-weight: 600;
      padding: 1.5px 5px;
      border-radius: 999px;
      border: 1px solid;
      white-space: nowrap;
    }

    .color-bottom-grid {
      display: grid;
      grid-template-columns: 0.92fr 1.08fr;
      gap: 10px;
      margin-top: 9px;
    }

    .ratio-bar {
      display: flex;
      height: 24px;
      border-radius: 5px;
      overflow: hidden;
      border: 1px solid var(--border);
      margin: 6px 0 7px;
      font-family: var(--mono);
      font-size: 6.7pt;
    }

    .ratio-seg {
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--muted);
      white-space: nowrap;
      overflow: hidden;
    }

    .contrast-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 2px;
      font-size: 7.3pt;
    }

    .contrast-table th {
      text-align: left;
      font-family: var(--mono);
      font-size: 6.5pt;
      color: var(--muted);
      text-transform: uppercase;
      padding: 3px 3px 4px;
      border-bottom: 1px solid var(--border);
    }

    .contrast-table td {
      padding: 3.5px 3px;
      border-bottom: 1px solid rgba(35, 51, 40, 0.55);
      color: var(--ivory);
      vertical-align: middle;
    }

    .contrast-table tr:last-child td { border-bottom: none; }

    .dot {
      display: inline-block;
      width: 7px;
      height: 7px;
      border-radius: 2px;
      border: 1px solid #5C7562;
      margin-right: 3px;
      vertical-align: -1px;
    }

    /* ==================== PAGE 4: TYPE, VOICE & LOCKS ==================== */
    .type-stack {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .type-row {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 13px;
      display: grid;
      grid-template-columns: 2.05in 1fr;
      gap: 14px;
      align-items: center;
    }

    .type-family {
      font-size: 11pt;
      font-weight: 700;
      color: var(--ivory);
      margin-top: 5px;
    }

    .type-meta {
      font-size: 7pt;
      color: var(--muted);
      margin-top: 1px;
    }

    .sample-sans {
      font-size: 11.4pt;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: var(--ivory);
      margin-bottom: 4px;
      line-height: 1.28;
    }

    .sample-mono {
      font-family: var(--mono);
      font-size: 8.4pt;
      color: var(--acid);
      background: var(--obsidian);
      border: 1px solid var(--border);
      border-radius: 5px;
      padding: 5px 8px;
      margin-bottom: 4px;
    }

    .type-note {
      font-size: 7.7pt;
      color: var(--muted);
      line-height: 1.36;
    }

    .scale-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 6px 10px;
      margin-top: 7px;
      font-size: 7.1pt;
      color: var(--muted);
    }

    .scale-strip strong { color: var(--acid); margin-right: 2px; }

    .voice-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .voice-card {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 9px 11px;
    }

    .voice-head {
      font-size: 8.8pt;
      font-weight: 700;
      color: var(--ivory);
      margin-bottom: 3px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .voice-num {
      font-family: var(--mono);
      font-size: 7pt;
      color: var(--acid);
      background: #184D09;
      border: 1px solid #52B818;
      border-radius: 4px;
      padding: 1px 5px;
    }

    .voice-card p {
      font-size: 7.7pt;
      color: var(--muted);
      line-height: 1.36;
    }

    .engine-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 7px;
    }

    .engine-chip {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 7px 9px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .eng-code {
      width: 24px;
      height: 24px;
      border-radius: 5px;
      background: #184D09;
      border: 1px solid #52B818;
      color: var(--acid);
      font-size: 7.2pt;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .engine-chip strong {
      display: block;
      font-size: 8.2pt;
      color: var(--ivory);
      line-height: 1.2;
    }

    .engine-chip span {
      font-size: 7pt;
      color: var(--muted);
    }

    .guardrail-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: auto;
    }

    .guardrail-box {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 12px;
    }

    .green-left { border-left: 3px solid var(--acid); }
    .gold-left { border-left: 3px solid var(--gold); }

    /* ==================== PAGE 5: REAL UI & SOCIAL ==================== */
    .proof-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .proof-card {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .proof-img-stage {
      background: #050806;
      border-bottom: 1px solid var(--border);
      height: 2.18in;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 6px;
    }

    .proof-img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      border-radius: 4px;
      border: 1px solid #1E2C22;
    }

    .proof-meta {
      padding: 8px 10px;
    }

    .og-showcase {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px;
      display: grid;
      grid-template-columns: 3.65in 1fr;
      gap: 12px;
      align-items: center;
    }

    .og-stage {
      background: #040605;
      border: 1px solid var(--border);
      border-radius: 6px;
      overflow: hidden;
    }

    .og-img {
      width: 100%;
      height: auto;
      display: block;
    }

    .contract-trio {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
    }

    .contract-card {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-top: 2px solid var(--acid);
      border-radius: 8px;
      padding: 9px 11px;
    }

    .contract-num {
      font-size: 7.4pt;
      color: var(--acid);
      font-weight: 700;
      margin-bottom: 2px;
    }

    .contract-title {
      font-size: 8.8pt;
      font-weight: 700;
      color: var(--ivory);
      margin-bottom: 4px;
    }

    .contract-card p {
      font-size: 7.5pt;
      color: var(--muted);
      line-height: 1.36;
    }

    /* ==================== PAGE 6: MOTION & ASSET KIT ==================== */
    .motion-two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .timing-chips {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      margin-top: 2px;
    }

    .tchip {
      background: var(--obsidian);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 6px 7px;
      display: flex;
      flex-direction: column;
    }

    .tchip strong { font-size: 9.2pt; }
    .tchip span { font-size: 6.8pt; color: var(--muted); margin-top: 1px; }

    .lower-third-stage {
      margin-top: 8px;
      background: #070A08;
      border: 1px dashed #233328;
      border-radius: 6px;
      padding: 8px 10px;
    }

    .lt-label {
      font-size: 6.4pt;
      color: var(--muted);
      letter-spacing: 0.1em;
      margin-bottom: 6px;
    }

    .lt-card {
      background: #0E1410;
      border: 1px solid #233328;
      border-left: 3px solid #9CF732;
      border-radius: 6px;
      padding: 7px 10px;
    }

    .lt-title {
      font-size: 9.2pt;
      font-weight: 700;
      color: var(--ivory);
      letter-spacing: -0.015em;
    }

    .lt-sub {
      font-size: 6.8pt;
      color: var(--muted);
      letter-spacing: 0.08em;
      margin-top: 2px;
    }

    .kit-table {
      width: 100%;
      border-collapse: collapse;
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
      font-size: 7.5pt;
    }

    .kit-table th {
      text-align: left;
      font-family: var(--mono);
      font-size: 6.9pt;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted);
      background: var(--surface-2);
      padding: 8px 10px;
      border-bottom: 1px solid var(--border);
    }

    .kit-table td {
      padding: 8.5px 10px;
      border-bottom: 1px solid rgba(35, 51, 40, 0.65);
      color: var(--muted);
    }

    .kit-table tr:last-child td { border-bottom: none; }
    .kit-path { color: var(--ivory) !important; font-size: 7.2pt; }

    .license-box {
      background: var(--surface-1);
      border: 1px solid var(--border);
      border-left: 3px solid var(--acid);
      border-radius: 8px;
      padding: 11px 13px;
      display: grid;
      grid-template-columns: 1fr 1.65in;
      gap: 14px;
      align-items: center;
      margin-top: auto;
    }

    .license-badge {
      background: var(--obsidian);
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      text-align: center;
      font-size: 7.8pt;
      color: var(--ivory);
    }

    .vw-ribbon-lg {
      width: 62px;
      height: 21px;
      object-fit: contain;
      margin-bottom: 2px;
    }
  </style>
</head>
<body>
  ${buildPage1Cover(assets, releaseTag)}
  ${buildPage2Logos(assets, releaseTag)}
  ${buildPage3Colors(assets, releaseTag)}
  ${buildPage4TypeVoice(assets, releaseTag)}
  ${buildPage5RealUi(assets, releaseTag)}
  ${buildPage6MotionKit(assets, releaseTag)}
</body>
</html>`;
}

/**
 * Render the generated HTML document to a vector-text PDF via headless Chrome.
 *
 * @param {string} chromeBin - Path to Chrome/Chromium executable.
 * @param {string} htmlPath - Temporary HTML input file path.
 * @param {string} pdfPath - Output PDF destination path.
 */
function renderPdfWithChrome(chromeBin, htmlPath, pdfPath) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "tc-brand-chrome-"));
  try {
    execFileSync(
      chromeBin,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--no-first-run",
        "--disable-default-apps",
        `--user-data-dir=${userDataDir}`,
        "--no-pdf-header-footer",
        "--print-to-pdf-no-header",
        `--print-to-pdf=${pdfPath}`,
        `file://${htmlPath}`,
      ],
      { stdio: "pipe", timeout: 60000 },
    );
  } finally {
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }
}

/**
 * Compute SHA-256 hex digest of a file.
 *
 * @param {string} filePath - Path to file.
 * @returns {string} Lowercase hex SHA-256 digest.
 */
function sha256File(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

/**
 * Main entrypoint: stages assets, writes temp HTML, renders the 6-page v1.0 PDF,
 * verifies exact page count and byte size budget, and prints a JSON summary.
 */
function main() {
  const chromeBin = findChromeBin();
  const release = loadRelease();
  fs.mkdirSync(path.dirname(OUTPUT_PDF), { recursive: true });
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tangleclaw-brand-pdf-v1-"));

  try {
    const assets = prepareAssets(tmpDir);
    const html = buildHtml(assets, release.tag);
    const htmlPath = path.join(tmpDir, "brand-guidelines-v1.html");
    fs.writeFileSync(htmlPath, html, "utf8");

    renderPdfWithChrome(chromeBin, htmlPath, OUTPUT_PDF);

    const stat = fs.statSync(OUTPUT_PDF);
    const sha256 = sha256File(OUTPUT_PDF);
    let pages = "unknown";
    try {
      const info = execFileSync("pdfinfo", [OUTPUT_PDF], { encoding: "utf8" });
      const match = info.match(/Pages:\s+(\d+)/);
      if (match) pages = Number(match[1]);
    } catch {
      // pdfinfo optional
    }

    if (typeof pages === "number" && pages !== 6) {
      throw new Error(`Expected exactly 6 PDF pages, got ${pages}`);
    }
    if (stat.size > 4 * 1024 * 1024) {
      throw new Error(`PDF exceeds 4 MB budget: ${stat.size} bytes`);
    }

    console.log(
      JSON.stringify(
        {
          outputPdf: path.relative(ROOT, OUTPUT_PDF),
          release: release.tag,
          bytes: stat.size,
          pages,
          sha256,
        },
        null,
        2,
      ),
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main();
