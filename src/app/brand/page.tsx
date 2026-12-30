import Image from "next/image";
import { Download, ExternalLink } from "lucide-react";
import release from "@/data/release.json";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { visualWorksUrl, website } from "../links";
import JsonLd from "../components/JsonLd";
import BrandSwatches from "./BrandSwatches";
import css from "./Brand.module.css";

export const metadata = buildPageMetadata({
  title: "Brand Guidelines & Press Kit",
  description:
    "Download official TangleClaw logos, WCAG-AAA dark and light design tokens, editorial voice guidelines, and verified UI standards for press and contributors.",
  path: "/brand",
  keywords: ["TangleClaw brand kit", "TangleClaw logo SVG PNG", "Visual Works LLC"],
});

const ENGINES = [
  { code: "CC", name: "Claude Code", note: "Anthropic CLI coding agent" },
  { code: "CX", name: "Codex", note: "OpenAI CLI coding agent" },
  { code: "GK", name: "Grok Build", note: "xAI build & code agent" },
  { code: "AG", name: "Antigravity", note: "Gemini agentic CLI" },
  { code: "AI", name: "Aider", note: "Git-native pair coding agent" },
  { code: "OC", name: "OpenClaw", note: "Remote agent session transport" },
];

const VOICE_PILLARS = [
  {
    title: "01 · Direct & Concrete",
    body: "Describe exact mechanisms — approval gates, workload receipts, PortHub leases — instead of vague AI buzzwords.",
  },
  {
    title: "02 · Calm Command Authority",
    body: "Write like a seasoned systems architect: composed, scannable, and crisp with zero hype adjectives.",
  },
  {
    title: "03 · Evidence Over Hype",
    body: "Anchor every public feature claim in shipped release documentation, real UI captures, and SHA-256 artifacts.",
  },
  {
    title: "04 · Human-in-Command",
    body: "Position agents as disciplined executors while the human operator holds final authority over architecture and merges.",
  },
];

/**
 * Public TangleClaw Brand Guidelines v1.0 & Press Kit route (/brand).
 * Provides official downloadable marks, interactive Dark/Light WCAG-AA swatch copier,
 * typography & terminology locks, real-UI product proof, and open-source attribution.
 */
