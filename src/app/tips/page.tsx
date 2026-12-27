import { ArrowUpRight } from "lucide-react";
import TipList from "./TipList";
import { website } from "../links";

export const metadata = { title: "Power-User Tips & Tricks", alternates: { canonical: "/tips" } };

export default function Tips() {
  return (
    <div className="wrap collection">
      <small>Field notes · v6.9.0</small>
      <h1>Power-user tips &amp; tricks</h1>
      <p className="lede">
        Short walkthroughs for running a fleet, sharing a demo and handing off a project.
      </p>
      <TipList />
      <aside className="panel submit">
        <h2>Share a power-user tip</h2>
        <p>
          Fork the website and add your steps to src/data/tips.ts. Open a pull request or share your
          workflow in an issue. Remove private details first. An operator reviews every submission
          before publication.
        </p>
        <div className="actions">
          <a className="button primary" href={website + "/compare"}>
            Propose a tip by pull request <ArrowUpRight />
          </a>
          <a className="ghost" href={website + "/issues/new?title=%5Bdocs%5D%20Power-user%20tip"}>
            Open an issue <ArrowUpRight />
          </a>
        </div>
      </aside>
    </div>
  );
}
