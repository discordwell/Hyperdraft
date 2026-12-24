// SCP-1471 (mechanics/cage/foes/scp_1471.ts): each card he plays and each turn's end brings it a step nearer, and right
// behind him it strikes at once and starts again far away.

import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { FAR } from "../../mechanics/cage/foes/scp_1471.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn, shown } from "../helpers/foe-fight.ts";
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
  it("comes a step nearer with each card, whatever the card does, and one more as the turn ends", () => {
    const f = foeFight(["scp_1471"], ["put_up_bars", "surprise"]);
    const once = playIn(f, 0), twice = playIn(once, 1, 0);
    expect([f, once, twice].map(away)).toEqual([FAR, FAR - 1, FAR - 2]);
    const turn = asShown(twice);
    expect([turn.lost, away(turn.after)]).toEqual([0, FAR - 3]);
  });

  it("strikes in the middle of the turn on the card that is its last step, for what its sign says, and is far away again", () => {
    const f = from(2, ["put_up_bars", "put_up_bars", "put_up_bars"]);
    const near = playIn(f, 0), struck = playIn(near, 1);
    expect([away(near), health(f) - health(near)]).toEqual([1, 0]);
    expect([away(struck), health(f) - health(struck)]).toEqual([FAR, n]);
    expect(struck.signs).toEqual([{ foe: f.things[0], kind: "strikes", on: { thing: f.things[0] }, n }]);
    expect(struck.said).toEqual([`SCP-1471 is right behind you, and hits you for ${n}.`]);
    expect(away(playIn(struck, 2))).toBe(FAR - 1);
  });

  it("strikes as the turn ends if it stands right behind him then, and only then", () => {
    expect([from(2), from(1)].map((f) => [blow(f), shown(f).lost])).toEqual([[[n, 0], 0], [[n, 1], n]]);
    const turn = asShown(from(1));
    expect([turn.lost, away(turn.after)]).toEqual([n, FAR]);
    expect([from(2), from(1)].map((f) => moveOf(f, 0))).toEqual([`Right Behind You ${n}x0 (2 steps to go)`, `Right Behind You ${n}x1 (it is right behind you)`]);
  });

  it("is stopped by the Block the last card itself gives", () => {
    const f = from(1, ["duck"]), after = playIn(f, 0);
    const block = playIn(from(FAR, ["duck"]), 0).s;
    const gave = read(block, f.game).enc.player.block;
    expect(gave).toBeGreaterThan(0);
    expect(health(f) - health(after)).toBe(n - gave);
  });

  it("hits as its sign says with Starstruck on it, in the middle of the turn as at its end", () => {
    const starred = playIn(from(3, ["selfie", "put_up_bars"]), 0, 0);
    const [soft] = blow(starred);
    expect(soft).toBeLessThan(n);
    const near = { ...starred, s: edit(starred.s, (_es, c) => void (c.foes![starred.things[0]!]!.away = 1), starred.game) };
    expect([health(near) - health(playIn(near, 1)), shown(near).lost]).toEqual([soft, soft]);
  });

  it("takes no step in the cage, and none for the rest of a turn in which it has lost its move", () => {
    const caged = from(3, ["put_up_bars"], { bars: 60 }, { key: "scp_1471", in: true });
    expect(away(playIn(caged, 0))).toBe(3);
    const prized = playIn(from(3, ["prize", "put_up_bars"]), 0, 0);
    expect([away(prized), away(playIn(prized, 1))]).toEqual([3, 3]);
    const turn = asShown(prized);
    expect([turn.lost, away(turn.after)]).toEqual([0, 3]);
  });

  it("hits harder on Hard from turn two, by the same number in the turn and at its end, and its sign says so from afar", () => {
    const f = asShown(foeFight(["scp_1471"], [], { hard: true, room: "a2_boss_1471" })).after;
    const [hard, times] = blow(f);
    expect([hard > n, times]).toEqual([true, 0]);
    const near = { ...f, s: edit(f.s, (_es, c) => void (c.foes![f.things[0]!]!.away = 1), f.game) };
    expect(shown(near).lost).toBe(hard);
    const uid = read(near.s, near.game).enc.piles.hand[0]!.uid;
    const struck = playIn({ ...near, hand: [uid] }, 0);
    expect(struck.signs.map((x) => [x.kind, x.n])).toEqual([["strikes", hard]]);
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