export default function BrandPage() {
  return (
    <div className="wrap collection">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Brand Guidelines", path: "/brand" },
        ])}
      />
      <small>v1.0 · Open-Source Brand Kit</small>
      <h1>TangleClaw Brand Guidelines</h1>
      <p className="lede">
        Official logos, WCAG-AA dark &amp; light design tokens, editorial locks and real-UI
        standards for contributors, press and integrations.
      </p>

      <div className={css.heroActions}>
        <a
          className="button primary"
          href="/brand/TangleClaw_Brand_Guidelines_v1.0.pdf"
          download
        >
          <Download size={16} aria-hidden="true" />
          Download Brand Guidelines PDF (v1.0)
        </a>
        <a className="button" href="/brand/tokens.css" download>
          <Download size={15} aria-hidden="true" />
          tokens.css
        </a>
        <a className="button" href="/brand/tokens.json" download>
          <Download size={15} aria-hidden="true" />
          tokens.json
        </a>
        <a
          className="inlineLink"
          href={`${website}/blob/main/docs/BRAND_GUIDELINES.md`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Markdown on GitHub <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>

      {/* SECTION 1: OFFICIAL MARKS & DOWNLOADS */}
      <section className={css.section} aria-labelledby="marks-heading">
        <div className={css.sectionHeader}>
          <small>01 · Marks &amp; Press Assets</small>
          <h2 id="marks-heading">Official Logos, Icons &amp; Co-Branding</h2>
          <p className={css.sectionLead}>
            Every shipped brand mark is served directly from the public repository with verified
            clear-space rules and zero embedded EXIF metadata.
          </p>
        </div>

        <div className={css.marksGrid}>
          <article className={css.markCard}>
            <div className={`${css.markStage} ${css.markStageChecker}`}>
              <Image
                src="/tangleclaw-logo-real.png"
                alt="TangleClaw canonical Ouroboros emblem"
                width={124}
                height={124}
                unoptimized
                className={css.markImgEmblem}
              />
            </div>
            <div className={css.markBody}>
              <div className={css.markTop}>
                <h3>Primary Ouroboros Emblem</h3>
                <span className="tag">1024×1024 RGBA</span>
              </div>
              <p>
                Canonical circular serpent crest for standalone avatars, desktop app icons, and
                hero lockups. Maintain at least <code>0.25×</code> emblem diameter clear-space.
              </p>
              <div className={css.markFooter}>
                <span className={css.markPath}>/tangleclaw-logo-real.png</span>
                <a className="button small" href="/tangleclaw-logo-real.png" download>
                  Download PNG
                </a>
              </div>
            </div>
          </article>

          <article className={css.markCard}>
            <div className={css.markStage}>
              <Image
                src="/logo-text.png"
                alt="TangleClaw official wordmark"
                width={206}
                height={36}
                unoptimized
                className={css.markImgWordmark}
              />
            </div>
            <div className={css.markBody}>
              <div className={css.markTop}>
                <h3>Official Wordmark</h3>
                <span className="tag">1668×292 PNG</span>
              </div>
              <p>
                Primary geometric wordmark for navigation chrome, documentation headers, and video
                end-cards. Maintain at least <code>1×</code> cap-height clear-space (minimum{" "}
                <code>16px</code> height).
              </p>
              <div className={css.markFooter}>
                <span className={css.markPath}>/logo-text.png</span>
                <a className="button small" href="/logo-text.png" download>
                  Download PNG
                </a>
              </div>
            </div>
          </article>

          <article className={css.markCard}>
            <div className={css.markStage}>
              <Image
                src="/apple-touch-icon.png"
                alt="TangleClaw 180 by 180 Apple Touch Icon"
                width={112}
                height={112}
                unoptimized
                className={css.markImgApple}
              />
            </div>
            <div className={css.markBody}>
              <div className={css.markTop}>
                <h3>Apple Touch / App Icon</h3>
                <span className="tag">180×180 Opaque PNG</span>
              </div>
              <p>
                Opaque Obsidian square icon housing a centered <code>132×132</code> emblem with a{" "}
                <code>24px</code> (<code>13.3%</code>) safe inset that clears the ~
                <code>22.37%</code> iOS squircle mask cleanly.
              </p>
              <div className={css.markFooter}>
                <span className={css.markPath}>/apple-touch-icon.png</span>
                <a className="button small" href="/apple-touch-icon.png" download>
                  Download PNG
                </a>
              </div>
            </div>
          </article>

          <article className={css.markCard}>
            <div className={css.markStage}>
              <Image
                src="/og/tangleclaw-og-v1.png"
                alt="TangleClaw 1200 by 630 OpenGraph social preview card"
                width={340}
                height={178}
                unoptimized
                className={css.markImgOg}
              />
            </div>
            <div className={css.markBody}>
              <div className={css.markTop}>
                <h3>OpenGraph Social Card</h3>
                <span className="tag">1200×630 PNG</span>
              </div>
              <p>
                Production OpenGraph &amp; iMessage preview card featuring real{" "}
                <code>{release.tag}</code> Fleet View proof inside a <code>0°</code> straight glass
                frame, legible down to <code>300×157px</code> chat bubbles.
              </p>
              <div className={css.markFooter}>
                <span className={css.markPath}>/og/tangleclaw-og-v1.png</span>
                <a className="button small" href="/og/tangleclaw-og-v1.png" download>
                  Download PNG
                </a>
              </div>
            </div>
          </article>

          <article className={css.markCard}>
            <div className={css.markStage}>
              <Image
                src="/visual-works-ribbon.svg"
                alt="Visual Works, LLC pure-vector blue ribbon mark"
                width={83}
                height={28}
                unoptimized
                className={css.markImgRibbon}
              />
            </div>
            <div className={css.markBody}>
              <div className={css.markTop}>
                <h3>Visual Works, LLC Co-Brand Ribbon</h3>
                <span className="tag">Pure Vector SVG (2.95:1)</span>
              </div>
              <p>
                Rendered at <code>42×14</code> CSS px with zero box or backdrop alongside Ivory{" "}
                <code>Visual Works, LLC ↗</code> linking to{" "}
                <a
                  className="inlineLink"
                  href={visualWorksUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  visualworksllc.com
                </a>
                .
              </p>
              <div className={css.markFooter}>
                <span className={css.markPath}>/visual-works-ribbon.svg</span>
                <a className="button small" href="/visual-works-ribbon.svg" download>
                  Download SVG
                </a>
              </div>
            </div>
          </article>

          <article className={`${css.markCard} panel`}>
            <small>Clear-Space &amp; Minimum Size</small>
            <h3>Mark Geometry Locks</h3>
            <ul className={css.ruleList}>
              <li>
                <strong>Emblem Clear-Space:</strong> At least <code>0.25×</code> diameter (
                <code>&ge;13.3%</code> inset on square app icons).
              </li>
              <li>
                <strong>Wordmark Clear-Space:</strong> At least <code>1×</code> cap height on all
                four sides.
              </li>
              <li>
                <strong>Minimum UI Size:</strong> Emblem <code>24px</code> (<code>16px</code>{" "}
                favicon); Wordmark <code>16px</code> height.
              </li>
            </ul>
          </article>
        </div>

        <div className={css.ruleGrid}>
          <article className={`panel ${css.doCard}`}>
            <small>DO</small>
            <h3>Approved Placement &amp; Attribution</h3>
            <ul className={css.ruleList}>
              <li>
                Mount marks on matte dark (<code>#070a08</code> / <code>#0e1410</code>) or WCAG-AA
                Light (<code>#f4f7f2</code> / <code>#ffffff</code>) surfaces with exact aspect
                ratio.
              </li>
              <li>
                Pair the Visual Works, LLC ribbon (<code>42×14</code>, pure-vector SVG) directly inline
                with Ivory link copy in footers and end-cards.
              </li>
            </ul>
          </article>

          <article className={`panel ${css.dontCard}`}>
            <small className="gold">DON&apos;T</small>
            <h3>Prohibited Treatments</h3>
            <ul className={css.ruleList}>
              <li>
                Never stretch, rotate, add neon strokes, tint off-palette, or place the emblem inside
                an opaque white rectangle on dark surfaces.
              </li>
              <li>
                Never place white text on <code>#9cf732</code> Acid fills, crop the Ouroboros head
                or fangs, or invent custom mascot variants.
              </li>
            </ul>
          </article>
        </div>
      </section>

      {/* SECTION 2: INTERACTIVE COLOR SYSTEM */}
      <section className={css.section} aria-labelledby="colors-heading">
        <div className={css.sectionHeader}>
          <small>02 · Dual-Mode Color System</small>
          <h2 id="colors-heading">Interactive Dark &amp; WCAG-AA Light Palette</h2>
          <p className={css.sectionLead}>
            Toggle between the default Obsidian Void dark theme and the certified WCAG-AA Light
            theme from <code>tokens.css</code>. Every text pairing meets or exceeds WCAG 2.1 AA
            (most AAA).
          </p>
        </div>

        <BrandSwatches />
      </section>

      {/* SECTION 3: TYPOGRAPHY, VOICE, 6-ENGINE ROSTER & LOCKS */}
      <section className={css.section} aria-labelledby="type-heading">
        <div className={css.sectionHeader}>
          <small>03 · Typography, Voice &amp; Terminology</small>
          <h2 id="type-heading">Type Stack, 6-Engine Roster &amp; Editorial Locks</h2>
        </div>

        <div className={css.typeCards}>
          <article className="panel">
            <small>UI &amp; Editorial Sans</small>
            <h3>Geist Sans</h3>
            <div className={css.typeSampleSans}>
              Human-directed. Agent-executed. Evidence-backed.
            </div>
            <p>
              <code>--tc-font-sans</code> · weights <code>400 / 500 / 600 / 700</code>, display
              tracking <code>-0.025em</code>. Used for headings, navigation, buttons, settings copy,
              and plain-English Help.
            </p>
          </article>

          <article className="panel">
            <small>CLI &amp; Telemetry Mono</small>
            <h3>Geist Mono</h3>
            <div className={css.typeSampleMono} tabIndex={0}>
              tc workload set · tc message read · {release.tag} · .fleet.json · #9CF732
            </div>
            <p>
              <code>--tc-font-mono</code> with <code>tabular-nums</code> and <code>0.14em</code>{" "}
              kicker tracking. Reserved for kickers, CLI verbs, version chips, settings keys, and
              SHA-256 digests.
            </p>
          </article>
        </div>

        <div className={css.voiceGrid}>
          {VOICE_PILLARS.map((v) => (
            <article key={v.title} className="panel">
              <h3>{v.title}</h3>
              <p>{v.body}</p>
            </article>
          ))}
        </div>

        <div className={css.engineGrid} aria-label="All 6 shipped TangleClaw engines">
          {ENGINES.map((e) => (
            <article key={e.code} className={css.engineCard}>
              <span className={css.engineCode} aria-hidden="true">
                {e.code}
              </span>
              <div>
                <h3>{e.name}</h3>
                <p>{e.note}</p>
              </div>
            </article>
          ))}
        </div>

        <div className={css.lockGrid}>
          <article className={`panel ${css.lockGreen}`}>
            <small>Canonical Naming ({release.tag}+)</small>
            <h3>Terminology Locks</h3>
            <p>
              Always use <code>Admin Fleet</code>, <code>Admin Fleet Settings</code>, and{" "}
              <code>Admin-PM</code> — never legacy controller terminology. Standardize subsystem
              names on <code>Medusa Switchboard</code>, <code>PortHub</code>,{" "}
              <code>Fleet Packs (.fleet.json)</code>, and <code>Privacy Mode</code>.
            </p>
          </article>

          <article className={`panel ${css.lockGold}`}>
            <small className="gold">Ecosystem Separation</small>
            <h3>Standalone Product Identity</h3>
            <p>
              TangleClaw (Obsidian <code>#070a08</code> + Venom Acid <code>#9cf732</code>, Ouroboros
              crest) is strictly separate from sibling Visual Works, LLC products — never
              cross-brand, mix palettes or marks, or reference sibling product names inside
              TangleClaw sites, docs, screenshots, or videos.
            </p>
          </article>
        </div>
      </section>

      {/* SECTION 4: REAL-UI PROOF & SOCIAL SURFACES */}
      <section className={css.section} aria-labelledby="proof-heading">
        <div className={css.sectionHeader}>
          <small>04 · Real-UI Product Proof</small>
          <h2 id="proof-heading">Shipped {release.tag} Captures &amp; Capture Contract</h2>
          <p className={css.sectionLead}>
            Public pages, documentation, and social cards show authentic Privacy-Mode captures from
            the shipped desktop app — never fabricated UI mockups.
          </p>
        </div>

        <div className={css.proofGrid}>
          <figure className={css.proofCard}>
            <Image
              src={`${release.screenshotsBase}/10-fleet-view-acme-focused.png`}
              alt="Real TangleClaw v6.9.0 Fleet View screenshot in Privacy Mode"
              width={1440}
              height={900}
              unoptimized
              className={css.proofImg}
            />
            <figcaption className={css.proofCaption}>
              <h3>Fleet View Hero Capture</h3>
              <p>
                Real <code>2880×1800</code> Retina Privacy-Mode screenshot of the 5-seat Acme Fleet
                coordinating local engines over Medusa Switchboard.
              </p>
            </figcaption>
          </figure>

          <figure className={css.proofCard}>
            <Image
              src={`${release.screenshotsBase}/settings-atlas/11-global-settings-general.png`}
              alt="Real TangleClaw v6.9.0 Global Settings screen in Privacy Mode"
              width={1440}
              height={900}
              unoptimized
              className={css.proofImg}
            />
            <figcaption className={css.proofCaption}>
              <h3>Settings Atlas Capture</h3>
              <p>
                Real Privacy-Mode Global Settings capture powering the interactive 2:1 Settings
                Atlas anchored directly to shipped Help KB citations.
              </p>
            </figcaption>
          </figure>
        </div>

        <div className={css.ogBand}>
          <Image
            src="/og/tangleclaw-og-v1.png"
            alt="TangleClaw 1200 by 630 OpenGraph preview card"
            width={1200}
            height={630}
            unoptimized
            className={css.ogPreview}
          />
          <div>
            <small>Social Preview Contract</small>
            <h3>1200×630 OpenGraph &amp; iMessage Card</h3>
            <ul className={css.ruleList}>
              <li>
                Opaque <code>1200×630</code> PNG under <code>300 KB</code> paired with{" "}
                <code>twitter:card = summary_large_image</code>.
              </li>
              <li>
                <code>0°</code> straight glass product frame cropped cleanly at{" "}
                <code>(0, 0, 2400, 1500)</code> — never skewed 3D tilts.
              </li>
              <li>
                Legible down to <code>300×157px</code> chat bubbles; sub-routes inherit root OG
                metadata cleanly without shallow clobbering.
              </li>
            </ul>
          </div>
        </div>

        <div className={css.proofRules}>
          <article className="panel">
            <small>Rule 01</small>
            <h3>Zero Fabricated UI</h3>
            <p>
              Never invent fake terminals, fake dashboards, or hand-drawn product mockups — ship
              real <code>{release.tag}+</code> Retina captures only.
            </p>
          </article>
          <article className="panel">
            <small>Rule 02</small>
            <h3>Mandatory Privacy Mode</h3>
            <p>
              Enable Privacy Mode (<code>--tc-privacy-blur: 6px</code>) before every capture and
              scrub tailnet hostnames, local workstation home paths, LAN IPs, and internal IDs.
            </p>
          </article>
          <article className="panel">
            <small>Rule 03</small>
            <h3>Zero EXIF / Metadata</h3>
            <p>
              Shipped PNGs carry critical/palette chunks only (<code>IHDR</code>, <code>PLTE</code>,{" "}
              <code>tRNS</code>, <code>IDAT</code>, <code>IEND</code>) — enforced in CI by{" "}
              <code>npm run check:parity</code>.
            </p>
          </article>
        </div>
      </section>

      {/* SECTION 5: MOTION, VIDEO & ATTRIBUTION */}
      <section className={css.section} aria-labelledby="motion-heading">
        <div className={css.sectionHeader}>
          <small>05 · Motion, Video &amp; Attribution</small>
          <h2 id="motion-heading">Motion Choreography, Broadcast Specs &amp; Licensing</h2>
        </div>

        <div className={css.ruleGrid}>
          <article className="panel">
            <small>UI Motion Tokens</small>
            <h3>Precision Telemetry Curves</h3>
            <div className={css.timingRow}>
              <div className={css.timingChip}>
                <strong>150ms</strong>
                <span>Fast · hover &amp; blur</span>
              </div>
              <div className={css.timingChip}>
                <strong>180ms</strong>
                <span>Base · fills &amp; tabs</span>
              </div>
              <div className={css.timingChip}>
                <strong>220ms</strong>
                <span>Slow · panels &amp; modals</span>
              </div>
            </div>
            <p>
              Use <code>cubic-bezier(0.2, 0, 0, 1)</code> (<code>--tc-ease-standard</code>) with
              zero spring bounce. <code>@media (prefers-reduced-motion: reduce)</code> collapses all
              duration tokens to <code>0ms</code> automatically.
            </p>
          </article>

          <article className="panel">
            <small>Video &amp; Broadcast</small>
            <h3>Rec.709 (BT.709) Delivery</h3>
            <p>
              Deliver product reels in <code>BT.709</code> at <code>1920×1080</code> or{" "}
              <code>3840×2160</code> (4K), <code>30fps</code> editorial (<code>60fps</code> raw UI
              capture), Obsidian <code>#070A08</code> base, and <code>64px</code> (1080p) title-safe
              margins.
            </p>
            <div className={css.lowerThird}>
              <strong>Medusa Switchboard · Live Fleet Routing</strong>
              <span>RELEASE {release.tag} · EVIDENCE-BACKED ORCHESTRATION</span>
            </div>
          </article>
        </div>

        <article className={`panel ${css.attrCard}`}>
          <div className={css.attrCopy}>
            <small>Open-Source License &amp; Attribution</small>
            <h3>MIT Source Code · Visual Works, LLC Brand Marks</h3>
            <p>
              TangleClaw source code is open-source under the <strong>MIT License</strong>. The{" "}
              <strong>TangleClaw</strong> name, Ouroboros emblem, wordmark, and{" "}
              <strong>Visual Works, LLC</strong> ribbon mark are brand assets attributed to{" "}
              <a
                className="inlineLink"
                href={visualWorksUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visual Works, LLC <ExternalLink size={13} aria-hidden="true" />
              </a>
              . Contributors, press, and integrations may use these assets unmodified for accurate
              attribution and documentation without implying official endorsement.
            </p>
          </div>
          <div className={css.attrBadge}>
            <Image
              src="/visual-works-ribbon.svg"
              alt=""
              aria-hidden="true"
              width={62}
              height={21}
              unoptimized
            />
            <strong>Visual Works, LLC</strong>
            <a
              className="inlineLink"
              href={visualWorksUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              visualworksllc.com ↗
            </a>
          </div>
        </article>
      </section>
    </div>
  );
}
