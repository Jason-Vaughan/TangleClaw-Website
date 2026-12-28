import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Suspense } from "react";
import { CSPostHogProvider, PostHogPageview } from "./providers";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import "./globals.css";

export const viewport: Viewport = { themeColor: "#070A08" };
export const metadata: Metadata = {
  metadataBase: new URL("https://tangleclaw.com"),
  title: {
    default: "TangleClaw | Multi-engine AI fleet orchestration",
    template: "%s | TangleClaw",
  },
  description:
    "Run AI coding agents side by side on your Mac. Explore TangleClaw v6.9.0, its switchboard, project controls and portable Fleet Packs.",
  openGraph: {
    siteName: "TangleClaw",
    images: [{ url: "/tangleclaw-logo-real.png", alt: "TangleClaw emblem" }],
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
