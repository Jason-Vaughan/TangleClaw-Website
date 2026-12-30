import { readFileSync } from "node:fs";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { notFound } from "next/navigation";
import { packs } from "@/data/fleet-packs";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import JsonLd from "../../components/JsonLd";
import Inspector from "../Inspector";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return packs.map(({ id }) => ({ slug: id }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const pack = packs.find((p) => p.id === slug);
  if (!pack) return {};
  const desc = `${pack.summary} ${pack.roles.length} seats supporting ${pack.engines.join(", ")}.`.slice(
    0,
    158,
  );
  return buildPageMetadata({
    title: `${pack.name} Fleet Pack`,
    description: desc,
    path: `/marketplace/${slug}`,
    keywords: [`${pack.name} AI fleet`, `multi-agent ${pack.id} template`, "TangleClaw fleet pack"],
  });
}

const phases = [
  [
    "Scope",
    "The PM names one deliverable and its acceptance checks. The Architect records constraints and signs off on the approach.",
  ],
  [
    "Wave handoff",
    "The Architect hands the plan to the Builder. The Builder opens a pull request with test results and sends the commit ID to the Integrator.",
  ],
  [
    "Gate 4 verification",
    "The Integrator checks the exact commit against the PM’s acceptance criteria. The PM records approval before the Integrator merges.",
  ],
  [
    "Rollback",
    "If a check fails, the Integrator stops the merge or reverts the approved change. The Builder reproduces the issue and the PM reopens scope with the Architect.",
  ],
];
export default async function Pack({ params }: Props) {
  const { slug } = await params;
  const pack = packs.find((p) => p.id === slug);
  if (!pack) notFound();
  return (
    <div className="wrap collection">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Marketplace", path: "/marketplace" },
          { name: pack.name, path: `/marketplace/${pack.id}` },
        ])}
      />
      <Link href="/marketplace" className="inlineLink">
        ← All fleet packs
      </Link>
      <h1>{pack.name}</h1>
      {pack.builtIn ? (
        <>
          <Inspector raw={readFileSync("public/small-4-seat.fleet.json", "utf8")} />
          <section className="walk">
            <small>Starter Charter Blueprint</small>
            <h2>Basic Starter Sprint Charter</h2>
            <p className="lede">
              Use this example to plan a first sprint. The included JSON has no charter or automatic
              gates.
            </p>
            <ol className="pair">
              {phases.map(([title, body], i) => (
                <li className="panel" key={title}>
                  <small>Phase 0{i + 1}</small>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
            <Link className="button primary" href="/setup#first-fleet">
              Follow the three-step walkthrough →
            </Link>
          </section>
        </>
      ) : (
        <>
          <p className="lede">{pack.summary}</p>
          <section className="walk panel">
            <small>
              {pack.category} · {pack.roles.length} seats
            </small>
            <h2>Planned capabilities</h2>
            <p>{pack.capabilities}</p>
            <h3>Planned engine support</h3>
            <div className="tags">
              {pack.engines.map((e) => (
                <span key={e}>{e}</span>
              ))}
            </div>
          </section>
          <section className="notice">
            <LockKeyhole className="gold" />
            <h2>Paid Fleet Pack — TangleStore Preview</h2>
            <p>
              Full role prompts, charters and the .fleet.json file will unlock with a TangleStore
              purchase. Checkout and downloads are not available yet.
            </p>
          </section>
          <Link href="/marketplace/small-4-seat" className="inlineLink">
            Explore the free built-in starter →
          </Link>
        </>
      )}
    </div>
  );
}
