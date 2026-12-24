// Law's Left Hand (mechanics/cage/foes/clerk.ts): as the turn ends he cuts for each card left in the hand.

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
/** What the first Law's Left Hand of a row cuts him for as the turn ends, a card, and for which. */
const cut = (f: FoeFight, n: number, ...cards: readonly number[]) => ({ foe: f.things[0], kind: "cuts", on: { cards: cards.map((i) => f.hand[i]) }, n });

describe("Law's Left Hand", () => {
  it.each([[false, 1], [true, 2]] as const)("cuts for each card left as the turn ends: 1, and 2 on Hard (hard %s)", (hard, n) => {
    const f = foeFight(["clerk", "security"], ["surprise", "put_up_bars", "duck"], { hard });
    expect(shown(f).signs.filter((x) => x.kind === "cuts")).toEqual([cut(f, n, 0, 1, 2)]);
    const g = playIn(f, 1);
    expect([cuts(g), g.s.run.hp]).toEqual([[], f.s.run.hp]);
    const end = asShown(g);
    expect(cuts(end)).toEqual([cut(f, n, 0, 2)]);
    expect(end.said).toContain(`Law's Left Hand shoots you for ${2 * n}: 2 cards are left in your hand.`);
    expect(hits(end)[0]).toBe(2 * n);
  });

  // Regression (2026-12-24): Wait For It put the hand by before he cut, so he cut for none of the cards he says he cuts for.
  it("cuts for the cards Wait For It keeps, behind the Block it gives for each, and they come back all the same", () => {
    const f = foeFight(["clerk", "security"], ["wait_for_it", "surprise", "put_up_bars", "duck"], { hard: true });
    const kept = playIn(f, 0), end = asShown(kept);
    expect(cuts(end)).toEqual([cut(f, 2, 1, 2, 3)]);
    expect(hits(end)[0]).toBe(2 * 3);
    const [first] = flat(end.events).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.absorbed] : []));
    expect(first).toBe(2 * 3);
    // Office Security's net leaves four of the next hand in it; the rest hang there.
    const all = JSON.stringify([read(end.after.s, end.after.game).enc.piles.hand, lineOf(end.after, 1).foe?.holds]);
    for (const i of [1, 2, 3]) expect(all).toContain(String(f.hand[i]));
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

  // Regression (a fresh player, 2026-12-22): he cut from inside the cage too, so with the last of them caught and two cards
  // left END TURN showed only the shut door, and 4 health went.
  it("cuts for nothing from inside the cage, whether its door shuts or it bursts", () => {
    const f = foeFight([{ key: "clerk", fright: 8 }, "security"], ["surprise", "surprise"], { hard: true, bars: 8 });
    expect(cuts(shown(f))).toHaveLength(1);
    const end = asShown(playIn(f, 0, 0));
    expect([end.does, cuts(end)]).toEqual(["shut", []]);
    const burst = asShown(foeFight([{ key: "clerk", in: true }, "security"], ["duck"], { hard: true }));
    expect([burst.does, cuts(burst)]).toEqual(["burst", []]);
  });

  it("cuts last, so one a Sound Man's noise runs in has cut for nothing", () => {
    const f = playIn(foeFight(["typewriter", { key: "clerk", fright: 7 }], ["encore", "duck"], { hard: true, bars: 40 }), 0);
    expect([lineOf(f, 1).inCage, cuts(shown(f))]).toEqual([false, []]);
    const end = asShown(f);
    expect([end.signs.map((x) => x.kind), end.does]).toEqual([["types"], "shut"]);
  });

  it("each Law's Left Hand cuts, one that hides too, and Block stops it", () => {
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
