import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import release from "./release.json";
import {
  getTodayPT,
  isPreviewQueueEnabled,
  resolvePostVisibility,
  type PublishStatus,
} from "@/lib/publish-gate";

import {
  formatPtDate,
  type ContentFormat,
  type VerificationStatus,
} from "@/lib/case-study-format";

export { formatPtDate, type ContentFormat, type VerificationStatus };

export interface CaseStudyMetric {
  label: string;
  value: string;
  qualifier?: string;
  tone?: "accent" | "gold" | "neutral";
}

export interface ProofLink {
  label: string;
  url: string;
  kind: "pr" | "issue" | "leaderboard" | "repo" | "policy" | "demo";
}

export interface CaseStudyChartSeries {
  label: string;
  value: number;
  secondaryValue?: number;
  highlight?: boolean;
  badge?: string;
}

export interface CaseStudyChartSpec {
  id: string;
  title: string;
  subtitle?: string;
  type: "horizontal-bar" | "grouped-bar" | "abstain-matrix";
  unit?: "ratio" | "percent" | "count";
  primaryLabel?: string;
  secondaryLabel?: string;
  footnote?: string;
  series: CaseStudyChartSeries[];
}

export interface CaseStudyFrontmatter {
  title: string;
  subtitle: string;
  summary: string;
  publishedAt: string;
  updatedAt?: string;
  status: PublishStatus;
  format: ContentFormat;
  category: string;
  verificationStatus: VerificationStatus;
  verificationNote: string;
  author: string;
  fleetRoles?: string[];
  tangleclawVersion: string;
  projectUrl?: string;
  tags: string[];
  metrics: CaseStudyMetric[];
  proofLinks?: ProofLink[];
  caveats?: string[];
  charts?: CaseStudyChartSpec[];
  chartsFile?: string;
  featured?: boolean;
  readTime: string;
  seoKeywords?: string[];
  ogMetrics?: CaseStudyMetric[];
}

export interface CaseStudyPost extends CaseStudyFrontmatter {
  slug: string;
  body: string;
  visibility: "live" | "scheduled-preview" | "draft-preview";
}

const VALID_STATUSES = new Set<PublishStatus>(["published", "scheduled", "draft"]);
const VALID_FORMATS = new Set<ContentFormat>(["case-study", "field-note", "dispatch"]);
const VALID_VERIFICATIONS = new Set<VerificationStatus>([
  "ci-reproduced",
  "self-reported",
  "audited-internal",
  "operator-verified",
]);
const VALID_PROOF_KINDS = new Set(["pr", "issue", "leaderboard", "repo", "policy", "demo"]);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const CASE_STUDIES_DIR = "content/case-studies";

/**
 * Validate and normalize a parsed chart array from frontmatter or external JSON.
 *
 * @param {unknown} raw - Raw chart array.
 * @param {string} sourceName - Source file name for error context.
 * @returns {CaseStudyChartSpec[]} Validated chart specifications.
 */
function validateCharts(raw: unknown, sourceName: string): CaseStudyChartSpec[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) {
    throw new Error(`Invalid charts field in ${sourceName}: expected array`);
  }
  return raw.map((item, idx) => {
    const c = item as Record<string, unknown>;
    if (
      !c ||
      typeof c.id !== "string" ||
      typeof c.title !== "string" ||
      !["horizontal-bar", "grouped-bar", "abstain-matrix"].includes(String(c.type)) ||
      !Array.isArray(c.series) ||
      c.series.length === 0
    ) {
      throw new Error(`Invalid chart spec #${idx} in ${sourceName}`);
    }
    const series = (c.series as Array<Record<string, unknown>>).map((s, sIdx) => {
      if (typeof s.label !== "string" || typeof s.value !== "number" || !Number.isFinite(s.value)) {
        throw new Error(`Invalid chart series #${sIdx} in chart "${c.id}" (${sourceName})`);
      }
      return {
        label: s.label,
        value: s.value,
        ...(typeof s.secondaryValue === "number" ? { secondaryValue: s.secondaryValue } : {}),
        ...(typeof s.highlight === "boolean" ? { highlight: s.highlight } : {}),
        ...(typeof s.badge === "string" ? { badge: s.badge } : {}),
      };
    });
    return {
      id: c.id,
      title: c.title,
      ...(typeof c.subtitle === "string" ? { subtitle: c.subtitle } : {}),
      type: c.type as CaseStudyChartSpec["type"],
      ...(typeof c.unit === "string" ? { unit: c.unit as CaseStudyChartSpec["unit"] } : {}),
      ...(typeof c.primaryLabel === "string" ? { primaryLabel: c.primaryLabel } : {}),
      ...(typeof c.secondaryLabel === "string" ? { secondaryLabel: c.secondaryLabel } : {}),
      ...(typeof c.footnote === "string" ? { footnote: c.footnote } : {}),
      series,
    };
  });
}

/**
 * Load and strictly validate every Markdown file under `content/case-studies/*.md`.
 * Fails closed at build time if required frontmatter fields or schemas are malformed.
 *
 * @returns {Array<Omit<CaseStudyPost, "visibility">>} Sorted raw case study entries.
 */
