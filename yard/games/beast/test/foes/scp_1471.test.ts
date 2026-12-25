// SCP-1471 (mechanics/cage/foes/scp_1471.ts): each card he plays and each turn's end brings it a step nearer, and right
// behind him it strikes at once and starts again far away.

import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { FAR } from "../../mechanics/cage/foes/scp_1471.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { edit, read } from "../helpers/cage-fixture.ts";

const away = (f: FoeFight): number | undefined => lineOf(f, 0).foe?.away;
const health = (f: FoeFight): number => f.s.run.hp;
/** The fight with it that many steps from him. */
function from(steps: number, hand: readonly Entry[] = [], opts: FoeFightOpts = {}, put: ThingPut = "scp_1471"): FoeFight {
  const f = foeFight([put], hand, opts);
  return { ...f, s: edit(f.s, (_es, c) => void (c.foes![f.things[0]!]!.away = steps), f.game) };
}
/** The hit its sign says, and how many times it would land as the turn ends. */
function blow(f: FoeFight): readonly [number, number] {
  const { screen } = observe(f.game, f.s);
  const part = screen.view === "encounter" ? screen.enemies[0]!.intent!.parts[0] : undefined;
  if (part?.part !== "hit") throw new Error("it shows no hit");
  return [part.perHit, part.hits];
}
const [n] = blow(from(FAR));

describe("SCP-1471", () => {

  it("strikes in the middle of the turn on the card that is its last step, for what its sign says, and is far away again", () => {
    const f = from(2, ["put_up_bars", "put_up_bars", "put_up_bars"]);
    const near = playIn(f, 0), struck = playIn(near, 1);
    expect([away(near), health(f) - health(near)]).toEqual([1, 0]);
    expect([away(struck), health(f) - health(struck)]).toEqual([FAR, n]);
    expect(struck.signs).toEqual([{ foe: f.things[0], kind: "strikes", on: { thing: f.things[0] }, n }]);
    expect(struck.said).toEqual([`SCP-1471 is right behind you, and hits you for ${n}.`]);
    expect(away(playIn(struck, 2))).toBe(FAR - 1);
  });

  // The coordinator's question, 2026-12-24: what somebody pays who plays two cards a turn for ever.
  it("makes two cards a turn for ever cost a blow every seven steps, and no cards at all one every seven turns", () => {
    const paid = (cards: number, turns: number): number => {
      let f: FoeFight = foeFight(["scp_1471"], Array.from({ length: 5 }, (): Entry => "put_up_bars"), { hp: 200, pile: Array.from({ length: 30 }, (): Entry => "put_up_bars") });
      const start = health(f);
      for (let t = 0; t < turns; t++) {
        for (let i = 0; i < cards; i++) f = playIn({ ...f, hand: [read(f.s, f.game).enc.piles.hand[0]!.uid] }, 0);
        f = asShown(f).after;
      }
      return start - health(f);
    };
    expect([paid(2, 7), paid(0, 7), paid(5, 7)]).toEqual([3 * n, n, 6 * n]);
  });
});
