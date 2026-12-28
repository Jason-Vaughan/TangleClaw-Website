import menus from "../../public/screenshots/v6.9.0/settings-atlas/manifest.json";
import captures from "../../public/screenshots/v6.9.0/manifest.json";

export function screenSlug(id: number) {
  return (id === 9 ? captures[8] : menus[id - 11]).file.replace(/\.png$/, "");
}

export function atlasHref(id: number) {
  return "/docs?screen=" + screenSlug(id) + "#atlas";
}
