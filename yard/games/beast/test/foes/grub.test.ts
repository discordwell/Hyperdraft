// SCP-7416, the Legal Grub (mechanics/cage/foes/grub.ts): as his turn ends it hits him for each card left in the hand.

import { describe, expect, it } from "vitest";
import { edit, flat, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, Told } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, press } from "../helpers/foe-fight.ts";

/** The hits he takes, before his Block. */
const hits = (t: Told): number[] => flat(t.events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
const cuts = (t: Pick<Told, "signs">) => t.signs.filter((x) => x.kind === "cuts");
/** What the first of a row hits him for as the turn ends, a card, and for which. */
const cut = (f: FoeFight, n: number, ...cards: readonly number[]) => ({ foe: f.things[0], kind: "cuts", on: { cards: cards.map((i) => f.hand[i]) }, n });

describe("SCP-7416, the Legal Grub", () => {

  // Regression (2026-12-24): Wait For It put the hand by before he cut, so Law's Left Hand, whose rule it was, cut for none of the cards he says he cuts for.
  it("hits for the cards Wait For It keeps, behind the Block it gives for each, and they come back all the same", () => {
    const f = foeFight(["grub", "security"], ["wait_for_it", "surprise", "put_up_bars", "duck"], { hard: true });
    const kept = playIn(f, 0), end = asShown(kept);
    expect(cuts(end)).toEqual([cut(f, 2, 1, 2, 3)]);
    expect(hits(end)[0]).toBe(2 * 3);
    const [first] = flat(end.events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.absorbed] : []));
    expect(first).toBe(2 * 3);
    // Office Security's net leaves four of the next hand in it; the rest hang there.
    const all = JSON.stringify([read(end.after.s, end.after.game).enc.piles.hand, lineOf(end.after, 1).foe?.holds]);
    for (const i of [1, 2, 3]) expect(all).toContain(String(f.hand[i]));
  });

  // Regression (the foes' critic, 2026-12-22): one Cornered by a burst cut for 5 under a sentence that says 2.
  it("hits for the number it says, whatever is on it: Starstruck, or Cornered by a burst", () => {
    const f = foeFight(["grub", "security"], ["put_up_bars"], { hard: true });
    const starred = edit(f.s, (es) => void Object.assign(es.enc.enemies[0]!.statuses, { starstruck: 1 }), f.game);
    expect(hits(asShown({ ...f, s: starred }))[0]).toBe(2);
    const burst = press(foeFight([{ key: "grub", in: true }, "security"], [], { hard: true })).after;
    expect(lineOf(burst, 0).out).toBe(1);
    const left = read(burst.s, burst.game).enc.piles.hand.length;
    expect(hits(asShown(burst))[0]).toBe(2 * left);
  });
});
