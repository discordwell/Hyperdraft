// The three cards of 2026-12-24, played in a fight as the page plays them: Got Your Nose! comes back while it brings its
// thing in calm, Tug of War has what is loose hold the door, and Switcheroo changes who is in the cage. The Hall Monitor
// and the Thousand Eyes have no rule of their own.

import { describe, expect, it } from "vitest";
import { cannotPlay, enemyDef, legalActions } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { HIDES_ALREADY, NOBODY_TO_SWAP } from "../../mechanics/cage/rules.ts";
import { endForecast } from "../../mechanics/cage/words.ts";
import { cageIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, playIn, press, shown, thingId } from "../helpers/foe-fight.ts";

const TIERS = [0, 1] as const;
const nerve = (key: string): number => enemyDef(game.content, thingId(key)).hp;
const push = (key: string): number => (enemyDef(game.content, thingId(key)).mech!["cage"] as { push: number }).push;
/** A loose thing with this much of its nerve left. */
const left = (key: string, n: number): ThingPut => ({ key, fright: nerve(key) - n });
const caged = (key: string, panic = 0): ThingPut => ({ key, in: true, panic });

const piles = (f: FoeFight) => read(f.s, f.game).enc.piles;
const holds = (f: FoeFight, i: number): boolean => piles(f).hand.some((h) => h.uid === f.hand[i]);
const cage = (f: FoeFight) => cageIn(f.s, f.game);
/** The things his card can be aimed at now, by their place in the row. */
const takes = (f: FoeFight, i = 0): number[] =>
  legalActions(f.game, f.s).flatMap((l) => (l.action.t === "play" && l.action.card === f.hand[i] && l.action.target !== null ? [f.things.indexOf(l.action.target as unknown as number)] : []));
const plays = (f: FoeFight, i = 0): boolean => legalActions(f.game, f.s).some((l) => l.action.t === "play" && l.action.card === f.hand[i]);
/** Why a card of his hand cannot be played now, as its hover says it. */
const why = (f: FoeFight, i: number): string | null => cannotPlay(read(f.s, f.game), f.hand[i]!);
/** What the events of a play say, in their order. */
const told = (events: readonly unknown[]): string[] => events.flatMap((e) => [...((e as { told?: string }).told === undefined ? [] : [(e as { told: string }).told]), ...told((e as { children?: readonly unknown[] }).children ?? [])]);

describe("the three new cards", () => {

  it("the cards that left are offered nowhere, and whoever holds one plays it", () => {
    expect(game.content.notOffered).toEqual(expect.arrayContaining(["got_you", "lean_in_hard", "steel_bars", "mosh_pit", "packed_house"].map((k) => kindId(k as KindKey))));
    const f = playIn(foeFight(["monitor"], ["lean_in_hard"]), 0);
    expect(cage(f).bars).toBe(6);
  });
});

describe("Got Your Nose!", () => {
  it.each(TIERS)("comes back when its thing runs in with no panic, and better draws a card first (tier %i)", (tier) => {
    const f = foeFight([left("moth", 5), "monitor"], [["got_your_nose", tier]]);
    const g = playIn(f, 0, 0);
    expect([cage(g).inCage, cage(g).panic, holds(g, 0), piles(g).hand.length]).toEqual([[f.things[0]], {}, true, 1 + tier]);
    expect(told(g.events).filter((x) => x === "D-Class ran in calm, so the card comes back to your hand.").length).toBe(1);
    // And is played again, on the next.
    expect(plays(g)).toBe(true);
    const h = playIn(g, 0, 1);
    expect([holds(h, 0), read(h.s, h.game).enc.turnState.out]).toEqual([false, [f.hand[0]]]);
  });
});

