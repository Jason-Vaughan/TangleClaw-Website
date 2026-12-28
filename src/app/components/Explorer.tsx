"use client";
import { Check, Copy, Search, X } from "lucide-react";
import { useState, type ReactNode } from "react";

/** Search by every word, across the public fields supplied by each collection. */
export function matches(query: string, ...fields: string[]) {
  const text = fields.join(" ").toLowerCase();
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((part) => text.includes(part));
}

export function Explorer({
  filters,
  placeholder,
  children,
}: {
  filters: string[];
  placeholder: string;
  children: (query: string, filter: string) => { count: number; content: ReactNode };
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const { count, content } = children(query, filter);
  return (
    <>
      <div className="tools">
        <div className="search">
          <Search aria-hidden="true" size={20} />
          <input
            type="search"
            aria-label={placeholder}
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button className="iconBtn" aria-label="Clear search" onClick={() => setQuery("")}>
              <X size={18} />
            </button>
          )}
        </div>
        <div className="filters" role="group" aria-label="Filter by category">
          {["All", ...filters].map((f) => (
            <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <p className="count" role="status">
        {count} {count === 1 ? "result" : "results"}
      </p>
      {count ? (
        content
      ) : (
        <div className="panel">
          <h3>No matches in this view</h3>
          <button
            className="inlineLink"
            onClick={() => {
              setFilter("All");
              setQuery("");
            }}
          >
            Reset search and filters
          </button>
        </div>
      )}
    </>
  );
}

export function Command({ text }: { text: string }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
    } catch {
      setStatus("Select the command to copy it manually");
    }
    setTimeout(() => setStatus(""), 2800);
  }
  return (
    <div className="command">
      <code>{text}</code>
      <button className="iconBtn" aria-label={"Copy " + text} title="Copy command" onClick={copy}>
        {status === "Copied" ? <Check /> : <Copy />}
      </button>
      <span role="status">{status}</span>
    </div>
  );
}
