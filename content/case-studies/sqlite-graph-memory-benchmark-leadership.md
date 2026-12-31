---
title: "From Fleet Orchestration to Benchmark Leadership"
subtitle: "How a TangleClaw fleet — whose own AI auditor rejected three of its five sealed attempts — reached first or tied for first in every column of an open-source memory benchmark without an LLM, then threw their own winner at 301 messy real pages to show where it breaks."
summary: "How a governed TangleClaw fleet reached first or tied for first on memory-bench without an LLM — and published where it broke on 301 real docs."
publishedAt: "2027-01-05"
status: "scheduled"
format: "case-study"
category: "Benchmarks"
verificationStatus: "self-reported"
verificationNote: "tangleclaw-hybrid (PR #183, merged) is self-reported on upstream bench/LEADERBOARD.md; tangleclaw-style (PR #177) and plain-rag are CI-reproduced."
author: "Jason Vaughan & SGM Fleet"
fleetRoles:
  - "SGM-PM"
  - "SGM-Lane-A"
  - "SGM-Lane-B"
  - "SGM-Lane-C"
  - "SGM-Einstein"
  - "SGM-INT"
  - "SGM-Arc-PRR"
  - "Monad-1"
tangleclawVersion: "v6.8.x–v6.9.1"
projectUrl: "https://github.com/tonydzi/sqlite-graph-memory"
tags:
  - "Benchmarks"
  - "Agent Memory"
  - "Separation of Powers"
  - "Anti-Benchmaxing"
  - "Zero-LLM"
seoKeywords:
  - "AI agent memory benchmark"
  - "sqlite-graph-memory benchmark"
  - "multi-agent fleet orchestration case study"
  - "anti-benchmaxing evaluation"
  - "zero-LLM RAG reranker abstention"
featured: true
readTime: "5 min"
metrics:
  - label: "Found the Right Note"
    value: "100%"
    qualifier: "Recall@5 & Recall@10 · self-reported"
    tone: "accent"
  - label: "Answered Without an LLM"
    value: "96%"
    qualifier: "3 small local models · zero API keys"
    tone: "accent"
  - label: "Knew When to Say \"I Don't Know\""
    value: "100%"
    qualifier: "22 of 22 absent questions · synthetic vault"
    tone: "gold"
  - label: "Real-World Stress Test"
    value: "2× next best"
    qualifier: "53% on 301 messy docs · misses published"
    tone: "neutral"
proofLinks:
  - label: "Upstream Leaderboard (bench/LEADERBOARD.md)"
    url: "https://github.com/tonydzi/sqlite-graph-memory/blob/main/bench/LEADERBOARD.md"
    kind: "leaderboard"
  - label: "Merged PR #177 — tangleclaw-style v2 (CI-reproduced)"
    url: "https://github.com/tonydzi/sqlite-graph-memory/pull/177"
    kind: "pr"
  - label: "Merged PR #183 — tangleclaw-hybrid (1c3ba341, self-reported)"
    url: "https://github.com/tonydzi/sqlite-graph-memory/pull/183"
    kind: "pr"
  - label: "Upstream Issue #184 — Opt-in real public-docs track"
    url: "https://github.com/tonydzi/sqlite-graph-memory/issues/184"
    kind: "issue"
  - label: "PR #204 — SilverBullet real-docs track"
    url: "https://github.com/tonydzi/sqlite-graph-memory/pull/204"
    kind: "pr"
caveats:
  - "tangleclaw-hybrid is self-reported on upstream bench/LEADERBOARD.md (upstream CI does not rerun it yet; tangleclaw-style and plain-rag are CI-reproduced)."
  - "Faithful quotes is 1.00 across all 11 leaderboard rows (zero made-up quotes, NOT zero hallucinations — hybrid had 20 of its 52 SilverBullet answers marked wrong, and it also gives wrong answers on deleted facts)."
  - "On vaults from unseen seeds, accuracy drops from 0.93 as written to 0.43–0.79 across six rewording sets; wrong answers on deleted facts: 108/774 (reworded), 144/160 (unnamed description), 132/210 (last fact of a two-step question)."
  - "On 301 real MIT SilverBullet pages (90 AI-authored questions: 60 by our auditor who saw adapter code, 30 by ChatGPT without seeing code, plus training-data overlap caveat), hybrid scored 32/60 (53%; 12/20 on ChatGPT), refused 22/30 (21/28 excluding answer-key errata a047 and a051 — below our 26/30 bar), and posted the lowest R@5 (0.683)."
  - "An internal 15-rule Anti-Benchmaxing Test Policy was co-signed on December 29, 2026, after these runs, and explicitly documents four places SGM-03 itself fell short."
