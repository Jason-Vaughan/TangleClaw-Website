---
title: "Dual R-Gate Autonomous QA: Why One Model Should Never Grade Its Own Homework"
subtitle: "Placeholder draft for Week 2 — how TangleClaw fleets pair a creative/architect reviewer with a cross-model adversarial QC seat and SHA-256 artifact locking before anything reaches the human operator."
summary: "Draft placeholder: Inside TangleClaw's Dual R-Gate workflow — cross-model adversarial QC, deterministic diffs, and byte-identical keeper hashes."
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
readTime: "7 min"
metrics:
  - label: "Sign-Off Gates"
    value: "2 Independent"
    qualifier: "Creative/Architect + Adversarial QC"
    tone: "accent"
  - label: "Boundary Tolerance"
    value: "MAD <= 4.0"
    qualifier: "Frame-level visual continuity check"
    tone: "neutral"
  - label: "Keeper Re-Render"
    value: "0s (SHA-256)"
    qualifier: "Approved keepers stream-copied byte-identical"
    tone: "gold"
---

> **DRAFT PLACEHOLDER (NOT QUEUED FOR PRODUCTION):** This Week 2 placeholder renders on `stage.tangleclaw.com` for editorial queue review only. The Tuesday 6:00 AM PT / 9:00 AM ET GitHub Action will **never** publish `status: draft` content until Lord JSON approves final evidence and promotes `status` to `scheduled`.

## Planned Narrative Arc

### 1. The Self-Grading Failure Mode
- Explain why asking the same agent session that built a UI, video cut, or PR to "double-check its own work" produces polite rubber-stamping instead of defect detection.
- Frame the TangleClaw architectural answer: **Dual Screening Room Sign-Off (`R-Gate`)** — zero deliverables reach the operator until two independent seats certify `ACCEPT` against the exact artifact SHA-256 hash.

### 2. Anatomy of a Dual R-Gate Fleet
- **Pre-Flight (`D-Gate`):** Creative/Architectural direction locked with exact coordinates, bounding-box invariants (`>= 24px` padding), and root-cause mapping *before* builders write code.
- **Gate 1 — Intent & Design Review (`TV-ArtDir` / Architect):** Verifies visual hierarchy, brand tokens, typography, and narrative intent.
- **Gate 2 — Cross-Model Adversarial QC (`TV-QC`):** Runs on an independent seat/model to extract rendered PNG frames, check boundary continuity (`MAD <= 4.0`), inspect `0.1s` RMS audio envelopes, and audit text/layout regressions without attachment to the implementation.
- **Immutable Keeper Locking:** Approved segments marked `★ KEEPER` are hash-locked and byte-copied unchanged (`0s` re-render time), isolating diffs strictly to modified components.

### 3. Evidence & Metrics to Plug In Before Scheduling
- `[TODO — Lord JSON / TV-Obsr]`: Select 1–2 concrete, public-safe sprint examples (e.g., TangleClaw website/brand QA or sanitized TangleVision motion pipeline metrics) showing real defects caught by `R-Gate` before reaching Operator Dailies.
- `[TODO — TV-ArtDir]`: Provide a clean before/after defect-catch diagram or rendered PNG diff frame (zero private paths, stripped PNG metadata).

### 4. Honest Trade-Offs & Operational Cost
- Document the real overhead of running two verification passes (token cost, round-trip latency, false-positive friction) and explain when Dual R-Gate pays for itself vs. when single-pass CI is sufficient.

### 5. Pre-Publish Verification Checklist
- [ ] Operator-approved public-safe metrics & screenshots attached
- [ ] Zero private hostnames, local paths, or unapproved client details (`npm run check:parity` clean)
- [ ] `TV-ArtDir` + `TV-QC` R-Gate sign-off on `opengraph-image` and Stage preview
- [ ] Promote `status: draft` → `status: scheduled` for target Tuesday 6:00 AM PT / 9:00 AM ET release