export function loadAllCaseStudies(): Array<Omit<CaseStudyPost, "visibility">> {
  if (!existsSync(CASE_STUDIES_DIR)) return [];
  const files = readdirSync(CASE_STUDIES_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort();

  return files.map((file) => {
    const slug = file.slice(0, -3);
    const fullPath = join(CASE_STUDIES_DIR, file);
    const raw = readFileSync(fullPath, "utf8");
    const match = raw.match(/^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]+)$/);
    if (!match) {
      throw new Error(`Missing YAML frontmatter in ${fullPath}`);
    }
    const data = parse(match[1]) as Record<string, unknown>;
    const body = match[2].trim();
    if (!body) {
      throw new Error(`Empty markdown body in ${fullPath}`);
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
      if (typeof data?.[req] !== "string" || !(data[req] as string).trim()) {
        throw new Error(`Missing required string field "${req}" in ${fullPath}`);
      }
    }

    const publishedAt = String(data.publishedAt).trim();
    if (!ISO_DATE_RE.test(publishedAt)) {
      throw new Error(`Invalid publishedAt "${publishedAt}" in ${fullPath} (expected YYYY-MM-DD)`);
    }
    if (data.updatedAt !== undefined) {
      if (typeof data.updatedAt !== "string" || !ISO_DATE_RE.test(data.updatedAt.trim())) {
        throw new Error(`Invalid updatedAt in ${fullPath} (expected YYYY-MM-DD)`);
      }
    }

    const status = String(data.status) as PublishStatus;
    if (!VALID_STATUSES.has(status)) {
      throw new Error(`Invalid status "${status}" in ${fullPath}`);
    }
    const format = String(data.format) as ContentFormat;
    if (!VALID_FORMATS.has(format)) {
      throw new Error(`Invalid format "${format}" in ${fullPath}`);
    }
    const verificationStatus = String(data.verificationStatus) as VerificationStatus;
    if (!VALID_VERIFICATIONS.has(verificationStatus)) {
      throw new Error(`Invalid verificationStatus "${verificationStatus}" in ${fullPath}`);
    }

    const summary = String(data.summary).trim();
    if (summary.length > 165) {
      throw new Error(
        `Summary exceeds 165 chars (${summary.length}) in ${fullPath} — tighten for SERP/OG`,
      );
    }

    if (!Array.isArray(data.tags) || data.tags.length < 2 || !data.tags.every((t) => typeof t === "string")) {
      throw new Error(`tags must be an array of at least 2 strings in ${fullPath}`);
    }
    if (!Array.isArray(data.metrics) || data.metrics.length < 2) {
      throw new Error(`metrics must be an array of at least 2 items in ${fullPath}`);
    }

    const metrics: CaseStudyMetric[] = (data.metrics as Array<Record<string, unknown>>).map((m, i) => {
      if (typeof m?.label !== "string" || typeof m?.value !== "string") {
        throw new Error(`Invalid metric #${i} in ${fullPath}`);
      }
      return {
        label: m.label,
        value: m.value,
        ...(typeof m.qualifier === "string" ? { qualifier: m.qualifier } : {}),
        ...(m.tone === "accent" || m.tone === "gold" || m.tone === "neutral" ? { tone: m.tone } : {}),
      };
    });

    const proofLinks: ProofLink[] = Array.isArray(data.proofLinks)
      ? (data.proofLinks as Array<Record<string, unknown>>).map((p, i) => {
          if (
            typeof p?.label !== "string" ||
            typeof p?.url !== "string" ||
            !p.url.startsWith("https://") ||
            !VALID_PROOF_KINDS.has(String(p.kind))
          ) {
            throw new Error(`Invalid proofLink #${i} in ${fullPath}`);
          }
          return {
            label: p.label,
            url: p.url,
            kind: p.kind as ProofLink["kind"],
          };
        })
      : [];

    let charts = validateCharts(data.charts, fullPath);
    if (typeof data.chartsFile === "string" && data.chartsFile.trim()) {
      const chartJsonPath = data.chartsFile.trim();
      if (!existsSync(chartJsonPath)) {
        throw new Error(`Missing chartsFile "${chartJsonPath}" referenced by ${fullPath}`);
      }
      const parsedCharts = JSON.parse(readFileSync(chartJsonPath, "utf8"));
      charts = [...charts, ...validateCharts(parsedCharts, chartJsonPath)];
    }

    const wordCount = body.split(/\s+/).filter(Boolean).length;
    const readTime =
      typeof data.readTime === "string" && data.readTime.trim()
        ? data.readTime.trim()
        : `${Math.max(1, Math.ceil(wordCount / 200))} min read`;

    return {
      slug,
      body,
      title: String(data.title).trim(),
      subtitle: String(data.subtitle).trim(),
      summary,
      publishedAt,
      ...(typeof data.updatedAt === "string" ? { updatedAt: data.updatedAt.trim() } : {}),
      status,
      format,
      category: String(data.category).trim(),
      verificationStatus,
      verificationNote: String(data.verificationNote).trim(),
      author: String(data.author).trim(),
      ...(Array.isArray(data.fleetRoles) ? { fleetRoles: data.fleetRoles.map(String) } : {}),
      tangleclawVersion:
        typeof data.tangleclawVersion === "string" && data.tangleclawVersion.trim()
          ? data.tangleclawVersion.trim()
          : release.tag,
      ...(typeof data.projectUrl === "string" ? { projectUrl: data.projectUrl.trim() } : {}),
      tags: data.tags.map(String),
      metrics,
      ...(Array.isArray(data.ogMetrics)
        ? {
            ogMetrics: (data.ogMetrics as Array<Record<string, unknown>>).map((m) => ({
              label: String(m.label),
              value: String(m.value),
              ...(typeof m.qualifier === "string" ? { qualifier: m.qualifier } : {}),
            })),
          }
        : {}),
      proofLinks,
      ...(Array.isArray(data.caveats) ? { caveats: data.caveats.map(String) } : {}),
      charts,
      featured: Boolean(data.featured),
      readTime,
      ...(Array.isArray(data.seoKeywords) ? { seoKeywords: data.seoKeywords.map(String) } : {}),
    };
  });
}

