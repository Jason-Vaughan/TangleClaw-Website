import { readFileSync, readdirSync } from "node:fs";
import { parse } from "yaml";
import { pages } from "./help-kb";
import release from "./release.json";

export function loadTips() {
  return readdirSync("content/tips")
    .filter((file) => file.endsWith(".md"))
    .sort()
    .map((file) => {
      const match = readFileSync("content/tips/" + file, "utf8").match(
        /^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]+)$/,
      );
      if (!match) throw Error("Missing tip frontmatter in " + file);
      const data = parse(match[1]);
      const body = match[2].trim();
      if (
        !body ||
        !["title", "summary", "category"].every(
          (k) => typeof data?.[k] === "string" && data[k].trim(),
        ) ||
        !Array.isArray(data.tags ?? []) ||
        !(data.tags ?? []).every((t: unknown) => typeof t === "string") ||
        !["guide", "readTime", "versionTag", "snippet"].every(
          (k) => data[k] === undefined || typeof data[k] === "string",
        ) ||
        (data.guide && !pages.some((p) => p.pageId === data.guide))
      )
        throw Error("Invalid tip in " + file);
      return {
        slug: file.slice(0, -3),
        body,
        title: String(data.title),
        summary: String(data.summary),
        category: String(data.category),
        tags: (data.tags ?? []) as string[],
        guide: String(data.guide ?? ""),
        snippet: String(data.snippet ?? ""),
        versionTag: String(data.versionTag ?? release.tag),
        readTime: String(data.readTime ?? Math.ceil(body.split(/\s+/).length / 200) + " min"),
      };
    });
}
