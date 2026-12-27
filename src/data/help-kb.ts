export interface HelpArticle {
  id: string;
  category: "Getting Started" | "Admin Fleet" | "Medusa Switchboard" | "Privacy & Governance";
  title: string;
  summary: string;
  body: string[];
  cliExample?: string;
  tags: string[];
}

export interface CliVerbEntry {
  verb: string;
  usage: string;
  summary: string;
  category: string;
}

export interface SettingRegistryEntry {
  key: string;
  label: string;
  scope: "Global" | "Admin Fleet" | "Project" | "UI";
  defaultValue: string;
  description: string;
  showMeTarget: string;
}

export interface PublicHelpKbBundle {
  version: string;
  sourceNote: string;
  articles: HelpArticle[];
  cliVerbs: CliVerbEntry[];
  settings: SettingRegistryEntry[];
}

/** Adapt only reviewed public search-index.json sections. Render text without HTML. */
type SearchSection = {
  pageId: string;
  pageTitle: string;
  anchor: string;
  heading: string;
  citation: string;
  text: string;
  audience: string[];
};
export function fromPublicIndex(
  index: { version: string; sections: SearchSection[] },
  seed: PublicHelpKbBundle,
): PublicHelpKbBundle {
  return {
    ...seed,
    version: index.version,
    sourceNote: "Public Help export",
    articles: index.sections.map((s) => ({
      id: s.pageId + "-" + s.anchor,
      title: s.heading || s.pageTitle,
      summary: s.pageTitle,
      body: [s.text],
      tags: [s.citation, ...s.audience],
      category:
        s.pageId === "fleets-and-roles"
          ? "Admin Fleet"
          : s.pageId === "settings"
            ? "Privacy & Governance"
            : "Getting Started",
    })),
  };
}

export const help: PublicHelpKbBundle = {
  version: "v6.9.0",
  sourceNote: "Curated preview for the public Help exporter (export-public-help-kb).",
  articles: [
    {
      id: "setup",
      category: "Getting Started",
      title: "Start a local workspace",
      summary: "Install on your Mac and check your first session.",
      body: [
        "Check the Quick Start prerequisites, including Git. Follow the install guide, open the local dashboard and choose an installed engine for your project.",
        "Local options include Claude Code, OpenAI Codex, Aider, Grok Build and Antigravity (the successor to Gemini CLI).",
        "Run this command in a launched pane to see which project you’re working in and what the session can do.",
      ],
      cliExample: "tc whoami",
      tags: ["install", "quickstart", "local-first"],
    },
    {
      id: "admin",
      category: "Admin Fleet",
      title: "Decide what Admin-PM can set up",
      summary: "Review the consent gate for adding projects and fleet seats.",
      body: [
        "Admin-PM leads the Admin Fleet. Only the operator can enable “May set up projects and fleets” in Admin Fleet Settings.",
        "Review the actions shown before confirming. The change takes effect immediately. You can turn the permission off again.",
      ],
      tags: ["provision", "consent"],
    },
    {
      id: "medusa",
      category: "Medusa Switchboard",
      title: "Follow a message through delivery",
      summary: "Track requests and distinguish delivery from acknowledgment.",
      body: [
        "The switchboard wakes a receiving session when it can accept a message. Reading the inbox leaves the request open.",
        "Reply to the original message when an answer is needed. Acknowledge it after replying. The initiator closes the exchange.",
      ],
      cliExample: "tc message owed",
      tags: ["wake", "messaging", "agents"],
    },
    {
      id: "privacy",
      category: "Privacy & Governance",
      title: "Find a setting and share your screen",
      summary: "Use the ? Help drawer, Show me and Privacy Mode.",
      body: [
        "Open Help from the dashboard or the Fleet View Help tab. Choose Show me to reveal and highlight a matching control.",
        "Privacy Mode hides paths, accounts and host details on the dashboard. Check terminals, images and the address bar separately.",
      ],
      tags: ["settings", "screen sharing", "recording"],
    },
  ],
  cliVerbs: [
    ["tc start", "tc start next", "Read the next launch step in a fresh session."],
    ["tc workload", "tc workload show", "Inspect the latest workload receipt and clearance."],
    ["tc message", "tc message owed", "Find requests that still need attention."],
    ["tc control", "tc control status", "Check whether an assignment is on hold or stopped."],
    [
      "tc branch check",
      "tc branch check <branch>",
      "Check a local branch before retiring it. Replace the placeholder with its name. Proceed only on a safe verdict.",
    ],
    [
      "tc capabilities",
      "tc capabilities",
      "List available capabilities and reasons for restrictions.",
    ],
    [
      "tc finalize",
      'tc finalize --reason "<reason>"',
      "Retire a completed, drained session. This ends the session and requires safe-to-clear status.",
    ],
    ["tc help", "tc help --json", "Inspect the command roster supported by your installation."],
  ].map(([verb, usage, summary]) => ({ verb, usage, summary, category: "CLI" })),
  settings: [
    {
      key: "provisioning",
      label: "May set up projects and fleets",
      scope: "Admin Fleet",
      defaultValue: "Off",
      description: "Operator consent for Admin-PM to provision projects and fleet seats.",
      showMeTarget: "Admin Fleet Settings",
    },
    {
      key: "privacy",
      label: "Privacy Mode",
      scope: "UI",
      defaultValue: "Off",
      description: "Mask identifying dashboard details while sharing your screen.",
      showMeTarget: "Help drawer",
    },
    {
      key: "model",
      label: "Per-project model & effort presets",
      scope: "Project",
      defaultValue: "Inherited or engine choice",
      description:
        "Set the model and effort for future launches. Check both after changing engines.",
      showMeTarget: "Project Settings",
    },
    {
      key: "updates",
      label: "Non-blocking self-updates",
      scope: "Global",
      defaultValue: "On request",
      description:
        "Start an in-place update while the dashboard stays available. This is an action, not a stored preference.",
      showMeTarget: "Dashboard update control",
    },
  ],
};
