import Catalog from "./Catalog";
import release from "@/data/release.json";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import JsonLd from "../components/JsonLd";
import SubmitCaseStudyCta from "../components/SubmitCaseStudyCta";

export const metadata = buildPageMetadata({
  title: "Fleet Pack Marketplace",
  description:
    "Browse portable .fleet.json blueprints for software factories, design agencies, and research cells. Import free local fleets into TangleClaw.",
  path: "/marketplace",
  keywords: ["AI agent fleet packs", ".fleet.json templates", "multi-agent workflow blueprints"],
});

export default function Marketplace() {
  return (
    <div className="wrap collection">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Marketplace", path: "/marketplace" },
        ])}
      />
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
      <SubmitCaseStudyCta source="marketplace" compact />
    </div>
  );
}
