---
title: "Dual R-Gate Autonomous QA: Why One Model Should Never Grade Its Own Homework"
subtitle: "Placeholder draft for Week 2 — how TangleClaw fleets pair a creative director with an independent cross-model QC reviewer so broken frames and regressions get caught before they ever reach the human operator."
summary: "Draft placeholder: How TangleClaw's Dual R-Gate workflow pairs creative intent checks with cross-model adversarial QC before human review."
publishedAt: "2027-01-12"
status: "draft"
format: "case-study"
category: "Autonomous QA"
verificationStatus: "audited-internal"
verificationNote: "DRAFT PLACEHOLDER — Awaiting final operator-selected production metrics and verified artifact hashes before scheduling."
author: "Jason Vaughan & TangleVision Fleet"
fleetRoles:
  - "TV-PM"
  - "TV-ArtDir"
  - "TV-Editor"
  - "TV-QC"
  - "TV-Obsr"
tangleclawVersion: "v6.9.1"
projectUrl: "https://github.com/Jason-Vaughan/TangleClaw"
tags:
  - "Autonomous QA"
  - "Dual R-Gate"
  - "Multi-Engine"
  - "Verification"
seoKeywords:
  - "cross-model AI code review"
  - "autonomous QA pipeline"
  - "multi-engine AI verification"
  - "TangleClaw Dual R-Gate"
featured: false
readTime: "4 min"
metrics:
  - label: "Independent Sign-Offs"
    value: "2 Gates"
    qualifier: "Creative/Architect + Adversarial QC"
    tone: "accent"
  - label: "Visual Boundary Check"
    value: "MAD <= 4.0"
    qualifier: "Frame-level continuity verification"
    tone: "neutral"
  - label: "Approved Keeper Re-Render"
    value: "0s"
    qualifier: "SHA-256 locked · stream-copied identical"
    tone: "gold"
---

> **DRAFT PLACEHOLDER (NOT QUEUED FOR PRODUCTION):** This Week 2 placeholder previews on `stage.tangleclaw.com` using the Story-First + Technical Appendix template. The Tuesday 6:00 AM PT / 9:00 AM ET GitHub Action will **never** publish `status: draft` content until Lord JSON approves final evidence and promotes `status` to `scheduled`.

## The Story (Layer 1 — Human-Readable Narrative Placeholder)

### 1. Why Asking an Agent to Check Its Own Work Fails
- Tell the relatable human story: ask the same AI session that built a UI screen, video cut, or PR to "double-check for bugs" and it almost always rationalizes its own mistakes.
- Introduce **Dual R-Gate** in plain English: nothing reaches the human operator until two completely separate seats sign off on the exact final file hash — one checking **creative & architectural intent**, the other acting as a **cross-model adversarial inspector** looking for anything broken.

<!-- visual:pipeline -->

### 2. How Two Gates Catch What One Misses
- Walk through a concrete, plain-English before/after example (`[TODO — Lord JSON / TV-Obsr]`: pick 1–2 public-safe catches from TangleClaw website/brand QA or sanitized studio production) showing a real defect caught before human review.
- Explain **Keeper Locking** in human terms: once a scene or component is approved, lock its SHA-256 hash and copy it byte-for-byte (`0s` re-render) so fixing one section can never accidentally break an approved neighbor.

<!-- visual:headline-chart -->

### 3. Honest Trade-Offs & Human Takeaway
- Be candid about the real cost: running two review passes adds latency and token spend — explain when Dual R-Gate pays for itself vs. when standard automated CI is plenty.

<!-- appendix -->

## Technical Appendix: Pipeline Specs, Diff Metrics & Pre-Publish Checklist

### A. Dual R-Gate Verification Contract
- **Pre-Flight (`D-Gate`):** Creative/Architectural staging spec locked with exact pixel coordinates, `>= 24px` container padding invariant, and code-level root-cause diagnosis before implementation.
- **Gate 1 (`TV-ArtDir` / Architect):** Intent, design tokens, typography, and brand hygiene.
- **Gate 2 (`TV-QC`):** Cross-model adversarial check extracting rendered PNG frames, verifying boundary continuity (`MAD <= 4.0`), `0.1s` RMS audio envelopes, and zero-drift parity.
- **Keeper Immutability:** Approved segments marked `★ KEEPER` are hash-locked (`SHA-256`) and stream-copied byte-identical.

### B. Evidence & Assets Needed Before Scheduling
- `[TODO — Lord JSON / TV-Obsr]`: Verified sprint catch counts and sanitized before/after defect metrics.
- `[TODO — TV-ArtDir]`: Clean before/after visual comparison card (zero private paths, zero PNG metadata chunks).
- [ ] `npm run check:parity` clean; `TV-ArtDir` + `TV-QC` R-Gate sign-off on Stage preview & `opengraph-image`
- [ ] Promote `status: draft` → `status: scheduled` for Tuesday 6:00 AM PT / 9:00 AM ET release
