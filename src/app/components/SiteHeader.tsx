"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import VersionBadge from "./VersionBadge";
import { Brand, pages } from "./Brand";
import { repo } from "../links";

export default function SiteHeader() {
  const route = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header
      className="top"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="wrap bar">
        <div onClick={() => setOpen(false)}>
          <Brand />
        </div>
        <div className="utilities">
          <VersionBadge />
          <a className="button small desktop" href={repo}>
            GitHub <ArrowUpRight size={15} />
          </a>
          <button
            ref={toggle}
            aria-expanded={open}
            aria-controls="navigation"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
            className="mobile iconBtn"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav id="navigation" aria-label="Primary" data-open={open} onClick={() => setOpen(false)}>
          {pages.map(([name, href]) => (
            <Link
              key={href}
              prefetch={href === "/docs" || href === "/" ? false : null}
              href={href}
              aria-current={
                route === href ? "page" : route.startsWith(href + "/") ? "location" : undefined
              }
            >
              {name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
