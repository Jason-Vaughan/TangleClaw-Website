"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import css from "./Agents.module.css";

interface CopyCardProps {
  title: string;
  content: string;
}

/**
 * Copyable terminal quick-reference card with accessible status feedback.
 * Horizontal scrolling is isolated inside the code block so narrow mobile viewports stay at 0px page overflow.
 */
export default function CopyCard({ title, content }: CopyCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(content);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const ta = document.createElement("textarea");
        ta.value = content;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    setCopied(ok);
    if (ok) setTimeout(() => setCopied(false), 2200);
  }

  return (
    <div className={css.copyCard}>
      <div className={css.copyHeader}>
        <span className={css.copyTitle}>{title}</span>
        <button type="button" className={css.copyBtn} onClick={handleCopy}>
          {copied ? (
            <>
              <Check size={14} aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={14} aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <span className={css.srOnly} role="status" aria-live="polite">
        {copied ? "Quick-reference copied to clipboard" : ""}
      </span>
      <pre className={css.pre} tabIndex={0}>
        <code>{content}</code>
      </pre>
    </div>
  );
}
