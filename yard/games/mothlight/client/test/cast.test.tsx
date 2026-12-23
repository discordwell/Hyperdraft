// Who stands in the paintings of the road (client/road/skin/pictures/cast.ts): each is drawn once for its painting by
// `node export-panels.mjs cast`, and a painting changed without that has nobody in it, or somebody in another's light.

import { readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import CAST from "../pictures/cast.json";
import { lostTo } from "../road/ending.tsx";
import { before, castIn, fileOf } from "../road/skin/pictures/cast.ts";
import { paintings, picture } from "../road/skin/pictures/index.ts";

const files = new URL("../pictures/cast/", import.meta.url);
const all = paintings.map(([id, act]) => ({ id, act, svg: picture(id, act) }));

describe("who stands in the paintings", () => {
  it("has each of them drawn, small enough to come with the page", () => {
    const missing: string[] = [], heavy: string[] = [];
    for (const { id, act, svg } of all) castIn(svg)?.figures.forEach((figure, i) => {
      const file = fileOf(`${id}-${act}`, figure, i), at = new URL(`${file}.webp`, files), entry = (CAST as Record<string, unknown>)[file];
      if (entry === undefined || statSync(at, { throwIfNoEntry: false }) === undefined) missing.push(file);
      else if (readFileSync(at).length > 84_000) heavy.push(file);
    });
    expect({ missing, heavy }).toEqual({ missing: [], heavy: [] });
  });

  it("puts Pip in every choice in the dark water, both ways through a cove's night, and on both last pages", () => {
    const stands = (id: string) => all.filter((p) => p.id.split(":")[0] === id).map(({ svg }) => (castIn(svg)?.figures ?? []).filter((f) => f.who === "pip").map((f) => f.when ?? f.stance));
    expect(stands("cove")).toEqual([["asleep", "awake"], ["asleep", "awake"], ["asleep", "awake"]]);
    expect(new Set(stands("won").flat())).toEqual(new Set(["lifts"]));
    expect(new Set(stands("lost").flat())).toEqual(new Set(["fallen"]));
    const dark = all.filter(({ id }) => !["cove", "shop", "trader", "traderLit", "traderFire", "sea", "wreck", "mark"].includes(id) && !/^(won|lost)/.test(id));
    expect(dark.length).toBeGreaterThan(15);
    expect(dark.filter(({ svg }) => !castIn(svg)?.figures.some((f) => f.who === "pip")).map(({ id }) => id)).toEqual([]);
  });

  it("stands every foe of the crossing over Pip on the last page, behind him, and the Whale for what is inside it", () => {
    for (const foe of Object.keys(game.content.enemies)) {
      expect(lostTo(foe)).toBe(`lost:${foe}`);
      const who = castIn(picture(lostTo(foe), 3))!.figures.map((f) => f.who);
      expect(who).toEqual([/_(rib|heart)$/.test(foe) ? "moth_3_whale" : foe, "pip"]);
    }
    expect([lostTo(null), lostTo("nobody")]).toEqual(["lost", "lost"]);
  });

  it("lays over a figure only what is painted after it", () => {
    const svg = `<svg viewBox="0 0 9 9" preserveAspectRatio="none"><defs></defs><rect id="behind"/><!--cast 0--><!--cast 1--><rect id="hull"/></svg>`;
    expect(before(svg, 0, [1, 2, 3, 4])).toContain("hull");
    expect(before(svg, 0, [1, 2, 3, 4])).not.toContain("behind");
    expect(before(svg.replace('<rect id="hull"/>', ""), 1, [1, 2, 3, 4])).toBeNull();
  });
});
