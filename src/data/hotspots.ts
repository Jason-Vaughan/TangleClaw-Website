import spec from "../../public/screenshots/v6.9.0/settings-atlas/hotspots.json";
import { sections } from "./help-kb";

type Target = {
  id: string;
  label: string;
  scope: string;
  docHref: string;
  bounds: { x: number; y: number; w: number; h: number };
  shortSummary: string;
  plainEnglish: string;
  whenToChange: string;
  optionsExplained: string;
  watchOut?: string;
  description?: string;
  registryKey?: string;
  safety?: string;
  uiHint?: string;
};

function bind(target: Target) {
  if (
    [target.shortSummary, target.plainEnglish, target.whenToChange, target.optionsExplained].some(
      (text) => !text.trim(),
    )
  )
    throw Error("Missing plain-language help for " + target.id);
  const { x, y, w, h } = target.bounds;
  if (x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > 100 || y + h > 100)
    throw Error("Out-of-bounds control " + target.id);
  const doc = sections.find((s) => "/docs/" + s.citation === target.docHref);
  if (!doc) throw Error("Missing guide for " + target.id);
  const entry = doc.setting;
  if (target.registryKey) {
    if (!entry || entry.key !== target.registryKey || entry.scope !== target.scope)
      throw Error("Registry mismatch for " + target.id);
  } else if (!target.description || !target.safety || entry)
    throw Error("Missing operational guidance for " + target.id);
  return { ...target, entry };
}

export const screens = spec.screens.map((s) => ({
  ...s,
  src: spec.imageBase + s.image,
  hotspots: s.hotspots.map(bind),
}));
export type Screen = (typeof screens)[number];
export type Hotspot = Screen["hotspots"][number];