charts:
  - id: "memory-bench-v01-comparison"
    title: "memory-bench v0.1 — Answer Accuracy vs. Abstention When Absent"
    subtitle: "Synthetic vault: 202 notes · 91 questions (69 answerable, 22 unanswerable). Source: upstream bench/LEADERBOARD.md."
    type: "grouped-bar"
    unit: "ratio"
    footnote: "tangleclaw-hybrid and mempalace are self-reported; all other shown rows are CI-reproduced. Faithful quotes ties at 1.00 across all 11 rows. 8 of 11 rows shown; sqlite-graph-memory, second-brain and sqlite-fts5 are in the table below."
    series:
      - label: "tangleclaw-hybrid"
        value: 0.96
        secondaryValue: 1.00
        highlight: true
        badge: "self-reported"
      - label: "fidelis 0.2.0"
        value: 0.42
        secondaryValue: 0.18
        badge: "CI"
      - label: "tangleclaw-style"
        value: 0.42
        secondaryValue: 0.45
        badge: "CI"
      - label: "bm25"
        value: 0.42
        secondaryValue: 0.36
        badge: "CI"
      - label: "mempalace 3.11.0"
        value: 0.42
        secondaryValue: 0.00
        badge: "self-reported"
      - label: "mem0-local 2.2.1"
        value: 0.36
        secondaryValue: 0.14
        badge: "CI"
      - label: "sqlite-graph-memory-vector"
        value: 0.33
        secondaryValue: 0.45
        badge: "CI"
      - label: "plain-rag"
        value: 0.33
        secondaryValue: 0.18
        badge: "CI"
  - id: "silverbullet-real-docs-diagnostic"
    title: "Real-Docs Reality Check — 301 MIT SilverBullet Pages (90 AI Questions)"
    subtitle: "Answerable right (out of 60) vs. unanswerable refused (out of 30) across 7 unchanged adapters. Zero tuning on vault."
    type: "grouped-bar"
    unit: "count"
    footnote: "Open diagnostic (PR #204). Hybrid refused 22/30 as scored (21/28 excluding answer-key errata a047 & a051, under our 26/30 bar). Both sqlite-graph-memory rows refused 30/30 by also refusing 38/60 answerable questions. Four other board systems were not run."
    series:
      - label: "tangleclaw-hybrid (#183)"
        value: 32
        secondaryValue: 22
        highlight: true
        badge: "54/90 · R@5 .683"
      - label: "plain-rag"
        value: 16
        secondaryValue: 0
        badge: "16/90 · R@5 .742"
      - label: "bm25"
        value: 16
        secondaryValue: 0
        badge: "16/90 · R@5 .733"
      - label: "sqlite-fts5"
        value: 16
        secondaryValue: 0
        badge: "16/90 · R@5 .700"
      - label: "tangleclaw-style v2"
        value: 11
        secondaryValue: 1
        badge: "12/90 · R@5 .767"
      - label: "sqlite-graph-memory-vector"
        value: 7
        secondaryValue: 30
        badge: "37/90 · R@5 .767"
      - label: "sqlite-graph-memory"
        value: 7
        secondaryValue: 30
        badge: "37/90 · R@5 .733"
---

If you have ever relied on AI agents across more than a few work sessions, you know they forget things. That is annoying.

What actually breaks production work is much worse: **they guess with complete confidence when the answer is not in your notes.** They quote a deadline that moved six months ago, cite an outdated policy because it used louder keywords, or invent a plausible reply instead of admitting the vault is silent.

