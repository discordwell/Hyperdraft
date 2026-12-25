// Cards that got a rule of their own on 2026-12-24, played in a fight as the page plays them: Stage Dive, Trending,
// Monster in the Vents, Reaction Shot, Crowd Barrier, Trick or Treat, Fire Drill and Force It Shut. Who
// stands there is taken by the Fright he breaks at and his push, with no rule of his own.

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../../packages/core/src/index.ts";
import { enemyDef, legalActions } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { fitNow } from "../../mechanics/cage/ops/build.ts";
import { cagePort } from "../../mechanics/cage/port.ts";
import { ruleCtx } from "../../mechanics/cage/data.ts";
import { cageCardText, endForecast } from "../../mechanics/cage/words.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { cageIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, keyBy, lineOf, plain, playIn, press, foeFight as ruled, thingId, viewOf } from "../helpers/foe-fight.ts";

const TIERS = [0, 1] as const;
const BIG = keyBy((nerve, push) => nerve > 26 && push > 8), MID = keyBy((nerve, push) => nerve > 18 && push > 4, BIG), SMALL = keyBy((nerve, push) => nerve < 12 && push > 2);
const foeFight = (row: readonly ThingPut[], hand: readonly Entry[] = [], opts: FoeFightOpts = {}): FoeFight => ((f) => ({ ...f, s: plain(f.s) }))(ruled(row, hand, opts));
const nerve = (key: string): number => enemyDef(game.content, thingId(key)).hp;
const caged = (key: string, panic = 0): ThingPut => ({ key, in: true, panic });
const cage = (f: FoeFight) => cageIn(f.s, f.game);
const now = (f: FoeFight) => read(f.s, f.game);
const fright = (f: FoeFight): number[] => f.things.map((_, i) => lineOf(f, i).fright);
const words = (k: KindKey): string[] => TIERS.map((t) => cageCardText(game, game.content.cards[kindId(k)]!, t)!);
/** Where a card of his hand can go: a thing's place in the row, or null for a card that goes to none. */
const goes = (f: FoeFight, card = 0): (number | null)[] =>
  legalActions(f.game, f.s).flatMap((l) => (l.action.t === "play" && l.action.card === f.hand[card] ? [l.action.target === null ? null : f.things.indexOf(l.action.target as number)] : []));
const hasIt = (f: FoeFight, card: number): boolean => now(f).enc.piles.hand.some((h) => h.uid === (f.hand[card] as CardUid));

describe("Stage Dive", () => {
  const dive = (row: readonly ThingPut[], tier: 0 | 1 = 0, opts: FoeFightOpts = {}): FoeFight => foeFight(row, [["stage_dive", tier]], opts);
  it("says that it needs a catcher", () => {
    expect(words("stage_dive")).toEqual([
      "Frighten a thing 18, never more than it needs. With nobody in the cage to catch you, lose 5 health. Quiet.",
      "Frighten a thing 26, never more than it needs. With nobody in the cage to catch you, lose 5 health. Quiet.",
    ]);
  });
  it("costs him 5 health with the cage empty, and none with somebody in it", () => {
    const [falls, caught] = [playIn(dive([BIG]), 0, 0), playIn(dive([BIG, caged(SMALL)]), 0, 0)];
    expect([falls, caught].map((f) => [f.s.run.hp, lineOf(f, 0).fright])).toEqual([[65, 18], [70, 18]]);
  });
  it("is caught by nobody it brings in itself, and leaves no panic", () => {
    const f = playIn(dive([{ key: BIG, fright: nerve(BIG) - 3 }], 1), 0, 0);
    expect([f.s.run.hp, lineOf(f, 0).inCage, lineOf(f, 0).panic]).toEqual([65, true, 0]);
  });
});

describe("Trending", () => {
  it("gives twice what the last one gave, or its own number where that is more", () => {
    let f = foeFight([BIG], ["turn_it_up", ["turn_it_up", 1], "turn_it_up"]);
    const had: number[] = [];
    for (const i of [0, 1, 2]) {
      const before = cage(f).hype;
      f = playIn(f, i);
      had.push(cage(f).hype - before);
    }
    expect(had).toEqual([2, 4, 8]);
  });
});

