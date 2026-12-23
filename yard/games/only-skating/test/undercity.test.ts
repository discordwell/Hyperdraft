// The undercity (content/map.ts `UNDER`, mechanics/line/habits.ts): what each of the Management does to her skating, in
// its own fight of the pack; that a screen is told the same thing the rule does; and that the road beside the street
// leaves the street as it was and pays double.

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState } from "../../../packages/core/src/index.ts";
import { initialRun, makeMap, mapFaults, rewardOf, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { MAP, UNDER } from "../content/map.ts";
import { STARTER, fight, foe } from "../content/keys.ts";
import type { FoeKey } from "../content/keys.ts";
import { landingOf, standsAt } from "../mechanics/line/landing.ts";
import { managementNow } from "../mechanics/line/habits.ts";
import { landPrice } from "../mechanics/line/observe.ts";
import { lineOf } from "../mechanics/state.ts";
import type { FoeLine, LineState } from "../mechanics/types.ts";
import { LINE, emptyBar } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, lineIn, play, read } from "./helpers/fight.ts";
import { handUid, plantHand } from "./helpers/fixture.ts";

const DECK = [...STARTER];
const start = (key: string): GameState => fightOf(game, fight(key) as string, DECK);
const uidOf = (s: GameState, k: FoeKey): number => read(game, s).enc.enemies.find((e) => e.enemy === foe(k))!.uid as number;
const foeIn = (s: GameState, k: FoeKey) => read(game, s).enc.enemies.find((e) => e.enemy === foe(k));
const habitN = (k: FoeKey): number => (game.content.enemies[foe(k)]!.mech![LINE] as unknown as FoeLine).habit!.n;
/** The fight with a line of `points` in one trick and `spins` on the bar. */
const lined = (s: GameState, points: number, spins = 0, more: (l: LineState, es: EncSim) => void = () => {}): GameState =>
  edit(game, s, (es) => {
    const l = lineOf(es)!;
    const c = Object.values(es.run.deck)[0]!;
    l.cards = [{ uid: c.uid as number, key: "ollie", tier: 0, points, plain: false, put: { ...emptyBar(), spin: spins } }];
    l.trickPoints = points;
    l.bar = { ...emptyBar(), spin: spins };
    more(l, es);
  });
const landing = (s: GameState, foeUid: number) => landingOf(read(game, s), lineIn(game, s), foeUid);
/** Plays these cards from a planted hand. */
const plays = (s: GameState, keys: readonly string[]): GameState => keys.reduce((x, k) => play(game, x, handUid(game, x, k)).state, plantHand(game, s, keys));

