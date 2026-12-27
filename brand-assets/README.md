# TangleClaw Brand & Design Seed (`v6.9.0`)

Extracted alongside the `v6.9.0` `website/` subtree split for the TangleVision (`TV`) overhaul of `tangleclaw.com`.

## Included Brand Assets
- `tangleclaw-logo.png` — high-resolution primary TangleClaw mark (`1.46 MB`)
- `logo.png`, `logo-icon.png`, `logo-banner.png`, `logo-text.png` — current web/app logos and wordmarks
- `icons/icon-512.png`, `icons/icon-192.png`, `icons/apple-touch-icon.png` — app/PWA touch icons
- See also `public/tangleclaw-logo-real.png`, `public/logo-text.png`, `public/favicon.ico`, `docs/design-specs.md`, and `src/app/globals.css`.

## Important Naming & Staging Guardrails
1. **Canonical naming (`v6.9.0+`):** Always use **Admin Fleet**, **Admin Fleet Settings**, and **Admin-PM** (never legacy "Project Master" or "Admin-Master" — replace legacy `public/screenshots/master session.png`).
2. **Staging URL:** Deploy staging builds to `https://stage.tangleclaw.com` with `X-Robots-Tag: noindex, nofollow` until Operator approves zero-downtime rollover to `https://tangleclaw.com`.
3. **Preserved URL contracts on rollover:** Keep `/marketplace`, `/roadmap/`, `/reports/`, and `/sprint-:version.html -> /reports/:version/` redirect (`vercel.json`) intact.
4. **Public privacy:** Zero internal fleet lane identifiers, local filesystem paths, Tailscale hostnames, personal emails, or secrets in any screenshots, videos, or static data.
