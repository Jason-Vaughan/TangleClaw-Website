const roles = [
  ["Architect", "Design & specs", "Claude Code"],
  ["Parallel builders", "Implementation", "Codex / Aider"],
  ["Reviewers", "Code & diff review", "Codex / Grok Build"],
  ["QA / Verifier", "Evidence checks", "Antigravity (Gemini)"],
  ["Observer", "Health & drift", "OpenClaw"],
];
const tiers = [
  ["Human Operator", "Final approval", "var(--tc-gold)"],
  ["Admin-PM", "Admin Fleet", "var(--tc-acid)"],
  ["Fleet PM", "Fleet Project Manager", "var(--tc-muted)"],
];

export default function FleetTopologyDiagram() {
  return (
    <div className="diagram panel">
      <svg
        viewBox="0 0 960 410"
        role="img"
        aria-label="The human operator has final approval. Admin-PM and the Fleet PM coordinate five roles via the Medusa Switchboard. Builders can use Codex or Aider."
      >
        <path d="M480 40V276" stroke="var(--tc-emerald)" strokeWidth="2" />
        {tiers.map(([role, label, color], i) => (
          <g key={role} transform={`translate(480 ${i * 77 + 26})`}>
            <rect
              x="-125"
              y="-24"
              width="250"
              height="54"
              rx="9"
              stroke={color}
              fill="var(--tc-surface-2)"
            />
            <text y="-2">{role}</text>
            <text className="sub" style={{ fill: color }} y="18">
              {label}
            </text>
          </g>
        ))}
        <rect
          x="2"
          y="237"
          width="956"
          height="48"
          rx="9"
          fill="var(--tc-jungle)"
          stroke="var(--tc-acid)"
        />
        <text x="480" y="267" className="bus">
          MEDUSA SWITCHBOARD · tc message · tc workload · confirmed superior handshakes
        </text>
        {roles.map(([name, task, engine], i) => (
          <g key={name} transform={`translate(${96 + 192 * i} 315)`}>
            <path d="M0 -30V0" stroke="var(--tc-emerald)" strokeWidth="2" />
            <circle cy="-30" r="4" fill="var(--tc-acid)" />
            <rect
              x="-89"
              width="178"
              height="90"
              rx="9"
              fill="var(--tc-surface-2)"
              stroke="var(--tc-border)"
            />
            <text y="26">{name}</text>
            <text y="49" className="sub">
              {task}
            </text>
            <text y="71" className="sub">
              {engine}
            </text>
          </g>
        ))}
      </svg>
      <ol className="diagramMobile">
        {tiers.map(([role, label, color]) => (
          <li key={role}>
            <strong style={{ color }}>{role}</strong>
            {label}
          </li>
        ))}
        <li>
          <strong>Medusa Switchboard</strong>Messages and workload receipts
        </li>
        {roles.map(([role, task, engine]) => (
          <li key={role}>
            <strong>{role}</strong>
            {task} · {engine}
          </li>
        ))}
      </ol>
    </div>
  );
}
