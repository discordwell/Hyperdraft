// The Gatehouse Guard (mechanics/cage/foes/gate_guard.ts): what is aimed at anyone else lands on him.

import { describe, expect, it } from "vitest";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { cageIn, act, read } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const frights = (f: FoeFight): number[] => f.things.map((_, i) => lineOf(f, i).fright);

describe("the Gatehouse Guard", () => {
  it("nerve 28, push 10: a card aimed at another lands on him, the whole of it, and its noise on everyone", () => {
    const f = foeFight(["kennel_dog", "gate_guard"], ["surprise", "surprise"]);
    expect(lineOf(f, 1)).toMatchObject({ nerve: 28, push: 10 });
    const at = playIn(f, 0, 1);
    const g = playIn(f, 0, 0);
    expect(frights(g)).toEqual(frights(at));
    expect(g.signs).toEqual([{ foe: f.things[1], kind: "stepsIn", on: { thing: f.things[0] } }]);
    expect(g.said).toEqual(["Gatehouse Guard steps in front of Kennel Dog, and the card lands on him."]);
    expect(at.signs).toEqual([]);
  });

  it("the front loose guard steps in, and a card aimed at a guard lands on that guard", () => {
    const f = foeFight(["kennel_dog", "gate_guard", "gate_guard"], ["surprise"]);
    const front = frights(playIn(f, 0, 0));
    expect(front[1]).toBeGreaterThan(front[2]!);
    const back = frights(playIn(f, 0, 2));
    expect(back[2]).toBeGreaterThan(back[1]!);
    expect(back[1]).toBe(back[0]);
  });

  it("from the cage he steps in front of nobody, and the next guard does", () => {
    const f = foeFight(["kennel_dog", { key: "gate_guard", in: true }], ["surprise"]);
    const g = playIn(f, 0, 0);
    expect([g.signs, frights(g)[0]! > 1]).toEqual([[], true]);
    const two = playIn(foeFight(["kennel_dog", { key: "gate_guard", in: true }, "gate_guard"], ["surprise"]), 0, 0);
    expect(two.signs.map((x) => x.foe)).toEqual([two.things[2]]);
  });

  it("a prize aimed at another takes his move and not theirs", () => {
    const f = foeFight(["kennel_dog", "gate_guard"], ["prize"]);
    const alone = asShown(foeFight(["kennel_dog"])).lost;
    expect(asShown(playIn(f, 0, 0)).lost).toBe(alone);
  });

  it("Fright on every loose thing goes round him", () => {
    const f = foeFight(["kennel_dog", "gate_guard"], ["duck"], { before: (_es, c) => void (c.chalk.ready = 3) });
    expect(playIn(f, 0).signs).toEqual([]);
    expect(frights(playIn(f, 0))).toEqual([3, 3]);
  });

  it("the hiding crawler he aims at is found, and the card is the guard's", () => {
    const deck = Array.from({ length: 10 }, () => ({ card: kindId("surprise"), upgraded: false, tier: 0 }));
    const s = encounterState(game, { caseId: pieceCaseId({ key: "a3_radio" }), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 1);
    const [guard, crawler] = read(s, game).enc.enemies.map((e) => e.uid as number);
    const card = read(s, game).enc.piles.hand[0]!.uid;
    const after = act(s, `play:${card}:e${crawler}`, game).state;
    const f: FoeFight = { game, s: after, things: [guard!, crawler!], hand: [] };
    expect(cageIn(after, game).found).toEqual([crawler]);
    expect(frights(f)[0]).toBeGreaterThan(frights(f)[1]!);
  });

  it("Baton hits 9 and Hold the Line 13, and he cuts no bars", () => {
    const one = asShown(foeFight(["gate_guard"], [], { bars: 20 }));
    const two = asShown(one.after);
    expect([one.lost, two.lost, cageIn(two.after.s, two.after.game).bars]).toEqual([9, 13, 20]);
  });
});
