// Dead Ringers, which has the dead carriages work, and Cowpower, by which cows add to Heat and cards (24 December 2026).
// Every card played and every turn ended here is held to what the page said of it (helpers/scene.ts).

import { describe, expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import type { Scene } from "./helpers/scene.ts";
import { gameOfFoes } from "./helpers/own-foes.ts";
import { idle, scene } from "./helpers/scene.ts";

const game = gameOfFoes({ own: idle() }, ["own"]);
const dealt = (s: Scene): number => s.foes.reduce((n, hp) => n + 200 - hp, 0);
const viewOf = (s: Scene): TrainView => (observe(s.game, s.s).screen as unknown as { readonly mech: { readonly train: TrainView } }).mech.train;
const chips = (s: Scene): string[] => viewOf(s).flatcars.map((f) => f.chip);
/** The damage a Headbutt does coupled, and one that works as if upgraded; the Block a Brace gives. */
const [HEAD, HEAD_UP, BRACE] = [2, 3, 2];

describe("Dead Ringers, coupled", () => {

  // Regression (a stranger's look, 2026-12-24): Drag takes the back carriage first, which Dead Ringers mostly is. Its
  // carriage went dark and said "Sits out: Drag." and no more, while the Cinders it has work went on hitting each turn.
  it("goes on under Drag and under a foe's feet, and its carriage says so", () => {
    const says = "This still works: Each dead carriage does what the carriage ahead of it does.";
    const s = scene({ cars: ["headbutt", "cinder", "dead_ringers"], drag: 1 });
    expect(viewOf(s).flatcars.slice(1, 3).map((f) => [f.sits, f.unstopped === true, f.chip])).toEqual([
      [null, false, `Does what carriage 1 does: Deal ${HEAD} damage.`],
      ["drag", true, `Sits out: Drag. ${says}`],
    ]);
    expect(dealt(s.end())).toBe(2 * HEAD);
    const under = scene({ cars: ["headbutt", "cinder", "dead_ringers"], foes: [idle(), idle()], aboard: { 3: 1 } });
    expect(chips(under)[2]).toBe(`Sits out: a foe stands on it. ${says}`);
    expect(dealt(under.end())).toBe(2 * HEAD);
    // The Cinder itself is stopped by Drag like any carriage that activates.
    const both = scene({ cars: ["headbutt", "cinder", "dead_ringers"], drag: 2 });
    expect(viewOf(both).flatcars.slice(1, 3).map((f) => [f.unstopped === true, f.chip])).toEqual([[false, "Sits out: Drag."], [true, `Sits out: Drag. ${says}`]]);
    expect(dealt(both.end())).toBe(HEAD);
  });
});

// The same look, 2026-12-24: whatever a carriage goes on doing while it sits out, it says, and nothing that stops.
describe("a carriage that sits out", () => {
  const last = (s: Scene): string => chips(s)[s.train.length - 1]!;

  // 24 December, a stranger: a card laid where a foe then climbed on was said to activate as the turn ends.
  it("is told so of a card laid this turn with a foe on it, which stays", () => {
    const s = scene({ cars: ["brace"], hand: ["headbutt"], foes: [idle(), idle()], aboard: { 2: 1 }, flatcars: 2 }).lay("headbutt", 2);
    expect(viewOf(s).flatcars.map((f) => f.sits)).toEqual([null, "boarder"]);
    expect(s.end().train).toEqual(["brace", "headbutt"]);
  });

  it("goes on hearing outside the pass under Drag, and says so; with a foe on it it hears nothing", () => {
    const held = scene({ cars: ["kitchen_car"], hand: ["brace"], drag: 1 });
    expect(last(held)).toBe("Sits out: Drag. Except while your train activates, this still works: Whenever you play a card, deal 4 damage.");
    expect(dealt(held.play("brace"))).toBe(4);
    const under = scene({ cars: ["kitchen_car"], hand: ["brace"], foes: [idle(), idle()], aboard: { 1: 1 } });
    expect(last(under)).toBe("Sits out: a foe stands on it.");
    expect(dealt(under.play("brace"))).toBe(0);
  });
});
