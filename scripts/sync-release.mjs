#!/usr/bin/env node
/**
 * Deterministic TangleClaw release parity sync helper.
 *
 * Usage:
 *   npm run sync:release -- --version X.Y.Z [--commit <sha>] [--kb-dir <path>] [--screenshots-dir <path>] [--dry-run]
 *
 * Updates src/data/release.json, optionally syncs exported public Help KB into src/data/help-kb/
 * and versioned screenshots into public/screenshots/vX.Y.Z/, then executes scripts/check-parity.mjs.
 */

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const RELEASE_PATH = join(ROOT, "src/data/release.json");
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const SCREENSHOT_IMPORT_FILES = [
  "src/data/atlas.ts",
  "src/data/hotspots.ts",
  "src/data/atlas-links.ts",
  "src/app/components/Captures.tsx",
  "src/app/components/FleetTour.tsx",
];

/**
 * Parse CLI flags for sync-release.
 * @param {string[]} argv - Process arguments after script name.
 * @returns {{ version?: string; commit?: string; kbDir?: string; screenshotsDir?: string; dryRun: boolean; help: boolean }} Parsed options.
 */
function parseArgs(argv) {
  const opts = { dryRun: false, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      opts.dryRun = true;
    } else if (arg === "-h" || arg === "--help") {
      opts.help = true;
    } else if (arg === "--version" && argv[i + 1]) {
      opts.version = argv[++i].replace(/^v/, "");
    } else if (arg === "--commit" && argv[i + 1]) {
      opts.commit = argv[++i];
    } else if (arg === "--kb-dir" && argv[i + 1]) {
      opts.kbDir = resolve(argv[++i]);
    } else if (arg === "--screenshots-dir" && argv[i + 1]) {
      opts.screenshotsDir = resolve(argv[++i]);
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg}`);
    }
  }
  return opts;
}

/**
 * Compute authoritative release counts from Help KB and screenshot/hotspot files.
 * @param {string} kbDirAbs - Absolute path to Help KB directory.
 * @param {string} screenshotsDirAbs - Absolute path to versioned screenshots directory.
 * @returns {{ screenshots: number; atlasScreens: number; hotspots: number; navRegions: number; helpPages: number; settingsRegistryKeys: number }} Computed counts.
 */
function computeCounts(kbDirAbs, screenshotsDirAbs) {
  const index = JSON.parse(readFileSync(join(kbDirAbs, "search-index.json"), "utf8"));
  const helpPages = new Set((index.sections ?? []).map((s) => s.pageId)).size;

  const rootManifest = JSON.parse(readFileSync(join(screenshotsDirAbs, "manifest.json"), "utf8"));
  const atlasManifest = JSON.parse(
    readFileSync(join(screenshotsDirAbs, "settings-atlas", "manifest.json"), "utf8"),
  );
  const hotspotsSpec = JSON.parse(
    readFileSync(join(screenshotsDirAbs, "settings-atlas", "hotspots.json"), "utf8"),
  );

  let hotspots = 0;
  let navRegions = 0;
  let settingsRegistryKeys = 0;
  for (const screen of hotspotsSpec.screens ?? []) {
    for (const h of screen.hotspots ?? []) {
      hotspots += 1;
      if (h.registryKey) settingsRegistryKeys += 1;
    }
    navRegions += (screen.navRegions ?? []).length;
  }

  return {
    screenshots: rootManifest.length + atlasManifest.length,
    atlasScreens: (hotspotsSpec.screens ?? []).length,
    hotspots,
    navRegions,
    helpPages,
    settingsRegistryKeys,
  };
}

/**
 * Validate required files exist in a source Help KB export directory.
 * @param {string} kbDirAbs - Absolute path to exported Help KB directory.
 */
function validateKbSource(kbDirAbs) {
  for (const req of ["bundle.json", "manifest.json", "search-index.json", "settings-registry.json", "pages"]) {
    const p = join(kbDirAbs, req);
    if (!existsSync(p)) {
      throw new Error(`--kb-dir missing required entry: ${p}`);
    }
  }
}

/**
 * Validate required files exist in a source screenshots directory.
 * @param {string} screenshotsDirAbs - Absolute path to exported screenshots directory.
 */
function validateScreenshotsSource(screenshotsDirAbs) {
  for (const req of ["manifest.json", "settings-atlas/manifest.json", "settings-atlas/hotspots.json"]) {
    const p = join(screenshotsDirAbs, req);
    if (!existsSync(p)) {
      throw new Error(`--screenshots-dir missing required entry: ${p}`);
    }
  }
}

/**
 * Update static JSON imports in source files when switching screenshot directories to a new path.
 * @param {string} oldBase - Previous screenshots base path (e.g. /screenshots/v6.9.0).
 * @param {string} newBase - New screenshots base path (e.g. /screenshots/v6.9.1).
 * @param {boolean} dryRun - When true, report planned updates without writing files.
 */
function updateScreenshotImports(oldBase, newBase, dryRun) {
  if (oldBase === newBase) return;
  const fromSeg = `${oldBase.replace(/\/+$/, "")}/`;
  const toSeg = `${newBase.replace(/\/+$/, "")}/`;
  for (const rel of SCREENSHOT_IMPORT_FILES) {
    const full = join(ROOT, rel);
    const before = readFileSync(full, "utf8");
    if (!before.includes(fromSeg)) continue;
    const after = before.replaceAll(fromSeg, toSeg);
    if (dryRun) {
      console.log(`[dry-run] Would update screenshot import path in ${rel}: ${fromSeg} -> ${toSeg}`);
    } else {
      writeFileSync(full, after, "utf8");
      console.log(`Updated screenshot import path in ${rel}: ${fromSeg} -> ${toSeg}`);
    }
  }
}

/**
 * Execute scripts/check-parity.mjs and propagate failures.
 */
function runParityCheck() {
  const res = spawnSync(process.execPath, [join(ROOT, "scripts/check-parity.mjs")], {
    cwd: ROOT,
    stdio: "inherit",
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

/**
 * Main CLI entrypoint for release parity syncing.
 */
function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(
      "Usage: npm run sync:release -- --version X.Y.Z [--commit <sha>] [--kb-dir <path>] [--screenshots-dir <path>] [--dry-run]",
    );
    return;
  }

  const current = JSON.parse(readFileSync(RELEASE_PATH, "utf8"));
  const version = opts.version ?? (opts.dryRun ? current.version : null);
  if (!version || !SEMVER_RE.test(version)) {
    console.error("ERROR: --version X.Y.Z is required (valid semver, e.g. 6.9.1).");
    process.exit(1);
  }

  const tag = `v${version}`;
  const commit = opts.commit ?? current.commit;
  if (!/^[0-9a-f]{7,40}$/i.test(commit)) {
    console.error(`ERROR: invalid --commit SHA "${commit}"`);
    process.exit(1);
  }

  if (opts.kbDir) validateKbSource(opts.kbDir);
  if (opts.screenshotsDir) validateScreenshotsSource(opts.screenshotsDir);

  const nextScreenshotsBase = opts.screenshotsDir ? `/screenshots/${tag}` : current.screenshotsBase;
  const nextHotspotsPath = `public${nextScreenshotsBase}/settings-atlas/hotspots.json`;
  const kbSourceForCounts = opts.kbDir ?? join(ROOT, current.helpKbDir);
  const screenshotsSourceForCounts =
    opts.screenshotsDir ?? join(ROOT, "public", nextScreenshotsBase.replace(/^\/+/, ""));

  const nextRelease = {
    ...current,
    version,
    tag,
    commit,
    releaseUrl: `https://github.com/Jason-Vaughan/TangleClaw/releases/tag/${tag}`,
    screenshotsBase: nextScreenshotsBase,
    hotspotsPath: nextHotspotsPath,
    counts: computeCounts(kbSourceForCounts, screenshotsSourceForCounts),
  };

  if (opts.dryRun) {
    console.log("[dry-run] Planned src/data/release.json:");
    console.log(JSON.stringify(nextRelease, null, 2));
    if (opts.kbDir) {
      console.log(`[dry-run] Would sync Help KB from ${opts.kbDir} -> ${current.helpKbDir}`);
    }
    if (opts.screenshotsDir) {
      console.log(`[dry-run] Would sync screenshots from ${opts.screenshotsDir} -> public${nextScreenshotsBase}`);
      updateScreenshotImports(current.screenshotsBase, nextScreenshotsBase, true);
    }
    console.log("[dry-run] Running parity check against current working tree...");
    runParityCheck();
    return;
  }

  if (opts.kbDir) {
    const destKb = join(ROOT, current.helpKbDir);
    rmSync(destKb, { recursive: true, force: true });
    mkdirSync(destKb, { recursive: true });
    cpSync(opts.kbDir, destKb, { recursive: true });
    console.log(`Synced Help KB -> ${current.helpKbDir}`);
  }

  if (opts.screenshotsDir) {
    const destShots = join(ROOT, "public", nextScreenshotsBase.replace(/^\/+/, ""));
    rmSync(destShots, { recursive: true, force: true });
    mkdirSync(destShots, { recursive: true });
    cpSync(opts.screenshotsDir, destShots, { recursive: true });
    console.log(`Synced screenshots -> public${nextScreenshotsBase}`);
    updateScreenshotImports(current.screenshotsBase, nextScreenshotsBase, false);
  }

  writeFileSync(RELEASE_PATH, `${JSON.stringify(nextRelease, null, 2)}\n`, "utf8");
  console.log(`Updated src/data/release.json -> ${tag} @ ${commit}`);

  runParityCheck();
}

main();
