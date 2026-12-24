// Cards that got a rule of their own on 2026-12-24, played in a fight as the page plays them: Stage Dive, Trending,
// Monster in the Vents, Reaction Shot, Crowd Barrier, Trick or Treat, Fire Drill and Force It Shut. The Hall Monitor and the Thousand
// Eyes have no rule of their own.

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
import { asShown, foeFight, lineOf, playIn, press, thingId, viewOf } from "../helpers/foe-fight.ts";

const TIERS = [0, 1] as const;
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
    const [falls, caught] = [playIn(dive(["monitor"]), 0, 0), playIn(dive(["monitor", caged("moth")]), 0, 0)];
    expect([falls, caught].map((f) => [f.s.run.hp, lineOf(f, 0).fright])).toEqual([[65, 18], [70, 18]]);
  });
  it("is caught by nobody it brings in itself, and leaves no panic", () => {
    const f = playIn(dive([{ key: "monitor", fright: nerve("monitor") - 3 }], 1), 0, 0);
    expect([f.s.run.hp, lineOf(f, 0).inCage, lineOf(f, 0).panic]).toEqual([65, true, 0]);
  });
});

describe("Trending", () => {
  it("gives twice what the last one gave, or its own number where that is more", () => {
    let f = foeFight(["monitor"], ["turn_it_up", ["turn_it_up", 1], "turn_it_up"]);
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
    const f = playIn(vents(["monitor", "eyes"], ["under_bed"]), 1, 0);
    const a = asShown(f).after;
    expect(fright(a)).toEqual([2, 6]);
    expect(fright(press(a).after)).toEqual([8, 12]);
  });
  it("counts Chills as no card of his", () => {
    const f = vents(["monitor"], ["cold_spot"]);
    const g = playIn(f, 1);
    expect(lineOf(asShown(g).after, 0).fright).toBe(6);
  });
  it("runs what it breaks into the cage before the door is judged, and the end says so", () => {
    const row: ThingPut[] = [{ key: "monitor", fright: nerve("monitor") - 6 }];
    const push = lineOf(foeFight(row), 0).push;
    const [holds, short] = [push, push - 1].map((bars) => vents(row, [], 0, { bars }));
    expect([holds!, short!].map((f) => endForecast(now(f))!.press)).toEqual(["shut", "burst"]);
    expect([asShown(holds!).heads, asShown(short!).does]).toEqual([1, "burst"]);
  });
  it("adds up over its copies", () => {
    const f = playIn(foeFight(["monitor"], ["monster_vents", ["monster_vents", 1]]), 0);
    expect(lineOf(asShown(playIn(f, 1)).after, 0).fright).toBe(6 + 9);
  });
});