/**
 * Return case studies visible in the current environment, sorted newest-first
 * (with `featured` pinned first among live posts).
 *
 * @param {{ includePreview?: boolean; todayPT?: string }} [opts] - Visibility overrides.
 * @returns {CaseStudyPost[]} Visible case study posts.
 */
export function getVisibleCaseStudies(opts?: {
  includePreview?: boolean;
  todayPT?: string;
}): CaseStudyPost[] {
  const includePreview = opts?.includePreview ?? isPreviewQueueEnabled();
  const todayPT = opts?.todayPT ?? getTodayPT();

  return loadAllCaseStudies()
    .map((post) => {
      const visibility = resolvePostVisibility(post.status, post.publishedAt, {
        includePreview,
        todayPT,
      });
      return visibility === "hidden" ? null : { ...post, visibility };
    })
    .filter((p): p is CaseStudyPost => p !== null)
    .sort((a, b) => {
      const rank = { live: 0, "scheduled-preview": 1, "draft-preview": 2 } as const;
      if (rank[a.visibility] !== rank[b.visibility]) {
        return rank[a.visibility] - rank[b.visibility];
      }
      if (a.featured !== b.featured) {
        return a.featured ? -1 : 1;
      }
      return a.visibility === "live"
        ? b.publishedAt.localeCompare(a.publishedAt)
        : a.publishedAt.localeCompare(b.publishedAt);
    });
}

/**
 * Return strictly live production case studies (never drafts or future scheduled posts).
 * Used by sitemap.xml, rss.xml, llms.txt, and production-only surfaces.
 *
 * @param {string} [todayPT] - Optional PT date override (`YYYY-MM-DD`).
 * @returns {CaseStudyPost[]} Strictly live case studies.
 */
export function getPublishedCaseStudies(todayPT?: string): CaseStudyPost[] {
  return getVisibleCaseStudies({ includePreview: false, todayPT });
}

/**
 * Look up a single visible case study by slug.
 *
 * @param {string} slug - Case study URL slug.
 * @param {{ includePreview?: boolean; todayPT?: string }} [opts] - Visibility overrides.
 * @returns {CaseStudyPost | undefined} Matching post if visible, else undefined.
 */
export function getCaseStudyBySlug(
  slug: string,
  opts?: { includePreview?: boolean; todayPT?: string },
): CaseStudyPost | undefined {
  return getVisibleCaseStudies(opts).find((p) => p.slug === slug);
}

/**
 * Return the next upcoming scheduled teaser (title, date, category, format, summary ONLY —
 * NEVER exposing body prose) so Production can render a zero-empty-state "Next Drop" teaser
 * prior to the first Tuesday 6:00 AM PT release without leaking unreleased content.
 *
 * @param {string} [todayPT] - Optional PT date override (`YYYY-MM-DD`).
 * @returns {{ slug: string; title: string; subtitle: string; summary: string; publishedAt: string; category: string; format: ContentFormat; verificationStatus: VerificationStatus } | null} Next scheduled post teaser or null.
 */
export function getNextScheduledTeaser(todayPT: string = getTodayPT()): {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  publishedAt: string;
  category: string;
  format: ContentFormat;
  verificationStatus: VerificationStatus;
} | null {
  const upcoming = loadAllCaseStudies()
    .filter((p) => p.status === "scheduled" && p.publishedAt > todayPT)
    .sort((a, b) => a.publishedAt.localeCompare(b.publishedAt))[0];
  if (!upcoming) return null;
  return {
    slug: upcoming.slug,
    title: upcoming.title,
    subtitle: upcoming.subtitle,
    summary: upcoming.summary,
    publishedAt: upcoming.publishedAt,
    category: upcoming.category,
    format: upcoming.format,
    verificationStatus: upcoming.verificationStatus,
  };
}
