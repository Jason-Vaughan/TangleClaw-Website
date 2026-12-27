export const packs = [
  {
    id: "small-4-seat",
    name: "Small 4-Seat Starter",
    category: "Engineering",
    roles: ["Project Manager", "Architect", "Builder", "Integrator"],
    engines: ["Claude Code", "Codex", "Antigravity"],
    summary:
      "Plan a change, review the design, implement it and land the approved work with four seats.",
    builtIn: true,
  },
  {
    id: "software-factory-10-role",
    name: "Software Factory",
    category: "Engineering",
    roles: [
      "Fleet PM",
      "Architect",
      "Builder A",
      "Builder B",
      "Reviewer A",
      "Reviewer B",
      "Integrator",
      "QA",
      "Observer",
      "Release lead",
    ],
    engines: ["Claude Code", "Codex", "Grok", "Gemini", "Antigravity"],
    summary:
      "Split a release into parallel changes. Two reviewers check the exact commits before integration and QA.",
  },
  {
    id: "ai-design-agency",
    name: "AI Design Agency",
    category: "Creative Studio",
    roles: [
      "Studio PM",
      "Art Director",
      "Animator",
      "Frontend Builder",
      "Media Engineer",
      "Editor",
      "Visual QC",
      "Observer",
    ],
    engines: ["Antigravity", "Codex", "Claude Code", "Gemini"],
    summary:
      "Take a brief from art direction through production. Check staging before animation and review the finished cut for design and technical issues.",
  },
  {
    id: "research-cell",
    name: "Research Cell",
    category: "Research",
    roles: [
      "Research Lead",
      "Source Scout",
      "Fact Verifier",
      "Synthesis Writer",
      "Independent Critic",
    ],
    engines: ["Claude Code", "Gemini", "Grok", "Codex"],
    summary:
      "Separate source collection from fact checking. Have an independent critic challenge the findings before the final report.",
  },
];
