import Image from "next/image";
import Link from "next/link";
import { Brand, pages } from "./Brand";
import { repo, visualWorksUrl } from "../links";

export default function SiteFooter() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <div>
            <Brand />
            <p>Human-directed. Agent-executed. Evidence-backed.</p>
          </div>
          <nav aria-label="Product">
            <strong>Product</strong>
            {pages.map(([name, href]) => (
              <Link
                key={href}
                prefetch={href === "/docs" || href === "/" ? false : null}
                href={href}
              >
                {name}
              </Link>
            ))}
          </nav>
          <nav aria-label="Project">
            <strong>Project</strong>
            <a href="/roadmap/">Roadmap</a>
            <a href="/reports/">Reports</a>
            <Link href="/brand">Brand</Link>
            <a href="/rss.xml">RSS Feed</a>
            <a href={repo}>GitHub</a>
            <a href={repo + "/blob/main/LICENSE"}>License</a>
          </nav>
        </div>
        <div className="credit">
          <span className="credit-line">
            Brought to you by{" "}
            <a
              className="credit-link"
              href={visualWorksUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="/visual-works-ribbon.svg"
                alt=""
                aria-hidden="true"
                width={42}
                height={14}
                unoptimized
                className="vw-mark"
              />
              <span>Visual Works, LLC</span>
              <span aria-hidden="true" className="credit-ext">
                ↗
              </span>
            </a>
          </span>
          <span>© 2026 TangleClaw</span>
        </div>
      </div>
    </footer>
  );
}
