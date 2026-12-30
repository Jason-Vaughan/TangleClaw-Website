import { getPublishedCaseStudies } from "@/data/case-studies";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

/**
 * Escape XML reserved characters so untrusted text never breaks RSS 2.0 parsing.
 *
 * @param {string} value - Raw string to escape.
 * @returns {string} XML-safe entity-escaped string.
 */
function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Format an ISO PT date (`YYYY-MM-DD`) as an RFC 822 timestamp anchored at 06:00:00 -0800 (6:00 AM PT).
 *
 * @param {string} isoDate - Calendar date string (`YYYY-MM-DD`).
 * @returns {string} RFC 822 date string suitable for RSS `<pubDate>`.
 */
function toRfc822Pt(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 14, 0, 0));
  return dt.toUTCString();
}

/**
 * Serve the static-built RSS 2.0 feed for TangleClaw in Action (`/rss.xml`).
 * Includes strictly live published posts (`includePreview: false`).
 *
 * @returns {Response} Valid RSS 2.0 XML response with Atom self-link.
 */
export function GET(): Response {
  const posts = getPublishedCaseStudies();
  const lastBuildDate = posts[0]
    ? toRfc822Pt(posts[0].updatedAt ?? posts[0].publishedAt)
    : new Date().toUTCString();

  const itemsXml = posts
    .map((post) => {
      const link = `${SITE_URL}/case-studies/${post.slug}`;
      const ogUrl = `${SITE_URL}/case-studies/${post.slug}/opengraph-image`;
      const leadMetric = post.metrics[0]
        ? ` Key metric: ${post.metrics[0].value} ${post.metrics[0].label}${post.metrics[0].qualifier ? ` (${post.metrics[0].qualifier})` : ""}.`
        : "";
      const categories = [post.format, post.category, ...post.tags]
        .map((c) => `      <category>${escapeXml(c)}</category>`)
        .join("\n");

      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${escapeXml(toRfc822Pt(post.publishedAt))}</pubDate>
      <description>${escapeXml(post.summary + leadMetric)}</description>
${categories}
      <media:content url="${escapeXml(ogUrl)}" medium="image" type="image/png" width="1200" height="630" />
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>TangleClaw in Action — Case Studies, Field Notes &amp; Dispatches</title>
    <link>${SITE_URL}/case-studies</link>
    <description>Evidence-backed engineering case studies, benchmark audits, and multi-engine AI fleet dispatches from TangleClaw.</description>
    <language>en-us</language>
    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