describe("Tug of War", () => {
  const doorOf = (f: FoeFight) => endForecast(read(f.s, f.game))!;

  it.each(TIERS)("counts the push of what is loose as bars, and the door shows it before the turn ends (tier %i)", (tier) => {
    const f = foeFight([caged("guard"), "monitor", "moth"], [["tug_of_war", tier]]);
    expect(doorOf(f)).toMatchObject({ press: "burst", short: push("guard") });
    const g = playIn(f, 0);
    const pull = (push("monitor") + push("moth")) * (tier + 1);
    expect(cage(g).bars).toBe(0);
    expect(doorOf(g)).toMatchObject({ press: "shut", short: 0, spare: pull - push("guard"), takes: 0 });
    const end = asShown(g);
    expect([end.does, end.heads]).toEqual(["shut", 1]);
    // The turn after, nothing pulls.
    expect(cage(end.after).fam?.build?.tug).toBeUndefined();
  });
});

describe("Switcheroo", () => {

  // Regression (2026-12-24): core said "it needs a target, and none can be aimed at now", with a Moth standing loose.
  it("is refused with only what stays for good in there, and says so", () => {
    const f = foeFight(["moth", "scp_2317"], ["switcheroo"], { bars: 90 });
    expect(cage(f).inCage).toEqual([f.things[1]]);
    expect([plays(f), why(f, 0)]).toEqual([false, NOBODY_TO_SWAP]);
    expect(plays(foeFight([caged("moth"), "monitor"], ["switcheroo"]))).toBe(true);
  });

  // Regression (2026-12-24, the pool's cards played together): with one Fox Shield in the cage the other cannot go in for him, nor
  // who stands behind it, and the card said "Nothing is loose to aim it at right now" with two of them loose.
  it("is refused where each loose thing is kept out by another, and says so", () => {
    const f = foeFight([caged("hands"), "hands", "moth"], ["switcheroo"]);
    expect([plays(f), why(f, 0)]).toEqual([false, "something keeps every loose thing from walking in"]);
    expect(takes(foeFight([caged("hands"), "monitor", "hands", "moth"], ["switcheroo"]))).toEqual([2]);
  });

  // As asked, 2026-12-24: it was dead in the hand on two turns of three, and at a boss who stands alone.
  describe("with nobody in the cage", () => {
    /** What the Hall Monitor's first move hits him for. */
    const hit = shown(foeFight(["monitor"])).lost;
    const hides = (bars: number, row: readonly ThingPut[] = ["monitor"], hand: readonly KindKey[] = []): FoeFight => playIn(foeFight(row, ["switcheroo", ...hand], { bars }), 0);

    it.each(TIERS)("he goes in himself, by one play at nobody, and once (tier %i)", (tier) => {
      const f = foeFight(["monitor", "rats"], [["switcheroo", tier], ["switcheroo", tier]], { bars: 2 });
      expect(legalActions(f.game, f.s).flatMap((l) => (l.action.t === "play" && l.action.card === f.hand[0] ? [l.action.target] : []))).toEqual([null]);
      const g = playIn(f, 0);
      expect(cage(g)).toMatchObject({ inCage: [], bars: 2, heHides: true });
      expect([plays(g, 1), why(g, 1)]).toEqual([false, HIDES_ALREADY]);
      expect(told(g.events)).toContain("You hide in the cage. Until your next turn each hit on you breaks bars first.");
    });

    it("each hit breaks bars first, one for each point; what is past them reaches him, and what no hit broke stands", () => {
      expect(hit).toBeGreaterThan(1);
      for (const bars of [0, hit - 1, hit, hit + 4]) {
        const { lost, after } = asShown(hides(bars));
        expect([lost, cage(after).bars, cage(after).heHides], `${bars} bars`).toEqual([Math.max(0, hit - bars), Math.max(0, bars - hit), undefined]);
      }
      // Two who hit: the second meets what the first left.
      const two = asShown(hides(hit + 1, ["monitor", "monitor"]));
      expect([two.lost, cage(two.after).bars]).toEqual([hit - 1, 0]);
      // Outside it no bar stops a hit.
      const out = asShown(foeFight(["monitor"], ["switcheroo"], { bars: hit }));
      expect([out.lost, cage(out.after).bars]).toEqual([hit, hit]);
    });
  });
});
