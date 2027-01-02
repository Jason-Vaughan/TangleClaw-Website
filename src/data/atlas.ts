import { screens } from "./hotspots";
import { sections } from "./help-kb";
import release from "./release.json";
import menus from "../../public/screenshots/v6.9.0/settings-atlas/manifest.json";

type Panel = {
  number: number;
  group: "Global" | "Workspace" | "Utilities";
  title: string;
  note: string;
  guide: string;
  keys: string[];
};

// Scope matters: a key can occur in both global and project registries.
const panels: Panel[] = [
  {
    number: 11,
    group: "Global",
    title: "General & Server",
    note: "Choose the dashboard theme, tune peek mode and chimes, set the projects directory and adjust port scans.",
    guide: "help-settings#global-settings",
    keys: [
      "theme",
      "peekMode",
      "chimeMuted",
      "projectsDir",
      "portScannerEnabled",
      "portScannerIntervalMs",
    ],
  },
  {
    number: 12,
    group: "Global",
    title: "Storage & System Health",
    note: "Set the percentage of disk space used that triggers a low-space warning.",
    guide: "help-settings#global-settings",
    keys: ["diskWarningThresholdPercent"],
  },
  {
    number: 9,
    group: "Global",
    title: "Engines & Quotas",
    note: "Set defaults for new projects. A project override takes precedence over these defaults.",
    guide: "help-engines#change-the-default-engine",
    keys: ["defaultEngine", "defaultModel", "defaultEffort", "advisor"],
  },
  {
    number: 13,
    group: "Global",
    title: "Security & Auth",
    note: "Review network access, login protection and service authentication.",
    guide: "help-settings#login-and-operator-proof",
    keys: ["serviceTokenEnabled", "bindAllInterfaces", "tailscaleMode", "authEnabled"],
  },
  {
    number: 14,
    group: "Global",
    title: "Backups & Maintenance",
    note: "Find maintenance actions and the preference for AI co-author trailers on new commits.",
    guide: "help-settings#global-settings",
    keys: ["stripAiCoauthors"],
  },
  {
    number: 15,
    group: "Global",
    title: "Bridge & Notifications",
    note: "Review Discord allowlists, direct messages and project access. The advisor key controls the optional AI assistant. The bridge guide covers permissions.",
    guide: "help-advisor-and-discord#the-discord-operator-bridge",
    keys: ["advisor"],
  },
  {
    number: 16,
    group: "Workspace",
    title: "Engine & Launch",
    note: "Review project overrides, launch mode, folder trust and whether Medusa joins at startup.",
    guide: "help-engines#choosing-an-engine-per-project",
    keys: [
      "engine",
      "model",
      "effort",
      "defaultLaunchMode",
      "showLaunchModePicker",
      "silentPrime",
      "medusaEnabled",
      "medusaWake",
      "acceptFolderTrust",
    ],
  },
  {
    number: 17,
    group: "Workspace",
    title: "Fleet & Authority",
    note: "Check the role of a project, PR merge permission and which coordinator can manage sibling seats.",
    guide: "help-fleets-and-roles#fleet-coordinators",
    keys: ["fleetCoordinator", "decisionAuthorityPolicy", "mayMergePrs"],
  },
  {
    number: 18,
    group: "Workspace",
    title: "Rules & Wrap",
    note: "Inspect inherited rules, release mode and what happens to the session after wrap.",
    guide: "help-continuity#wrapping-a-session",
    keys: ["rules", "releaseMode", "wrapKeepSessionRunning", "wrapSections"],
  },
  {
    number: 19,
    group: "Workspace",
    title: "Advanced",
    note: "Find tags, version tracking, project maps, audit preferences and provenance controls.",
    guide: "help-settings#project-settings",
    keys: [
      "tags",
      "versionFilePath",
      "featureIndexEnabled",
      "projectMapEnabled",
      "evalAuditMode",
      "subagentParallelizationEnabled",
      "provenanceWatermark",
    ],
  },
  {
    number: 20,
    group: "Utilities",
    title: "PortHub Ports & Leases",
    note: "Trace occupied ports to projects. PortHub holds the live leases. The project file’s ports key is an unused placeholder.",
    guide: "help-troubleshooting#port-conflicts",
    keys: [
      "global.portScannerEnabled",
      "global.portScannerIntervalMs",
      "global.ignoredLeaseProjects",
      "project.ports",
    ],
  },
  {
    number: 21,
    group: "Utilities",
    title: "Fleet & Project Groups",
    note: "Review how projects are organized. Tags can also help you filter the project list.",
    guide: "help-fleets-and-roles#groups-and-shared-documents",
    keys: ["project.tags"],
  },
  {
    number: 22,
    group: "Utilities",
    title: "Global Rules",
    note: "Compare shared instructions with the rules applied to a project.",
    guide: "help-settings#project-settings",
    keys: ["project.rules"],
  },
  {
    number: 23,
    group: "Utilities",
    title: "Usage & Quotas",
    note: "Review usage windows, reset timing and model recommendations. Provider status checks run independently of usage resets.",
    guide: "help-models-and-quota#usage-windows",
    keys: ["global.modelStatusIntervalMs", "project.model", "project.effort"],
  },
  {
    number: 24,
    group: "Utilities",
    title: "Eval Audit",
    note: "Check Eval Audit scores and which sessions participate. Enable evaluation in Project Settings to collect results.",
    guide: "help-models-and-quota#eval-audit-mode-and-its-cost",
    keys: ["project.evalAuditMode"],
  },
  {
    number: 25,
    group: "Utilities",
    title: "Fleet Recovery",
    note: "Check for launches waiting on an operator before trying to restart a held session.",
    guide: "help-continuity#recovering-a-held-launch",
    keys: ["project.lifecyclePolicy", "project.workloadNudge"],
  },
  {
    number: 26,
    group: "Utilities",
    title: "Platform & Medusa v2",
    note: "Inspect provider adapters, Medusa message and wake counts, and host sandboxing capabilities. The registry links explain related project and global controls.",
    guide: "help-advisor-and-discord#switchboard-messages",
    keys: ["project.medusaEnabled", "project.medusaWake", "global.medusaWatchdog"],
  },
];

export const atlas = panels.map((panel) => {
  if (panel.number !== 9 && !menus[panel.number - 11]?.file.startsWith(panel.number + "-"))
    throw Error("Missing atlas screen " + panel.number);
  if (!sections.some((s) => s.citation === panel.guide))
    throw Error("Unknown atlas guide " + panel.guide);
  const settings = panel.keys.map((key) => {
    const qualified = key.includes(".")
      ? key
      : (panel.group === "Global" ? "global." : "project.") + key;
    const section = sections.find(
      (s) => s.setting && s.setting.scope + "." + s.setting.key === qualified,
    );
    if (!section?.setting) throw Error("Unknown atlas setting " + qualified);
    const { title, scope, exposure } = section.setting;
    return {
      title,
      scope,
      exposure,
      key: section.setting.key,
      citation: section.citation,
    };
  });
  const screen = screens.find((s) => s.id === panel.number);
  if (!screen) throw Error("Missing hotspots for " + panel.number);
  return { ...panel, settings, screen };
});

if (atlas.length !== release.counts.atlasScreens) {
  throw Error(
    `Atlas screen count (${atlas.length}) disagrees with release.json (${release.counts.atlasScreens})`,
  );
}
