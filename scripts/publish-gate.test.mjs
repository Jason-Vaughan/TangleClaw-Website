import assert from "node:assert/strict";
import { describe, it } from "node:test";

/**
 * Pure mirror of Pacific Time visibility logic in src/lib/publish-gate.ts
 * verified directly under node:test without requiring a TypeScript transpiler.
 */
function getTodayPT(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * Mirror of resolvePostVisibility() in src/lib/publish-gate.ts.
 *
 * @param {"published"|"scheduled"|"draft"} status - Post status.
 * @param {string} publishedAt - YYYY-MM-DD Pacific date.
 * @param {{ includePreview: boolean; todayPT: string }} opts - Runtime flags.
 * @returns {"live"|"scheduled-preview"|"draft-preview"|"hidden"} Visibility state.
 */
function resolvePostVisibility(status, publishedAt, { includePreview, todayPT }) {
  if ((status === "published" || status === "scheduled") && publishedAt <= todayPT) {
    return "live";
  }
  if (!includePreview) return "hidden";
  if (status === "draft") return "draft-preview";
  return "scheduled-preview";
}

describe("Pacific Time publish-gate visibility matrix", () => {
  it("formats America/Los_Angeles dates cleanly across UTC midnight boundaries", () => {
    // 2027-01-05 03:30 UTC is still 2027-01-04 19:30 PST in Los Angeles.
    const lateEveningPST = new Date("2027-01-05T03:30:00Z");
    assert.equal(getTodayPT(lateEveningPST), "2027-01-04");

    // 2027-01-05 14:00 UTC is 2027-01-05 06:00 PST in Los Angeles.
    const tuesdayLaunchPST = new Date("2027-01-05T14:00:00Z");
    assert.equal(getTodayPT(tuesdayLaunchPST), "2027-01-05");
  });

  it("hides future scheduled posts on Production and auto-promotes on launch Tuesday", () => {
    assert.equal(
      resolvePostVisibility("scheduled", "2027-01-05", {
        includePreview: false,
        todayPT: "2026-12-30",
      }),
      "hidden",
    );
    assert.equal(
      resolvePostVisibility("scheduled", "2027-01-05", {
        includePreview: false,
        todayPT: "2027-01-04",
      }),
      "hidden",
    );
    assert.equal(
      resolvePostVisibility("scheduled", "2027-01-05", {
        includePreview: false,
        todayPT: "2027-01-05",
      }),
      "live",
    );
  });

  it("never publishes draft placeholders on Production even after target date", () => {
    assert.equal(
      resolvePostVisibility("draft", "2027-01-05", {
        includePreview: false,
        todayPT: "2027-02-01",
      }),
      "hidden",
    );
  });

  it("shows scheduled and draft posts with preview ribbons on Stage", () => {
    assert.equal(
      resolvePostVisibility("scheduled", "2027-01-05", {
        includePreview: true,
        todayPT: "2026-12-30",
      }),
      "scheduled-preview",
    );
    assert.equal(
      resolvePostVisibility("draft", "2027-01-12", {
        includePreview: true,
        todayPT: "2026-12-30",
      }),
      "draft-preview",
    );
  });
});
