// A relic a module reads by its id is worded from its data (ask delve A3-relic-words; row L52). Before, a keepsake's
// `says` was written by hand and no check read it, so its words went stale when its number moved.

import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import check from "../checks/engine/text-from-data.check.ts";
import stale from "../plants/engine/relic-words-stale.plant.ts";
import { KEEPSAKE, withKeepsake } from "../plants/engine/relic-words-stale.plant.ts";
import { moduleRelicText, relicText } from "../../packages/core/src/index.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: ".", stamp: STAMP, workers: 1, plant: null };

describe("a relic's words from its data", () => {
  it("the module words a keepsake from its data, and a keepsake with no written words passes", async () => {
    const g = withKeepsake(game, undefined);
    expect(moduleRelicText(g, g.content.relics[KEEPSAKE]!)).toBe("A rest mends 6 more.");
    const v = await check.run(g, ctx);
    expect(v.state).toBe("pass");
    expect(v.evidence).toContain("1 relics worded by their module from their data");
  });

  it("written words that match the module's pass; words naming an older number fail", async () => {
    expect((await check.run(withKeepsake(game, "A rest mends 6 more."), ctx)).state).toBe("pass");
    const made = await stale.make(game, ctx);
    const v = await check.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["engine.relic-words-stale"]);
    expect(v.faults![0]!.message).toContain('("A rest mends 4 more.") are not the words its module renders from its data ("A rest mends 6 more.")');
  });

  // The check's fix is to delete the written words; before the HY check, every screen (the observation's relic line,
  // the wiki) then rendered the keepsake from its passives, which say nothing, so the module's words reached no screen.
  it("a keepsake with no written words is shown in its module's words on the screens", () => {
    const g = withKeepsake(game, undefined);
    const relic = g.content.relics[KEEPSAKE]!;
    expect(relicText({ game: g, combat: null }, relic)).toBe("A rest mends 6 more.");
    expect(relicText({ game: withKeepsake(game, "Written."), combat: null }, { ...relic, says: "Written." })).toBe("Written.");
  });

  it("a relic whose words the pack writes and no module renders is listed, not failed", async () => {
    const plain = { ...game, content: { ...game.content, relics: { ...game.content.relics, hand: { id: "hand", name: "Hand Bell", rarity: "common", passives: [], says: "Rings." } } } } as unknown as Game;
    const v = await check.run(plain, ctx);
    expect(v.state).toBe("pass");
    expect(v.entries).toEqual([{ path: "Hand Bell" }]);
  });
});
