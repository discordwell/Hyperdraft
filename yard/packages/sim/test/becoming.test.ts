// The deck a run is becoming (src/becoming.ts), against which every answer between two fights is weighed.

import { expect, it } from "vitest";
import type { CardId, Game } from "@yard/core";
import { newRun, seed } from "@yard/core";
import { grown } from "../src/becoming.ts";
import { Faces } from "../src/faces.ts";
import { game as scaffold } from "../../../games/stub-map/content/index.ts";

// 2026-12-26: each offer began at a new run's chance of a rare, so a game whose first offers hold none (Santa Claude, Moult)
// never had one in a deck grown for a boss.
it("is offered rares as a run is, whose chance of one rises with every common", () => {
  const { cards, economy } = scaffold.content, common = Object.values(cards).find((c) => c.rarity === "common")!, gem = "scaffold_gem" as CardId;
  const more = { cards: { ...cards, [gem]: { ...common, id: gem, rarity: "rare" } }, economy: { ...economy, rarePity: { start: -10000, perCommon: 2000 } } };
  const game = { ...scaffold, content: { ...scaffold.content, ...more } } as Game;
  const start = newRun(game, { seed: seed(1), difficulty: "regular" }), faces = new Faces(game), rares: number[] = [];
  for (let key = 1; key <= 20; key++) {
    const { run } = grown(game, faces, start, [{ act: 1, cards: 12, gone: 0, raises: 0 }], key);
    rares.push(Object.values(run.deck).filter((c) => c.card === gem).length);
  }
  expect(rares.some((n) => n > 0)).toBe(true);
  expect(start.run.rarePity).toBe(-10000);
});