describe("what each of the Management does", () => {
  it("Brother Many comes apart: felled, two Handfuls crawl out and the fight goes on", () => {
    const s = lined(start("a1-under-robe"), 500);
    const after = endTurn(game, s, `land:${uidOf(s, "many")}`).state;
    expect(after.screen.screen).toBe("encounter");
    expect(read(game, after).enc.enemies.map((e) => e.enemy)).toEqual([foe("handful"), foe("handful")]);
  });

  it("each Handful in her bearings takes a spin from a landing, and never more than it has", () => {
    const s = lined(start("a1-under-robe"), 500);
    const under = endTurn(game, s, `land:${uidOf(s, "many")}`).state;
    const [a] = read(game, under).enc.enemies;
    const spinsOf = (n: number): number => landing(lined(under, 10, n), a!.uid as number).parts.find((p) => p.what === "spin")?.n ?? 0;
    expect([spinsOf(5), spinsOf(1)]).toEqual([5 - 2 * habitN("handful"), 0]);
    expect(managementNow(read(game, under), lineIn(game, under)).worms).toBe(2 * habitN("handful"));
  });

  it("Bedtime hits harder for each turn she rides on, and starts again when she lands on it", () => {
    const hit = (s: GameState): number => (foeIn(s, "bedtime")?.statuses as Record<string, number> | undefined)?.["up_late"] ?? 0;
    const one = endTurn(game, start("a1-under-safety"), "ride").state;
    const two = endTurn(game, one, "ride").state;
    expect([hit(one), hit(two)]).toEqual([habitN("bedtime"), 2 * habitN("bedtime")]);
    const landed = endTurn(game, lined(two, 1), `land:${uidOf(two, "bedtime")}`).state;
    expect(hit(landed)).toBe(0);
    const other = endTurn(game, lined(two, 1), `land:${uidOf(two, "inspector")}`).state;
    expect(hit(other)).toBe(2 * habitN("bedtime"));
  });

  it("the Inspector takes nothing from a landing under his number, and the Land button says so", () => {
    const n = habitN("inspector");
    const s = start("a1-under-safety");
    const him = uidOf(s, "inspector");
    const full = foeIn(s, "inspector")!.hp;
    const with_ = (points: number) => {
      const at = lined(s, points);
      const l = landing(at, him);
      const now = read(game, at);
      return { deals: l.deals, says: landPrice(now, lineOf(now)!, him).words, stands: standsAt(now, lineOf(now)!, him as never, l.deals), left: foeIn(endTurn(game, at, `land:${him}`).state, "inspector")!.hp };
    };
    const least = Array.from({ length: n }, (_, i) => i + 1).find((p) => with_(p).deals >= n)!;
    const small = with_(least - 1);
    expect(small).toMatchObject({ stands: full, left: full });
    expect(small.says).toContain("is not impressed");
    const big = with_(least);
    expect(big.left).toBe(full - big.deals);
    expect(big.stands).toBe(big.left);
  });

  it("Quiet Please hears nothing after her second trick: the third trick scores nothing, a plain card counting for none, and the screen is told before it is played", () => {
    const s = plays(start("a1-under-hush"), ["five_o", "ollie", "nose_grab"]);
    const told = managementNow(read(game, s), lineIn(game, s)).hush;
    expect(told).toEqual({ nth: habitN("quiet"), next: true });
    const third = plays(s, ["ollie_180", "ollie_flip"]);
    const points = lineIn(game, third).cards.map((c) => c.points > 0);
    expect(points).toEqual([true, true, true, false, true]);
  });

  it("Lost Property eats the last card left in her hand each turn, the one the screen marks, up to its number, and coughs them all up as it falls", () => {
    let s = start("a1-under-hush");
    const eaten: number[] = [];
    for (let i = 0; i < habitN("lost") + 2; i++) {
      s = edit(game, s, (es) => { es.run.hp = 60; lineOf(es)!.closing = 0; });
      const told = managementNow(read(game, s), lineIn(game, s)).eats;
      s = endTurn(game, s, "ride").state;
      const now = lineIn(game, s).seized.map((x) => x.uid);
      if (told !== null) eaten.push(told);
      expect(now).toEqual(eaten);
    }
    expect(eaten.length).toBe(habitN("lost"));
    const felled = endTurn(game, lined(edit(game, s, (es) => void (es.enc.enemies.find((e) => e.enemy === foe("lost"))!.hp = 1)), 1), `land:${uidOf(s, "lost")}`).state;
    const piles = read(game, felled).enc.piles;
    expect(lineIn(game, felled).seized).toEqual([]);
    expect(eaten.every((u) => !(piles.exhausted as readonly number[]).includes(u))).toBe(true);
  });

  it("Old No bans the kind she played most last turn, and each trick of it hits her", () => {
    const s = start("a1-under-last");
    const next = endTurn(game, plays(s, ["ollie_flip", "ollie"]), "ride").state;
    expect(managementNow(read(game, next), lineIn(game, next)).sign).toEqual({ kind: "flip", hits: habitN("old_no") });
    const hp = (x: GameState): number => read(game, x).run.hp;
    const ready = plantHand(game, edit(game, next, (es) => void (es.enc.player.block = 0)), ["ollie_180", "ollie_flip"]);
    const other = play(game, ready, handUid(game, ready, "ollie_180")).state;
    expect(hp(other)).toBe(hp(ready));
    const banned = play(game, other, handUid(game, other, "ollie_flip")).state;
    expect(hp(banned)).toBe(hp(ready) - habitN("old_no"));
  });
});

describe("the road below the street", () => {
  const SEEDS = Array.from({ length: 80 }, (_, i) => i + 1);
  const street: Game = { ...game, content: { ...game.content, map: { ...MAP, detours: [], kinds: Object.fromEntries(Object.entries(MAP.kinds).filter(([k]) => !["door", "under", "under_hard"].includes(k))) } } };
  const mapOf = (g: Game, n: number) => makeMap(g, initialRun(g, { seed: seed(n), difficulty: "hard" }), 1);

  it("leaves the street's page as it was on every seed, with Brother Many at the way in and Old No at the end", () => {
    const seconds = new Set<string>();
    for (const n of SEEDS) {
      const map = mapOf(game, n);
      expect(mapFaults(game, map), `seed ${n}`).toEqual([]);
      const below = map.stops.filter((s) => s.detour);
      expect(below.map((s) => s.kind), `seed ${n}`).toEqual(["door", "under", "stash", "under_hard"]);
      expect([below[0]!.case, below[3]!.case]).toEqual([fight("a1-under-robe"), fight("a1-under-last")]);
      seconds.add(below[1]!.case!);
      const aside = new Set(below.map((s) => s.id));
      const page = map.stops.filter((s) => !aside.has(s.id)).map((s) => ({ ...s, to: s.to.filter((t) => !aside.has(t)) }));
      expect(page, `seed ${n}`).toEqual(mapOf(street, n).stops);
    }
    expect([...seconds].sort()).toEqual([...UNDER.plain].sort());
  });

  it("is a choice every run has once, whatever way it came, beside a way on along the street", () => {
    for (const n of SEEDS) {
      const map = mapOf(game, n);
      const door = map.stops.find((s) => s.kind === "door")!;
      const before = map.stops.filter((s) => s.row === door.row - 1);
      for (const s of before) {
        expect(s.to, `seed ${n}, ${s.id}`).toContain(door.id);
        expect(s.to.length, `seed ${n}, ${s.id}`).toBeGreaterThan(1);
      }
    }
  });

  it("pays twice what the street does for the same kind of fight", () => {
    const run = initialRun(game, { seed: seed(1), difficulty: "hard" });
    const pay = (key: string) => rewardOf(game, run, game.content.cases[fight(key)]!, false).gold;
    expect(pay("a1-under-robe")).toBe(2 * pay("a1-sacks"));
    expect(pay("a1-under-last")).toBe(2 * pay("a1-orders"));
  });
});

