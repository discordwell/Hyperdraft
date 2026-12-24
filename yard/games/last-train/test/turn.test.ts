// A turn as it starts (mechanics/train/turn.ts): what was promised for it is there, each thing once, whatever the draw takes.

import { describe, expect, it } from "vitest";
import { hit, move } from "../content/foes/rows.ts";
import type { CardKey } from "../content/keys.ts";
import { endsAsSaid } from "./helpers/ahead.ts";
import { fightWith } from "./helpers/own-cards.ts";
import { gameOfFoes } from "./helpers/own-foes.ts";
import { edit, endTurn, fixture, read, trainIn } from "./helpers/train-fixture.ts";

describe("cards promised back for the next turn", () => {
  /** The Hangman and his hook car, which hit for nothing much: while both stand, the hook holds what it has. */
  const hangman = gameOfFoes({
    engine: { name: "Engine", role: "boss", hp: 90, data: { at: "alongside", role: "hangman" }, cycle: [move("Hit", "fist", [hit(1)])] },
    hook: { name: "Hook", role: "regular", hp: 40, data: { at: "alongside", role: "hook" }, cycle: [move("Hit", "fist", [hit(1)])] },
  });

  /** A fight whose cards have all been thrown away but for two promised back: one to the hand, one to couple again, which `hook` puts on the hook. */
  const promised = (hook = false) => {
    const f = fightWith(hangman, { hand: ["coal_shovel", "scalding_jet"], cars: ["armour_plate"], foes: "second" });
    const [toHand, toTrain] = [f.hand[0]! as number, f.hand[1]! as number];
    const s = edit(f.s, (es, t) => {
      const { piles } = es.enc;
      piles.hand = [];
      piles.discard = [...f.hand, ...piles.window];
      piles.window = [];
      t.next.hand = [toHand];
      t.next.back = [{ card: toTrain, flatcar: 1 }];
      if (hook) t.hook = [toTrain];
    }, hangman);
    return { s, toHand, toTrain, plate: f.cars[0]! as number };
  };

  it("are there beside a whole draw, whose shuffle never takes them, and one couples on the first empty carriage when its own is not", () => {
    const { s, toHand, toTrain, plate } = promised();
    const next = endTurn(s, "", hangman).state;
    const { piles } = read(next, hangman).enc;
    expect(piles.hand.map((h) => h.uid as number)).toContain(toHand);
    expect(piles.hand).toHaveLength(6);
    expect(trainIn(next, hangman).cars).toEqual({ "1": plate, "2": toTrain });
    expect([...piles.hand.map((h) => h.uid as number), ...piles.discard, ...piles.window, ...piles.unseen]).not.toContain(toTrain);
  });

  it("are not taken off the Hangman's hook", () => {
    const { s, toTrain, plate } = promised(true);
    const next = endTurn(s, "", hangman).state;
    expect(trainIn(next, hangman).cars).toEqual({ "1": plate });
    expect(trainIn(next, hangman).hook).toEqual([toTrain]);
  });
});

describe("the cards of the carriages that burned up as the last turn ended", () => {
  /** A train alight for one more turn's end, and what is in the hand as the next turn starts, by uid. */
  const burned = (cars: readonly CardKey[]) => {
    const f = fightWith(fixture, { hand: [], cars, foes: "second" });
    const s = edit(f.s, (es, t) => {
      for (const foe of es.enc.enemies) foe.hp = foe.maxHp = 500;
      t.flatcars = Math.max(t.flatcars, cars.length);
      t.alight = Object.fromEntries(f.cars.map((uid) => [String(uid), 1]));
    });
    const { state } = endsAsSaid(fixture, s);
    const { piles } = read(state, fixture).enc;
    return { cars: f.cars.map(Number), hand: piles.hand.map((h) => h.uid as number), discard: piles.discard.map(Number), draws: piles.window.length + piles.unseen.length };
  };

  it("are in the hand beside a whole draw, first", () => {
    const { cars, hand, discard } = burned(["headbutt", "headbutt"]);
    expect([hand.slice(0, 2), hand.length, discard]).toEqual([cars, 7, []]);
  });

  it("fill it to ten: the draw takes what room is left, and past ten a card stays in the discard pile", () => {
    const eight = burned(Array.from({ length: 8 }, (): CardKey => "headbutt"));
    expect([eight.hand.slice(0, 8), eight.hand.length, eight.discard]).toEqual([eight.cars, 10, []]);
    const eleven = burned(Array.from({ length: 11 }, (): CardKey => "headbutt"));
    expect([eleven.hand, eleven.discard]).toEqual([eleven.cars.slice(0, 10), eleven.cars.slice(10)]);
  });
});
