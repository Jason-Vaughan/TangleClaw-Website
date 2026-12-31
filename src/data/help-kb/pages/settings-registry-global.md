# Settings registry: global settings

Every global setting TangleClaw reads from its `config.json`, with its live default, how it is set, and where to read more. Each one says how it is changed: from the dashboard, with a route it names, or by hand in the file.

## Server port (`serverPort`)

The port TangleClaw's own HTTP(S) listener binds. The installer pins TANGLECLAW_PORT=3102 via launchd, so the effective installed default is 3102. Changing it needs a restart.

- Key: `serverPort` (global setting, type number)
- Exposure: api
- Risk: sensitive
- Default: `3101`
- Routes: `GET /api/config`, `PATCH /api/config`
- Takes effect after a restart
- Read more: help-settings#global-settings

## Terminal (ttyd) port (`ttydPort`)

The port the ttyd terminal emulator listens on, loopback only; in caddy ingress mode it is swapped for a Unix socket. Nothing addresses it directly.

- Key: `ttydPort` (global setting, type number)
- Exposure: api
- Risk: sensitive
- Default: `3100`
- Routes: `GET /api/config`, `PATCH /api/config`
- Takes effect after a restart
- Read more: help-settings#global-settings

## Default engine (`defaultEngine`)

Preferred engine for new projects and for Admin-PM when it pins none. Used only when that engine is installed; otherwise the first installed engine is substituted and the substitution is logged. Change the default engine from Settings or with PATCH /api/config.

- Key: `defaultEngine` (global setting, type string)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `"claude"`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-engines#change-the-default-engine

## Default model (`defaultModel`)

Model id a session launches with when neither its project nor the launch names one and it runs the global default engine; null lets the engine choose. An id the engine does not offer is refused.

- Key: `defaultModel` (global setting, type string|null)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `null`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-models-and-quota#choosing-a-model

## Default effort (`defaultEffort`)

Reasoning effort a session launches with when neither its project nor the launch names one and it runs the global default engine, where that engine has the choice; null lets the engine choose.

- Key: `defaultEffort` (global setting, type string|null)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `null`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-models-and-quota#choosing-a-model

## Admin Fleet Settings (`master`)

Admin Fleet Settings control Admin-PM's accessLevel (read-only, suggest, write), pinned engine/model/effort, launch mode and its engine, scope and startup. “Skip routine shared document updates” (suppressNonActionableWakes) is on by default. It keeps new routine notices out of the Admin-PM inbox and prevents older notices from waking Admin-PM on their own. Upgrades preserve saved choices. No settings route returns its API token (apiToken). Only the Operator can enable "May set up projects and fleets" (fleetProvisioningEnabled). It is off by default and requires write access and an active API token. Save leaves it alone. Lowering access turns it off. It grants API permission only. Stricter Hard rules can prevent use, including the shipped “Read-only” rule limiting changes to session lifecycle actions. New projects start with folder trust. Version 2 adds seats to an existing fleet with a Fleet Coordinator. They answer to that coordinator and start in Bypass by default, without permission questions. For earlier grants the Operator must turn the switch off and back on to consent to version 2 before adding seats. Admin-PM needs a direct instruction from the Operator in the Operator's own window before archiving or unregistering a project or removing a group member. Discord and other sessions cannot give it. The server checks the switch, access level, API token, authority generation and consent version. It cannot verify who gave the instruction.

- Key: `master` (global setting, type object)
- Exposure: ui (control in `public/api-helper.js`)
- Risk: sensitive
- Default: `{"accessLevel":"read-only","engine":null,"model":null,"effort":null,"launchMode":"default","scope":"all","autoStart":false,"suppressNonActionableWakes":true}`
- Routes: `GET /api/config`, `PATCH /api/config`, `GET /api/master/status`
- Read more: help-fleets-and-roles#admin-pm

## Projects directory (`projectsDir`)

Root directory for managed projects. Defaults outside ~/Documents, ~/Desktop and ~/Downloads, which macOS protects; an install that chose a directory keeps it.

- Key: `projectsDir` (global setting, type string)
- Exposure: ui (control in `public/setup.js`)
- Risk: sensitive
- Default: `"~/Projects"`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#global-settings

