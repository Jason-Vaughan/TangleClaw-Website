"use client";
import Link from "next/link";
import { Boxes, FlaskConical, GitBranch, PenTool } from "lucide-react";
import { packs } from "@/data/fleet-packs";
import { Explorer, matches } from "../components/Explorer";

const icons = [Boxes, GitBranch, PenTool, FlaskConical];

export default function Catalog() {
  return (
    <Explorer
      filters={["General", "Engineering", "Creative Studio", "Research"]}
      placeholder="Search packs, roles or engines"
    >
      {(q, filter) => {
        const items = packs.filter(
          (p) =>
            (filter === "All" || p.category === filter) &&
            matches(
              q,
              p.name,
              p.id,
              p.category,
              p.summary,
              ...p.roles,
              ...p.engines,
              p.builtIn ? "built in free starter" : "TangleStore preview",
            ),
        );
        return {
          count: items.length,
          content: (
            <div className="pair cards">
              {items.map((pack) => {
                const Icon = icons[packs.indexOf(pack)];
                return (
                  <Link href={"/marketplace/" + pack.id} className="panel pack" key={pack.id}>
                    <div className="meta">
                      <Icon size={26} className="accent" />
                      <span className={pack.builtIn ? "tag accent" : "tag gold"}>
                        {pack.builtIn ? "Free · Built in" : "TangleStore preview"}
                      </span>
                    </div>
                    <h2>{pack.name}</h2>
                    <small>
                      {pack.category} · {pack.roles.length} roles
                    </small>
                    <p>{pack.summary}</p>
                    <div className="tags">
                      {pack.engines.map((e) => (
                        <span key={e}>{e}</span>
                      ))}
                    </div>
                    <span className="inlineLink">
                      {pack.builtIn ? "Inspect template" : "Explore preview"} →
                    </span>
                  </Link>
                );
              })}
            </div>
          ),
        };
      }}
    </Explorer>
  );
}
