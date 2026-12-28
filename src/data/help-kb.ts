import index from "./help-kb/search-index.json";
import registry from "./help-kb/settings-registry.json";
import release from "./release.json";

export { release };

export const pages = index.sections.filter(
  (s, i, all) => all.findIndex((a) => a.pageId === s.pageId) === i,
);
export const sections = index.sections.map((section) => {
  const entry = registry.entries.find(
    (e) =>
      section.pageId === "settings-registry-" + e.scope &&
      section.heading.endsWith("(`" + e.key + "`)"),
  );
  return { ...section, setting: entry };
});

export const cliVerbs = [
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
].map(([verb, usage, summary]) => ({ verb, usage, summary, category: "CLI" }));
