// The relics' pictures as documents: every relic has one of its own, with no number missing and everything it asks for by name in it.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { relicArt, relics } from "../relic-art/index.ts";
import { lanternArt } from "../relic-art/lanterns.ts";

const ids = Object.keys(game.content.relics);

describe("the relics' pictures", () => {
  it("has one of its own for every relic there is", () => {
    expect(ids.filter((id) => relics[id] === undefined && lanternArt[id] === undefined)).toEqual([]);
    expect(new Set(ids.map((id) => relicArt(id))).size).toBe(ids.length);
  });

  it("draws each whole", () => {
    for (const id of ids) {
      const svg = relicArt(id), named = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!);
      expect(svg, id).not.toMatch(/NaN|undefined|Infinity/);
      expect([...svg.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]!).filter((n) => !named.includes(n)), id).toEqual([]);
    }
  });
});