describe("Monster in the Vents", () => {
  const vents = (row: readonly ThingPut[], rest: readonly Entry[] = [], tier: 0 | 1 = 0, opts: FoeFightOpts = {}): FoeFight => playIn(foeFight(row, [["monster_vents", tier], ...rest], opts), 0);
  it("frightens as his turn ends whoever no card of his has, this turn and the next", () => {
    const f = playIn(vents([BIG, MID], ["under_bed"]), 1, 0);
    const a = asShown(f).after;
    expect(fright(a)).toEqual([2, 6]);
    expect(fright(press(a).after)).toEqual([8, 12]);
  });
  it("counts Chills as no card of his", () => {
    const f = vents([BIG], ["cold_spot"]);
    const g = playIn(f, 1);
    expect(lineOf(asShown(g).after, 0).fright).toBe(6);
  });
  it("runs what it breaks into the cage before the door is judged, and the end says so", () => {
    const row: ThingPut[] = [{ key: BIG, fright: nerve(BIG) - 6 }];
    const push = lineOf(foeFight(row), 0).push;
    const [holds, short] = [push, push - 1].map((bars) => vents(row, [], 0, { bars }));
    expect([holds!, short!].map((f) => endForecast(now(f))!.press)).toEqual(["shut", "burst"]);
    expect([asShown(holds!).heads, asShown(short!).does]).toEqual([1, "burst"]);
  });
  it("adds up over its copies", () => {
    const f = playIn(foeFight([BIG], ["monster_vents", ["monster_vents", 1]]), 0);
    expect(lineOf(asShown(playIn(f, 1)).after, 0).fright).toBe(6 + 9);
  });
});

describe("Reaction Shot", () => {
  it("gives Hype for each hit on him until his next turn, blocked or not", () => {
    const row = [BIG, MID];
    const bare = foeFight(row, ["reaction_shot", "duck"]);
    const hits = (f: FoeFight): number => viewOf(f).things.length === 0 ? 0 : press(f).events.flatMap((b) => JSON.stringify(b).match(/"e":"hit"/g) ?? []).length;
    const filmed = playIn(bare, 0);
    const n = hits(filmed);
    expect(n).toBeGreaterThan(0);
    expect(cage(press(filmed).after).hype).toBe(3 * n);
    // Behind his Block they count all the same.
    expect(cage(press(playIn(filmed, 1)).after).hype).toBe(3 * n);
    // One turn's.
    expect(cage(press(press(filmed).after).after).hype).toBe(3 * n);
  });
});

describe("Crowd Barrier", () => {
  const short = (hype: number, by: number, tier: 0 | 1 = 0): FoeFight => {
    const push = lineOf(foeFight([caged(BIG)]), 0).push;
    return playIn(foeFight([caged(BIG), MID], [["crowd_barrier", tier]], { bars: push - by, before: (_es, c) => void (c.hype = hype) }), 0);
  };
  it("pays each bar the door is short with 1 Hype, and spends none it does not need", () => {
    const f = short(8, 3);
    expect(endForecast(now(f))).toMatchObject({ press: "burst", hold: 0, hype: 3 });
    const end = asShown(f, "hold");
    expect([end.does, cage(end.after).hype]).toEqual(["shut", 5]);
  });
  it("leaves the rest at the door's price where his Hype is too little", () => {
    const f = short(1, 3), end = asShown(f, "hold");
    expect([endForecast(now(f))!.hold, endForecast(now(f))!.hype, cage(end.after).hype]).toEqual([4, 1, 0]);
  });
  it("made better, takes 1 Hype for every 2 bars", () => {
    const f = short(8, 3, 1);
    expect([endForecast(now(f))!.hype, cage(asShown(f, "hold").after).hype]).toEqual([2, 6]);
  });
  it("pays only the bars that Brace Yourself's Block does not hold", () => {
    const push = lineOf(foeFight([caged(BIG)]), 0).push;
    const f = playIn(playIn(foeFight([caged(BIG), MID], ["brace", "crowd_barrier"], { bars: push - 9, before: (_es, c) => void (c.hype = 8) }), 0), 1);
    expect(endForecast(now(f))).toMatchObject({ press: "burst", hold: 0, hype: 3 });
    const end = asShown(f, "hold");
    expect([end.does, cage(end.after).hype]).toEqual(["shut", 5]);
  });
});

