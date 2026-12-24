// The three cards of 2026-12-24, played in a fight as the page plays them: Got Your Nose! comes back while it brings its
// thing in calm, Tug of War has what is loose hold the door, and Switcheroo changes who is in the cage. The Hall Monitor
// and the Thousand Eyes have no rule of their own.

import { describe, expect, it } from "vitest";
import { cannotPlay, enemyDef, legalActions } from "../../../../packages/core/src/index.ts";
import { ACT_THREE_THINGS } from "../../content/act3/things.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { HIDES_ALREADY, NOBODY_TO_SWAP, applyCardEv as applied } from "../../mechanics/cage/rules.ts";
import { cageCardText, endForecast } from "../../mechanics/cage/words.ts";
import { cageIn, flat, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, playIn, press, shown, thingId } from "../helpers/foe-fight.ts";
import { ctxOf, fakeRoom, playKind } from "../helpers/fake-room.ts";

const TIERS = [0, 1] as const;
const nerve = (key: string): number => enemyDef(game.content, thingId(key)).hp;
const push = (key: string): number => (enemyDef(game.content, thingId(key)).mech!["cage"] as { push: number }).push;
/** A loose thing with this much of its nerve left. */
const left = (key: string, n: number): ThingPut => ({ key, fright: nerve(key) - n });
const caged = (key: string, panic = 0): ThingPut => ({ key, in: true, panic });

const piles = (f: FoeFight) => read(f.s, f.game).enc.piles;
const holds = (f: FoeFight, i: number): boolean => piles(f).hand.some((h) => h.uid === f.hand[i]);
const cage = (f: FoeFight) => cageIn(f.s, f.game);
const nerveLeft = (f: FoeFight, i: number): number => read(f.s, f.game).enc.enemies.find((e) => e.uid === f.things[i])!.hp;
/** The things his card can be aimed at now, by their place in the row. */
const takes = (f: FoeFight, i = 0): number[] =>
  legalActions(f.game, f.s).flatMap((l) => (l.action.t === "play" && l.action.card === f.hand[i] && l.action.target !== null ? [f.things.indexOf(l.action.target as unknown as number)] : []));
const plays = (f: FoeFight, i = 0): boolean => legalActions(f.game, f.s).some((l) => l.action.t === "play" && l.action.card === f.hand[i]);
/** Why a card of his hand cannot be played now, as its hover says it. */
const why = (f: FoeFight, i: number): string | null => cannotPlay(read(f.s, f.game), f.hand[i]!);
/** What the events of a play say, in their order. */
const told = (events: readonly unknown[]): string[] => events.flatMap((e) => [...((e as { told?: string }).told === undefined ? [] : [(e as { told: string }).told]), ...told((e as { children?: readonly unknown[] }).children ?? [])]);
const text = (k: KindKey, tier: 0 | 1): string => cageCardText(game, game.content.cards[kindId(k)]!, tier)!.replace(/ Quiet\.$/, "");

