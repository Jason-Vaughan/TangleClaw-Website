import { readFileSync } from "node:fs";
import Inspector from "./Inspector";
import { Walkthrough } from "../components/Captures";
import Catalog from "./Catalog";
export const metadata = {
  title: "Fleet Pack Marketplace",
  alternates: { canonical: "/marketplace" },
};

export default function Marketplace() {
  return (
    <div className="wrap collection">
      <small>Marketplace · v6.9.0</small>
      <h1>Fleet Packs</h1>
      <p className="lede">
        Start with a team of four or bring your own <code>.fleet.json</code> file into the Guided
        Setup Wizard.
      </p>
      <Inspector raw={readFileSync("public/small-4-seat.fleet.json", "utf8")} />
      <Walkthrough />
      <aside className="notice">
        <strong>Store preview</strong> Free local import is available today. Commercial checkout is
        coming to TangleStore.
      </aside>
      <Catalog />
    </div>
  );
}
