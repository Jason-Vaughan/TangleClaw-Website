import type { MetadataRoute } from "next";
import { getPublishedCaseStudies } from "@/data/case-studies";
import { packs } from "@/data/fleet-packs";
import { pages as helpPages } from "@/data/help-kb";
import { SITE_URL } from "@/lib/seo";

/**
 * Dynamic XML sitemap for https://tangleclaw.com/sitemap.xml.
 * Strictly excludes draft and future scheduled case studies as well as redirect-only paths.
 *
 * @returns {MetadataRoute.Sitemap} Full list of indexable canonical routes.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const buildDate = new Date();
  const liveStudies = getPublishedCaseStudies();
  const latestStudyDate = liveStudies[0]?.updatedAt ?? liveStudies[0]?.publishedAt;
  const caseStudiesLastMod = latestStudyDate
    ? new Date(`${latestStudyDate}T17:00:00Z`)
    : buildDate;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: buildDate, changeFrequency: "weekly", priority: 1.0 },
    {
      url: `${SITE_URL}/case-studies`,
      lastModified: caseStudiesLastMod,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    { url: `${SITE_URL}/setup`, lastModified: buildDate, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/agents`, lastModified: buildDate, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/docs`, lastModified: buildDate, changeFrequency: "weekly", priority: 0.85 },
    {
      url: `${SITE_URL}/marketplace`,
      lastModified: buildDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    { url: `${SITE_URL}/tips`, lastModified: buildDate, changeFrequency: "weekly", priority: 0.75 },
    { url: `${SITE_URL}/brand`, lastModified: buildDate, changeFrequency: "yearly", priority: 0.5 },
  ];

  const studyRoutes: MetadataRoute.Sitemap = liveStudies.map((post) => ({
    url: `${SITE_URL}/case-studies/${post.slug}`,
    lastModified: new Date(`${post.updatedAt ?? post.publishedAt}T17:00:00Z`),
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const packRoutes: MetadataRoute.Sitemap = packs.map((pack) => ({
    url: `${SITE_URL}/marketplace/${pack.id}`,
    lastModified: buildDate,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const docRoutes: MetadataRoute.Sitemap = helpPages.map((page) => ({
    url: `${SITE_URL}/docs/${page.pageId}`,
    lastModified: buildDate,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...studyRoutes, ...packRoutes, ...docRoutes];
}
