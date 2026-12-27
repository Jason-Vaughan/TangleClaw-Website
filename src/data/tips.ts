export interface PowerTip {
  slug: string;
  title: string;
  category: string;
  tags: string[];
  readTime: string;
  versionTag: string;
  summary: string;
  steps: string[];
  snippet?: string;
}

export const tips: PowerTip[] = [
  {
    slug: "privacy-mode",
    category: "Privacy & Demos",
    tags: ["Governance"],
    readTime: "2 min",
    versionTag: "v6.9.0",
    title: "Share the dashboard without sharing your setup",
    summary: "Check three places before you record your screen.",
    steps: [
      "Open the dashboard’s ? Help drawer and enable Privacy Mode. Check that machine names, accounts and folder paths are hidden.",
      "Inspect every visible terminal separately. Close panes with sensitive output.",
      "Check the browser address bar and any pictures in the frame. Privacy Mode does not cover those areas. Record a test frame and review it before sharing.",
    ],
  },
  {
    slug: "workload-receipts",
    category: "Continuity",
    tags: ["CLI"],
    readTime: "3 min",
    versionTag: "v6.9.0",
    title: "Make handoffs visible with workload receipts",
    summary:
      "Tell a coordinator whether you’re still working, waiting for review or ready to clear.",
    steps: [
      "Run tc workload show to see the current receipt and what the coordinator sees.",
      "Use tc workload set to report working, waiting-external or complete. Choose clearance separately. A review wait can still require an active session.",
      "Before wrapping, record the latest verified change and next action. Start the replacement with tc start next so it receives the handoff.",
    ],
    snippet:
      'tc workload set waiting-external --wait review --clearance do-not-clear --summary "Waiting for review"',
  },
  {
    slug: "multi-engine",
    category: "Multi-Engine",
    tags: ["CLI"],
    readTime: "3 min",
    versionTag: "v6.9.0",
    title: "Coordinate engines over Medusa",
    summary: "Give each seat a clear job and make unanswered requests easy to find.",
    steps: [
      "Choose engines per seat. For example, use Claude Code for design, Aider for implementation, Codex for review, Grok Build for checks and Antigravity with Gemini for observation. Connect OpenClaw for remote sessions.",
      "Give parallel builders separate files. Send a specific review question with tc message send.",
      "Read requests with tc message read. Reply with tc message send --in-reply-to before using tc message ack. Check for outstanding replies before wrapping.",
    ],
    snippet: "tc message owed",
  },
  {
    slug: "portable-fleet",
    category: "Fleet Packs",
    tags: ["Governance"],
    readTime: "2 min",
    versionTag: "v6.9.0",
    title: "Turn a working fleet into a portable blueprint",
    summary: "Carry role definitions into a new workspace without copying the old workspace.",
    steps: [
      "Open Fleet Spec in the Guided Setup Wizard. Export a fleet you’ve already tested as a .fleet.json file.",
      "Review the roles, launch policies and proposed rules. Check the file for machine-specific details before sharing.",
      "In the destination wizard, paste the spec, validate it and review the proposed seats before applying the import.",
    ],
  },
];