describe("Trick or Treat", () => {
  const treat = (row: readonly ThingPut[], tier: 0 | 1 = 0, opts: FoeFightOpts = {}): FoeFight => foeFight(row, [["trick_or_treat", tier], "trick_or_treat"], opts);
  it("goes on a loose thing and on one in the cage", () => {
    expect(words("trick_or_treat")).toEqual([
      "Give a loose thing 6 Chills, or keep one in the cage from pushing this turn. Quiet.",
      "Give a loose thing 6 Chills, or keep one in the cage from pushing this turn. Draw a card. Quiet.",
    ]);
    expect(goes(treat([BIG, caged(MID)]))).toEqual([0, 1]);
    expect(goes(treat([caged(MID)]))).toEqual([0]);
    // No other card does.
    expect(goes(foeFight([BIG, caged(MID)], ["surprise"]))).toEqual([0]);
  });
  it("gives the loose one 6 Chills", () => {
    const f = playIn(treat([BIG, caged(MID)]), 0, 0);
    expect(lineOf(f, 0).family.map((m) => [m.id, m.n])).toEqual([["creeped", 6]]);
    expect(lineOf(f, 1).push).toBe(lineOf(treat([BIG, caged(MID)]), 1).push);
  });
  it("keeps the one in the cage from pushing, panic and all, until his next turn", () => {
    const f = treat([caged(BIG, 4), caged(MID), SMALL], 0, { bars: 0 });
    const g = playIn(f, 0, 0);
    expect([lineOf(g, 0).push, viewOf(g).push]).toEqual([0, lineOf(f, 1).push]);
    expect(lineOf(g, 0).marks.map((m) => m.id)).toContain("still");
    // One that does not push already is no place for the second.
    expect(goes(g, 1)).toEqual([1, 2]);
    const held = playIn(g, 1, 1);
    expect([viewOf(held).push, endForecast(now(held))!.press]).toEqual([0, "shut"]);
    expect(asShown(held).heads).toBe(2);
  });
  it("lets it push again on the next turn, where a burst has let it out and it is in again", () => {
    const f = playIn(treat([caged(BIG), caged(MID)]), 0, 0);
    const after = asShown(f).after;
    expect(cage(after).fam?.dread?.still).toBeUndefined();
    expect(lineOf(after, 0).push).toBeGreaterThan(0);
  });
});

describe("Fire Drill", () => {
  const drill = (row: readonly ThingPut[], tier: 0 | 1 = 0, opts: FoeFightOpts = {}): FoeFight => foeFight(row, [["dinner_gong", tier]], opts);
  it("calms everything in the cage, and is used up", () => {
    expect(words("dinner_gong")).toEqual(["Everything in the cage runs out and straight back in, calm. Used up. Quiet.", "Everything in the cage runs out and straight back in, twice, calm. Used up. Quiet."]);
    const f = playIn(drill([caged(BIG, 5), caged(MID, 3), SMALL]), 0);
    expect(f.things.map((_, i) => [lineOf(f, i).inCage, lineOf(f, i).panic])).toEqual([[true, 0], [true, 0], [false, 0]]);
    expect(cage(f).inCage).toEqual([f.things[0], f.things[1]]);
    expect(now(f).enc.piles.exhausted.map((c) => c)).toContain(f.hand[0]);
  });
  it("has what answers a run-in answer each of them again, twice with the better face", () => {
    const row = [caged(BIG), MID];
    const echo = Math.floor(nerve(BIG) / 3);
    const down: FoeFightOpts["before"] = (_es, c) => void (c.powers.echo = 33);
    expect(TIERS.map((t) => lineOf(playIn(drill(row, t, { before: down }), 0), 1).fright)).toEqual(TIERS.map((t) => Math.min(nerve(MID), (t + 1) * echo)));
  });
  it("is refused where nobody would run, and where it would do nothing", () => {
    expect(goes(drill([BIG]))).toEqual([]);
    expect(goes(drill([caged(BIG), MID]))).toEqual([]);
    expect(goes(drill([caged(BIG, 1), MID]))).toEqual([null]);
  });
});

