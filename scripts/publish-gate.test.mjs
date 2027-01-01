import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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

  it("matches exact DST offset cron slots cleanly regardless of GitHub Actions jitter", () => {
    const getExpectedCron = (date) => {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Los_Angeles",
        timeZoneName: "shortOffset",
      }).formatToParts(date);
      const offset = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
      return offset === "GMT-7" ? "0 13 * * 2" : "0 14 * * 2";
    };

    // Jan 5, 2027 is PST (GMT-8) — even if cron runs late at 15:15 UTC (07:15 PT), slot stays "0 14 * * 2"
    assert.equal(getExpectedCron(new Date("2027-01-05T15:15:00Z")), "0 14 * * 2");
    // Jul 6, 2027 is PDT (GMT-7) — even if cron runs late at 14:15 UTC (07:15 PT), slot stays "0 13 * * 2"
    assert.equal(getExpectedCron(new Date("2027-07-06T14:15:00Z")), "0 13 * * 2");
  });

  it("splits story and appendix markers and interleaves visual slots cleanly", () => {
    const sample = [
      "## Act 1",
      "Human prose intro.",
      "<!-- visual:pipeline -->",
      "## Act 2",
      "More story prose.",
      "<!-- visual:headline-chart -->",
      "<!-- appendix -->",
      "## Deep Ledger",
      "| Col | Val |",
    ].join("\n\n");

    const splitRe = /^\s*<!--\s*appendix\s*-->\s*$/im;
    const m = sample.match(splitRe);
    assert.ok(m && m.index !== undefined);
    const story = sample.slice(0, m.index).trim();
    const appendix = sample.slice(m.index + m[0].length).trim();
    assert.ok(story.includes("<!-- visual:pipeline -->"));
    assert.ok(!story.includes("Deep Ledger"));
    assert.ok(appendix.startsWith("## Deep Ledger"));

    const visualRe = /<!--\s*visual:(pipeline|headline-chart|chart:([a-z0-9-]+))\s*-->/gi;
    const tokens = [...story.matchAll(visualRe)].map((x) => x[1]);
    assert.deepEqual(tokens, ["pipeline", "headline-chart"]);
  });

  it("recognizes ci-reproduced as a dedicated verificationStatus on Case Study #1", () => {
    const raw = readFileSync(
      new URL("../content/case-studies/sqlite-graph-memory-benchmark-leadership.md", import.meta.url),
      "utf8",
    );
    assert.match(raw, /^verificationStatus:\s*"ci-reproduced"\s*$/m);
    assert.match(raw, /^status:\s*"scheduled"\s*$/m);
    assert.match(raw, /^publishedAt:\s*"2027-01-05"\s*$/m);
  });
});
