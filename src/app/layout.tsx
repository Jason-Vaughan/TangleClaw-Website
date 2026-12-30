import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Suspense } from "react";
import release from "@/data/release.json";
import { CSPostHogProvider, PostHogPageview } from "./providers";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import "./globals.css";

const siteTitle = "TangleClaw | Multi-engine AI fleet orchestration";
const siteDescription = `Run AI coding agents side by side on your Mac. Explore TangleClaw ${release.tag}, its switchboard, project controls and portable Fleet Packs.`;
const ogImage = {
  url: "/og/tangleclaw-og-v1.png",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: `TangleClaw ${release.tag} — Human-directed, agent-executed multi-engine AI fleets`,
};

export const viewport: Viewport = { themeColor: "#070A08" };
export const metadata: Metadata = {
  metadataBase: new URL("https://tangleclaw.com"),
  title: {
    default: siteTitle,
    template: "%s | TangleClaw",
  },
  description: siteDescription,
  alternates: {
    types: {
      "application/rss+xml": [{ url: "/rss.xml", title: "TangleClaw in Action RSS" }],
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    url: "https://tangleclaw.com",
    siteName: "TangleClaw",
    title: siteTitle,
    description: siteDescription,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [ogImage.url],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <CSPostHogProvider>
          <Suspense fallback={null}>
            <PostHogPageview />
          </Suspense>
          <a className="skip" href="#main">
            Skip to content
          </a>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
        </CSPostHogProvider>
      </body>
    </html>
  );
}