describe("Force It Shut", () => {
  const push = (key: string): number => lineOf(foeFight([caged(key)]), 0).push;
  const force = (row: readonly ThingPut[], bars: number, tier: 0 | 1 = 0): FoeFight => foeFight(row, [["final_round", tier]], { bars });
  const fits = (f: FoeFight): number[] => fitNow(cage(f), cagePort(now(f), null), ruleCtx(now(f))).map((uid) => f.things.indexOf(uid));
  const keys = [BIG, MID, SMALL].sort((a, b) => push(b) - push(a));
  it("says who goes in and what becomes of the rest", () => {
    expect(words("final_round")).toEqual([
      "Shut in the hardest pushers the bars hold. The rest get out and lose their move. Loud 1.",
      "Shut in the hardest pushers the bars hold. The rest get out and lose their next 2 moves. Loud 1.",
    ]);
  });
  it("takes the hardest pusher first, and then each that still fits", () => {
    const row = [...keys].reverse().map((k) => caged(k));
    const all = keys.reduce((n, k) => n + push(k), 0);
    expect(fits(force(row, all))).toEqual([2, 1, 0]);
    // One the bars do not hold is passed over for a smaller one behind it.
    expect(fits(force(row, push(keys[0]!) + push(keys[2]!)))).toEqual([2, 0]);
    expect(fits(force(row, push(keys[0]!) - 1))).not.toContain(2);
  });
  it("shuts in whom his Block holds beside the bars after Brace Yourself, and leaves him the Block", () => {
    const row = keys.slice(0, 2).map((k) => caged(k)), bars = push(keys[0]!) - 4;
    const bare = foeFight(row, ["brace", "final_round"], { bars }), braced = playIn(bare, 0);
    expect(fits(bare)).not.toContain(0);
    expect(fits(braced)).toEqual([0]);
    const f = playIn(braced, 1);
    expect([now(f).enc.enemies.map((e) => e.uid), cage(f).cells.length, now(f).enc.player.block]).toEqual([[f.things[1]], 1, 6]);
  });
  it("shuts those in and lets the others out with no burst, at half their nerve", () => {
    const row = keys.map((k) => caged(k, 1));
    const bars = push(keys[0]!) + 1;
    for (const tier of TIERS) {
      const f = force(row, bars, tier), g = playIn(f, 0);
      expect(cage(g).cells.map((c) => c.heads)).toEqual([1]);
      expect(cage(g).inCage).toEqual([]);
      expect(cage(g).marks.map((m) => m.kind)).toEqual(["door"]);
      const left = now(g).enc.enemies.map((e) => ({ hp: e.hp, of: e.maxHp }));
      // Its own Loud 1 lands on them once they are out.
      expect(left.map((e) => e.hp)).toEqual(left.map((e) => e.of - Math.floor(e.of / 2) - 1));
      expect(cage(g).cornered).toEqual({});
    }
  });
  // Played by mouse, 2026-12-24: the rest got out and hit, so holding the door was the better end every time.
  it("takes the move of whoever gets out, as the page says before the turn ends, and two with the better face", () => {
    const row = [caged(SMALL), caged(SMALL)];
    expect(asShown(force(row, push(SMALL))).lost).toBeGreaterThan(0);
    for (const tier of TIERS) {
      const turns: number[] = [];
      for (let f = playIn(force(row, push(SMALL), tier), 0) as FoeFight; turns.length < 3; ) {
        const end = asShown(f);
        turns.push(end.lost);
        f = end.after;
      }
      expect(turns.map((lost) => lost > 0)).toEqual([false, tier === 0, true]);
    }
  });
  it("is refused where the bars hold nobody, and with nobody in there", () => {
    expect(goes(force([caged(BIG)], 0))).toEqual([]);
    expect(goes(force([BIG], 20))).toEqual([]);
    expect(hasIt(force([BIG], 20), 0)).toBe(true);
  });
});
