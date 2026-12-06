// The wiki names its pictures by the catalog's keys (packages/wiki/src/game.ts noirArt), and scripts/wiki-art.ts fills
// each from the art the game shows. Every key the wiki can ask for is a catalog key, so no picture the wiki shows is
// left without a file or a drawing.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { buildCatalog } from "../../src/shared/assets/catalog.ts";
import { noirArt } from "../../../wiki/src/game.ts";

describe("the wiki's pictures", () => {
  const keys = new Set(buildCatalog(noir.content).map((r) => r.key));
  const c = noir.content;

  it("are catalog keys for every card, relic, enemy and case", () => {
    const asked = [
      ...Object.keys(c.cards).map((id) => noirArt.card(id as never)),
      ...Object.keys(c.relics).map((id) => noirArt.relic(id as never)),
      ...Object.keys(c.enemies).map((id) => noirArt.enemy(id as never)),
      ...Object.keys(c.cases).map((id) => noirArt.place(id)),
    ];
    expect(asked.filter((k) => !keys.has(k))).toEqual([]);
  });

  it("are catalog keys for every person with a portrait", () => {
    const busts = Object.keys(c.people).flatMap((id) => {
      const k = noirArt.bust(id);
      return k === null ? [] : [k];
    });
    expect(busts.length).toBeGreaterThan(10);
    expect(busts.filter((k) => !keys.has(k))).toEqual([]);
  });
});
