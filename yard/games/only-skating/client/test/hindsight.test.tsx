// What the last page says of a lost run (hindsight.ts, chance.ts): what would have kept her up, and only where it is proved.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { edit, endTurn, fightOf, read } from "../../test/helpers/fight.ts";
import { chanceOf } from "../chance.ts";
import { NEW_ROAD, hindsight } from "../hindsight.ts";
import type { SkateObs } from "../shape.tsx";
import { lay, plantHand } from "./pack.tsx";

describe("what the page says of a lost run", () => {
  /** The step that lost it, with what each end of that turn would have taken of her 12 health. */
  const fell = (key: string, ends: Readonly<Record<string, number>>, result = "lost") => {
    const run = { act: 2, hp: 12, maxHp: 70, gold: 40 }, obs = (x: object) => x as unknown as SkateObs;
    return hindsight({
      key,
      before: obs({ run, screen: { view: "encounter", enemies: [{ uid: 1, name: "The Huntsman", maxHp: 90, hp: 50 }, { uid: 2, name: "Hound", maxHp: 20, hp: 9 }] }, turn: { ends: Object.entries(ends).map(([k, takes]) => ({ key: k, kind: k.includes("land") ? "land" : "ride", foe: k.includes("land") ? 1 : null, after: { takes } })) } }),
      after: obs({ run: { ...run, hp: 0 }, screen: { view: "over", result } }),
    }, null, NEW_ROAD);
  };
  const RIDE = "endTurn:ride", LAND = "endTurn:land:1";

  it("names the other end of the turn that would have left her standing", () => {
    expect(fell(RIDE, { [LAND]: 4, [RIDE]: 30 })).toBe("Landing on the Huntsman was the one. You'd still be up.");
    expect(fell(LAND, { [LAND]: 30, [RIDE]: 11 })).toBe("Riding on was the one. You'd still be up.");
  });
  it("claims nothing where neither end would have done, and says nothing on a won run", () => {
    expect([fell(RIDE, { [LAND]: 12, [RIDE]: 30 }), fell(RIDE, { [LAND]: 4, [RIDE]: 30 }, "won")]).toEqual([null, null]);
  });
});

describe("what would have kept her up", () => {
  const at = (s: GameState, hp: number, block = 0) => edit(game, s, (es) => (es.enc.player.block += block, void (es.run.hp = hp)));
  const dies = (s: GameState) => endTurn(game, s, "ride").state.screen.screen === "over";
  /** With the most health at which a ride still ends the run. */
  const last = (s: GameState) => { let hp = 1; while (dies(at(s, hp + 1))) hp++; expect(dies(at(s, hp))).toBe(true); return at(s, hp); };
  const emptied = (s: GameState) => edit(game, s, (es) => void (es.enc.piles.hand.length = 0));
  const from = () => fightOf(game, fight("a1-first-boots"), ["kickflip", "kickflip", "ollie"]);

  it("is the card whose Block does it, or the Block she was short by", () => {
    const s = last(plantHand(from(), ["handrail"]));
    expect(chanceOf(game, s, "endTurn:ride")).toEqual({ card: "Handrail", block: 1 });
    expect(chanceOf(game, emptied(s), "endTurn:ride")).toEqual({ card: null, block: 1 });
    expect(dies(at(s, s.run.hp, 1))).toBe(false);
  });
  // Regression (2026-12-24): "Three more Block and you're still up", said to one who could get none.
  it("is no Block while No Pads makes points of it", () => {
    const s = last(emptied(lay(from(), ["no_pads"], ["no_pads"])));
    expect(read(game, s).enc.piles.hand).toEqual([]);
    expect(dies(at(s, s.run.hp, 1))).toBe(false);
    expect(chanceOf(game, s, "endTurn:ride")).toEqual({ card: null, block: null });
  });
});