describe("the three new cards", () => {
  // As asked, 2026-12-24, in these words.
  it("say what was asked, on both faces, within the letters a face holds", () => {
    const said = (["got_your_nose", "tug_of_war", "switcheroo"] as const).map((k) => TIERS.map((t) => text(k, t)));
    expect(said).toEqual([
      ["Frighten a thing 5. If it runs in calm, this comes back to your hand.", "Frighten a thing 5. If it runs in calm, draw a card, and this comes back to your hand."],
      ["This turn, the push of every loose thing counts as bars at your door.", "This turn, twice the push of every loose thing counts as bars at your door."],
      ["Swap a loose thing with whatever ran in last, now halfway to breaking. Nobody in? You hide: bars are Block.", "Swap a loose thing with whatever ran in last, now 1 short of breaking. Nobody in? You hide: bars are Block."],
    ]);
    for (const s of said.flat()) expect(s.length).toBeLessThanOrEqual(108);
  });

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

  it("is gone where the thing runs in with panic, or stays out", () => {
    for (const n of [4, 1, 6]) {
      const g = playIn(foeFight([left("moth", n), "monitor"], ["got_your_nose"]), 0, 0);
      expect([n, cage(g).inCage.length, holds(g, 0)]).toEqual([n, n < 6 ? 1 : 0, false]);
    }
  });

  it("asks for the thing it landed on, where something steps in front of the one it was aimed at", () => {
    const f = foeFight(["runner", left("moth", 5)], ["got_your_nose"]);
    const g = playIn(f, 0, 1);
    expect([cage(g).inCage, holds(g, 0)]).toEqual([[], false]);
    const near = playIn(foeFight([left("runner", 5), "monitor"], ["got_your_nose"]), 0, 1);
    expect([cage(near).inCage, holds(near, 0)]).toEqual([[f.things[0]], true]);
  });

  it("does not come back used up, as in Same Again Porridge", () => {
    const r = fakeRoom([{ nerve: 5, push: 2 }]);
    r.playing.card = null;
    playKind(r, "got_your_nose", 1, (s, port, ev, n, at, ctx) => {
      r.playing.card = { ...r.playing.card!, usedUp: true };
      return applied(s, port, ev, n, at, ctx);
    });
    expect([r.s.inCage, r.s.fam?.clean?.back]).toEqual([[1], undefined]);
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

  it("holds its part of the push first, so his own bars are spent for the rest alone, and all are where no door keeps them", () => {
    const own = push("guard");
    const f = foeFight([caged("guard"), "monitor"], ["scaffolding", "tug_of_war"], { bars: own });
    const down = playIn(f, 0);
    const bars = cage(down).bars;
    const g = playIn(down, 1);
    expect(asShown(g).after.s && cageIn(asShown(g).after.s, g.game).bars).toBe(bars - Math.max(0, own - push("monitor")));
    const plain = playIn(foeFight([caged("guard"), "monitor"], ["tug_of_war"], { bars: own }), 0);
    expect(cageIn(asShown(plain).after.s, plain.game).bars).toBe(0);
  });

  it("is no bar that stands: what counts bars does not count it, and what runs in later pulls no more", () => {
    const f = foeFight([left("moth", 1), "monitor"], ["tug_of_war", "double_up", "surprise"]);
    const g = playIn(playIn(f, 0), 1);
    expect(cage(g).bars).toBe(6);
    const before = doorOf(g);
    expect(before.press).toBe("none");
    const h = playIn(g, 2, 0);
    expect(doorOf(h)).toMatchObject({ press: "shut" });
    expect(doorOf(h).spare).toBe(6 + push("monitor") - (push("moth") + (cage(h).panic[f.things[0]!] ?? 0)));
  });

  it("a mark of the door says what was to spare with the pull in it, so a tight bet is judged on it", () => {
    const r = fakeRoom([{ nerve: 5, push: 7, fright: 5 }, { nerve: 9, push: 5 }], { inside: [1], s: { bars: 4 } });
    playKind(r, "tug_of_war");
    playKind(r, "slam");
    expect(r.s.marks).toEqual([expect.objectContaining({ kind: "door", spare: 2 })]);
    // The pull is there for the next door too.
    expect(r.s.fam!.build!.tug).toBe(100);
  });

  it("the Thing in the Old Wing asks for old bars all the same", () => {
    const f = playIn(foeFight([caged("old_wing"), "monitor"], ["tug_of_war"]), 0);
    expect(doorOf(f)).toMatchObject({ press: "burst", short: push("old_wing") });
  });

  it("two of them add up", () => {
    const r = fakeRoom([{ nerve: 9, push: 5 }], { ctx: ctxOf() });
    playKind(r, "tug_of_war");
    playKind(r, "tug_of_war", null, undefined, "upgraded");
    expect(r.said("build:tug").map((e) => e.n)).toEqual([5, 15]);
  });
});

describe("Switcheroo", () => {
  it.each(TIERS)("lets out who ran in last, halfway or 1 short, and takes the loose thing in with no panic (tier %i)", (tier) => {
    const f = foeFight([caged("rats"), caged("eyes", 3), "monitor"], [["switcheroo", tier]]);
    const g = playIn(f, 0, 2);
    expect(cage(g).inCage).toEqual([f.things[0], f.things[2]]);
    expect([cage(g).panic, cage(g).marks]).toEqual([{}, []]);
    const n = nerve("eyes");
    expect(nerveLeft(g, 1)).toBe(tier === 0 ? n - Math.floor(n / 2) : 1);
    // No burst: it hits no harder.
    expect(cage(g).cornered).toEqual({});
  });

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

    it("his Block is for what the bars leave, and bars he puts up after it count too", () => {
      const f = playIn(hides(1, ["monitor", "monitor"], ["duck"]), 1);
      expect(read(f.s, f.game).enc.player.block).toBe(5);
      const { lost, after } = asShown(f);
      expect([lost, cage(after).bars]).toEqual([Math.max(0, 2 * hit - 6), 0]);
      expect(asShown(playIn(hides(0, ["monitor"], ["put_up_bars"]), 1)).lost).toBe(Math.max(0, hit - 6));
    });

    it("a door that shuts as the turn ends takes its bars before him", () => {
      const f = playIn(hides(push("eyes") + hit, [left("eyes", 1), "monitor"], ["surprise"]), 1, 0);
      expect(cage(f)).toMatchObject({ inCage: [f.things[0]], heHides: true });
      const { does, lost } = asShown(f);
      expect([does, lost]).toEqual(["shut", hit]);
    });

    it("a boss who stands alone: bars that stop his whole hit are as good as Block, and the Doorman's own door swings back on him", () => {
      const him = ACT_THREE_THINGS.gate_one.moves[0].hit;
      const swung = (bars: number): number => flat(press(hides(bars, ["gate_one"])).events).filter((e) => e.e === "mech" && e.ev === "swung").length;
      expect([swung(him), swung(him - 1)]).toEqual([1, 0]);
      expect(asShown(hides(him, ["gate_one"])).lost).toBe(0);
    });
  });

  it("takes only who could run in once the last one is out: one held by Drain Hands is dark, one that waits for room is not", () => {
    expect(takes(foeFight(["hands", "monitor", caged("rats"), "eyes"], ["switcheroo"]))).toEqual([0, 3]);
    // In the cage they hold nobody, but they would as soon as they are out.
    expect(takes(foeFight([caged("hands"), "monitor", "eyes"], ["switcheroo"]))).toEqual([2]);
    // A Lab Specimen never goes in third, and is second here.
    const f = foeFight([caged("rats"), caged("eyes"), "specimen"], ["switcheroo"]);
    expect(takes(f)).toEqual([2]);
    expect(cage(playIn(f, 0, 2)).inCage).toEqual([f.things[0], f.things[2]]);
  });

  it("swaps the thing it lands on, where one steps in front of the one it was aimed at", () => {
    const f = foeFight(["runner", "monitor", caged("eyes")], ["switcheroo"]);
    expect(takes(f)).toEqual([0, 1]);
    expect(cage(playIn(f, 0, 1)).inCage).toEqual([f.things[0]]);
  });

  it("the one that ran in is Everybody Back In's, and frightens what is loose", () => {
    const f = foeFight(["monitor", caged("rats"), "eyes"], ["pile_in", "switcheroo"]);
    const down = playIn(f, 0);
    const before = nerveLeft(down, 2);
    const g = playIn(down, 1, 0);
    // The Rats come out halfway, and the echo sends them straight back in, with an echo of their own.
    expect(cage(g).inCage).toEqual([f.things[0], f.things[1]]);
    expect(before - nerveLeft(g, 2)).toBe(Math.floor(nerve("monitor") / 3) + Math.floor(nerve("rats") / 3));
  });
});
