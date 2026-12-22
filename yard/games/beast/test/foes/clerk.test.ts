// The Clerk (mechanics/cage/foes/clerk.ts): a card played out of alphabetical order is cut for at once.

import { describe, expect, it } from "vitest";
import { pieceCaseId } from "../../content/fights.ts";
import { filedAs } from "../../mechanics/cage/foes/clerk.ts";
import { cageIn, edit, flat, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, Told } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, press } from "../helpers/foe-fight.ts";

/** The hits a play lands on him, before his Block. */
const hits = (t: Told): number[] => flat(t.events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
const cuts = (t: Told): (number | undefined)[] => t.signs.filter((x) => x.kind === "cuts").map((x) => x.n);
const block = (f: FoeFight): number => read(f.s, f.game).enc.player.block;

describe("the Clerk", () => {
  it.each([[false, 1], [true, 2]] as const)("cuts him at once for a card out of order: 1, and 2 on Hard (hard %s)", (hard, n) => {
    const f = foeFight(["clerk", "security"], ["put_up_bars", "encore"], { hard });
    const first = playIn(f, 0);
    expect(cuts(first)).toEqual([]);
    const second = playIn(first, 1);
    expect(second.signs).toEqual([{ foe: f.things[0], kind: "cuts", on: { card: f.hand[1] }, n }]);
    expect(second.said).toEqual([`Clerk cuts you for ${n}: Encore is out of order.`]);
    expect([hits(second), first.s.run.hp - second.s.run.hp]).toEqual([[n], n]);
    // The same two the other way round are free.
    const tidy = playIn(playIn(f, 1), 0);
    expect([cuts(tidy), tidy.s.run.hp]).toEqual([[], f.s.run.hp]);
  });

  it("files a name by its letters alone, without A, An or The in front, and the same name twice is in order", () => {
    expect(["A Hundred Days", "The Big Reveal", "Hello, Everybody!", "Don't Flinch", "Another"].map(filedAs)).toEqual(["hundreddays", "bigreveal", "helloeverybody", "dontflinch", "another"]);
    const f = foeFight(["clerk", "security"], ["put_up_bars", ["put_up_bars", 1], "put_up_bars"]);
    expect(cuts(playIn(playIn(playIn(f, 0), 1), 2))).toEqual([]);
  });

  it("each loose Clerk cuts; the one a card runs in is free of it, and so is one in the cage", () => {
    const row = [{ key: "clerk", fright: 8 }, "clerk", { key: "clerk", in: true }, "security"] as const;
    const f = foeFight(row, ["put_up_bars", "duck", "found_you"]);
    const g = playIn(f, 0);
    expect(playIn(g, 1).signs.map((x) => x.foe)).toEqual([f.things[0], f.things[1]]);
    expect(playIn(g, 2, 0).signs.map((x) => x.foe)).toEqual([f.things[1]]);
  });

  it("cuts once the card is done, so a Block card covers its own", () => {
    const g = playIn(playIn(foeFight(["clerk", "security"], ["put_up_bars", "duck"], { hard: true }), 0), 1);
    expect([cuts(g), g.s.run.hp]).toEqual([[2], 70]);
    const free = playIn(foeFight(["clerk", "security"], ["duck"], { hard: true }), 0);
    expect(block(g)).toBe(block(free) - 2);
  });

  it("each turn starts a new pile", () => {
    const f = foeFight(["clerk", "security"], ["put_up_bars"], { pile: Array.from({ length: 10 }, () => "duck" as const) });
    const next = press(playIn(f, 0)).after;
    const duck = read(next.s, next.game).enc.piles.hand[0]!.uid;
    expect(cuts(playIn({ ...next, hand: [duck] }, 0))).toEqual([]);
  });

  it("does not sort the hand the rules count from: Office Security's net takes the card he drew last, whatever its name", () => {
    const names = ["put_up_bars", "surprise", "found_you", "encore", "bump"] as const;
    const f = foeFight(["clerk", "security"], names);
    expect(read(f.s, f.game).enc.piles.hand.map((h) => h.uid)).toEqual(f.hand.slice(0, 4));
    expect(lineOf(f, 1).foe?.holds).toEqual([f.hand[4]]);
  });

  it("one that hides cuts too", () => {
    const f = foeFight(["clerk", "security"], ["put_up_bars", "duck"], { before: (es) => void Object.assign(es.enc, { caseId: pieceCaseId({ key: "a2_department" }) }) });
    expect(lineOf(f, 0).marks.map((m) => m.id)).toContain("hiding");
    expect(cuts(playIn(playIn(f, 0), 1))).toEqual([1]);
  });

  // Regression (the foes' critic, 2026-12-22): one Cornered by a burst cut for 5 under a sentence that says 2.
  it("cuts for the number it says, whatever is on it: Starstruck, or Cornered by a burst", () => {
    const f = foeFight(["clerk", "security"], ["put_up_bars", "duck"], { hard: true });
    const starred = edit(f.s, (es) => void Object.assign(es.enc.enemies[0]!.statuses, { starstruck: 1 }), f.game);
    const soft = playIn(playIn({ ...f, s: starred }, 0), 1);
    expect([cuts(soft), hits(soft)]).toEqual([[2], [2]]);
    const burst = press(foeFight([{ key: "clerk", in: true }, "security"], [], { hard: true, pile: ["put_up_bars", "duck", "duck", "duck", "duck"] })).after;
    expect(lineOf(burst, 0).out).toBe(1);
    const es = read(burst.s, burst.game);
    const held = (kind: string) => es.enc.piles.hand.find((h) => es.run.deck[h.uid]!.card === `beast_${kind}`)!.uid;
    const hard = playIn(playIn({ ...burst, hand: [held("put_up_bars"), held("duck")] }, 0), 1);
    expect([cuts(hard), hits(hard)]).toEqual([[2], [2]]);
  });

  it("a cut can end the run, and the fight stops there", () => {
    const g = playIn(playIn(foeFight(["clerk", "clerk", "security"], ["put_up_bars", "encore"], { hp: 1 }), 0), 1);
    expect(g.s.screen.screen === "encounter" ? g.s.screen.enc.outcome : "over").not.toBeNull();
    expect(cuts(g)).toEqual([1]);
  });

  it("does nothing as the turn ends", () => {
    expect(asShown(playIn(foeFight(["clerk", "security"], ["put_up_bars"]), 0)).signs).toEqual([]);
    expect(cageIn(foeFight(["clerk"]).s).last).toBeUndefined();
  });
});
