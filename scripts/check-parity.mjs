#!/usr/bin/env node
/**
 * Zero-Drift Release-Parity Verification Gate for TangleClaw-Website.
 *
 * Verifies:
 *  1. src/data/release.json schema, semver, tag consistency, and counts
 *  2. src/data/help-kb/ completeness and markdown section alignment
 *  3. Screenshot manifests, disk presence, dimensions, byte lengths, and SHA-256 parity
 *  4. Zero forbidden PNG metadata chunks (eXIf, tEXt, iTXt, zTXt, tIME)
 *  5. hotspots.json layperson copy, normalized bounds, navRegions, registry keys, and docHref anchors
 *  6. Privacy and retired-terminology sweep across committed public/, src/data/, and content/ files
 */

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";
import { parse as parseYaml } from "yaml";

const ROOT = resolve(import.meta.dirname, "..");
const FORBIDDEN_PNG_CHUNKS = new Set(["eXIf", "tEXt", "iTXt", "zTXt", "tIME"]);
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const TEXT_EXTENSIONS = new Set([".json", ".md", ".ts", ".tsx", ".js", ".mjs", ".css", ".txt", ".yml", ".yaml", ".svg"]);

/** @type {Array<{ name: string; regex: RegExp }>} */
const PRIVACY_PATTERNS = [
  { name: "macOS home path", regex: /\/Users\/[A-Za-z0-9._-]+\// },
  { name: "Linux home path", regex: /\/home\/[A-Za-z0-9._-]+\// },
  { name: "Windows home path", regex: /[A-Z]:\\Users\\[A-Za-z0-9._-]+\\/ },
  { name: "Tailscale MagicDNS hostname", regex: /\b[a-z0-9-]+\.tail[0-9a-f]+\.ts\.net\b/i },
  {
    name: "Private Tailscale CGNAT or LAN IP",
    regex: /\b(?:100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3})\b/,
  },
  { name: "Retired Master Fleet/PM/Session label", regex: /\b(?:Master[\s-](?:Fleet|PM|Session)|Project\s+Master)\b/i },
  { name: "Unrelated TangleArk reference", regex: /\bTangleArk\b/i },
  { name: "Secret or placeholder token", regex: /\b(?:ghp_|gho_|github_pat_|sk-ant-|sk-proj-|xox[bp]-|phc_placeholder)\w*/ },
];

/**
 * Read and parse a JSON file relative to the repository root.
 * @param {string} relPath - Repo-relative file path.
 * @returns {any} Parsed JSON content.
 */
function readJson(relPath) {
  const fullPath = join(ROOT, relPath);
  return JSON.parse(readFileSync(fullPath, "utf8"));
}

/**
 * Compute SHA-256 hex digest of a buffer.
 * @param {Buffer} buf - File bytes.
 * @returns {string} Lowercase hex SHA-256 digest.
 */
function sha256(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

/**
 * Recursively collect all files under a directory.
 * @param {string} dir - Absolute directory path.
 * @returns {string[]} Sorted absolute file paths.
 */
function walkFiles(dir) {
  if (!existsSync(dir)) return [];
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results.sort();
}

/**
 * Parse a PNG buffer to extract dimensions and verify absence of forbidden metadata chunks.
 * @param {Buffer} buf - Raw PNG file bytes.
 * @returns {{ width: number; height: number; forbiddenChunks: string[] }} Parsed PNG inspection result.
 */
function inspectPng(buf) {
  if (buf.length < 33 || !buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("invalid PNG signature");
  }
  let pos = 8;
  let width = 0;
  let height = 0;
  const forbiddenChunks = [];
  while (pos + 12 <= buf.length) {
    const length = buf.readUInt32BE(pos);
    const type = buf.subarray(pos + 4, pos + 8).toString("ascii");
    if (type === "IHDR" && length >= 8) {
      width = buf.readUInt32BE(pos + 8);
      height = buf.readUInt32BE(pos + 12);
    }
    if (FORBIDDEN_PNG_CHUNKS.has(type)) {
      forbiddenChunks.push(type);
    }
    pos += 12 + length;
  }
  return { width, height, forbiddenChunks };
}

/**
 * Check whether two percentage-coordinate rectangles overlap.
 * @param {{ x: number; y: number; w: number; h: number }} a - First rectangle.
 * @param {{ x: number; y: number; w: number; h: number }} b - Second rectangle.
 * @returns {boolean} True when rectangles intersect with positive area.
 */
function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/**
 * Check whether normalized [0, 100] bounds are valid.
 * @param {{ x: number; y: number; w: number; h: number } | undefined} b - Bounds rectangle.
 * @returns {boolean} True if all coordinates are finite and within [0, 100].
 */
function validBounds(b) {
  if (!b || typeof b !== "object") return false;
  const { x, y, w, h } = b;
  return (
    [x, y, w, h].every((n) => typeof n === "number" && Number.isFinite(n)) &&
    x >= 0 &&
    y >= 0 &&
    w > 0 &&
    h > 0 &&
    x + w <= 100 &&
    y + h <= 100
  );
}

/**
 * Validate src/data/release.json schema and semver fields.
 * @param {string[]} errors - Mutable list of parity failure messages.
 * @returns {any | null} Parsed release object or null when unreadable.
 */
function checkReleaseManifest(errors) {
  const relPath = "src/data/release.json";
  if (!existsSync(join(ROOT, relPath))) {
    errors.push(`Missing required release manifest: ${relPath}`);
    return null;
  }
  const release = readJson(relPath);
  const semverRe = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
  if (typeof release.version !== "string" || !semverRe.test(release.version)) {
    errors.push(`release.json: invalid semver version "${release.version}"`);
  }
  if (release.tag !== `v${release.version}`) {
    errors.push(`release.json: tag "${release.tag}" must equal "v${release.version}"`);
  }
  if (typeof release.commit !== "string" || !/^[0-9a-f]{7,40}$/i.test(release.commit)) {
    errors.push(`release.json: invalid commit SHA "${release.commit}"`);
  }
  if (
    typeof release.releaseUrl !== "string" ||
    !release.releaseUrl.startsWith("https://github.com/") ||
    !release.releaseUrl.endsWith(`/releases/tag/${release.tag}`)
  ) {
    errors.push(`release.json: releaseUrl "${release.releaseUrl}" must point to tag ${release.tag}`);
  }
  if (typeof release.screenshotsBase !== "string" || !/^\/screenshots\/v\d+\.\d+\.\d+$/.test(release.screenshotsBase)) {
    errors.push(`release.json: invalid screenshotsBase "${release.screenshotsBase}"`);
  }
  if (typeof release.hotspotsPath !== "string" || !existsSync(join(ROOT, release.hotspotsPath))) {
    errors.push(`release.json: hotspotsPath missing on disk (${release.hotspotsPath})`);
  }
  if (typeof release.helpKbDir !== "string" || !existsSync(join(ROOT, release.helpKbDir))) {
    errors.push(`release.json: helpKbDir missing on disk (${release.helpKbDir})`);
  }
  if (!Array.isArray(release.engines) || release.engines.length === 0) {
    errors.push("release.json: engines must be a non-empty array");
  }
  const requiredCounts = [
    "screenshots",
    "atlasScreens",
    "hotspots",
    "navRegions",
    "helpPages",
    "settingsRegistryKeys",
  ];
  for (const key of requiredCounts) {
    const val = release.counts?.[key];
    if (typeof val !== "number" || !Number.isInteger(val) || val <= 0) {
      errors.push(`release.json: counts.${key} must be a positive integer (got ${val})`);
    }
  }
  return release;
}

/**
 * Validate Help KB files, markdown section counts, and build citation/registry lookup tables.
 * @param {any} release - Parsed release manifest.
 * @param {string[]} errors - Mutable list of parity failure messages.
 * @returns {{ sectionByCitation: Map<string, any>; registryByScopeKey: Map<string, any>; pageCount: number }} Lookup maps.
 */
function checkHelpKb(release, errors) {
  const kbDir = release.helpKbDir;
  const requiredFiles = ["bundle.json", "manifest.json", "search-index.json", "settings-registry.json"];
  for (const file of requiredFiles) {
    const p = join(kbDir, file);
    if (!existsSync(join(ROOT, p))) {
      errors.push(`Help KB missing required file: ${p}`);
    }
  }
  const index = readJson(join(kbDir, "search-index.json"));
  const registry = readJson(join(kbDir, "settings-registry.json"));

  const registryByScopeKey = new Map();
  for (const entry of registry.entries ?? []) {
    registryByScopeKey.set(`${entry.scope}.${entry.key}`, entry);
  }

  const sectionByCitation = new Map();
  const sectionsByPage = new Map();
  for (const section of index.sections ?? []) {
    const setting = (registry.entries ?? []).find(
      (e) =>
        section.pageId === `settings-registry-${e.scope}` &&
        section.heading.endsWith(`(\`${e.key}\`)`),
    );
    sectionByCitation.set(section.citation, { ...section, setting });
    const list = sectionsByPage.get(section.pageId) ?? [];
    list.push(section);
    sectionsByPage.set(section.pageId, list);
  }

  for (const [pageId, pageSections] of sectionsByPage.entries()) {
    const mdRel = join(kbDir, "pages", `${pageId}.md`);
    const mdFull = join(ROOT, mdRel);
    if (!existsSync(mdFull)) {
      errors.push(`Help KB missing page markdown: ${mdRel}`);
      continue;
    }
    const blocks = readFileSync(mdFull, "utf8").trim().split(/\n(?=## )/);
    if (blocks.length !== pageSections.length) {
      errors.push(
        `Help KB section mismatch in ${mdRel}: markdown has ${blocks.length} sections, index has ${pageSections.length}`,
      );
    }
  }

  const pageCount = sectionsByPage.size;
  if (pageCount !== release.counts.helpPages) {
    errors.push(`Help KB page count (${pageCount}) != release.json counts.helpPages (${release.counts.helpPages})`);
  }

  return { sectionByCitation, registryByScopeKey, pageCount };
}

/**
 * Validate screenshot manifests, disk files, SHA-256 hashes, dimensions, and PNG chunk hygiene.
 * @param {any} release - Parsed release manifest.
 * @param {string[]} errors - Mutable list of parity failure messages.
 * @returns {{ screenshotCount: number; pngCheckedCount: number }} Verified asset counts.
 */
function checkScreenshotsAndPngs(release, errors) {
  const baseDir = join("public", release.screenshotsBase.replace(/^\/+/, ""));
  const rootManifestRel = join(baseDir, "manifest.json");
  const atlasManifestRel = join(baseDir, "settings-atlas", "manifest.json");

  let screenshotCount = 0;
  for (const [manifestRel, subDir] of [
    [rootManifestRel, baseDir],
    [atlasManifestRel, join(baseDir, "settings-atlas")],
  ]) {
    if (!existsSync(join(ROOT, manifestRel))) {
      errors.push(`Missing screenshot manifest: ${manifestRel}`);
      continue;
    }
    const items = readJson(manifestRel);
    if (!Array.isArray(items)) {
      errors.push(`Manifest ${manifestRel} must be a JSON array`);
      continue;
    }
    screenshotCount += items.length;
    for (const item of items) {
      const fileRel = join(subDir, item.file);
      const fileFull = join(ROOT, fileRel);
      if (!existsSync(fileFull)) {
        errors.push(`Screenshot listed in ${manifestRel} is missing on disk: ${fileRel}`);
        continue;
      }
      const buf = readFileSync(fileFull);
      if (typeof item.bytes === "number" && buf.length !== item.bytes) {
        errors.push(`Byte size mismatch for ${fileRel}: disk=${buf.length}, manifest=${item.bytes}`);
      }
      if (typeof item.sha256 === "string" && sha256(buf) !== item.sha256) {
        errors.push(`SHA-256 mismatch for ${fileRel}: disk=${sha256(buf)}, manifest=${item.sha256}`);
      }
      try {
        const info = inspectPng(buf);
        if (typeof item.width === "number" && info.width !== item.width) {
          errors.push(`Width mismatch for ${fileRel}: disk=${info.width}, manifest=${item.width}`);
        }
        if (typeof item.height === "number" && info.height !== item.height) {
          errors.push(`Height mismatch for ${fileRel}: disk=${info.height}, manifest=${item.height}`);
        }
      } catch (err) {
        errors.push(`PNG parse failure for ${fileRel}: ${err.message}`);
      }
    }
  }

  if (screenshotCount !== release.counts.screenshots) {
    errors.push(
      `Manifest screenshot count (${screenshotCount}) != release.json counts.screenshots (${release.counts.screenshots})`,
    );
  }

  // Verify PNG metadata chunk hygiene across all screenshots, OG cards, brand assets, Apple Touch Icon, and brand marks.
  const pngFiles = [
    ...walkFiles(join(ROOT, "public", "screenshots")).filter((f) => f.endsWith(".png")),
    ...walkFiles(join(ROOT, "public", "og")).filter((f) => f.endsWith(".png")),
    ...walkFiles(join(ROOT, "public", "brand")).filter((f) => f.endsWith(".png")),
  ];
  for (const extraRel of ["apple-touch-icon.png"]) {
    const extraPath = join(ROOT, "public", extraRel);
    if (existsSync(extraPath)) pngFiles.push(extraPath);
  }

  for (const pngPath of pngFiles) {
    const rel = relative(ROOT, pngPath);
    try {
      const { forbiddenChunks } = inspectPng(readFileSync(pngPath));
      if (forbiddenChunks.length > 0) {
        errors.push(`Forbidden PNG metadata chunks in ${rel}: ${forbiddenChunks.join(", ")}`);
      }
    } catch (err) {
      errors.push(`Invalid PNG ${rel}: ${err.message}`);
    }
  }

  return { screenshotCount, pngCheckedCount: pngFiles.length };
}

/**
 * Validate hotspots.json bounds, layperson copy, navRegions, registry parity, and docHref anchors.
 * @param {any} release - Parsed release manifest.
 * @param {Map<string, any>} sectionByCitation - Help KB sections keyed by citation.
 * @param {string[]} errors - Mutable list of parity failure messages.
 * @returns {{ screenCount: number; hotspotCount: number; navRegionCount: number; registryKeyCount: number }} Verified counts.
 */
function checkHotspots(release, sectionByCitation, errors) {
  const spec = readJson(release.hotspotsPath);
  const screens = spec.screens ?? [];
  const screenIds = new Set(screens.map((s) => s.id));
  const expectedImageBase = `${release.screenshotsBase}/`;
  if (spec.imageBase !== expectedImageBase) {
    errors.push(`hotspots.json imageBase "${spec.imageBase}" != "${expectedImageBase}"`);
  }

  let hotspotCount = 0;
  let navRegionCount = 0;
  let registryRefCount = 0;

  for (const screen of screens) {
    const imgRel = join("public", spec.imageBase.replace(/^\/+/, ""), screen.image);
    const imgFull = join(ROOT, imgRel);
    if (!existsSync(imgFull)) {
      errors.push(`hotspots.json screen #${screen.id} image missing on disk: ${imgRel}`);
    } else if (typeof screen.sha256 === "string") {
      const actualSha = sha256(readFileSync(imgFull));
      if (actualSha !== screen.sha256) {
        errors.push(`hotspots.json screen #${screen.id} SHA-256 mismatch: disk=${actualSha}, spec=${screen.sha256}`);
      }
    }

    const occupied = [];
    for (const h of screen.hotspots ?? []) {
      hotspotCount += 1;
      for (const field of ["shortSummary", "plainEnglish", "whenToChange", "optionsExplained"]) {
        if (typeof h[field] !== "string" || !h[field].trim()) {
          errors.push(`hotspots.json ${h.id}: missing required layperson field "${field}"`);
        }
      }
      if (!validBounds(h.bounds)) {
        errors.push(`hotspots.json ${h.id}: out-of-bounds bbox ${JSON.stringify(h.bounds)}`);
      } else {
        occupied.push(h.bounds);
      }
      if (typeof h.docHref !== "string" || !h.docHref.startsWith("/docs/")) {
        errors.push(`hotspots.json ${h.id}: invalid docHref "${h.docHref}"`);
      } else {
        const citation = h.docHref.slice("/docs/".length);
        const doc = sectionByCitation.get(citation);
        if (!doc) {
          errors.push(`hotspots.json ${h.id}: broken docHref anchor "${h.docHref}" (not in help-kb)`);
        } else if (h.registryKey) {
          if (!doc.setting || doc.setting.key !== h.registryKey || doc.setting.scope !== h.scope) {
            errors.push(
              `hotspots.json ${h.id}: registryKey mismatch (expected ${h.scope}.${h.registryKey})`,
            );
          } else {
            registryRefCount += 1;
          }
        } else if (!h.description || !h.safety || doc.setting) {
          errors.push(`hotspots.json ${h.id}: operational target missing description/safety or wrongly bound to setting`);
        }
      }
    }

    for (const nav of screen.navRegions ?? []) {
      navRegionCount += 1;
      if (!screenIds.has(nav.target)) {
        errors.push(`hotspots.json screen #${screen.id} navRegion "${nav.label}": invalid targetScreen ${nav.target}`);
      }
      if (!validBounds(nav.bounds)) {
        errors.push(`hotspots.json screen #${screen.id} navRegion "${nav.label}": out-of-bounds bbox`);
      } else {
        if (occupied.some((b) => overlaps(nav.bounds, b))) {
          errors.push(
            `hotspots.json screen #${screen.id} navRegion "${nav.label}": overlaps hotspot or sibling navRegion`,
          );
        }
        occupied.push(nav.bounds);
      }
    }
  }

  // Verify src/data/atlas.ts panel references align with hotspots screens.
  const atlasSrc = readFileSync(join(ROOT, "src/data/atlas.ts"), "utf8");
  const panelMatches = [...atlasSrc.matchAll(/number:\s*(\d+)/g)].map((m) => Number(m[1]));
  for (const num of panelMatches) {
    if (!screenIds.has(num)) {
      errors.push(`src/data/atlas.ts references panel #${num} missing from hotspots.json`);
    }
  }

  if (screens.length !== release.counts.atlasScreens) {
    errors.push(`hotspots.json screens (${screens.length}) != release.json counts.atlasScreens (${release.counts.atlasScreens})`);
  }
  if (hotspotCount !== release.counts.hotspots) {
    errors.push(`hotspots.json hotspots (${hotspotCount}) != release.json counts.hotspots (${release.counts.hotspots})`);
  }
  if (navRegionCount !== release.counts.navRegions) {
    errors.push(`hotspots.json navRegions (${navRegionCount}) != release.json counts.navRegions (${release.counts.navRegions})`);
  }
  if (registryRefCount !== release.counts.settingsRegistryKeys) {
    errors.push(
      `hotspots.json registry-bound hotspots (${registryRefCount}) != release.json counts.settingsRegistryKeys (${release.counts.settingsRegistryKeys})`,
    );
  }

  return {
    screenCount: screens.length,
    hotspotCount,
    navRegionCount,
    registryKeyCount: registryRefCount,
  };
}

/**
 * Validate committed public Brand Guidelines v1.0 artifacts (PDF, tokens, and Markdown guide).
 * @param {string[]} errors - Mutable list of parity failure messages.
 * @returns {number} Count of verified brand kit artifacts.
 */
function checkBrandKit(errors) {
  const requiredFiles = [
    "public/brand/TangleClaw_Brand_Guidelines_v1.0.pdf",
    "public/brand/tokens.css",
    "public/brand/tokens.json",
    "public/visual-works-ribbon.svg",
    "docs/BRAND_GUIDELINES.md",
  ];
  let verified = 0;

  for (const rel of requiredFiles) {
    const full = join(ROOT, rel);
    if (!existsSync(full)) {
      errors.push(`Brand kit missing required file: ${rel}`);
      continue;
    }
    const stat = statSync(full);
    if (stat.size === 0) {
      errors.push(`Brand kit file is empty: ${rel}`);
      continue;
    }
    if (rel.endsWith(".pdf")) {
      const head = readFileSync(full).subarray(0, 5).toString("ascii");
      if (head !== "%PDF-") {
        errors.push(`Brand kit PDF has invalid header: ${rel}`);
      }
      if (stat.size > 4 * 1024 * 1024) {
        errors.push(`Brand kit PDF exceeds 4 MB budget (${stat.size} bytes): ${rel}`);
      }
    } else if (rel.endsWith("tokens.css")) {
      const cssText = readFileSync(full, "utf8");
      if (!cssText.includes(":root") || !cssText.includes('[data-theme="light"]')) {
        errors.push(`Brand kit ${rel} missing required dark/light theme selectors`);
      }
    } else if (rel.endsWith(".svg")) {
      const svgText = readFileSync(full, "utf8");
      if (!svgText.includes("<svg") || !svgText.includes("</svg>")) {
        errors.push(`Brand kit ${rel} is not valid SVG markup`);
      }
      if (/<image\b/i.test(svgText) || /data:image\/(?:png|jpe?g|webp|gif)/i.test(svgText)) {
        errors.push(`Brand kit ${rel} must be pure flat vector SVG (embedded raster detected)`);
      }
    } else if (rel.endsWith("tokens.json")) {
      try {
        const parsed = JSON.parse(readFileSync(full, "utf8"));
        if (!parsed?.themes?.dark || !parsed?.themes?.light) {
          errors.push(`Brand kit ${rel} missing themes.dark or themes.light`);
        }
      } catch (err) {
        errors.push(`Brand kit ${rel} invalid JSON: ${err.message}`);
      }
    }
    verified += 1;
  }

  return verified;
}

/**
 * Check whether a file is an Ecosystem case study Markdown file permitted to reference
 * sibling Visual Works ecosystem products (such as TangleArk) strictly in editorial spotlights.
 *
 * @param {string} relPath - Repo-relative POSIX-normalized path.
 * @param {string} text - Raw file contents.
 * @returns {boolean} True only for content/case-studies/*.md declaring category: Ecosystem.
 */
function isEcosystemCaseStudy(relPath, text) {
  const normalized = relPath.replace(/\\/g, "/");
  if (!normalized.startsWith("content/case-studies/") || !normalized.endsWith(".md")) {
    return false;
  }
  const fmMatch = text.match(/^---\r?\n([\s\S]+?)\r?\n---\r?\n/);
  if (!fmMatch) return false;
  try {
    const data = parseYaml(fmMatch[1]);
    return data?.category === "Ecosystem";
  } catch {
    return false;
  }
}

/**
 * Validate YAML frontmatter schema for every Markdown file under content/case-studies/.
 *
 * @param {string[]} errors - Mutable list of parity failure messages.
 * @returns {number} Count of validated case study markdown files.
 */
function checkCaseStudies(errors) {
  const dir = join(ROOT, "content", "case-studies");
  if (!existsSync(dir)) return 0;
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .sort();
  const validStatuses = new Set(["published", "scheduled", "draft"]);
  const validFormats = new Set(["case-study", "field-note", "dispatch"]);
  const validVerif = new Set([
    "ci-reproduced",
    "self-reported",
    "audited-internal",
    "operator-verified",
  ]);
  const isoDateRe = /^\d{4}-\d{2}-\d{2}$/;

  for (const file of files) {
    const rel = join("content", "case-studies", file);
    const raw = readFileSync(join(dir, file), "utf8");
    const match = raw.match(/^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]+)$/);
    if (!match) {
      errors.push(`${rel}: missing YAML frontmatter or markdown body`);
      continue;
    }
    let data;
    try {
      data = parseYaml(match[1]);
    } catch (err) {
      errors.push(`${rel}: invalid YAML frontmatter (${err.message})`);
      continue;
    }
    for (const req of [
      "title",
      "subtitle",
      "summary",
      "publishedAt",
      "status",
      "format",
      "category",
      "verificationStatus",
      "verificationNote",
      "author",
    ]) {
      if (typeof data?.[req] !== "string" || !data[req].trim()) {
        errors.push(`${rel}: missing required frontmatter field "${req}"`);
      }
    }
    if (typeof data?.publishedAt === "string" && !isoDateRe.test(data.publishedAt.trim())) {
      errors.push(`${rel}: publishedAt "${data.publishedAt}" must be YYYY-MM-DD`);
    }
    if (data?.status && !validStatuses.has(data.status)) {
      errors.push(`${rel}: invalid status "${data.status}"`);
    }
    if (data?.format && !validFormats.has(data.format)) {
      errors.push(`${rel}: invalid format "${data.format}"`);
    }
    if (data?.verificationStatus && !validVerif.has(data.verificationStatus)) {
      errors.push(`${rel}: invalid verificationStatus "${data.verificationStatus}"`);
    }
    if (typeof data?.summary === "string" && data.summary.trim().length > 165) {
      errors.push(`${rel}: summary exceeds 165 chars (${data.summary.trim().length})`);
    }
    if (!Array.isArray(data?.tags) || data.tags.length < 2) {
      errors.push(`${rel}: tags must contain at least 2 entries`);
    }
    if (!Array.isArray(data?.metrics) || data.metrics.length < 2) {
      errors.push(`${rel}: metrics must contain at least 2 entries`);
    }
  }
  return files.length;
}

/**
 * Scan committed text files in public/, src/data/, content/, and docs/ for privacy or retired-label leaks.
 * @param {string[]} errors - Mutable list of parity failure messages.
 * @returns {number} Number of text files scanned.
 */
function checkPrivacyLeaks(errors) {
  const dirs = [
    join(ROOT, "public"),
    join(ROOT, "src", "data"),
    join(ROOT, "content"),
    join(ROOT, "docs"),
  ];
  let scanned = 0;
  for (const dir of dirs) {
    for (const filePath of walkFiles(dir)) {
      const ext = extname(filePath).toLowerCase();
      if (!TEXT_EXTENSIONS.has(ext)) continue;
      if (statSync(filePath).size > 5 * 1024 * 1024) continue;
      scanned += 1;
      const rel = relative(ROOT, filePath);
      const text = readFileSync(filePath, "utf8");
      const allowEcosystemRef = isEcosystemCaseStudy(rel, text);
      for (const { name, regex } of PRIVACY_PATTERNS) {
        if (allowEcosystemRef && name === "Unrelated TangleArk reference") {
          continue;
        }
        const match = text.match(regex);
        if (match) {
          errors.push(`Privacy/terminology leak (${name}) in ${rel}: matched "${match[0]}"`);
        }
      }
    }
  }
  return scanned;
}

/**
 * Main entrypoint for the parity gate CLI.
 */
function main() {
  const errors = [];
  const release = checkReleaseManifest(errors);
  if (!release) {
    for (const err of errors) console.error(`ERROR: ${err}`);
    process.exit(1);
  }

  const kb = checkHelpKb(release, errors);
  const media = checkScreenshotsAndPngs(release, errors);
  const hs = checkHotspots(release, kb.sectionByCitation, errors);
  const brandCount = checkBrandKit(errors);
  const caseStudyCount = checkCaseStudies(errors);
  const privacyScanned = checkPrivacyLeaks(errors);

  if (errors.length > 0) {
    console.error(`\nParity check FAILED with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `Parity check PASSED (${release.tag} @ ${release.commit}): ` +
      `${kb.pageCount} help pages, ${media.screenshotCount} manifest screenshots (${media.pngCheckedCount} PNGs metadata-clean), ` +
      `${hs.screenCount} atlas screens, ${hs.hotspotCount} hotspots, ${hs.navRegionCount} navRegions, ` +
      `${hs.registryKeyCount} registry keys, ${brandCount} brand kit artifacts, ${caseStudyCount} case studies, ${privacyScanned} files privacy-clean.`,
  );
}

main();