describe("Reaction Shot", () => {
  it("gives Hype for each hit on him until his next turn, blocked or not", () => {
    const row = ["monitor", "eyes"];
    const plain = foeFight(row, ["reaction_shot", "duck"]);
    const hits = (f: FoeFight): number => viewOf(f).things.length === 0 ? 0 : press(f).events.flatMap((b) => JSON.stringify(b).match(/"e":"hit"/g) ?? []).length;
    const filmed = playIn(plain, 0);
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
    const push = lineOf(foeFight([caged("monitor")]), 0).push;
    return playIn(foeFight([caged("monitor"), "eyes"], [["crowd_barrier", tier]], { bars: push - by, before: (_es, c) => void (c.hype = hype) }), 0);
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
});

describe("Trick or Treat", () => {
  const treat = (row: readonly ThingPut[], tier: 0 | 1 = 0, opts: FoeFightOpts = {}): FoeFight => foeFight(row, [["trick_or_treat", tier], "trick_or_treat"], opts);
  it("goes on a loose thing and on one in the cage", () => {
    expect(words("trick_or_treat")).toEqual([
      "Give a loose thing 6 Chills, or keep one in the cage from pushing this turn. Quiet.",
      "Give a loose thing 6 Chills, or keep one in the cage from pushing this turn. Draw a card. Quiet.",
    ]);
    expect(goes(treat(["monitor", caged("eyes")]))).toEqual([0, 1]);
    expect(goes(treat([caged("eyes")]))).toEqual([0]);
    // No other card does.
    expect(goes(foeFight(["monitor", caged("eyes")], ["surprise"]))).toEqual([0]);
  });
  it("gives the loose one 6 Chills", () => {
    const f = playIn(treat(["monitor", caged("eyes")]), 0, 0);
    expect(lineOf(f, 0).family.map((m) => [m.id, m.n])).toEqual([["creeped", 6]]);
    expect(lineOf(f, 1).push).toBe(lineOf(treat(["monitor", caged("eyes")]), 1).push);
  });
  it("keeps the one in the cage from pushing, panic and all, until his next turn", () => {
    const f = treat([caged("monitor", 4), caged("eyes"), "moth"], 0, { bars: 0 });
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
    const f = playIn(treat([caged("monitor"), caged("eyes")]), 0, 0);
    const after = asShown(f).after;
    expect(cage(after).fam?.dread?.still).toBeUndefined();
    expect(lineOf(after, 0).push).toBeGreaterThan(0);
  });
});

describe("Fire Drill", () => {
  const drill = (row: readonly ThingPut[], tier: 0 | 1 = 0, opts: FoeFightOpts = {}): FoeFight => foeFight(row, [["dinner_gong", tier]], opts);
  it("calms everything in the cage, and is used up", () => {
    expect(words("dinner_gong")).toEqual(["Everything in the cage runs out and straight back in, calm. Used up. Quiet.", "Everything in the cage runs out and straight back in, twice, calm. Used up. Quiet."]);
    const f = playIn(drill([caged("monitor", 5), caged("eyes", 3), "rats"]), 0);
    expect(f.things.map((_, i) => [lineOf(f, i).inCage, lineOf(f, i).panic])).toEqual([[true, 0], [true, 0], [false, 0]]);
    expect(cage(f).inCage).toEqual([f.things[0], f.things[1]]);
    expect(now(f).enc.piles.exhausted.map((c) => c)).toContain(f.hand[0]);
  });
  it("has what answers a run-in answer each of them again, twice with the better face", () => {
    const row = [caged("monitor"), "eyes"];
    const echo = Math.floor(nerve("monitor") / 3);
    const down: FoeFightOpts["before"] = (_es, c) => void (c.powers.echo = 33);
    expect(TIERS.map((t) => lineOf(playIn(drill(row, t, { before: down }), 0), 1).fright)).toEqual(TIERS.map((t) => Math.min(nerve("eyes"), (t + 1) * echo)));
  });
  it("is refused where nobody would run, and where it would do nothing", () => {
    expect(goes(drill(["monitor"]))).toEqual([]);
    expect(goes(drill([caged("monitor"), "eyes"]))).toEqual([]);
    expect(goes(drill([caged("monitor", 1), "eyes"]))).toEqual([null]);
  });
});

describe("Force It Shut", () => {
  const push = (key: string): number => lineOf(foeFight([caged(key)]), 0).push;
  const force = (row: readonly ThingPut[], bars: number, tier: 0 | 1 = 0): FoeFight => foeFight(row, [["final_round", tier]], { bars });
  const fits = (f: FoeFight): number[] => fitNow(cage(f), cagePort(now(f), null), ruleCtx(now(f))).map((uid) => f.things.indexOf(uid));
  const keys = ["monitor", "eyes", "moth"].sort((a, b) => push(b) - push(a));
  it("says who goes in and what becomes of the rest", () => {
    expect(words("final_round")).toEqual([
      "Shut the door on as many as the bars hold, hardest pushers first. The rest get out, halfway to breaking. Loud 1.",
      "Shut the door on as many as the bars hold, hardest pushers first. The rest get out, 3 short of breaking. Loud 1.",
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
  it("shuts those in and lets the others out with no burst, at half their nerve or 3 short", () => {
    const row = keys.map((k) => caged(k, 1));
    const bars = push(keys[0]!) + 1;
    for (const tier of TIERS) {
      const f = force(row, bars, tier), g = playIn(f, 0);
      expect(cage(g).cells.map((c) => c.heads)).toEqual([1]);
      expect(cage(g).inCage).toEqual([]);
      expect(cage(g).marks.map((m) => m.kind)).toEqual(["door"]);
      const left = now(g).enc.enemies.map((e) => ({ hp: e.hp, of: e.maxHp }));
      // Its own Loud 1 lands on them once they are out.
      expect(left.map((e) => e.hp)).toEqual(left.map((e) => (tier === 0 ? e.of - Math.floor(e.of / 2) : 3) - 1));
      expect(cage(g).cornered).toEqual({});
    }
  });
  it("is refused where the bars hold nobody, and with nobody in there", () => {
    expect(goes(force([caged("monitor")], 0))).toEqual([]);
    expect(goes(force(["monitor"], 20))).toEqual([]);
    expect(hasIt(force(["monitor"], 20), 0)).toBe(true);
  });
});
