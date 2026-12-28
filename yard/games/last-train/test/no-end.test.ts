// A promise: a pass comes to an end, and nothing is had for nothing without end. Each row a player, a reader or the random
// trains found: a train and a hand that went on for ever, or for as long as anybody cared to. A new one is a row.

import { describe, expect, it } from "vitest";
import { legalAction } from "../../../packages/core/src/index.ts";
import { hit } from "../content/foes/rows.ts";
import { endsAsSaid, playsAsSaid } from "./helpers/ahead.ts";
import type { Sides } from "./helpers/own-cards.ts";
import { fightWith, gameWith } from "./helpers/own-cards.ts";
import type { Held, Scene } from "./helpers/scene.ts";
import { foe, hits, idle, scene } from "./helpers/scene.ts";
import { edit, read, trainIn } from "./helpers/train-fixture.ts";

const LONG = 50;
const uidIn = (s: Scene, k: string): number | undefined => read(s.s, s.game).enc.piles.hand.find((_h, i) => s.hand[i] === k)?.uid;
const can = (s: Scene, act: string): boolean => legalAction(s.game, s.s, act) !== null;
const lay = (s: Scene): Scene | null => {
  for (const k of new Set(s.hand)) for (const f of [1, 2, 3, 4]) if (can(s, `mech:train:lay:${uidIn(s, k)}@${f}`)) return s.lay(k as Held, f);
  return null;
};

// 24 December: each of these gave a hit, a card or Block for no energy, again and again.
describe("done for as long as it can be, in one turn, it runs out", () => {
  it.each<readonly [string, () => Scene, (s: Scene) => Scene | null]>([
    ["laying over each other, with Swing Coupling and Knuckle Coupler", () => scene({ cars: ["powder_car", "powder_car", "powder_car"], hand: ["brace", "brace"], fittings: ["swing_coupling", "knuckle_coupler"], energy: 3 }), lay],
  ])("%s", (_name, begins, again) => {
    let [s, times]: [Scene | null, number] = [begins(), 0];
    while (s !== null && times <= LONG) [s, times] = [again(s), times + 1];
    expect(times).toBeGreaterThan(1);
    expect(times).toBeLessThan(10);
  });
});

// A promise: a chain ends.
describe("a pass that feeds itself ends", () => {
  // The engine stops a chain it has lost count of by throwing, and a turn ended here is held to what the page said of it.
  it.each<readonly [string, () => Scene]>([
    ["one that activates the carriage behind it, and one the carriage ahead", () => scene({ cars: ["headbutt", "open_her_up", "double_shift", "double_header", "copycow"] })],
    ["a Coupling Rod that a Copycow does over", () => scene({ cars: ["headbutt", "coupling_rod+", "copycow+", "brace"] })],
    ["two Overtimes and an Asleep at the Switch as the turn ends", () => scene({ cars: ["headbutt", "overtime+", "overtime+", "asleep_at_the_switch"] })],
    ["a herd that doubles", () => scene({ cars: ["brace", "calving_season+", "overtime"], cows: { 1: 60 } })],
  ])("%s", (_name, begins) => {
    const ends = [1, 2, 3].reduce<Scene[]>((all) => [...all, all.at(-1)!.end()], [begins()]);
    // A carriage has room for 99 cows.
    expect(Math.max(...ends.flatMap((s) => s.cows))).toBeLessThanOrEqual(99);
    expect(ends).toHaveLength(4);
  });

  const own = (cards: Parameters<typeof gameWith>[0], hand: readonly (keyof typeof cards & string)[], cars: readonly (keyof typeof cards & string)[]) => {
    const game = gameWith(cards);
    return { game, ...fightWith(game, { hand: hand as never, cars: cars as never, energy: 3 }) };
  };
  const SELF: Sides = { coupled: [{ do: "block", n: 2 }, { do: "destroy", who: "self", then: [{ do: "couple", from: "lost", n: 1, times: 2 }] }] };
  it("a card that destroys itself as it couples, and couples again", () => {
    const { game, s, hand } = own({ brace: SELF }, ["brace"], []);
    expect(trainIn(endsAsSaid(game, s, `${hand[0]!}@1`).state, game).cars).toEqual({ "1": hand[0] });
  });
  it("a Highball for each Heat, on a train that doubles it", () => {
    const { game, s, hand } = own({ stokers_pride: { cost: 0, played: [{ do: "highball", per: "heat" }] }, brace: { coupled: [{ do: "heat", n: 4, per: "heat" }] }, bellows: { coupled: [{ do: "multiply", what: "heat", by: 2 }] } }, ["stokers_pride"], ["brace", "bellows"]);
    const hot = playsAsSaid(game, edit(s, (_es, t) => void (t.heat = 500), game), `play:${hand[0]!}`);
    expect(Number.isSafeInteger(trainIn(hot, game).heat)).toBe(true);
  });
  it("two that upgrade every carriage with a cow aboard, each asking whether the other does", () => {
    const { game, s } = own({ bellows: { coupled: [{ do: "while", what: "tuned", who: "cowed" }, { do: "while", what: "sharedHerd" }] } }, [], ["bellows", "bellows"]);
    expect(endsAsSaid(game, s).state.screen.screen).toBe("encounter");
  });
  it("You're Hired at a foe whose hits a carriage answers", () => {
    const s = scene({ hand: ["youre_hired"], cars: ["mad_cow"], foes: [foe([[hit(4), hit(7)]], 15), idle()] }).play("youre_hired");
    expect(s.train).toEqual(["mad_cow", "hired_hand"]);
  });
});

