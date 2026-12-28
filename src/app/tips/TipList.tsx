"use client";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { loadTips } from "@/data/tips";
import { Command, Explorer, matches } from "../components/Explorer";

type Tip = ReturnType<typeof loadTips>[number] & { content: React.ReactNode };
export default function TipList({ tips }: { tips: Tip[] }) {
  return (
    <Explorer
      filters={Array.from(new Set(tips.flatMap((t) => [t.category, ...t.tags])))}
      placeholder="Search tips, topics or commands"
    >
      {(q, filter) => {
        const items = tips.filter(
          (t) =>
            (filter === "All" || [t.category, ...t.tags].includes(filter)) &&
            matches(q, t.title, t.category, t.summary, ...t.tags, t.body, t.snippet ?? ""),
        );
        return {
          count: items.length,
          content: (
            <div className="pair cards">
              {items.map((t) => (
                <article key={t.slug} id={t.slug} className="panel tip">
                  <div className="meta">
                    <small>{t.category}</small>
                    <span>
                      {t.readTime} read · {t.versionTag}
                    </span>
                  </div>
                  <h2>{t.title}</h2>
                  <p>{t.summary}</p>
                  <details>
                    <summary>
                      Read tip <ChevronDown />
                    </summary>
                    {t.content}
                    {t.snippet && <Command text={t.snippet} />}
                    <Link
                      prefetch={false}
                      className="inlineLink"
                      href={t.guide ? "/docs/" + t.guide : "/docs"}
                    >
                      Read the guide →
                    </Link>
                    {t.slug === "portable-fleet" && (
                      <Link
                        prefetch={false}
                        className="inlineLink"
                        href="/marketplace/small-4-seat"
                      >
                        Inspect the starter →
                      </Link>
                    )}
                  </details>
                </article>
              ))}
            </div>
          ),
        };
      }}
    </Explorer>
  );
}
