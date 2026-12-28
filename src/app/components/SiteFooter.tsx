import Link from "next/link";
import { Brand, pages } from "./Brand";
import { repo } from "../links";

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
            <a href={repo}>GitHub</a>
            <a href={repo + "/blob/main/LICENSE"}>License</a>
          </nav>
        </div>
        <div className="credit">
          <span>Brought to you by Visual Works, LLC</span>
          <span>© 2026 TangleClaw</span>
        </div>
      </div>
    </footer>
  );
}
