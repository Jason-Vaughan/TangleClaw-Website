import Catalog from "./Catalog";
import release from "@/data/release.json";
export const metadata = {
  title: "Fleet Pack Marketplace",
  alternates: { canonical: "/marketplace" },
};

export default function Marketplace() {
  return (
    <div className="wrap collection">
      <small>Marketplace · {release.tag}</small>
      <h1>Fleet Packs</h1>
      <p className="lede">
        Start with a team of four or bring your own <code>.fleet.json</code> file into the Guided
        Setup Wizard.
      </p>
      <aside className="notice">
        <strong>Store preview</strong> Free local import is available today. Commercial checkout is
        coming to TangleStore.
      </aside>
      <Catalog />
    </div>
  );
}