## Delete password (`deletePassword`)

Password required for destructive operations (killing sessions, deleting projects). Stored as a scrypt hash; never returned by any API.

- Key: `deletePassword` (global setting, type string|null)
- Exposure: ui (control in `public/setup.js`)
- Risk: sensitive
- Secret: the value is never shown, returned or logged
- Routes: `PATCH /api/config`, `POST /api/setup/complete`
- Read more: help-troubleshooting#password-prompts-and-refusals

## Global quick commands (`quickCommands`)

The quick command buttons every session page offers, as {label, command} pairs.

- Key: `quickCommands` (global setting, type array)
- Exposure: api
- Risk: safe
- Default: `[{"label":"git status","command":"git status"},{"label":"git log","command":"git log --oneline -5"},{"label":"ls","command":"ls -la"}]`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#global-settings

## Theme (`theme`)

Dashboard theme: dark, light or high-contrast.

- Key: `theme` (global setting, type string)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `"dark"`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#global-settings

## Idle chime (`chimeEnabled`)

Play a chime when a session goes idle.

- Key: `chimeEnabled` (global setting, type boolean)
- Exposure: ui (control in `public/setup.js`)
- Risk: safe
- Default: `true`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#global-settings

## Chime muted (`chimeMuted`)

Temporarily silence the idle chime without turning it off.

