// The wiki's pictures (wiki/index.ts): each of its foes stands in a file of its own, and that file is there.
// Regression, 2026-12-23: the wiki named no picture at all, and every frame on its pages was empty.

import { existsSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { wikiData } from "../wiki/index.ts";

const ROOT = new URL("../../../../", import.meta.url);

describe("the wiki's pictures", () => {
  it("has a file for every foe and for its front page, and the client draws the rest", () => {
    const files = wikiData.files ?? {}, there = (path: string | undefined) => path !== undefined && existsSync(new URL(path, ROOT)) && statSync(new URL(path, ROOT)).size > 1000;
    expect(Object.keys(game.content.enemies).filter((id) => !there(files[`char/${id}/idle`]))).toEqual([]);
    expect(there(files[wikiData.look?.front ?? ""])).toBe(true);
    expect(wikiData.drawn).toBe("client");
  });
});
