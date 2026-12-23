// The owner, 2026-12-20: the title is "Harrow, 1931" (it was "Her Mark"). The manifest, which the site's shelf and the
// front door read, and the wiki name the game so; the lines beside the title do not say the town and year again.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { wiki } from "../../../packages/content-noir/src/index.ts";

const TITLE = "Harrow, 1931";
const manifest = JSON.parse(readFileSync(new URL("../game.json", import.meta.url), "utf8")) as { readonly title: string; readonly hook: string };

describe("the game's title", () => {
  it("is Harrow, 1931 on the shelf and in the wiki", () => {
    expect(manifest.title).toBe(TITLE);
    expect(wiki.title).toBe(TITLE);
  });

  it("is not said again by the shelf's line or the wiki's lines beside it", () => {
    for (const line of [manifest.hook, wiki.tagline]) expect(line).not.toMatch(/Harrow|1931/);
    expect(wiki.differ.lede.startsWith(`${TITLE} is `)).toBe(true);
    expect(wiki.differ.lede.split(/Harrow|1931/)).toHaveLength(3);
  });

  it("says Her Mark in none of them", () => {
    expect([manifest.title, manifest.hook, wiki.title, wiki.tagline, wiki.differ.lede].filter((s) => /Her Mark/i.test(s))).toEqual([]);
  });
});
