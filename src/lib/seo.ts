import type { Metadata } from "next";
import release from "@/data/release.json";

export const SITE_URL = "https://tangleclaw.com";
export const SITE_NAME = "TangleClaw";
export const DEFAULT_SITE_TITLE = "TangleClaw | Multi-Engine AI Fleet Orchestration";
export const DEFAULT_SITE_DESCRIPTION =
  "Orchestrate Claude Code, Codex, Grok Build, Antigravity, and Aider on macOS with approval gates, Medusa messaging, and evidence-backed handoffs.";

export const DEFAULT_OG_IMAGE = {
  url: "/og/tangleclaw-og-v1.png",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: `TangleClaw ${release.tag} — Human-directed, agent-executed multi-engine AI fleets`,
};

export interface PageMetadataInput {
  /** Page-specific title (omitted on home to use the default full site title). */
  title?: string;
  /** Unique 120-165 char meta description for SERP and social unfurls. */
  description: string;
  /** Canonical path starting with `/` (e.g. `/setup`, `/case-studies/slug`). */
  path: string;
  /** Optional SEO keyword list. */
  keywords?: string[];
  /** OpenGraph type (`website` or `article`). */
  ogType?: "website" | "article";
  /** Optional custom OG image path/descriptor (defaults to root card). */
  ogImage?: {
    url: string;
    width: number;
    height: number;
    type?: string;
    alt: string;
  };
  /** Optional article publication timestamp (ISO-8601) for `ogType: "article"`. */
  publishedTime?: string;
  /** Optional article modification timestamp (ISO-8601) for `ogType: "article"`. */
  modifiedTime?: string;
}

/**
 * Build complete, non-clobbering Next.js route metadata including unique title,
 * meta description, canonical URL, OpenGraph card, and Twitter summary card.
 *
 * @param {PageMetadataInput} input - Route metadata parameters.
 * @returns {Metadata} Fully populated Next.js Metadata object.
 */
export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const {
    title,
    description,
    path,
    keywords,
    ogType = "website",
    ogImage = DEFAULT_OG_IMAGE,
    publishedTime,
    modifiedTime,
  } = input;

  const fullOgTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_SITE_TITLE;
  const canonicalUrl = path === "/" ? SITE_URL : `${SITE_URL}${path}`;

  return {
    ...(title ? { title } : {}),
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: path,
      types: {
        "application/rss+xml": [{ url: "/rss.xml", title: "TangleClaw in Action RSS" }],
      },
    },
    openGraph: {
      type: ogType,
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: fullOgTitle,
      description,
      images: [ogImage],
      ...(ogType === "article" && publishedTime ? { publishedTime } : {}),
      ...(ogType === "article" && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullOgTitle,
      description,
      images: [ogImage.url],
    },
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

/**
 * Build a schema.org BreadcrumbList JSON-LD object anchored to https://tangleclaw.com.
 *
 * @param {BreadcrumbItem[]} items - Ordered breadcrumb items starting with Home.
 * @returns {Record<string, unknown>} Valid JSON-LD BreadcrumbList payload.
 */
export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path === "/" ? SITE_URL : `${SITE_URL}${item.path}`,
    })),
  };
}

/**
 * Build the schema.org SoftwareApplication JSON-LD payload for the homepage.
 *
 * @returns {Record<string, unknown>} Valid JSON-LD SoftwareApplication payload.
 */
export function buildSoftwareApplicationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "macOS",
    softwareVersion: release.version,
    url: SITE_URL,
    downloadUrl: release.releaseUrl,
    codeRepository: "https://github.com/Jason-Vaughan/TangleClaw",
    description: DEFAULT_SITE_DESCRIPTION,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: {
      "@type": "Organization",
      name: "Visual Works, LLC",
      url: "https://visualworksllc.com/",
    },
  };
}
