/**
 * Pure, browser-safe parser utilities for the Story-First + Technical Receipts Appendix
 * layout on `/case-studies/[slug]`.
 *
 * Supported Markdown markers:
 * - `<!-- appendix -->` — splits human narrative prose from deep technical appendix prose
 * - `<!-- visual:pipeline -->` — inserts the plain-English 3-step pipeline diagram inline
 * - `<!-- visual:headline-chart -->` — inserts the post's primary headline chart inline
 * - `<!-- visual:chart:<id> -->` — inserts a specific chart by `chart.id` inline
 */

export type StoryBlock =
  | { type: "markdown"; content: string }
  | { type: "visual"; slot: "pipeline" | "headline-chart" | "chart"; chartId?: string };

export interface StoryTocHeading {
  id: string;
  text: string;
  isAppendix?: boolean;
}

export interface AppendixSection {
  id: string;
  title: string;
  content: string;
}

const APPENDIX_SPLIT_RE = /^\s*<!--\s*appendix\s*-->\s*$/im;
const VISUAL_MARKER_RE = /<!--\s*visual:(pipeline|headline-chart|chart:([a-z0-9-]+))\s*-->/gi;

/**
 * Convert a Markdown heading into a deterministic anchor ID.
 *
 * @param {string} raw - Plain heading text.
 * @returns {string} URL-safe lowercase slug.
 */
export function slugifyHeading(raw: string): string {
  return raw
    .replace(/[`*_~[\]()]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Split raw article Markdown into the top human-readable story and an optional
 * bottom technical appendix separated by `<!-- appendix -->`.
 *
 * @param {string} markdown - Full article markdown body.
 * @returns {{ story: string; appendix: string | null }} Split story and appendix markdown.
 */
export function splitStoryAndAppendix(markdown: string): {
  story: string;
  appendix: string | null;
} {
  const match = markdown.match(APPENDIX_SPLIT_RE);
  if (!match || match.index === undefined) {
    return { story: markdown.trim(), appendix: null };
  }
  const story = markdown.slice(0, match.index).trim();
  const appendix = markdown.slice(match.index + match[0].length).trim();
  return {
    story,
    appendix: appendix.length > 0 ? appendix : null,
  };
}

/**
 * Parse Story Markdown into ordered text and inline visual slot blocks.
 * Gracefully returns a single markdown block when no visual markers are present.
 *
 * @param {string} storyMarkdown - Narrative story markdown.
 * @returns {StoryBlock[]} Ordered list of markdown and visual blocks.
 */
export function parseStoryBlocks(storyMarkdown: string): StoryBlock[] {
  const blocks: StoryBlock[] = [];
  let cursor = 0;

  for (const match of storyMarkdown.matchAll(VISUAL_MARKER_RE)) {
    const idx = match.index ?? 0;
    const before = storyMarkdown.slice(cursor, idx).trim();
    if (before) {
      blocks.push({ type: "markdown", content: before });
    }

    const token = match[1].toLowerCase();
    if (token === "pipeline") {
      blocks.push({ type: "visual", slot: "pipeline" });
    } else if (token === "headline-chart") {
      blocks.push({ type: "visual", slot: "headline-chart" });
    } else if (match[2]) {
      blocks.push({ type: "visual", slot: "chart", chartId: match[2].toLowerCase() });
    }

    cursor = idx + match[0].length;
  }

  const tail = storyMarkdown.slice(cursor).trim();
  if (tail) {
    blocks.push({ type: "markdown", content: tail });
  }

  return blocks;
}

/**
 * Extract top-level `## ` headings from the Story section and optionally append
 * the single unified `#appendix` TOC entry ("Technical Appendix (Show the Receipts)").
 *
 * @param {string} storyMarkdown - Narrative story markdown (excluding appendix).
 * @param {boolean} hasAppendix - Whether the article includes a Technical Appendix band.
 * @returns {StoryTocHeading[]} Ordered TOC entries for the sticky rail and mobile summary.
 */
export function extractStoryHeadings(
  storyMarkdown: string,
  hasAppendix: boolean,
): StoryTocHeading[] {
  const headings: StoryTocHeading[] = [];
  for (const line of storyMarkdown.split(/\r?\n/)) {
    const m = line.match(/^##\s+(.+)$/);
    if (!m) continue;
    const clean = m[1].replace(/[`*_]/g, "").trim();
    const id = slugifyHeading(clean);
    if (id) headings.push({ id, text: clean });
  }
  if (hasAppendix) {
    headings.push({
      id: "appendix",
      text: "Show the Receipts (Appendix)",
      isAppendix: true,
    });
  }
  return headings;
}

/**
 * Split appendix Markdown into clean collapsible `<details>` sections so heavy audit
 * tables stay 100% present in the HTML DOM while preserving visual calm.
 * Handles both direct `## ` sections and a single `## Technical Appendix...` wrapper
 * containing `### ` subsections (A., B., C., etc.).
 *
 * @param {string | null} appendixMarkdown - Appendix markdown below `<!-- appendix -->`.
 * @returns {{ intro: string | null; sections: AppendixSection[] }} Optional intro prose and titled sections.
 */
export function parseAppendixSections(appendixMarkdown: string | null): {
  intro: string | null;
  sections: AppendixSection[];
} {
  if (!appendixMarkdown) return { intro: null, sections: [] };

  let working = appendixMarkdown.trim();
  const h2Count = (working.match(/^##\s+/gm) ?? []).length;
  const h3Count = (working.match(/^###\s+/gm) ?? []).length;
  let splitRe = /(?=^##\s+)/m;
  let headingRe = /^##\s+(.+?)(?:\r?\n([\s\S]*))?$/;

  // If the appendix opens with a single wrapper `## Technical Appendix...` and uses `### ` subsections,
  // strip the redundant wrapper heading (already rendered by #appendix <h2>) and split on `### `.
  if (h2Count <= 1 && h3Count >= 2) {
    working = working.replace(/^##\s+[^\r\n]+\r?\n?/, "").trim();
    splitRe = /(?=^###\s+)/m;
    headingRe = /^###\s+(.+?)(?:\r?\n([\s\S]*))?$/;
  }

  const parts = working.split(splitRe);
  let intro: string | null = null;
  const sections: AppendixSection[] = [];

  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part) continue;
    const match = part.match(headingRe);
    if (!match) {
      intro = intro ? `${intro}\n\n${part}` : part;
      continue;
    }
    const title = match[1].replace(/[`*_]/g, "").trim();
    const content = (match[2] ?? "").replace(/\n---\s*$/, "").trim();
    sections.push({
      id: slugifyHeading(title) || `appendix-section-${sections.length + 1}`,
      title,
      content,
    });
  }

  return { intro, sections };
}
