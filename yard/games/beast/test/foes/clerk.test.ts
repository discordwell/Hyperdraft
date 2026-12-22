// The Clerk (mechanics/cage/foes/clerk.ts): as the turn ends he cuts for each card left in the hand.

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../../packages/core/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game as pack } from "../../content/index.ts";
import { edit, flat, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, Told } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, press, shown } from "../helpers/foe-fight.ts";

/** The hits he takes, before his Block. */
const hits = (t: Told): number[] => flat(t.events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
const cuts = (t: Pick<Told, "signs">) => t.signs.filter((x) => x.kind === "cuts");
/** What the first Clerk of a row cuts him for as the turn ends, a card, and for which. */
const cut = (f: FoeFight, n: number, ...cards: readonly number[]) => ({ foe: f.things[0], kind: "cuts", on: { cards: cards.map((i) => f.hand[i]) }, n });

describe("the Clerk", () => {
  it.each([[false, 1], [true, 2]] as const)("cuts for each card left as the turn ends: 1, and 2 on Hard (hard %s)", (hard, n) => {
    const f = foeFight(["clerk", "security"], ["surprise", "put_up_bars", "duck"], { hard });
    expect(shown(f).signs.filter((x) => x.kind === "cuts")).toEqual([cut(f, n, 0, 1, 2)]);
    const g = playIn(f, 1);
    expect([cuts(g), g.s.run.hp]).toEqual([[], f.s.run.hp]);
    const end = asShown(g);
    expect(cuts(end)).toEqual([cut(f, n, 0, 2)]);
    expect(end.said).toContain(`Clerk cuts you for ${2 * n}: 2 cards are left in your hand.`);
    expect(hits(end)[0]).toBe(2 * n);
  });

  it("does nothing to an empty hand, and leaves out what nobody can play", () => {
    const f = foeFight(["clerk", "security"], ["put_up_bars"], { hard: true });
    expect(cuts(asShown(playIn(f, 0)))).toEqual([]);
    const junk = foeFight(["clerk", "security"], ["put_up_bars", "duck"], {
      hard: true,
      before: (es) => void Object.assign(es.run.deck[Math.min(...Object.keys(es.run.deck).map(Number)) as CardUid]!, { card: pack.content.hardJunk }),
    });
    expect(cuts(asShown(junk))).toEqual([cut(junk, 2, 1)]);
  });

  it("does it from inside the cage before the door is judged, so on the turn he is shut in too", () => {
    const f = foeFight([{ key: "clerk", fright: 8 }, "security"], ["surprise", "surprise"], { hard: true, bars: 8 });
    const end = asShown(playIn(f, 0, 0));
    expect([end.does, cuts(end)]).toEqual(["shut", [cut(f, 2, 1)]]);
  });

  it("each Clerk cuts, one that hides too, and Block stops it", () => {
    const f = foeFight(["clerk", "clerk"], ["duck", "encore"], { hard: true, before: (es) => void Object.assign(es.enc, { caseId: pieceCaseId({ key: "a2_filing" }) }) });
    expect(f.things.map((_, i) => lineOf(f, i).marks.some((m) => m.id === "hiding"))).toContain(true);
    // Not `asShown`: what is lost to one that hides is not shown before.
    const ended = (g: FoeFight): Told => {
      const ahead = shown(g).signs, end = press(g);
      expect(end.signs).toEqual(ahead);
      return end;
    };
    const [bare, behind] = [ended(f), ended(playIn(f, 0))];
    expect(cuts(bare).map((x) => x.foe)).toEqual(f.things);
    // Duck's 5 Block stops both cuts of 2 for the one card left.
    const taken = (t: Told) => flat(t.events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount - e.absorbed] : [])).slice(0, 2);
    expect([taken(bare), taken(behind)]).toEqual([[4, 4], [0, 0]]);
  });

  // Regression (the foes' critic, 2026-12-22): one Cornered by a burst cut for 5 under a sentence that says 2.
  it("cuts for the number it says, whatever is on it: Starstruck, or Cornered by a burst", () => {
    const f = foeFight(["clerk", "security"], ["put_up_bars"], { hard: true });
    const starred = edit(f.s, (es) => void Object.assign(es.enc.enemies[0]!.statuses, { starstruck: 1 }), f.game);
    expect(hits(asShown({ ...f, s: starred }))[0]).toBe(2);
    const burst = press(foeFight([{ key: "clerk", in: true }, "security"], [], { hard: true })).after;
    expect(lineOf(burst, 0).out).toBe(1);
    const left = read(burst.s, burst.game).enc.piles.hand.length;
    expect(hits(asShown(burst))[0]).toBe(2 * left);
  });

  it("a cut can end the run, and the fight stops there", () => {
    const g = press(foeFight(["clerk", "clerk", "security"], ["put_up_bars", "encore"], { hp: 1 }));
    expect(g.after.s.screen.screen === "encounter" ? g.after.s.screen.enc.outcome : "over").not.toBeNull();
    expect(cuts(g)).toHaveLength(1);
  });
});
