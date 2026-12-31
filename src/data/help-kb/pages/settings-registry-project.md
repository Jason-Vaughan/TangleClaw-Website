# Settings registry: project settings

Every per-project setting TangleClaw reads from the project's `.tangleclaw/project.json`, with its live default, how it is set, and where to read more. Each one says how it is changed: from the dashboard, with a route it names, or by hand in the file.

## Engine (`engine`)

The engine this project launches with. It is recorded when the project is created or attached (the global default engine, when none is chosen) and does not follow a later change of that default. A save takes an engine id; null changes nothing.

- Key: `engine` (project setting, type string|null)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `null`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-engines#choosing-an-engine-per-project

## Silent prime (`silentPrime`)

Deliver the session prime silently rather than as typed input.

- Key: `silentPrime` (project setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `true`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-continuity#launch-primes-and-handoffs

## Maintain FEATURES.md (`featureIndexEnabled`)

Have the wrap keep FEATURES.md up to date.

- Key: `featureIndexEnabled` (project setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `false`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-settings#project-settings

## May merge PRs (`mayMergePrs`)

A signed-in Operator can let a standalone project merge pull requests for its registered checkout. Off by default. The server records each change. Method limits and review holds still apply.

- Key: `mayMergePrs` (project setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: sensitive
- Default: `false`
- Routes: `PATCH /api/projects/:name`
- Read more: help-settings#project-settings

## Accept folder trust (`acceptFolderTrust`)

Whether TangleClaw accepts an engine's question whether this folder is trusted: it records the folder as trusted in the engine's own file before a launch, where it can, and answers the dialog with the engine profile's declared keys if it is positively observed. Off when nothing set it; a project created in TangleClaw starts with it on, and an attached repository keeps it off. Only the Operator may change it: PATCH from a project's own session answers 403 OPERATOR_ONLY, and the home folder, the disk root, the projects folder and every folder above one of them are never written as trusted.

- Key: `acceptFolderTrust` (project setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: sensitive
- Default: `false`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-troubleshooting#folder-trust-dialogs

## Maintain PROJECT-MAP.md (`projectMapEnabled`)

Have the wrap keep PROJECT-MAP.md up to date.

- Key: `projectMapEnabled` (project setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `false`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-settings#project-settings

## Release mode (`releaseMode`)

Whether a wrap may cut a release: off (never), agent (when release readiness is ready), operator (only when the operator asks). While nobody has chosen (null) it follows versionBumpEnabled. A save takes one of the three words.

- Key: `releaseMode` (project setting, type string|null)
- Exposure: ui (control in `public/ui.js`)
- Risk: sensitive
- Default: `null`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-settings#project-settings

## Version bump enabled (legacy) (`versionBumpEnabled`)

The switch releaseMode replaces, still read when releaseMode is unset: false means off. A settings save carrying either key writes both.

- Key: `versionBumpEnabled` (project setting, type boolean)
- Exposure: api
- Risk: sensitive
- Default: `true`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-settings#project-settings

## Version file path (`versionFilePath`)

Explicit version file relative to the project root; null probes version.json, then package.json, then pyproject.toml.

- Key: `versionFilePath` (project setting, type string|null)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `null`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-settings#project-settings

## Wrap opens a PR (`wrapAutoPrEnabled`)

After an auto-branched wrap commit, push and open a PR back to the original branch.

- Key: `wrapAutoPrEnabled` (project setting, type boolean)
- Exposure: file — set it by hand in `.tangleclaw/project.json`; no settings PATCH accepts it
- Risk: sensitive
- Default: `true`
- Routes: none returns or saves it
- Read more: help-settings#project-settings

## Keep the session after a wrap (`wrapKeepSessionRunning`)

What a completed wrap does to the session when the caller did not say: true keeps it running, false ends it. While nobody has chosen (null) the wrap ends it. A save takes true or false only.

- Key: `wrapKeepSessionRunning` (project setting, type boolean|null)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `null`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-settings#project-settings

## Wrap summary sections (`wrapSections`)

Which continuity wrap-summary sections render; null means all of them.

- Key: `wrapSections` (project setting, type array|null)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `null`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-continuity#wrapping-a-session

## Wrap step overrides (`wrapStepOverrides`)

Per-step wrap overrides keyed by step id (enabled, blocker, prompt, coveragePaths). {} runs the full shipped pipeline.

- Key: `wrapStepOverrides` (project setting, type object)
- Exposure: api
- Risk: safe
- Default: `{}`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-continuity#wrapping-a-session

## Provenance watermark (`provenanceWatermark`)

An opt-in provenance comment at the top of the private files TangleClaw generates for the project.

- Key: `provenanceWatermark` (project setting, type object|null)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `null`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-settings#project-settings

## Default launch mode (`defaultLaunchMode`)

The engine launch-mode key this project launches in by default; it belongs to the project's current engine and resets to default when the engine changes.

- Key: `defaultLaunchMode` (project setting, type string)
- Exposure: ui (control in `public/ui.js`)
- Risk: sensitive
- Default: `"default"`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-engines#launch-modes

## Show the launch-mode picker (`showLaunchModePicker`)

Offer the launch-mode picker instead of launching directly in the default mode.

- Key: `showLaunchModePicker` (project setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: sensitive
- Default: `true`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-engines#launch-modes

## Orchestration key reference (`orchestrationKeyRef`)

Where this project's own key for its orchestration profile is kept, as file:<path> or env:<NAME>, never the key itself. null uses the profile's.

- Key: `orchestrationKeyRef` (project setting, type string|null)
- Exposure: file — set it by hand in `.tangleclaw/project.json`; no settings PATCH accepts it
- Risk: sensitive
- Default: `null`
- Routes: none returns or saves it
- Read more: help-settings#project-settings

## Project rules (`rules`)

Core enforcement rules (always on) and opt-in extension rules, rendered into the engine's project instructions.

- Key: `rules` (project setting, type object)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `{"core":{"changelogPerChange":true,"jsdocAllFunctions":true,"unitTestRequirements":true,"sessionWrapProtocol":true,"porthubRegistration":true},"extensions":{...`
- Routes: `PATCH /api/projects/:name`
- Read more: help-settings#project-settings

## Ports block (`ports`)

An empty block every project file carries. Nothing reads it: the ports a project holds are leases in PortHub (GET /api/ports).

- Key: `ports` (project setting, type object)
- Exposure: file — set it by hand in `.tangleclaw/project.json`; no settings PATCH accepts it
- Risk: safe
- Default: `{}`
- Routes: none returns or saves it
- Read more: help-troubleshooting#port-conflicts

## Project quick commands (`quickCommands`)

Quick command buttons for this project, as {label, command} pairs. They are saved, but no page shows them yet: session pages show the global ones.

- Key: `quickCommands` (project setting, type array)
- Exposure: api
- Risk: safe
- Default: `[]`
- Routes: `PATCH /api/projects/:name`
- Read more: help-settings#project-settings

## Tags (`tags`)

Free-form tags for filtering the project list; the admin-fleet-utility-seat tag hides a utility seat from ordinary lists.

- Key: `tags` (project setting, type array)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `[]`
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-fleets-and-roles#utility-seats-and-tags

## Eval audit mode (`evalAuditMode`)

The session-quality judge: whether it runs, which judge model, sampling cadence, cost cap per session and retention. A save takes enabled only; the rest is changed by hand in .tangleclaw/project.json.

- Key: `evalAuditMode` (project setting, type object)
- Exposure: ui (control in `public/ui.js`)
- Risk: sensitive
- Default: `{"enabled":false,"judgeModel":"claude-haiku-4-5","gateCascade":true,"sampling":{"enabled":true,"routineInterval":3,"alwaysScoreFirst":5,"alwaysScoreLast":3,"...`
- Routes: `PATCH /api/projects/:name`
- Read more: help-models-and-quota#eval-audit-mode-and-its-cost

## Test command (`testCommand`)

The command a wrap runs as the project's test suite; null skips the step.

- Key: `testCommand` (project setting, type string|null)
- Exposure: file — set it by hand in `.tangleclaw/project.json`; no settings PATCH accepts it
- Risk: sensitive
- Default: `null`
- Routes: none returns or saves it
- Read more: help-settings#project-settings

## Lint command (`lintCommand`)

The command a wrap runs as the project's linter; null skips the step.

- Key: `lintCommand` (project setting, type string|null)
- Exposure: file — set it by hand in `.tangleclaw/project.json`; no settings PATCH accepts it
- Risk: sensitive
- Default: `null`
- Routes: none returns or saves it
- Read more: help-settings#project-settings

## Launch sequence (`launchSequence`)

Per-project launch settings: where a paste-only engine's rules come from (pasteRules), how long a launch may stay unready (unreadyWindowMinutes), and who clears a held launch (recoveryMode).

- Key: `launchSequence` (project setting, type object)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `{"pasteRules":"pull","unreadyWindowMinutes":10,"recoveryMode":"operator"}`
- Routes: `PATCH /api/projects/:name`
- Read more: help-continuity#launch-primes-and-handoffs

## Release prepare command (`releasePrepareCommand`)

A command the wrap runs when it cuts a release, for files the release needs besides the version file and CHANGELOG.md.

- Key: `releasePrepareCommand` (project setting, type string|null)
- Exposure: file — set it by hand in `.tangleclaw/project.json`; no settings PATCH accepts it
- Risk: sensitive
- Default: `null`
- Routes: none returns or saves it
- Read more: help-settings#project-settings

## Workload nudge (`workloadNudge`)

Whether a session whose workload report expired is nudged, with what text, and which coordinator is told after how many minutes when the nudge goes unanswered. With no coordinator to tell, TangleClaw records that the operator is owed the news, and a notice goes out only while the Discord bridge is on.

- Key: `workloadNudge` (project setting, type object|null)
- Exposure: api
- Risk: safe
- Default: `null`
- Routes: `PATCH /api/projects/:name`
- Read more: help-fleets-and-roles#workload-receipts-and-nudges

## Lifecycle policy (`lifecyclePolicy`)

A coordinator's governed-refresh cadence: role refresh interval, the low-context threshold, and the longest deferral allowed.

- Key: `lifecyclePolicy` (project setting, type object|null)
- Exposure: file — set it by hand in `.tangleclaw/project.json`; no settings PATCH accepts it
- Risk: safe
- Default: `null`
- Routes: none returns or saves it
- Read more: help-continuity#governed-refresh-and-rotation

## Reply guidance (`replyGuidance`)

One line that replaces the standard text on how to reply, in the project's switchboard instructions and wake messages. null keeps the standard text.

- Key: `replyGuidance` (project setting, type string|null)
- Exposure: file — set it by hand in `.tangleclaw/project.json`; no settings PATCH accepts it
- Risk: safe
- Default: `null`
- Routes: none returns or saves it
- Read more: help-advisor-and-discord#switchboard-messages

## Suppress non-actionable wakes (`suppressNonActionableWakes`)

Do not wake an idle session while every unread switchboard message is only a shared-document notice. An ordinary message still wakes it, also one that needs no reply, unless a sender on the same TangleClaw server sent it with --no-wake.

- Key: `suppressNonActionableWakes` (project setting, type boolean)
- Exposure: file — set it by hand in `.tangleclaw/project.json`; no settings PATCH accepts it
- Risk: safe
- Default: `false`
- Routes: none returns or saves it
- Read more: help-advisor-and-discord#switchboard-messages

## Decision authority policy (`decisionAuthorityPolicy`)

The authority class a decision request falls back to when it names none (human, architect, pm, role-based, autonomous-within-lease). Every class still answers through the Operator or a server-verified release lease.

- Key: `decisionAuthorityPolicy` (project setting, type string|null)
- Exposure: api
- Risk: sensitive
- Default: `null`
- Routes: `PATCH /api/projects/:name`
- Read more: help-advisor-and-discord#waiting-on-you-decisions

## Fleet Coordinator / Decider (`fleetCoordinator`)

Whether this project may provision and govern its own sibling fleet. Granted by a signed-in Operator through POST /api/tc/fleet/coordinator, never by the project.

- Key: `fleetCoordinator` (project setting, type boolean)
- Exposure: ui (control in `public/fleet-coordinator-ui.js`)
- Risk: sensitive
- Default: `false`
- Routes: `GET /api/tc/fleet/coordinator`, `POST /api/tc/fleet/coordinator`
- Read more: help-fleets-and-roles#fleet-coordinators

## Model (`model`)

The model id this project launches with. It is cleared when the engine changes. While absent, or null, the global default model applies if the project runs the global default engine; otherwise the engine chooses.

- Key: `model` (project setting, type string|null)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-models-and-quota#choosing-a-model

## Reasoning effort (`effort`)

The reasoning effort this project launches with, for an engine that has the choice. It is cleared when the engine changes. While absent, or null, the global default effort applies if the project runs the global default engine; otherwise the engine chooses.

- Key: `effort` (project setting, type string|null)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-models-and-quota#choosing-a-model

## Join the switchboard (`medusaEnabled`)

Whether this project's sessions join the Medusa switchboard when they start. Off while absent.

- Key: `medusaEnabled` (project setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-advisor-and-discord#switchboard-messages

## Wake on messages (`medusaWake`)

Whether an idle session is woken when a switchboard message arrives. Off while absent.

- Key: `medusaWake` (project setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-troubleshooting#a-session-that-will-not-wake

## Allow sub-agents (`subagentParallelizationEnabled`)

Whether a session of this project may split its work among sub-agents, on an engine that has them. That spends their turns as well. Not allowed while absent.

- Key: `subagentParallelizationEnabled` (project setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: sensitive
- Default: none is stored; the text above says what happens while it is absent
- Routes: `GET /api/projects/:name`, `PATCH /api/projects/:name`
- Read more: help-settings#project-settings

## Active plan (`activePlan`)

The plan file a wrap updates, as a file name in the project's plans directory. The wrap clears it once that plan is done or gone. While absent, or null, the wrap looks for the plan itself and asks when it finds more than one.

- Key: `activePlan` (project setting, type string|null)
- Exposure: ui (control in `public/session.js`)
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: `PATCH /api/projects/:name`
- Read more: help-continuity#wrapping-a-session

## Wrap merge method (`wrapMergeMethod`)

How a wrap's own pull request is merged: squash, merge or rebase. While absent the project's Prawduct merge strategy applies, then squash.

- Key: `wrapMergeMethod` (project setting, type string)
- Exposure: file — set it by hand in `.tangleclaw/project.json`; no settings PATCH accepts it
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: none returns or saves it
- Read more: help-continuity#wrapping-a-session

## Merge methods allowed by hand (`mergeMethods`)

Which merge methods the Integrator may use by hand on this checkout's repository, read by the gh and curl merge-role-guard wrappers. If this setting is absent or null, the repository decides which methods it supports, within any standalone constraint that applies to the caller. A non-empty subset of merge, squash and rebase bounds all three; any other value refuses every method. TangleClaw's own fleet and repository stay true-merge-only whatever this says. Grants no authority: role, hold, review and exact-head gates are unchanged.

- Key: `mergeMethods` (project setting, type array|null)
- Exposure: file — set it by hand in `.tangleclaw/project.json`; no settings PATCH accepts it
- Risk: sensitive
- Default: none is stored; the text above says what happens while it is absent
- Routes: none returns or saves it
- Read more: help-settings#project-settings

## Announce new sessions (`startupAnnounceEnabled`)

Whether a session that starts is announced to the project's other live sessions over the switchboard. While absent it is announced only when the TANGLECLAW_STARTUP_ANNOUNCE_ENABLED environment variable is on.

- Key: `startupAnnounceEnabled` (project setting, type boolean)
- Exposure: file — set it by hand in `.tangleclaw/project.json`; no settings PATCH accepts it
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: none returns or saves it
- Read more: help-advisor-and-discord#switchboard-messages

## Repository footprint (`repoFootprint`)

hands-off: TangleClaw never creates or changes a file git tracks in this project; its guide goes into an untracked file and a wrap only records. While absent, or with any other word, TangleClaw maintains its files as usual.

- Key: `repoFootprint` (project setting, type string)
- Exposure: file — set it by hand in `.tangleclaw/project.json`; no settings PATCH accepts it
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: none returns or saves it
- Read more: help-settings#project-settings
