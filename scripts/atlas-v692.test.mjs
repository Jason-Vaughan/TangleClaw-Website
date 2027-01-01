#!/usr/bin/env node
/**
 * Unit tests verifying TangleClaw v6.9.2 Settings Atlas & FleetTour bindings (Issue #22).
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import test from "node:test";

const ROOT = resolve(import.meta.dirname, "..");

/**
 * Load a JSON file relative to the repo root.
 * @param {string} relPath - Repo-relative file path.
 * @returns {any} Parsed JSON value.
 */
function readJson(relPath) {
  return JSON.parse(readFileSync(join(ROOT, relPath), "utf8"));
}

test("Panel 17 binds mayMergePrs with non-overlapping bounds and updated release counts", () => {
  const release = readJson("src/data/release.json");
  const hotspots = readJson(release.hotspotsPath);
  const atlasSrc = readFileSync(join(ROOT, "src/data/atlas.ts"), "utf8");

  assert.equal(release.counts.hotspots, 220);
  assert.equal(release.counts.settingsRegistryKeys, 60);
  assert.match(atlasSrc, /keys:\s*\["fleetCoordinator",\s*"decisionAuthorityPolicy",\s*"mayMergePrs"\]/);

  const screen17 = hotspots.screens.find((s) => s.id === 17);
  assert.ok(screen17, "Screen 17 must exist in hotspots.json");

  const mergeSpot = screen17.hotspots.find((h) => h.registryKey === "mayMergePrs");
  assert.ok(mergeSpot, "Screen 17 must contain a mayMergePrs registry-bound hotspot");
  assert.equal(mergeSpot.scope, "project");
  assert.equal(mergeSpot.docHref, "/docs/settings-registry-project#may-merge-prs-maymergeprs");

  // Verify May merge PRs sits cleanly between Fleet Settings and Coordinator sibling authority.
  const siblingSpot = screen17.hotspots.find((h) => h.id === "17-3");
  const coordSpot = screen17.hotspots.find((h) => h.id === "17-4");
  assert.ok(siblingSpot && coordSpot, "Sibling authority and Fleet Coordinator hotspots must exist");
  assert.ok(
    mergeSpot.bounds.y + mergeSpot.bounds.h < siblingSpot.bounds.y,
    "May merge PRs must sit cleanly above Coordinator sibling authority without overlap",
  );
  assert.ok(
    siblingSpot.bounds.y + siblingSpot.bounds.h < coordSpot.bounds.y,
    "Coordinator sibling authority must sit cleanly above Fleet Coordinator without overlap",
  );
});

test("FleetTour destinations reflect v6.9.2 True Raw CLI label", () => {
  const tourSrc = readFileSync(join(ROOT, "src/app/components/FleetTour.tsx"), "utf8");
  assert.match(tourSrc, /True Raw CLI · Platform Settings/);
  assert.doesNotMatch(tourSrc, /Under the Hood · Platform Settings/);
});
