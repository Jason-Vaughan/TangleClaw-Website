---
title: "From Fleet Orchestration to Benchmark Leadership"
subtitle: "How seven TangleClaw agent seats and a Linux compute node with separation of powers built a zero-LLM memory adapter that reached first or tied for first in every column of memory-bench v0.1 — and then ran it into real documentation to publish where it breaks."
summary: "How a TangleClaw fleet (7 agent seats + Linux node) built tangleclaw-hybrid: first or tied for first on memory-bench v0.1 (self-reported)."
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
readTime: "11 min"
metrics:
  - label: "R@5 & R@10"
    value: "1.00"
    qualifier: "all 5 classes · self-reported"
    tone: "accent"
  - label: "Answer & Verbatim"
    value: "0.96"
    qualifier: "answer 0.927, verbatim 0.915 on 20 unseen seeds"
    tone: "accent"
  - label: "Abstains When Absent"
    value: "1.00"
    qualifier: "12/12 absent_attribute · 0.01 false abstain"
    tone: "gold"
  - label: "Real-Docs Diagnostic"
    value: "32/60 (53%)"
    qualifier: "2x next best on SilverBullet · 22/30 refused"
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

Most multi-agent coding demos stop at a green local test or a synthetic cherry-pick. We wanted to test something harder: what happens when a governed TangleClaw fleet enters an active, public open-source benchmark — [`tonydzi/sqlite-graph-memory`](https://github.com/tonydzi/sqlite-graph-memory) (`memory-bench v0.1`) — ships upstream pull requests, puts its December candidates through a sealed audit, and then stress-tests its own top-scoring adapter against messy real documentation to publish exactly where it fails?

The short version: on December 29, 2026, upstream merged [`PR #183`](https://github.com/tonydzi/sqlite-graph-memory/pull/183) (`1c3ba341`), placing our zero-LLM `tangleclaw-hybrid` adapter **first or tied for first in every column** of [`bench/LEADERBOARD.md`](https://github.com/tonydzi/sqlite-graph-memory/blob/main/bench/LEADERBOARD.md) (`1.00` R@5, `1.00` R@10, `0.96` answer, `0.96` verbatim cite, `1.00` faithful quotes [tied across all 11 rows], `1.00` abstains when absent, `0.01` false abstain — **self-reported**, as upstream CI does not rerun it yet).

Then we refused to stop there. Running that exact frozen adapter on 301 real MIT-licensed SilverBullet documentation pages dropped accuracy from `93%` on unseen synthetic seeds down to `32/60` (`53%`) and `22/30` refusals (`21/28` excluding two answer-key mistakes we froze and disclosed in `errata.json`) — still twice the right answers of the next-best adapter we tested, yet well below our own `26/30` refusal bar. We published those failure modes right beside the win, opened [`Issue #184`](https://github.com/tonydzi/sqlite-graph-memory/issues/184) and [`PR #204`](https://github.com/tonydzi/sqlite-graph-memory/pull/204) to add an opt-in real-docs diagnostic track upstream, and co-signed an internal 15-rule Anti-Benchmaxing Test Policy on December 29, 2026, after these runs, documenting four places our own run fell short.

We didn't get there with one clever prompt in one chat window. We worked as a fleet, with **separation of powers, sealed evaluation, and ego-free rejection gates**.

---

## 1. Fleet Architecture: Separation of Powers

If the same agent that tunes an adapter also reads the test questions — or grades its own merge — leaderboard numbers climb toward `1.00` while real-world generalization quietly rots. Inside TangleClaw, we structured the `SGM-03` fleet (seven agent seats plus a dedicated Linux compute node) so no seat both built a candidate and judged it:

| Fleet Seat | Role & Mandate | Explicit Boundary (What It Could NOT Do) |
| :--- | :--- | :--- |
| **Operator (Lord JSON) → `SGM-PM`** | Owned charter scope, wave dispatches, and upstream maintainer communication. | Did not write adapter code or see the sealed synthetic kit. Lord JSON spot-checked 15 of the 90 SilverBullet questions before that run. |
| **`SGM-Lane-A`, `SGM-Lane-B`, `SGM-Lane-C`** | Builder lanes with separate scopes, working on development seeds and the public vault. `Lane-B` also wrote one rewording set for the Track 2C probe without seeing `Lane-C`'s rules. | Did not have access to the sealed kit. They received scores and descriptions of the faults, not the questions. |
| **`SGM-Einstein`** | Max-tier reasoning Architect. Woke sparingly for **one single surgical turn** *after* Attempt 1 failed, designing the Track 2B-v2 path-scoring architecture. | Touched `0` repository files. |
| **`SGM-INT`** | Integrator responsible for SHA-pinned green merges onto fork staging (`exp/sgm-03-base`). | Kept `origin/main` untouched; refused unverified commits. |
| **`Monad-1`** | Dedicated Linux compute node (AMD Threadripper 9970X / Blackwell GPU) pinned to exact upstream CPU libraries (`torch==2.4.1+cpu`, `transformers==4.57.6`, `sentence-transformers==3.4.1`). | Ran the Linux checks: `0/91` synthetic replies differ from the macOS CPU run, and `0/630` real-docs replies differ from the earlier Mac runs (`tangleclaw-hybrid` on the Mac's GPU, the others on its CPU). Also ran `2,070`-question rewording sweeps blind to sealed kits. |
| **`SGM-Arc-PRR`** | Adversarial auditor: a separate AI session in our own fleet, not an outside reviewer. It could reject any candidate, and it reviewed the upstream pull requests and their descriptions. | Did not build the candidates. Kept the sealed kit uncommitted and off limits to builders. Locked the pass marks before any candidate was scored; later rulings brought the contract to 19 (`R1–R19`). |

That separation mattered. Of five sealed audit attempts, `SGM-Arc-PRR` rejected three. Each rejection was written down and counted against a limit of three attempts per track.

---

## 2. Starting From Zero-ML & Listening to Upstream (`PR #177`)

Reliable agent memory comes down to four mechanics: find the right note, quote it word-for-word, know when a decision was replaced (`superseded_by`), and refuse when the answer is not in the vault.

Our no-model row, `tangleclaw-style`, was first merged in November (`PR #87`) and reworked in December (`PR #177`, merged December 27, `8089100f`). The current version is a Python/SQLite reference pipeline with no models: Okapi BM25 ranking, decay-weighted 1-hop outgoing wikilink promotion, YAML `superseded_by` lineage resolution (dropping replaced decisions from present-tense queries while preserving historical lookups), and a capitalized-entity abstention gate.

In v1 review, **Mycroft**, the maintainer's AI co-founder, caught a subtle **zero-overlap 1-hop trap**: gating linked neighbor notes on `BM25 > 0` silently blocked linked notes phrased with different words than the question. Fixing that lifted `tangleclaw-style` v2 from `R@5 0.77` to **`0.80`** — the top zero-ML retrieval row on the board, **CI-reproduced** with `0.0000` drift (`10/10` temporal, `10/10` `absent_entity`).

Then Mycroft pointed at the hardest gap left on the leaderboard: `absent_attribute` abstention — questions naming a real entity in the vault while asking for a detail that was never recorded — sat at `0.00` for eight of the ten systems then on the board (the two `sqlite-graph-memory` rows had `0.33`). Could we take that on next?

---

## 3. The Graveyard of Rejections (Sans-Ego Audit Trail)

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

## 4. What Shipped: `tangleclaw-hybrid` (`PR #183`)

After Track 2B's first attempt failed, we woke `SGM-Einstein` for one turn (`0` files edited) to design the path-scoring architecture. Builders then took it through Attempts 2 and 3. The resulting adapter — `tangleclaw-hybrid`, merged in [`PR #183`](https://github.com/tonydzi/sqlite-graph-memory/pull/183) (`1c3ba341`) — uses **zero LLMs, zero API keys, and zero new packages**, relying strictly on upstream `bench/requirements.txt` pins:

1. **Dense Retrieval (`intfloat/multilingual-e5-base`):** Retrieves candidate notes by meaning, solving zero-overlap paraphrase queries where pure BM25 scores `0.00`.
2. **Short-Path Reranking (`Alibaba-NLP/gte-reranker-modernbert-base`):** Scores 1-to-3 sentence paths (single sentences and 1-link pairs across wikilinks with grammatical-subject hop binding) instead of whole walls of text.
3. **Extractive Span & Abstention Gate (`deepset/deberta-v3-base-squad2`, CC-BY-4.0):** Either picks an answer span in the path, and the adapter quotes that whole sentence, or refuses when the passage does not answer the question.

### Upstream `memory-bench v0.1` Leaderboard (`202` Notes · `91` Questions)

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

Look carefully at the exact wording those numbers support — and what they do **not** support:

- **First or tied for first in every column:** every single row on the board ties at `1.00` on `faithful quotes`, so the leaderboard claim is always framed precisely as first or tied for first.
- **Self-reported provenance:** `tangleclaw-hybrid` is **self-reported** because upstream CI does not rerun the 3-model pipeline yet (`tangleclaw-style` and `plain-rag` are both `CI-reproduced`). We verified reproducibility ourselves on a 4-vCPU GitHub Actions `ubuntu-latest` runner: `5m50s` cold (`~3.4 s/question`), `3.1 GiB` peak RSS, `0.0000` drift, and `0/91` diffs between macOS CPU and `Monad-1` Linux CPU.
- **Zero made-up quotes — NOT "zero hallucinations":** Because `deberta-v3-base-squad2` extracts literal spans from retrieved notes, `tangleclaw-hybrid` never invents fake quotes (`1.00` faithful quotes). It can still return the **wrong** real span for a question, which is a wrong answer — not perfection.
- **Unseen synthetic generalization:** Across 20 unseen synthetic seeds, `tangleclaw-hybrid` held `0.971` R@5, `0.986` R@10, `0.927` answer accuracy (`0.915` verbatim cite), `0.998` abstention, and `0.022` false abstain (vs. `0.426` answer and `0.455` abstention for `tangleclaw-style` v2 on the same 20 seeds). On `absent_attribute`, it abstained `12/12` (`1.00`). One refusal rule was added after a deleted-fact check on the committed synthetic vault failed, so the committed row is explicitly disclosed as not fully blind.

---

## 5. The Reality Check: Where It Breaks on Real Docs & Rewordings

Synthetic vaults share templates. If we had stopped at `1.00` / `0.96` / `1.00` and declared victory, we would have hidden the most important lesson of the entire sprint.

### Rewordings and Deleted Facts
When we pushed `tangleclaw-hybrid` off the benchmark's phrasing templates, two clear structural limits appeared:

- **Rewording sensitivity:** On unseen-seed vaults, answer accuracy drops from `0.93` as written to **`0.43–0.79` across six rewording sets** — worst on short, keyword-style queries, where lost answers are a mix of false refusals and wrong spans.
- **Deleted-fact failures:** In template wording it nearly always refuses when a simple fact is deleted (`518/521` on unseen vaults). When the deleted-fact question is reworded or the gap is indirect, it still guesses wrong far too often:
  - **`108 / 774`** wrong answers on reworded deleted facts
  - **`144 / 160`** wrong answers when the sentence describing an unnamed project or decision is deleted
  - **`132 / 210`** wrong answers when the last fact of a two-step question is deleted

### 301 Real MIT SilverBullet Pages (`Issue #184` & `PR #204`)
Next, we pinned **301 public MIT-licensed SilverBullet documentation pages** (`005e079c`, flattened with `2,123` adjusted link targets) and ran our frozen `PR #183` adapter alongside **six unchanged adapters from `main`** (`tangleclaw-style` in the same test, the other five after those results were known) on **90 AI-authored questions** — with zero tuning on the vault:

- `60` questions written by `SGM-Arc-PRR` (which had audited our adapter code)
- `30` questions written by standalone ChatGPT after reading 30 pages (without seeing any adapter code)
- Note: public SilverBullet pages may also overlap with pretraining data of the evaluated open-weight models, and four other leaderboard systems (`mem0-local`, `fidelis`, `mempalace`, `second-brain`) were not run on this track.

| System (Unchanged From `main` / `#183`) | Right / 60 | Wrongly Refused / 60 | Refused / 30 | Handled Right / 90 | R@5 |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **`tangleclaw-hybrid` (`#183`)** | **32** *(53%)* | 16 | 22 *(21/28 w/o errata)* | **54** | **0.683** *(lowest)* |
| `plain-rag` | 16 | 0 | 0 | 16 | 0.742 |
| `bm25` | 16 | 2 | 0 | 16 | 0.733 |
| `sqlite-fts5` | 16 | 0 | 0 | 16 | 0.700 |
| `tangleclaw-style` v2 | 11 | 3 | 1 | 12 | 0.767 |
| `sqlite-graph-memory-vector` | 7 | 38 | 30 | 37 | 0.767 |
| `sqlite-graph-memory` | 7 | 38 | 30 | 37 | 0.733 |

Read both halves of that table together:

1. **Where hybrid held up:** With zero LLMs and zero made-up quotes, `tangleclaw-hybrid` delivered **twice as many right answers** as the next-best adapters we tested (`32/60` vs. `16/60` for `plain-rag`, `bm25`, and `sqlite-fts5`, which all refused `0/30`; `12/20` right and `6/10` refused on ChatGPT's blind 30 vs. `8/20` and `0/10` for `plain-rag`). Both `sqlite-graph-memory` rows refused `30/30` only by over-refusing `38/60` answerable questions (`7/60` right, `37/90` total).
2. **Where hybrid broke — and where our own answer key broke:**
   - Moving from synthetic templates to real documentation cut `tangleclaw-hybrid` from `93%` to **`32/60` (`53%`)**, with **`20/52` answers marked wrong** (or should have been refusals).
   - It posted the **lowest `R@5` (`0.683`)** of the seven systems on SilverBullet (though with a wide `95% CI` of `-0.225 to +0.050` against `0.767`).
   - It refused **`22/30`** unanswerable questions — missing our own pre-registered `26/30` bar. Even worse, two "unanswerable" questions (`a047` and `a051`) turned out to be answered in the SilverBullet docs. Rather than silently patching scores, we froze v1 and documented both in `errata.json` (`22/29` without `a047`; **`21/28`** without both — still below `26/30`).

Upstream agreed to an opt-in real-docs track in [`Issue #184`](https://github.com/tonydzi/sqlite-graph-memory/issues/184). Our [`PR #204`](https://github.com/tonydzi/sqlite-graph-memory/pull/204) is open and passes all nine upstream checks, though those checks do not rerun this track. All seven systems pass our `--reproduce` check on a Mac with `0.0000` drift, and `0/630` replies differ between the Linux run and the earlier Mac runs. The questions are now public, so SilverBullet v1 is an open diagnostic and can never be a blind test again.

---

## 6. What Came Out of It: The 15-Rule Anti-Benchmaxing Policy

On December 29, 2026, after these runs, `SGM-PM` and `SGM-Arc-PRR` co-signed an internal 15-rule **Anti-Benchmaxing Test Policy** governing every future evaluation run: never mix open regressions with sealed blind tests; lock rules, pass marks, and commit SHAs before scoring; double-check unanswerable keys before running; never silently edit post-scoring errors (`errata.json` only); and permanently retire any kit the moment it is exposed or published.

Crucially, we wrote that internal policy on December 29, 2026, **after** these runs — and included a self-audit explicitly listing **four places `SGM-03` itself fell short**:

1. **Reused hand-written adversarial kit** across all five synthetic attempts (`Rules 6 & 8`).
2. **Auditor wrote 60 of 90 SilverBullet questions** after inspecting adapter code (`Rule 4`, partially mitigated by adding 30 blind ChatGPT questions).
3. **One pass mark moved** prior to the SilverBullet run and decided the refusal outcome (`Rule 2`).
4. **Two answer-key errors (`a047`, `a051`)** slipped past pre-run checks (`Rule 9`, frozen and disclosed in `errata.json`).

---

## 7. What Fleet Governance Changed

Anyone can point an AI coding agent at a benchmark repository and watch it chase a metric until it overfits. The harder problem — and the reason we built TangleClaw — is setting up the work so that agents do not grade their own homework, failed experiments stay on the record, and public claims point to a commit and a check.

When your builders, architect, integrator, compute node and auditor work in separate TangleClaw seats, coordinated over the Medusa Switchboard, a wrong claim has to get past more than one of them. These are working rules, not technical locks, and section 6 lists where we broke our own.

**Want to run a governed research fleet on your own Mac?** Inspect the [Research Cell Fleet Pack](/marketplace/research-cell), walk through the [macOS Setup Guide](/setup), or check the public results in the upstream links above. The sealed audit scores are our own and cannot be rerun from there.