describe("turn after turn, it is paid for", () => {
  // Found by playing it through, 24 December: Iron Hide came back each turn, was coupled for nothing, and doubled her Block.
  it.each(["go_down_swinging", "milk_it"] as const)("Iron Hide back behind Cut Loose with %s and Knuckle Coupler", (by) => {
    let s = scene({ cars: [by, "cut_loose", "iron_hide"], fittings: ["knuckle_coupler"], energy: 3, block: 40, foes: [hits(12)] }).end();
    const paid = [1, 2, 3].map(() => {
      const laid = s.lay("iron_hide", 3);
      const n = s.energy - laid.energy;
      s = laid.end();
      return n;
    });
    // Milk It has it do its Play line as it couples: the first time back, it has done none.
    expect(paid.slice(1).every((n) => n > 0)).toBe(true);
  });

  // 24 December: a card All Change! made cheaper stayed so all turn, and Porter and Greener Grass drew each other for nothing.
  it("a card made cheaper by All Change! costs its whole price once it is played and drawn again", () => {
    const s = scene({ cars: ["headbutt"], hand: ["all_change+"], energy: 1, flatcars: 4 }).play("all_change+");
    const again = s.play("headbutt");
    const drawn = edit(again.s, ({ enc: { piles } }) => { piles.hand.push({ uid: piles.discard.pop()!, paired: false }); }, s.game);
    const uid = read(drawn, s.game).enc.piles.hand.at(-1)!.uid;
    expect([again.discard.at(-1), again.energy, legalAction(s.game, drawn, `play:${uid}:e${read(drawn, s.game).enc.enemies[0]!.uid}`)]).toEqual(["headbutt", 0, null]);
  });

  // 27 December, "you have to earn it": what gives energy and a card back costs a place on the train.
  it("Second Wind played stands on the train, dead, until it leaves, and with no carriage empty it can't be played", () => {
    const s = scene({ cars: ["headbutt"], hand: ["blowdown", "cut_loose", "cut_loose"], energy: 0, flatcars: 3 }).play("blowdown");
    expect([s.train, s.discard, s.shown.flatcars.map((f) => f.dead)]).toEqual([["headbutt", "blowdown"], [], [undefined, true, undefined]]);
    const next = s.end();
    expect([next.train, next.energy]).toEqual([s.train, scene({ cars: ["headbutt"] }).end().energy]);
    // Taken off, it is the card it was.
    const off = s.play("cut_loose");
    expect([off.train, off.energy - s.energy, off.play("blowdown").energy > off.energy]).toEqual([["headbutt"], 0, true]);
    const full = scene({ cars: ["headbutt", "headbutt"], hand: ["blowdown"], flatcars: 2 });
    expect(can(full, `play:${uidIn(full, "blowdown")}`)).toBe(false);
  });

  // Eight of the twelve hard fights let nothing through for twelve turns.
  it.each([["holy_cow", 1], ["holy_cow+", 2]] as const)("%s, with Spare Parts to couple it again: it saves her %i times a fight", (k, times) => {
    const turns = [1, 2, 3].reduce<Scene[]>((all) => [...all, all.at(-1)!.end()], [scene({ cars: [k, "spare_parts+"], foes: [hits(20)] })]);
    expect(turns.findIndex((s) => s.health < turns[0]!.health)).toBe(times + 1);
  });
});