Reliable agent memory comes down to four simple human behaviors: find the right note, quote it word-for-word, know when a decision was replaced, and say *"I don't know"* when a fact simply isn't there.

We first joined [`sqlite-graph-memory`](https://github.com/tonydzi/sqlite-graph-memory)'s open-source memory benchmark (`memory-bench v0.1`) in November 2026 with a small no-model entry. In late December, we sent our TangleClaw fleet back to do better. The goal was not just to score well. It was to see whether a team of AI agents working with clear separation of powers could ship genuinely honest engineering — and resist the temptation to game the scoreboard.

---

## Why We Gave One Agent Veto Power Over the Rest

When you ask a single AI chat window to optimize a benchmark score, it can end up like a student who has seen the answer key. The leaderboard number goes up while real-world usefulness does not.

Inside TangleClaw, we organized the work the way a disciplined engineering org operates — seven agent seats plus a dedicated Linux compute machine — so **no single seat both built a candidate and judged it**:

- **The Coordinator (`SGM-PM`)** managed scope, dispatches, and upstream communication with the repository maintainers, without writing adapter code.
- **Three Builder Lanes** iterated in parallel on development vaults and the public benchmark, never seeing the sealed test questions.
- **The Senior Architect (`SGM-Einstein`)** stayed asleep until the first three-model attempt failed — then woke for **one single surgical turn** (touching zero repository files) to sketch the winning design.
- **The Integrator** merged only verified, passing commits onto a staging branch.
- **The Linux Compute Machine (`Monad-1`)** reran our tests on Linux, compared the replies with our Mac runs, and executed large stress sweeps.
- **The Devil's Advocate (`SGM-Arc-PRR`)** — a separate AI session inside our own fleet, not an outside reviewer — kept the sealed synthetic test kit uncommitted and off limits to the builders, locked the pass marks before any candidate was scored, and held full power to reject any attempt or pull request.

Most of what the fleet built never shipped. Out of **five sealed audit attempts, our internal auditor rejected three**. We also dropped two ideas during development, stopped a promising question-splitting track after a blind probe showed essentially zero gain, and voluntarily held back a passing keyword upgrade after real documentation exposed it as a synthetic-only win.

The defining moment happened on Attempt 2 of our winning track. Across twenty unseen synthetic vaults, the candidate hit `95.7%` on deleted-fact refusals — a number that would have been easy to ship. On the committed deleted-fact check, though, it got `23` out of `26` when the locked bar was `24`.

Our auditor kept the bar and rejected the candidate. The audit report named the fault: the system was quoting a *linked note's* own fact as if it belonged to the subject of the question. The builders fixed it, and Attempt 3 passed, with `25` of `26` on the committed check and `99.4%` (`518` of `521`) on twenty new unseen vaults. The fix also made some reworded questions worse.

---

## Three Small Local Models — Zero Cloud APIs

When the maintainer's AI co-founder, **Mycroft**, reviewed our earlier no-model submission (`tangleclaw-style`), it spotted a tricky link-traversal bug, and later asked whether we wanted to take on the hardest gap left. Eight of the ten systems then on the board never refused (`0%`) when asked for a missing detail about something that was in the notes.

To solve that without calling ChatGPT, Claude, or any cloud API, we used three small open-weight models that run on the library versions the benchmark already pins. Our first three-model design failed its audit, so the Architect redesigned how it scores evidence. The result has three steps:

<!-- visual:pipeline -->

1. **Find by meaning:** Search notes semantically so questions phrased with different words still surface the right pages.
2. **Connect short chains:** Score tiny one-to-three sentence evidence chains (including one-hop links) instead of feeding noisy walls of text.
3. **Verify or say "I don't know":** A small extractive reader either picks an answer span — and our adapter quotes that whole sentence word-for-word — or refuses when the passage does not answer the question.

Because the system can only quote text that actually exists in the vault, it achieves **zero made-up quotes**. *(Notice the precision: zero made-up quotes is **not** zero hallucinations — quoting the wrong real sentence is still a wrong answer, and as you'll see in a moment, it still makes plenty of those on messy real docs.)*

---

## From `42%` Answered to `96%`

On December 29, 2026, the upstream maintainer merged our three-model adapter (`tangleclaw-hybrid`, [`PR #183`](https://github.com/tonydzi/sqlite-graph-memory/pull/183)).

Compared to our earlier no-model baseline (currently 8th of 11 rows on the board, and CI-reproduced), `tangleclaw-hybrid` landed **first or tied for first in every single column** of `memory-bench v0.1` as of December 30, 2026 — finding `100%` of the right notes, answering `96%` correctly without an LLM, and refusing `100%` of unanswerable questions with only `1%` false refusals.

<!-- visual:headline-chart -->

Three caveats belong right beside that headline. Every system on the board ties at `100%` on faithful quotes. `tangleclaw-hybrid` is currently marked **self-reported** because upstream's automated CI does not rerun the three-model pipeline yet (we ran and verified it ourselves on a standard 4-vCPU GitHub Actions Linux runner with `0.0000` drift). And the score is not fully blind: we added one refusal rule after a check on this same public vault failed. On twenty unseen synthetic vaults, the adapter answered `93%` correctly.

---

## The Plot Twist: Throwing Our Own Winner at 301 Messy Real Pages

A `96%` headline looks great in a launch thread, but we already knew it was not the whole story.

Synthetic benchmarks share clean templates. A system that crushes lab flashcards can still fall apart the moment it meets real human writing.

So before `PR #183` was merged, we had already tested the same adapter on **301 real, messy SilverBullet documentation pages**. We used 90 AI-authored questions: 60 written by our auditor, who had seen our adapter code, and 30 by ChatGPT, which had not. We ran it against `tangleclaw-style` first, then added five more unchanged adapters from the repo once those results were known. Nothing was tuned on these pages.

The results were humbling — and genuinely illuminating:

- **Accuracy dropped sharply:** Moving from unseen synthetic vaults (`93%`) to real messy documentation cut `tangleclaw-hybrid` down to **`53%` (`32` of `60` right)**, with `20` of its `52` answers marked wrong.
- **It missed our own refusal bar:** It refused `22` of `30` unanswerable questions (`21` of `28` excluding two mistakes we discovered in our own answer key and disclosed in `errata.json` rather than hiding) — below the `26/30` bar we had set. It also posted the lowest top-5 retrieval recall (`68.3%`) of the seven systems tested.
- **It still got the most right:** With zero LLMs and zero made-up quotes, it gave **twice as many right answers** as the next-best of the other six adapters we tested (`32/60` vs. `16/60` for plain dense search, BM25, and SQLite FTS5, which refused `0/30` unanswerable questions).

We also ran rewording and deleted-fact stress tests on unseen synthetic vaults — where accuracy dropped to `43%–79%` on reworded questions and the system still guessed wrong far too often when the question about a missing fact was reworded or the gap was indirect.

We put those results in the description of `PR #183` itself, opened [`Issue #184`](https://github.com/tonydzi/sqlite-graph-memory/issues/184) and [`PR #204`](https://github.com/tonydzi/sqlite-graph-memory/pull/204) to contribute the opt-in real-docs diagnostic upstream, and on December 29, 2026 co-signed an internal 15-rule anti-benchmaxing policy — explicitly listing **four places our own run fell short**.

---

## What Fleet Governance Changed

Anyone can point an AI coding agent at a benchmark and watch it chase a score until it overfits. The harder problem — and the reason we built TangleClaw — is setting up the work so that agents do not grade their own homework, failed experiments stay on the record, and public claims point to a real commit and a real check.

When your builders, architect, integrator, compute node, and auditor work in separate TangleClaw seats coordinated over the Medusa Switchboard, a wrong claim has to get past more than one of them. These are **working rules, not technical locks** — and the Technical Appendix below lists four places where this run fell short of the policy we wrote afterward.

**Ready to run a governed fleet on your own Mac?** Explore the [Research Cell Fleet Pack](/marketplace/research-cell), walk through the [macOS Setup Guide](/setup), or scroll into the [Technical Appendix](#appendix) for every table, commit SHA, rejection, and failure fraction.

<!-- appendix -->

## Technical Appendix: Full Benchmark Data & Audit Ledger

*This is a summary of our records as of December 30, 2026. The public results can be checked in upstream [`tonydzi/sqlite-graph-memory`](https://github.com/tonydzi/sqlite-graph-memory). The sealed audit scores are our own and cannot be rerun from there.*

### A. Fleet Architecture & Separation of Powers

We structured the `SGM-03` fleet (seven agent seats plus a dedicated Linux compute node) so no seat both built a candidate and judged it:

| Fleet Seat | Role & Mandate | Explicit Boundary |
| :--- | :--- | :--- |
| **Operator (Lord JSON) → `SGM-PM`** | Owned charter scope, wave dispatches, and upstream maintainer communication. | Did not write adapter code or see the sealed synthetic kit. Lord JSON spot-checked 15 of the 90 SilverBullet questions before that run. |
| **`SGM-Lane-A`, `SGM-Lane-B`, `SGM-Lane-C`** | Builder lanes with separate scopes, working on development seeds and the public vault. `Lane-B` also wrote one rewording set for the Track 2C probe without seeing `Lane-C`'s rules. | Did not have access to the sealed kit. They received scores and descriptions of the faults, not the questions. |
| **`SGM-Einstein`** | Max-tier reasoning Architect. Woke sparingly for **one single surgical turn** *after* Attempt 1 failed, designing the Track 2B-v2 path-scoring architecture. | Touched `0` repository files. |
| **`SGM-INT`** | Integrator responsible for SHA-pinned green merges onto fork staging (`exp/sgm-03-base`). | Kept `origin/main` untouched; refused unverified commits. |
| **`Monad-1`** | Dedicated Linux compute node (AMD Threadripper 9970X / Blackwell GPU) pinned to exact upstream CPU libraries (`torch==2.4.1+cpu`, `transformers==4.57.6`, `sentence-transformers==3.4.1`). | Ran the Linux checks: `0/91` synthetic replies differ from the macOS CPU run, and `0/630` real-docs replies differ from the earlier Mac runs (`tangleclaw-hybrid` on the Mac's GPU, the others on its CPU). Also ran `2,070`-question rewording sweeps blind to sealed kits. |
| **`SGM-Arc-PRR`** | Adversarial auditor: a separate AI session in our own fleet, not an outside reviewer. It could reject any candidate, and it reviewed the upstream pull requests and their descriptions. | Did not build the candidates. Kept the sealed kit uncommitted and off limits to builders. Locked the pass marks before any candidate was scored; later rulings brought the contract to 19 (`R1–R19`). |

That separation mattered. Of five sealed audit attempts, `SGM-Arc-PRR` rejected three. Each rejection was written down and counted against a limit of three attempts per track.

---

### B. From Zero-ML (`PR #87` → `PR #177`) to Three Local Models (`PR #183`)

Our no-model row, `tangleclaw-style`, was first merged in November (`PR #87`) and reworked in December (`PR #177`, merged December 27, `8089100f`). The current version is a Python/SQLite reference pipeline with no models: Okapi BM25 ranking, decay-weighted 1-hop outgoing wikilink promotion, YAML `superseded_by` lineage resolution (dropping replaced decisions from present-tense queries while preserving historical lookups), and a capitalized-entity abstention gate.

In v1 review, **Mycroft**, the maintainer's AI co-founder, caught a subtle **zero-overlap 1-hop trap**: gating linked neighbor notes on `BM25 > 0` silently blocked linked notes phrased with different words than the question. Fixing that lifted `tangleclaw-style` v2 from `R@5 0.77` to **`0.80`** — the top zero-ML retrieval row on the board, **CI-reproduced** with `0.0000` drift (`10/10` temporal, `10/10` `absent_entity`). Mycroft then pointed at `absent_attribute` abstention, which sat at `0.00` for eight of the ten systems then on the board (the two `sqlite-graph-memory` rows had `0.33`).

After Track 2B's first attempt failed, we woke `SGM-Einstein` for one turn (`0` files edited) to design the path-scoring architecture. Builders then took it through Attempts 2 and 3. The resulting adapter — `tangleclaw-hybrid`, merged in [`PR #183`](https://github.com/tonydzi/sqlite-graph-memory/pull/183) (`1c3ba341`) — uses **zero LLMs, zero API keys, and zero new packages**, relying strictly on upstream `bench/requirements.txt` pins:

1. **Dense Retrieval (`intfloat/multilingual-e5-base`):** Retrieves candidate notes by meaning, solving zero-overlap paraphrase queries where pure BM25 scores `0.00`.
2. **Short-Path Reranking (`Alibaba-NLP/gte-reranker-modernbert-base`):** Scores 1-to-3 sentence paths (single sentences and 1-link pairs across wikilinks with grammatical-subject hop binding) instead of whole walls of text.
3. **Extractive Span & Abstention Gate (`deepset/deberta-v3-base-squad2`, CC-BY-4.0):** Either picks an answer span in the path, and the adapter quotes that whole sentence, or refuses when the passage does not answer the question.

---

### C. Complete Rejection & Audit Ledger

Most of what we tried did not ship. Of five sealed audit attempts, three were rejected and two passed. We also dropped two ideas during development, stopped one after a probe, and held back one version that had passed its audit:

| Track / Attempt | What We Tried | Outcome & Exact Evidence |
| :--- | :--- | :--- |
| **`T1-B` (Zero-ML)** | Word-stem abstention check | **DROPPED IN DEVELOPMENT** — raised false abstains to `0.183` on our development seeds. Never sent to a sealed audit. |
| **`T1-A` (Zero-ML)** | Upgraded lexical pipeline | **REJECTED, THEN PASSED, THEN HELD BACK** — attempt 1 failed on a sentence-splitting bug. Attempt 2 passed: answer accuracy `0.420 → 0.768` (`0.753` on 20 unseen seeds). The auditor later found a crash the audit had missed, and it was fixed. Then it scored `10/60` against `11/60` for v2 on 301 SilverBullet pages, so we did not submit it. |
| **`Track 2A` (Neural)** | Early two-model prototype | **DROPPED IN DEVELOPMENT** — `0.162` false abstain on development seeds. Never sent to a sealed audit. |
| **`Track 2B` Attempt 1** | First three-model design | **REJECTED** — failed 4 hard gates. |
| **`Track 2B-v2` Attempt 2** (`9ff0cd8e`) | Path scorer | **REJECTED BY ONE CASE** — abstained on `23/26` deleted facts where the mark was `24/26`. The same test on 20 unseen vaults gave `95.7%` (`493/515`). The cause was a linked note's own fact being quoted as the answer. We kept the mark and added a second gate: at least `95%` on 20 new unseen vaults. |
| **`Track 2B-v2` Attempt 3** (`aa4d1701`) | Grammatical-subject hop binding | **PASSED** — cleared `25/26` committed and **`518/521` (`99.4%`)** on 20 unseen deleted-fact seeds (at a documented trade-off on some reworded queries). |
| **`Track 2C` ("Resolve-Then-Ask")** | Question-splitting architecture | **STOPPED CLEANLY** — frozen blind probe across 10 retired seeds and `2,070` reworded questions on `Monad-1` (including `Lane-B`'s blind rewording set) showed `+0.009` net (`95% CI -0.006 to +0.024`). Immediate stop with `0/3` sealed attempts spent. |

The rejection of Attempt 2 (`23/26` against `24/26`) shows why we separate the roles. With `95.7%` on unseen vaults, one missed case would have been easy to explain away. Keeping the mark led us to the real bug.

---

### D. Upstream `memory-bench v0.1` Leaderboard (`202` Notes · `91` Questions)

*Source: verbatim from upstream [`bench/LEADERBOARD.md`](https://github.com/tonydzi/sqlite-graph-memory/blob/main/bench/LEADERBOARD.md) as of December 30, 2026 (`69` answerable, `22` with no answer in the vault).*

| System | R@5 | R@10 | Answer | Verbatim Cite | Faithful Quotes | Abstains When Absent | False Abstain ↓ | CI-Reproduced |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| **`tangleclaw-hybrid`** (`reference`) | **1.00** | **1.00** | **0.96** | **0.96** | **1.00** | **1.00** | **0.01** | **self-reported** |
| `plain-rag` (`reference`) | 0.93 | 0.94 | 0.33 | 0.33 | 1.00 | 0.18 | 0.20 | yes |
| `sqlite-graph-memory-vector` (`0.3.0`) | 0.88 | 0.92 | 0.33 | 0.33 | 1.00 | 0.45 | 0.26 | yes |
| `mem0-local` (`2.2.1`) | 0.87 | 0.92 | 0.36 | 0.36 | 1.00 | 0.14 | 0.13 | yes |
| `fidelis` (`0.2.0`) | 0.86 | 0.93 | 0.42 | 0.42 | 1.00 | 0.18 | 0.16 | yes |
| `sqlite-graph-memory` (`0.3.0`) | 0.85 | 0.91 | 0.33 | 0.33 | 1.00 | 0.45 | 0.26 | yes |
| `mempalace` (`3.11.0`) | 0.82 | 0.88 | 0.42 | 0.42 | 1.00 | 0.00 | 0.03 | self-reported |
| **`tangleclaw-style`** (`reference`, `#177`) | 0.80 | 0.80 | 0.42 | 0.42 | 1.00 | 0.45 | 0.04 | **yes** |
| `bm25` (`reference`) | 0.77 | 0.79 | 0.42 | 0.42 | 1.00 | 0.36 | 0.04 | yes |
| `second-brain` (`df9d96e8cf3c`) | 0.76 | 0.76 | 0.42 | 0.42 | 1.00 | 0.00 | 0.04 | yes |
| `sqlite-fts5` (`reference`) | 0.76 | 0.76 | 0.42 | 0.42 | 1.00 | 0.00 | 0.04 | yes |

- **First or tied for first in every column:** Every single row on the board ties at `1.00` on `faithful quotes`, so the leaderboard claim is always framed precisely as first or tied for first.
- **Self-reported provenance & compute cost:** `tangleclaw-hybrid` is **self-reported** because upstream CI does not rerun the 3-model pipeline yet (`tangleclaw-style` and `plain-rag` are both `CI-reproduced`). Verified on a 4-vCPU GitHub Actions `ubuntu-latest` runner: `5m50s` cold (`~3.4 s/question`), `3.1 GiB` peak RSS, `0.0000` drift, and `0/91` diffs between macOS CPU and `Monad-1` Linux CPU.
- **Unseen synthetic generalization:** Across 20 unseen synthetic seeds, `tangleclaw-hybrid` held `0.971` R@5, `0.986` R@10, `0.927` answer accuracy (`0.915` verbatim cite), `0.998` abstention, and `0.022` false abstain (vs. `0.426` answer and `0.455` abstention for `tangleclaw-style` v2 on the same 20 seeds). On `absent_attribute`, it abstained `12/12` (`1.00`). One refusal rule was added after a deleted-fact check on the committed synthetic vault failed, so the committed row is explicitly disclosed as not fully blind.

---

### E. Rewordings, Deleted-Fact Fractions & 301-Page SilverBullet Diagnostic (`Issue #184` & `PR #204`)

- **Rewording sensitivity:** On unseen-seed vaults, answer accuracy drops from `0.93` as written to **`0.43–0.79` across six rewording sets** — worst on short, keyword-style queries, where lost answers are a mix of false refusals and wrong spans.
- **Deleted-fact failures:** In template wording it nearly always refuses when a simple fact is deleted (`518/521` on unseen vaults). When the deleted-fact question is reworded or the gap is indirect, it still guesses wrong far too often:
  - **`108 / 774`** wrong answers on reworded deleted facts
  - **`144 / 160`** wrong answers when the sentence describing an unnamed project or decision is deleted
  - **`132 / 210`** wrong answers when the last fact of a two-step question is deleted

We pinned **301 public MIT-licensed SilverBullet documentation pages** (`005e079c`, flattened with `2,123` adjusted link targets) and ran our frozen `PR #183` adapter alongside **six unchanged adapters from `main`** (`tangleclaw-style` in the same test, the other five after those results were known) on **90 AI-authored questions** (`60` written by `SGM-Arc-PRR`, which had audited our adapter code; `30` written by standalone ChatGPT after reading 30 pages without seeing adapter code; public SilverBullet pages may also overlap with pretraining data of the evaluated open-weight models, and four other leaderboard systems — `mem0-local`, `fidelis`, `mempalace`, `second-brain` — were not run on this track):

| System (Unchanged From `main` / `#183`) | Right / 60 | Wrongly Refused / 60 | Refused / 30 | Handled Right / 90 | R@5 |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **`tangleclaw-hybrid` (`#183`)** | **32** *(53%)* | 16 | 22 *(21/28 w/o errata)* | **54** | **0.683** *(lowest)* |
| `plain-rag` | 16 | 0 | 0 | 16 | 0.742 |
| `bm25` | 16 | 2 | 0 | 16 | 0.733 |
| `sqlite-fts5` | 16 | 0 | 0 | 16 | 0.700 |
| `tangleclaw-style` v2 | 11 | 3 | 1 | 12 | 0.767 |
| `sqlite-graph-memory-vector` | 7 | 38 | 30 | 37 | 0.767 |
| `sqlite-graph-memory` | 7 | 38 | 30 | 37 | 0.733 |

- On ChatGPT's blind 30 questions: `tangleclaw-hybrid` got `12/20` right and `6/10` refused vs. `8/20` and `0/10` for `plain-rag`.
- Hybrid had `20/52` answers marked wrong (or should have been refusals), posted the lowest `R@5` (`0.683`, wide `95% CI -0.225 to +0.050` against `0.767`), and refused `22/30` (`22/29` without `a047`; **`21/28`** excluding both answer-key mistakes `a047` and `a051` frozen and disclosed in `errata.json` — under our `26/30` bar). Both `sqlite-graph-memory` rows refused `30/30` by also wrongly refusing `38/60` answerable questions (`7/60` right, `37/90` total).
- Upstream agreed to an opt-in real-docs track in [`Issue #184`](https://github.com/tonydzi/sqlite-graph-memory/issues/184). Our [`PR #204`](https://github.com/tonydzi/sqlite-graph-memory/pull/204) was merged on December 31, 2026. Upstream's CI does not rerun this track, so its results are self-reported. All seven systems pass our `--reproduce` check on a Mac with `0.0000` drift, and `0/630` replies differ between the Linux run and the earlier Mac runs. The questions are now public, so SilverBullet v1 is an open diagnostic and can never be a blind test again.

---

### F. Internal 15-Rule Anti-Benchmaxing Policy & Four Self-Audit Gaps

On December 29, 2026, after these runs, `SGM-PM` and `SGM-Arc-PRR` co-signed an internal 15-rule **Anti-Benchmaxing Test Policy** governing future evaluation runs: never mix open regressions with sealed blind tests; lock rules, pass marks, and commit SHAs before scoring; double-check unanswerable keys before running; never silently edit post-scoring errors (`errata.json` only); and permanently retire any kit the moment it is exposed or published.

Crucially, we wrote that internal policy on December 29, 2026, **after** these runs — and included a self-audit explicitly listing **four places `SGM-03` itself fell short**:

1. **Reused hand-written adversarial kit** across all five synthetic attempts (`Rules 6 & 8`).
2. **Auditor wrote 60 of 90 SilverBullet questions** after inspecting adapter code (`Rule 4`, partially mitigated by adding 30 blind ChatGPT questions).
3. **One pass mark moved** prior to the SilverBullet run and decided the refusal outcome (`Rule 2`).
4. **Two answer-key errors (`a047`, `a051`)** slipped past pre-run checks (`Rule 9`, frozen and disclosed in `errata.json`).

Check the public results directly in the upstream links above. The sealed audit scores are our own and cannot be rerun from there.