- Key: `chimeMuted` (global setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `false`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#global-settings

## Peek mode (`peekMode`)

How a session peek opens: drawer, modal or alert.

- Key: `peekMode` (global setting, type string)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `"drawer"`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#global-settings

## Ignored port-lease projects (`ignoredLeaseProjects`)

Project names the dashboard's port-lease import banner has been told to ignore (the "Ignore" / "Not a project" buttons).

- Key: `ignoredLeaseProjects` (global setting, type array)
- Exposure: ui (control in `public/landing.js`)
- Risk: safe
- Default: `[]`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#global-settings

## Port scanner (`portScannerEnabled`)

Whether PortHub scans this machine for listeners that no lease records.

- Key: `portScannerEnabled` (global setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `true`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-troubleshooting#port-conflicts

## Port scanner interval (`portScannerIntervalMs`)

How often the port scanner runs, in milliseconds.

- Key: `portScannerIntervalMs` (global setting, type number)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `60000`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-troubleshooting#port-conflicts

## Disk warning threshold (`diskWarningThresholdPercent`)

Disk-usage percentage at which the dashboard header shows a warning.

- Key: `diskWarningThresholdPercent` (global setting, type number)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `85`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#global-settings

## Behind-origin check (`behindOriginCheckEnabled`)

Whether the dashboard fetches origin/main to say when the live checkout is behind. A network call to GitHub, at most every 15 minutes while a dashboard polls; TC_BEHIND_ORIGIN_DISABLED=1 disables it from outside the config.

- Key: `behindOriginCheckEnabled` (global setting, type boolean)
- Exposure: api
- Risk: sensitive
- Default: `true`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#global-settings

## Setup complete (`setupComplete`)

Whether the first-run wizard finished.

- Key: `setupComplete` (global setting, type boolean)
- Exposure: internal — Written by the setup wizard itself (PATCH /api/config from public/setup.js) and set true automatically for installs that predate it; not an operator choice.
- Risk: safe
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#global-settings

## HTTPS on the server's own listener (`httpsEnabled`)

Serve HTTPS from TangleClaw itself (direct ingress). No effect in caddy mode, where Caddy terminates TLS.

- Key: `httpsEnabled` (global setting, type boolean)
- Exposure: ui (control in `public/setup.js`)
- Risk: sensitive
- Default: `true`
- Routes: `GET /api/config`, `PATCH /api/config`
- Takes effect after a restart
- Read more: help-settings#https-and-remote-access

## HTTPS certificate path (`httpsCertPath`)

PEM certificate file for the server's own HTTPS listener.

- Key: `httpsCertPath` (global setting, type string|null)
- Exposure: ui (control in `public/setup.js`)
- Risk: sensitive
- Default: `null`
- Routes: `GET /api/config`, `PATCH /api/config`
- Takes effect after a restart
- Read more: help-settings#https-and-remote-access

## HTTPS key path (`httpsKeyPath`)

PEM private-key file for the server's own HTTPS listener. A path, not the key itself.

- Key: `httpsKeyPath` (global setting, type string|null)
- Exposure: ui (control in `public/setup.js`)
- Risk: sensitive
- Default: `null`
- Routes: `GET /api/config`, `PATCH /api/config`
- Takes effect after a restart
- Read more: help-settings#https-and-remote-access

## Ingress mode (`ingressMode`)

direct: TangleClaw serves its own port. caddy: Caddy fronts it, owns TLS and the operator's front door (caddyHttpsPort). Switch with node scripts/ingress-cutover.js --to caddy (or --to direct): a save alone moves neither the ports nor the Caddyfile.

- Key: `ingressMode` (global setting, type string)
- Exposure: api
- Risk: sensitive
- Default: `"direct"`
- Routes: `GET /api/config`, `PATCH /api/config`
- Takes effect after a restart
- Read more: help-settings#https-and-remote-access

## Bind all interfaces (`bindAllInterfaces`)

Accept dashboard connections from every interface instead of loopback only. The deliberate opt-out from the secure default: the dashboard can open shells. null means never chosen on an install that predates the setting. Restart to apply. Ignored in caddy mode.

- Key: `bindAllInterfaces` (global setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: sensitive
- Default: `false`
- Routes: `GET /api/config`, `PATCH /api/config`
- Takes effect after a restart
- Read more: help-settings#https-and-remote-access

## Public domain (`publicDomain`)

Public hostname for an ACME (Let's Encrypt) site on 443/80 in caddy mode. Also the first choice for links TangleClaw builds for a remote operator. Caddy takes it up when its Caddyfile is generated again: node scripts/ingress-cutover.js --to caddy.

- Key: `publicDomain` (global setting, type string|null)
- Exposure: api
- Risk: sensitive
- Default: `null`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#https-and-remote-access

## Caddy HTTPS port (`caddyHttpsPort`)

The port Caddy serves HTTPS on: the operator's front door in caddy mode. Caddy takes it up when its Caddyfile is generated again: node scripts/ingress-cutover.js --to caddy.

- Key: `caddyHttpsPort` (global setting, type number)
- Exposure: api
- Risk: sensitive
- Default: `8443`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#https-and-remote-access

## Caddy HTTP port (`caddyHttpPort`)

The port Caddy serves plain HTTP on; what a request there gets depends on caddyTailnetHost and caddyRemoteHttp. Caddy takes it up when its Caddyfile is generated again: node scripts/ingress-cutover.js --to caddy.

- Key: `caddyHttpPort` (global setting, type number)
- Exposure: api
- Risk: sensitive
- Default: `8080`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#https-and-remote-access

## Login required (`authEnabled`)

The master switch for TangleClaw's login gate (and Caddy's, in caddy mode). Off means an open install: operator actions that grant authority are refused until a login is on.

- Key: `authEnabled` (global setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: sensitive
- Default: `false`
- Routes: `GET /api/config`, `POST /api/auth/add-login`
- Read more: help-settings#login-and-operator-proof

## Admin username (`basicAuthUser`)

The admin account name behind the gate.

- Key: `basicAuthUser` (global setting, type string|null)
- Exposure: internal — Written together with the password hash by setup, by POST /api/auth/credential and by scripts/reset-admin.js, because Caddy's login pairs the two; never changed on its own.
- Risk: sensitive
- Routes: `GET /api/config`, `POST /api/auth/credential`
- Read more: help-settings#global-settings

## Admin password hash (`basicAuthHash`)

bcrypt hash of the admin password.

- Key: `basicAuthHash` (global setting, type string|null)
- Exposure: internal — Never returned by any API and never logged; written by setup, by POST /api/auth/credential and by scripts/reset-admin.js.
- Risk: sensitive
- Secret: the value is never shown, returned or logged
- Routes: `POST /api/auth/credential`
- Read more: help-settings#global-settings

## No-login choice time (`loginOptOutAt`)

When the operator chose to finish setup without a login; cleared once a login is on.

- Key: `loginOptOutAt` (global setting, type string|null)
- Exposure: internal — Written by POST /api/setup/complete when setup is finished without a login; a record, not a setting.
- Risk: sensitive
- Routes: `GET /api/config`, `POST /api/setup/complete`
- Read more: help-settings#global-settings

## Caddy remote HTTP site (`caddyRemoteHttp`)

Emit an additional gated plain-HTTP catch-all site in caddy mode, for hosts that cannot trust the local certificate. Caddy takes it up when its Caddyfile is generated again: node scripts/ingress-cutover.js --to caddy.

- Key: `caddyRemoteHttp` (global setting, type boolean)
- Exposure: file — set it by hand in `config.json`; no settings PATCH accepts it
- Also written by: adopted from a live Caddyfile that already has it, when setup or the ingress cutover reads that file (lib/caddy.js)
- Risk: sensitive
- Default: `false`
- Routes: `GET /api/config`
- Read more: help-settings#https-and-remote-access

## Canonical tailnet host (`caddyTailnetHost`)

The tailnet FQDN Caddy serves an additional gated HTTPS site for; the name the certificate and served-Host allowlist carry, and the one TangleClaw builds remote links from. Caddy takes it up when its Caddyfile is generated again: node scripts/ingress-cutover.js --to caddy.

- Key: `caddyTailnetHost` (global setting, type string|null)
- Exposure: file — set it by hand in `config.json`; no settings PATCH accepts it
- Also written by: adopted from a live Caddyfile that already has it, when setup or the ingress cutover reads that file (lib/caddy.js); POST /api/setup/generate-cert with reconcileTailnet, which moves it to the tailnet name this machine answers to now
- Risk: sensitive
- Default: `null`
- Routes: `GET /api/config`
- Read more: help-settings#https-and-remote-access

## Caddy access log path (`caddyAccessLogPath`)

Absolute path for an access log on every generated Caddy site that proxies to TangleClaw. Caddy takes it up when its Caddyfile is generated again: node scripts/ingress-cutover.js --to caddy.

- Key: `caddyAccessLogPath` (global setting, type string|null)
- Exposure: file — set it by hand in `config.json`; no settings PATCH accepts it
- Also written by: adopted from a live Caddyfile that already has it, when setup or the ingress cutover reads that file (lib/caddy.js)
- Risk: sensitive
- Default: `null`
- Routes: `GET /api/config`
- Read more: help-settings#https-and-remote-access

## Service-token gate (`serviceTokenEnabled`)

Require a bearer service token on the machine-to-machine routes (ports, shared docs, group sync).

- Key: `serviceTokenEnabled` (global setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: sensitive
- Default: `false`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#login-and-operator-proof

## Service token (`serviceToken`)

The fleet service token itself.

- Key: `serviceToken` (global setting, type string|null)
- Exposure: internal — Minted and rotated by POST /api/service-token/rotate and read through GET /api/service-token by a verified caller; never a value an operator types into config.
- Risk: sensitive
- Secret: the value is never shown, returned or logged
- Routes: `GET /api/service-token`, `POST /api/service-token/rotate`
- Read more: help-settings#global-settings

## Strip AI co-author trailers (`stripAiCoauthors`)

Remove Co-Authored-By trailers that name an AI from every new commit, through a git commit-msg hook TangleClaw installs in each managed project and in the git template for new repositories. A commit-msg hook or git template folder of your own is left alone, and then trailers are not removed there. Turning it off removes the hook where TangleClaw put it.

- Key: `stripAiCoauthors` (global setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: `true`
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#global-settings

## Advertise a Tailscale hostname (`tailscaleMode`)

Whether TangleClaw resolves this machine's tailnet hostname and offers it as an address. It never changes who can connect or how TLS is terminated. Off while absent.

- Key: `tailscaleMode` (global setting, type boolean)
- Exposure: ui (control in `public/ui.js`)
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-settings#https-and-remote-access

## Advisor settings (`advisor`)

The Advisor's engine, model, reasoning effort and whether it starts by itself. While absent the Advisor uses an installed engine with that engine's own model and does not start by itself. A change applies at its next launch.

- Key: `advisor` (global setting, type object)
- Exposure: ui (control in `public/ui.js`)
- Risk: sensitive
- Default: none is stored; the text above says what happens while it is absent
- Routes: `GET /api/config`, `GET /api/advisor/settings`, `POST /api/advisor/settings`
- Read more: help-advisor-and-discord#the-advisor

## Wraps switched off (`wrapDisabled`)

An emergency switch: while true, starting any wrap is refused with WRAP_DISABLED. Wraps run while it is absent or false.

- Key: `wrapDisabled` (global setting, type boolean)
- Exposure: api
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-continuity#wrapping-a-session

## Cross-fleet project messages (`medusaCrossFleetPolicy`)

With opt-in, projects can explicitly request a send outside their fleet. Blocked disables that exception. Only a signed-in Operator or an authorized Admin-PM can change this setting.

- Key: `medusaCrossFleetPolicy` (global setting, type string)
- Exposure: api
- Risk: sensitive
- Default: `"opt-in"`
- Routes: `GET /api/config`, `PATCH /api/config/medusa-cross-fleet-policy`
- Read more: help-advisor-and-discord#switchboard-messages

## Switchboard delivery watchdog (`medusaWatchdog`)

When an undelivered switchboard message is sent again and when it escalates. A save merges over what is stored. The built-in limits apply while it is absent.

- Key: `medusaWatchdog` (global setting, type object)
- Exposure: api
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: `GET /api/config`, `PATCH /api/config`
- Read more: help-advisor-and-discord#switchboard-messages

## Update check interval (`updateCheckIntervalMs`)

How often a running server looks for a new release, in milliseconds. While absent it is 30 minutes; a value under 60000, or one that is not a number, is ignored with a logged warning.

- Key: `updateCheckIntervalMs` (global setting, type number)
- Exposure: file — set it by hand in `config.json`; no settings PATCH accepts it
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: `GET /api/config`
- Takes effect after a restart
- Read more: help-settings#global-settings

## Provider status interval (`modelStatusIntervalMs`)

How often TangleClaw checks the model providers' status pages, in milliseconds. While absent it is 2 minutes.

- Key: `modelStatusIntervalMs` (global setting, type number)
- Exposure: file — set it by hand in `config.json`; no settings PATCH accepts it
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: `GET /api/config`
- Takes effect after a restart
- Read more: help-models-and-quota#when-a-model-is-unavailable

## Log level (`logLevel`)

The least serious message the server log keeps: debug, info, warn or error, and no other word. The TANGLECLAW_LOG_LEVEL environment variable wins over it, and info applies while it is absent.

- Key: `logLevel` (global setting, type string)
- Exposure: file — set it by hand in `config.json`; no settings PATCH accepts it
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: `GET /api/config`
- Takes effect after a restart
- Read more: help-settings#global-settings

## CI result recipients and sibling repositories (`checkWatch`)

Which projects' sessions are told when a watched pull request's checks pass or fail: coordinatorProject and architectProject, each a project name. When absent, there are no extra recipients or grants. siblingRepositories defaults to an empty list of server grants binding ownerProjectId, groupId, siblingProjectId and repo.

- Key: `checkWatch` (global setting, type object)
- Exposure: file — set it by hand in `config.json`; no settings PATCH accepts it
- Risk: safe
- Default: none is stored; the text above says what happens while it is absent
- Routes: `GET /api/config`
- Read more: help-fleets-and-roles#fleet-coordinators

## Service token for local programs (`machineClientRequiresServiceToken`)

While true, a program on this machine needs a valid service token to pass the login gate, and serviceTokenEnabled has to be on. While absent, a local program that is not a browser passes without one.

- Key: `machineClientRequiresServiceToken` (global setting, type boolean)
- Exposure: file — set it by hand in `config.json`; no settings PATCH accepts it
- Risk: sensitive
- Default: none is stored; the text above says what happens while it is absent
- Routes: `GET /api/config`
- Read more: help-settings#login-and-operator-proof
