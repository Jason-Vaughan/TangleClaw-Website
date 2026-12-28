# TangleClaw Website Zero-Drift Release-Parity Procedure

This document defines the canonical **Zero-Drift Release-Parity Contract** between the **TangleClaw product repository** (`Jason-Vaughan/TangleClaw`) and the **public website repository** (`Jason-Vaughan/TangleClaw-Website`).

Its goal is simple: `https://tangleclaw.com` must never drift from the shipped TangleClaw release.

---

## 1. Mandatory TC Release-Exit Website Sync Gate

**No TangleClaw release is complete until a `tc-release-sync` issue is opened and resolved on `Jason-Vaughan/TangleClaw-Website`.**

1. Before tagging or closing a TangleClaw release (`vX.Y.Z`), the releasing lane opens a new issue in `Jason-Vaughan/TangleClaw-Website` using the **Release Parity Sync** form (`.github/ISSUE_TEMPLATE/tc-release-sync.yml`, auto-labeled `tc-release-sync`).
2. The issue classifies the release into **Tier 1** or **Tier 2** (see Section 2).
3. The website sync PR must pass CI (`.github/workflows/ci-parity.yml`), link the sync issue (`Closes #<N>`), and verify on `https://stage.tangleclaw.com` before merging to `main` and deploying to `https://tangleclaw.com`.

---

## 2. Ownership Tiers

| Tier | Owner | Labels | Scope |
| :--- | :--- | :--- | :--- |
| **Tier 1 — Routine TC Fleet Sync** | TangleClaw Fleet (autonomous) | `tc-release-sync` | Semver version/tag/commit bump (`src/data/release.json`), public Help KB export refresh (`src/data/help-kb/`), settings registry & anchor updates, CLI verb updates, and in-place screenshot refreshes where layout and hotspot coordinates remain aligned. |
| **Tier 2 — Escalated Design Sync** | TangleVision Creative Fleet (`TV-PM`) | `tc-release-sync`, `needs-tv-design` | Brand or homepage layout overhauls, new or retired top-level UI screens or navigation topology changes (adding/removing Settings Atlas screens or Fleet Tour destinations), OpenGraph social preview card refreshes (`public/og/`), or launch videos. |

**Escalation Rule:** If a routine sync introduces a new settings screen, changes hotspot geometry beyond a simple coordinate tweak, or alters homepage messaging/visuals, apply the `needs-tv-design` label and hand the issue to `TV-PM` for full Art Direction (`D-Gate`) and Dual `R-Gate` sign-off.

---

## 3. Single Source of Truth Layout

Committed release state lives in version-neutral paths so routine updates diff cleanly in place instead of creating new versioned code directories:

- **`src/data/release.json`** — Single source of truth for the documented baseline release (`version`, `tag`, `commit`, `releaseUrl`, `screenshotsBase`, `hotspotsPath`, `helpKbDir`, `engines`, and expected `counts`).
- **`src/data/help-kb/`** — Version-neutral public Help Knowledge Base exported from TangleClaw (`bundle.json`, `manifest.json`, `search-index.json`, `settings-registry.json`, and `pages/*.md`).
- **`public/screenshots/<tag>/`** — Certified Privacy-Mode Retina captures (`2880×1800`), manifests (`manifest.json`, `settings-atlas/manifest.json`), and interactive hotspot spec (`settings-atlas/hotspots.json`).
- **`src/app/components/VersionBadge.tsx`** — Uses `release.tag` from `src/data/release.json` as the static/offline baseline while continuing to fetch the latest GitHub Release tag live in the browser.

---

## 4. Step-by-Step Sync Runbook

### Step 1 — Export the sanitized public Help KB from TangleClaw

In the `Jason-Vaughan/TangleClaw` checkout at the release commit:

```bash
node scripts/export-public-help-kb.js --out /tmp/help-kb-export
```

Confirm the export contains `bundle.json`, `manifest.json`, `search-index.json`, `settings-registry.json`, and `pages/*.md` with zero private paths, hostnames, or credentials.

### Step 2 — Create a release sync branch in `TangleClaw-Website`

```bash
git fetch origin main
git checkout -b chore/release-sync-vX.Y.Z origin/main
```

### Step 3 — Run `npm run sync:release`

Preview the changes first with `--dry-run`:

```bash
npm run sync:release -- \
  --version X.Y.Z \
  --commit <short-sha> \
  --kb-dir /tmp/help-kb-export \
  --dry-run
```

Apply the sync (add `--screenshots-dir <path>` when shipping updated captures for the new tag):

```bash
npm run sync:release -- \
  --version X.Y.Z \
  --commit <short-sha> \
  --kb-dir /tmp/help-kb-export
```

`scripts/sync-release.mjs` performs the following deterministic steps:
1. Updates `src/data/release.json` (`version`, `tag`, `commit`, `releaseUrl`, `screenshotsBase`, `hotspotsPath`, and verified `counts`).
2. Replaces `src/data/help-kb/` cleanly from `--kb-dir` (when provided).
3. Copies versioned screenshots and manifests into `public/screenshots/vX.Y.Z/` and updates static screenshot manifest imports (when `--screenshots-dir` is provided).
4. Automatically runs `npm run check:parity` at the end and exits non-zero on any drift.

### Step 4 — Verify parity, lint, and production build locally

```bash
npm run check:parity
npm run lint
npm run build
```

`npm run check:parity` (`scripts/check-parity.mjs`) enforces:
- Valid `src/data/release.json` schema, semver, tag consistency, and exact counts.
- Every screenshot referenced in root/atlas manifests, `src/data/atlas.ts`, and `hotspots.json` exists on disk and matches its recorded SHA-256 and byte length.
- Zero forbidden PNG metadata chunks (`eXIf`, `tEXt`, `iTXt`, `zTXt`, `tIME`) in any PNG under `public/screenshots/`, `public/og/`, or `public/apple-touch-icon.png`.
- Every hotspot in `hotspots.json` has required plain-language fields (`shortSummary`, `plainEnglish`, `whenToChange`, `optionsExplained`), valid normalized `[0, 100]` bounds, valid `navRegions` targets with zero overlaps, exact `settings-registry.json` key/scope parity, and a resolvable `docHref` anchor in `src/data/help-kb/`.
- Zero privacy or retired-terminology leaks across `public/`, `src/data/`, and `content/`.

### Step 5 — Stage preview & open the PR

1. Deploy the branch to the dedicated staging Vercel project (`tangleclaw-website-stage` → `https://stage.tangleclaw.com`) — **never** deploy unmerged branches to production (`tangleclaw-website`).
2. Verify `HTTP 200` and `X-Robots-Tag: noindex, nofollow` across staging routes.
3. Open a pull request targeting `main` referencing the sync issue (`Closes #<N>`).
4. Confirm `.github/workflows/ci-parity.yml` (`check:parity`, `lint`, `build`) is green.

### Step 6 — Merge & Production Release

1. After required review/approval, merge the PR into `main`.
2. Deploy `origin/main` to the production Vercel project (`tangleclaw-website` → `https://tangleclaw.com` and `https://www.tangleclaw.com`).
3. Verify `HTTP 200` with **no** `X-Robots-Tag` on `https://tangleclaw.com`, `308` redirect on `https://www.tangleclaw.com`, and `X-Robots-Tag: noindex, nofollow` intact on `https://stage.tangleclaw.com`.
4. Confirm the `tc-release-sync` issue is closed and record the live deployment ID.
