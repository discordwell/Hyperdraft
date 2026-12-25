// What Nibs says over a lost run (hindsight.ts): each line from what the run itself holds, the first that is so and no
// other, and nothing where nothing is. What would have kept her up is played by the engine (chance.ts).

import { describe, expect, it } from "vitest";
import { legalActions, step as play } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { fightOf, read } from "../../test/helpers/fight.ts";
import { plantHand } from "../../test/helpers/fixture.ts";
import { chanceOf } from "../chance.ts";
import { NEW_ROAD, hindsight } from "../hindsight.ts";
import type { SkateObs } from "../shape.tsx";

const run = (x: object = {}) => ({ act: 2, hp: 12, maxHp: 70, gold: 40, ...x });
const foes = [{ uid: 1, name: "The Huntsman", maxHp: 90, hp: 50 }, { uid: 2, name: "Hound", maxHp: 20, hp: 9 }];
const obs = (x: object): SkateObs => x as unknown as SkateObs;
/** The step that lost it: a ride, with what each end of that turn would have taken. */
const fell = (o: { readonly run?: object; readonly ends?: readonly object[]; readonly chance?: object; readonly key?: string } = {}) => ({
  key: o.key ?? "endTurn:ride",
  before: obs({ run: run(o.run), screen: { view: "encounter", enemies: foes }, turn: { ends: o.ends ?? [{ key: "endTurn:ride", kind: "ride", foe: null, after: { takes: 30 } }] } }),
  after: obs({ run: run({ ...o.run, hp: 0 }), screen: { view: "over", result: "lost" }}),
  ...(o.chance === undefined ? {} : { chance: o.chance as never }),
});
const ride = (takes: number | null) => ({ key: "endTurn:ride", kind: "ride", foe: null, after: takes === null ? null : { takes } });
const land = (takes: number | null) => ({ key: "endTurn:land:1", kind: "land", foe: 1, after: takes === null ? null : { takes } });

describe("what the page says of a lost run", () => {
  it("names the other end of the turn that would have left her standing", () => {
    expect(hindsight(fell({ ends: [land(4), ride(30)] }), null, NEW_ROAD)).toBe("Landing on the Huntsman was the one. You'd still be up.");
    expect(hindsight(fell({ key: "endTurn:land:1", ends: [land(30), ride(11)] }), null, NEW_ROAD)).toBe("Riding on was the one. You'd still be up.");
  });
  it("says nothing of a turn that hid something from her", () => {
    expect(hindsight(fell({ ends: [land(null), ride(null)] }), null, NEW_ROAD)).toBeNull();
  });
  it("claims nothing where nothing is proved, and is silent in Act 1 and on a won run", () => {
    expect(hindsight(fell(), null, NEW_ROAD)).toBeNull();
    expect(hindsight(fell({ run: { act: 1 } }), null, NEW_ROAD)).toBeNull();
    const won = fell();
    expect(hindsight({ ...won, after: obs({ ...won.after, screen: { view: "over", result: "won" } }) }, null, NEW_ROAD)).toBeNull();
  });
});

describe("what would have kept her up", () => {
  it("is the card whose Block does it, or the Block she was short by, and is true when played", () => {
    let s = plantHand(game, fightOf(game, fight("a1-first-boots"), ["handrail", "kickflip", "kickflip", "ollie"]), ["handrail"]);
    // Her health is what one ride takes, so that ride ends the run.
    s = structuredClone(s);
    const dies = (hp: number) => {
      s.run.hp = hp;
      const l = legalActions(game, s).find((x) => x.key === "endTurn:ride")!;
      const r = play(game, s, l.action);
      return r.ok && r.state.screen.screen === "over";
    };
    let hp = 1;
    while (dies(hp + 1)) hp += 1;
    expect(dies(hp)).toBe(true);
    expect(chanceOf(game, s, "endTurn:ride")).toBeTruthy();
    s.run.hp = hp;
    expect(chanceOf(game, s, "endTurn:ride")).toEqual({ card: "Handrail", block: 1 });
    read(game, s).enc.piles.hand.length = 0;
    expect(chanceOf(game, s, "endTurn:ride")).toEqual({ card: null, block: 1 });
  });
  // Regression (2026-12-24): "Three more Block and you're still up", said to one who could get none.
  it("is no Block while No Pads makes points of it", () => {
    const s = plantHand(game, fightOf(game, fight("a1-first-boots"), ["no_pads", "handrail", "kickflip", "ollie"]), ["no_pads"]);
    const on = play(game, s, legalActions(game, s).find((x) => x.key.startsWith("play:"))!.action);
    if (!on.ok) throw new Error("No Pads was not played");
    const t = structuredClone(on.state);
    read(game, t).enc.piles.hand.length = 0;
    const ride = legalActions(game, t).find((x) => x.key === "endTurn:ride")!;
    const lost = (hp: number, block: number) => {
      const u = structuredClone(t);
      u.run.hp = hp;
      read(game, u).enc.player.block += block;
      const r = play(game, u, ride.action);
      return r.ok && r.state.screen.screen === "over";
    };
    t.run.hp = [...Array(60).keys()].map((n) => 60 - n).find((hp) => lost(hp, 0))!;
    // One Block would do it, and she can get none.
    expect(lost(t.run.hp, 1)).toBe(false);
    expect(chanceOf(game, t, "endTurn:ride")).toEqual({ card: null, block: null });
  });
});
