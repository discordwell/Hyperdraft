// The proofs about the foes and the bosses, and about the run between the fights. They are written with test/helpers/proof.ts.

import { expect } from "vitest";
import type { CaseDef, GameState, MapStop } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, cardTextAt, dealTable, makeMap, newRun, observe, profileAfterRun, relicId, seed } from "../../../../packages/core/src/index.ts";
import { cardKey } from "../../content/cards.ts";
import { game } from "../../content/index.ts";
import type { Answer } from "../../content/road.ts";
import { choices } from "../../content/road.ts";
import type { FoesView } from "../../mechanics/foes.ts";
import { roomOn } from "../../mechanics/foes.ts";
import { waitingAt } from "../../mechanics/road.ts";
import type { Lantern, WickView } from "../../mechanics/wick.ts";
import { WICK_TUNING, flameOf, lanternOf } from "../../mechanics/wick.ts";
import type { Proofs } from "../helpers/proof.ts";
import { DRAW, ENERGY, FILL, act, at, before, energyOf, keysOf, lit, n, onTheChart, over, start, weak, wins } from "../helpers/proof.ts";
import { begin, enc, fight, flame, hand, legal, lost, marks, page, play, quiet, withEnergy } from "../table.ts";

const { spark, beacon } = WICK_TUNING;
const { maxHp: MOST, startGold: GOLD, bossHealMissing, removal } = game.content.economy;
const ACTS = [1, 2, 3] as const;
const CASES = Object.values(game.content.cases);
const roomOf = (c: CaseDef): string => c.id.replace("moth_", "");
const thenOf = (c: CaseDef): readonly (readonly string[])[] => (roomOn(c, "hard")?.then ?? []) as readonly (readonly string[])[];
const nameOf = (enemy: string): string => Object.values(game.content.enemies).find((e) => e.id === enemy)!.name;
const names = (s: GameState): string[] => page(s).enemies.map((e) => e.name);
/** The health the end of this turn costs, up to the start of the next. */
const costs = (s: GameState): number => s.run.hp - play(s, "endTurn:").run.hp;
/** What a foe strikes for in all, as its sign shows it. */
function strikes(s: GameState, i = 0): number {
  const hit = page(s).enemies[i]!.intent!.parts.find((p) => p.part === "hit");
  return hit?.part === "hit" ? hit.perHit * hit.hits : 0;
}
const plate = (s: GameState, i = 0) => (page(s).mech!["foes"] as unknown as FoesView).foes[page(s).enemies[i]!.uid]!;
const mark = (s: GameState, id: string, i = 0) => plate(s, i).find((m) => m.id === id);
const lights = (s: GameState): number => (page(s).mech!["wick"] as unknown as WickView).lit;
/** A play by the card's place in the deck, at whatever foe stands first. */
const at1 = (s: GameState, uid: number): string => legal(s).find((k) => k === `play:${uid}` || k.startsWith(`play:${uid}:e`))!;

/** Each answer of the dark water that does such a thing, with its choice. */
const answers = (does: (a: Answer) => boolean) => choices.flatMap((c) => c.answers.filter(does).map((a) => ({ act: c.act, choice: c.id, id: a.id, does: a.does })));

export const PROOFS: Proofs = {
  // ---- foes who come after the first -------------------------------------------------------------------------------------
  "more-come": {
    says: "fact", shows: "every room by its act, and one of Act 2 whose first foe falls: what its plate said, who comes, and the win after",
    run: () => {
      const inAct = (no: number): number => CASES.filter((c) => c.act === no && thenOf(c).length > 0).length;
      expect([inAct(1), inAct(2) > 0, inAct(3) > 0]).toEqual([0, true, true]);
      const s = fight(["nest", "nest", ...FILL], { room: "2_shore", foes: [1], lit: 1 }), more = mark(s, "next")!;
      expect(more.title).toBe("More to come");
      const next = play(withEnergy(s, 9), "play:1:e1"), [foe] = page(next).enemies;
      expect([over(next), names(next)]).toEqual([false, [nameOf(thenOf(CASES.find((c) => c.id === "moth_2_shore")!)[0]![0]!)]]);
      expect(more.says).toContain(`${foe!.name} (${foe!.maxHp} health)`);
      expect(mark(next, "next")).toBeUndefined();
      expect(over(play(weak(next), at1(next, 2)))).toBe(true);
    },
  },
  "come-and-strike": {
    says: "fact", shows: "every room with more to come: the first felled by one card, and the health the end of that turn and of the next costs; and in a hard fight and at a beacon the first bled out",
    run: () => {
      const seen = { normal: 0, elite: 0, boss: 0 };
      for (const c of CASES.filter((x) => thenOf(x).length > 0 || x.enemies.some((e) => game.content.enemies[e.enemy]!.traits?.some((t) => t.id === "returns")))) {
        const s = weak(fight(["fold", "fold", "ripples", ...FILL, ...FILL, ...FILL], { room: roomOf(c), lit: 1 })), before = names(s);
        const next = play(s, "play:3");
        // One that is down and has its move still to make, or stands behind another, is no foe that came.
        if (over(next) || before.join() === names(next).join() || names(next).some((_, i) => mark(next, "down", i) !== undefined)) continue;
        enc(next).delayed = [];
        const signs = page(next).enemies.reduce((sum, _, i) => sum + strikes(next, i), 0);
        if (signs === 0) continue;
        seen[c.tier as keyof typeof seen] += 1;
        const then = play(next, "endTurn:");
        expect([c.id, next.run.hp - then.run.hp > 0], c.id).toEqual([c.id, c.tier !== "normal"]);
        if (c.tier === "normal") expect(page(next).enemies.every((_, i) => mark(next, "new", i) !== undefined), c.id).toBe(true);
        else {
          const bled = play(weak(withEnergy(s, 0), 3, { bleeding: 5 }), "endTurn:");
          expect([c.id, over(bled), bled.run.hp]).toEqual([c.id, false, s.run.hp]);
          expect(names(bled).join(), c.id).not.toBe(before.join());
        }
      }
      expect(seen.normal).toBeGreaterThan(5);
      expect([seen.elite > 1, seen.boss > 2]).toEqual([true, true]);
      // They do strike, a turn later.
      const s = play(weak(fight(["nest", ...FILL, ...FILL], { room: "2_shore", lit: 1 })), "play:1:e1", "endTurn:");
      expect(costs(s)).toBe(strikes(s));
    },
  },
  "light-more-come": {
    says: "fact", shows: "a fight of two, one after the other: the first felled on 1 and the last on 2, and the other way round",
    run: () => {
      const after = (first: number, last: number): number => {
        const s = play(withEnergy(fight(["pilot", "pilot", ...FILL], { room: "2_shore", foes: [1], lit: 2 }), first + 1), "play:1:e1");
        expect([over(s), energyOf(s)]).toEqual([false, first]);
        const done = play(withEnergy(weak(s), last + 1), at1(s, 2));
        expect(over(done)).toBe(true);
        return lit(done);
      };
      expect([after(1, 2), after(2, 1), after(0, 1)]).toEqual([0, 3, 3]);
    },
  },
  "spare-damage": {
    says: "no", shows: "Leave the Nest on a foe with 1 health beside another, on one with more to come, and on two bosses that come back",
    run: () => {
      const two = play(fight(["nest", ...FILL], { room: "1_reef", foes: [1, 60] }), "play:1:e1");
      expect([n("nest") > 10, names(two).length, lost(two)]).toEqual([true, 1, [0]]);
      for (const room of ["2_shore", "2_beacon", "3_beacon", "1_beacon"]) {
        const s = play(withEnergy(fight(["nest", ...FILL], { room, foes: [1], lit: 1 }), 2), "play:1:e1");
        expect([room, over(s), lost(s).every((x) => x === 0), page(s).enemies.every((e) => e.hp > 1)]).toEqual([room, false, true, true]);
      }
    },
  },
  // ---- marks and Flame ---------------------------------------------------------------------------------------------------
  "foe-flame-off": {
    says: "yes", shows: "every card of the game, on both sides, and every relic, against a foe with 9 Flame, over the next turn too; and its hit when Shaken",
    run: () => {
      const HAS = 9;
      const burning = (s: GameState): GameState => { for (const e of enc(s).enemies) Object.assign(e.statuses, { grit: HAS }), (e.block = 1); Object.assign(enc(s).player.statuses, { grit: 3, bleeding: 2 }); return withEnergy(s, 9); };
      const has = (s: GameState): number => Math.min(...enc(s).enemies.map((e) => e.statuses.grit));
      let played = 0;
      for (const c of Object.values(game.content.cards)) for (const side of ["", "+"]) {
        if (c.type === "junk") continue;
        const s = burning(fight([c.id.replace("moth_", "") + side, ...FILL, ...FILL, ...FILL], { room: "1_reef", foes: [900, 900], lit: 1 }));
        let o = play(s, at1(s, 1));
        for (let i = 0; i < 9 && page(o).pending !== null; i++) o = play(o, legal(o).find((k) => k.startsWith("chooseCard")) ?? legal(o)[0]!);
        const next = play(quiet(o), "endTurn:");
        const takes = c.id === "moth_toflame";
        expect([c.name, has(o) >= HAS, has(next) >= HAS]).toEqual([c.name, !takes, !takes]);
        played += 1;
      }
      expect(played).toBeGreaterThan(150);
      for (const r of Object.values(game.content.relics)) {
        const s = burning(fight([...FILL, ...FILL, ...FILL], { room: "1_reef", foes: [900, 900], lit: 1, relics: [r.id.replace("moth_", "")] }));
        expect([r.name, has(play(s, "play:1", "endTurn:", "endTurn:")) >= HAS]).toEqual([r.name, true]);
      }
      const hit = (shaken: number): number => { const s = fight(FILL, { room: "1_shoal" }); Object.assign(enc(s).enemies[0]!.statuses, { grit: HAS, shaken }); return strikes(s); };
      expect(hit(0)).toBeGreaterThan(HAS);
      expect(hit(1)).toBe(Math.floor((hit(0) * 2) / 3));
    },
  },
  "marks-off-me": {
    says: "fact", shows: "3 of each mark on you over a turn's end, and every card played with them on you",
    run: () => {
      const MARKED = { bleeding: 3, exposed: 3, shaken: 3 };
      const on = (s: GameState): number[] => (["bleeding", "exposed", "shaken"] as const).map((k) => page(s).statuses[k] ?? 0);
      const lay = (s: GameState): GameState => { Object.assign(enc(s).player.statuses, MARKED); return withEnergy(s, 9); };
      const s = quiet(lay(fight([...FILL, ...FILL]))), next = play(s, "endTurn:");
      expect([on(next), s.run.hp - next.run.hp]).toEqual([[2, 2, 2], 3]);
      const off: string[] = [];
      for (const c of Object.values(game.content.cards)) {
        if (c.type === "junk") continue;
        const x = lay(fight([c.id.replace("moth_", ""), ...FILL, ...FILL, ...FILL], { room: "1_reef", foes: [900, 900], lit: 1 }));
        enc(x).player.statuses.grit = 2;
        for (const e of enc(x).enemies) e.block = 1;
        let o = play(x, at1(x, 1));
        for (let i = 0; i < 9 && page(o).pending !== null; i++) o = play(o, legal(o).find((k) => k.startsWith("chooseCard")) ?? legal(o)[0]!);
        if (on(o).some((k) => k < 3)) off.push(c.name);
      }
      expect(off).toEqual([game.content.cards[cardKey("drift")]!.name]);
      const net = play(lay(fight(["drift", ...FILL], { room: "1_reef", foes: [900, 900] })), "play:1");
      expect([on(net), marks(net, 0), marks(net, 1)]).toEqual([[0, 0, 0], MARKED, MARKED]);
    },
  },
  "bleed-half": {
    says: "yes", shows: "8 Bleeding and a hit of 8 on foes that take half: the shut clam, the White Horse all wave, Grey Whiskers in his fog, a Barnacle's crust",
    run: () => {
      const EIGHT = 8;
      for (const room of ["1_slip", "1_race", "1_fog", "2_shore"]) {
        const s = withEnergy(fight(["firefly", ...FILL, ...FILL], { room, lit: 1 }), 1);
        enc(s).player.statuses.grit = EIGHT - n("firefly");
        expect([room, lost(play(s, "play:1:e1"))[0]]).toEqual([room, EIGHT / 2]);
        enc(s).enemies[0]!.statuses.bleeding = EIGHT;
        expect([room, lost(play(quiet(s), "endTurn:"))[0]]).toEqual([room, EIGHT]);
      }
    },
  },
  "boss-stopped": {
    says: "yes", shows: "Hush on each boss, and Dead Calm in each boss's room: the health the turn costs, beside the turn without",
    run: () => {
      let stopped = 0;
      for (const c of CASES.filter((x) => x.tier === "boss")) {
        const s = withEnergy(fight(["fold", "fold", "hush", "still", ...FILL, ...FILL], { room: roomOf(c), lit: 1 }), 9);
        expect([c.id, costs(play(s, "play:4"))]).toEqual([c.id, 0]);
        if (costs(s) > 0) stopped += 1;
        enc(s).enemies.forEach((e, i) => {
          const hushed = play(s, `play:3:e${e.uid}`);
          expect([c.id, page(hushed).enemies[i]!.intent!.hesitate]).toEqual([c.id, true]);
          expect([c.id, costs(hushed) < costs(s), enc(s).enemies.length > 1 || costs(hushed) === 0]).toEqual([c.id, true, true]);
        });
      }
      expect([CASES.filter((x) => x.tier === "boss").length, stopped]).toEqual([9, 9]);
    },
  },
  "taken-back": {
    says: "yes", shows: "a card taken by each foe who takes one, until it falls and after the fight",
    run: () => {
      // The thief takes one of the hand as it moves, the Sexton buries the last one played, the whale swallows off the pile.
      const taken = (s: GameState): number[] => { const { piles } = enc(s), all = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen, ...piles.discard, ...piles.exhausted, ...piles.habits]; return Object.keys(s.run.deck).map(Number).filter((u) => !all.includes(u as never)); };
      const rooms: readonly (readonly [room: string, before: readonly string[]])[] = [["1_loft", ["endTurn:", "endTurn:"]], ["2_under", ["play:1:e1", "endTurn:"]], ["3_whale", []]];
      for (const [room, first] of rooms) {
        const s = play(fight(Array.from({ length: 16 }, () => "beam"), { room, lit: 1 }), ...first), gone = taken(s);
        expect([room, gone.length > 0]).toEqual([room, true]);
        enc(s).piles.hand = enc(s).piles.hand.slice(0, 3);
        const [foe] = enc(s).enemies;
        foe!.hp = 1;
        const key = legal(withEnergy(s, 3)).find((k) => k.endsWith(`:e${foe!.uid}`))!, fell = play(s, key);
        expect([room, over(fell), gone.every((u) => page(fell).hand.some((h) => Number(h.uid) === u))]).toEqual([room, false, true]);
      }
      const deck = (s: GameState): number => Object.values(s.run.deck).filter((c) => c.lifetime === "run").length;
      const s = play(fight(Array.from({ length: 16 }, () => "beam"), { room: "1_mast" }), "endTurn:", "endTurn:");
      expect(taken(s)).toHaveLength(1);
      const won = wins(s, 1);
      expect([deck(won), Object.keys(won.run.deck).map(Number)]).toEqual([deck(s), Object.keys(s.run.deck).map(Number)]);
    },
  },
  // ---- the foes of the first act -------------------------------------------------------------------------------------------
  "king-bleeds": {
    says: "fact", shows: "the Buoy King bled out after turns ended on 0, 1 and 2 energy",
    run: () => {
      const bled = (energy: number): GameState => play(weak(withEnergy(fight([...FILL, ...FILL], { room: "1_beacon" }), energy), 3, { bleeding: 5 }), "endTurn:");
      const [none, one, two] = [0, 1, 2].map(bled) as [GameState, GameState, GameState];
      expect([over(none), over(one), over(two)]).toEqual([true, false, true]);
      const rights = Number(/with (\d+) health/.exec(Object.values(game.content.enemies).find((e) => e.id === "moth_1_boss")!.traits!.find((t) => t.id === "rights")!.says)![1]);
      expect([page(one).enemies.map((e) => e.hp), none.screen.screen, two.screen.screen]).toEqual([[rights], "reward", "reward"]);
    },
  },
  "master-block-arm": {
    says: "yes", shows: "two Fireflies on the Harbour Master behind 50 Block and with none, its arms and what it does to you",
    run: () => {
      for (const block of [50, 0]) {
        const s = fight(["firefly", "firefly", ...FILL, ...FILL], { room: "1_quay" });
        enc(s).enemies[0]!.block = block;
        const hit = play(s, "play:1:e1", "play:2:e1"), arms = mark(s, "arms")!.n!;
        expect(lost(hit)).toEqual([block > 0 ? 0 : 2 * n("firefly")]);
        expect([mark(hit, "arms")!.n, costs(hit)]).toEqual([arms - 2, (costs(s) / arms) * (arms - 2)]);
        expect(mark(play(hit, "endTurn:"), "arms")!.n).toBe(arms);
      }
    },
  },
  "fog-after-paying": {
    says: "fact", shows: "Lantern Spark for 1 and Breakwater for 2 on Grey Whiskers with 3 energy, and Breakwater with 4",
    run: () => {
      const took = (key: string, energy: number): number => lost(play(withEnergy(fight([key, ...FILL], { room: "1_fog" }), energy), "play:1:e1"))[0]!;
      expect(ENERGY).toBe(3);
      expect([took("pilot", ENERGY), took("jetty", ENERGY), took("jetty", ENERGY + 1)]).toEqual([n("pilot"), Math.ceil(n("jetty") / 2), n("jetty")]);
    },
  },
  "twin-bleeds": {
    says: "no", shows: "Port felled by a card and Starboard bled out as the turn ends; and both felled in one turn, and Port felled the turn after",
    run: () => {
      const s = fight(["nest", "nest", ...FILL, "nest"], { room: "1_lamps", foes: [1, 3] });
      enc(s).enemies[1]!.statuses.bleeding = 5;
      const one = play(s, "play:1:e1");
      expect(names(one)).toEqual([nameOf("moth_1_star")]);
      const next = play(one, "endTurn:"), up = mark(s, "twin")!.n!;
      expect([over(next), names(next), page(next).enemies.map((e) => e.hp)]).toEqual([false, [nameOf("moth_1_port")], [up]]);
      expect(over(play(one, "play:2:e2"))).toBe(true);
      expect(over(play(weak(next), at1(next, 8)))).toBe(true);
    },
  },
  "ray-what-attacks": {
    says: "fact", shows: "the Velvet Ray's move after no card, a Firefly, Breakwater, Salt Spray and a Power, and after an attack with one of those played last; and what then lands",
    run: () => {
      const s = withEnergy(fight(["firefly", "jetty", "fold", "salt", "pilotlight", ...FILL, ...FILL], { room: "1_deep" }), 9);
      const move = (x: GameState): string => page(x).enemies[0]!.intent!.name;
      const [plain, fly, water, last] = [s, play(s, "play:1:e1"), play(s, "play:2:e1"), play(s, "play:1:e1", "play:3")] as const;
      expect([move(fly), move(water), move(last)]).toEqual([move(water), move(fly), move(plain)]);
      expect(move(fly)).not.toBe(move(plain));
      expect([play(s, "play:4:e1"), play(s, "play:1:e1", "play:4:e1"), play(s, "play:1:e1", "play:5")].map(move)).toEqual([move(plain), move(plain), move(plain)]);
      expect(move(play(s, "play:4:e1", "play:1:e1"))).toBe(move(fly));
      expect(mark(s, "answers")!.says).toMatch(new RegExp(`attack: ${move(fly)}.*If not: ${move(plain)}`));
      expect(costs(fly)).toBe(strikes(fly));
      expect(strikes(fly)).not.toBe(strikes(plain));
      // A Power says “deal” too, and is none; every other card that says it is one.
      for (const c of Object.values(game.content.cards)) if (c.type === "attack" || c.type === "skill") expect([c.name, /\b[Dd]eal/.test(cardTextAt({ game, combat: null }, c, 0).replace(/When this burns.*/, "").replace(/Fireflies deal.*/, ""))]).toEqual([c.name, c.type === "attack"]);
    },
  },
  "snuffer-lantern": {
    says: "no", shows: "turns ended on 0, 1 and 2 energy against Old Snuffer with two lights: the lights, the Flame and its hit; and the win after",
    run: () => {
      const s = fight([...FILL, ...FILL, ...FILL], { room: "1_cellar", lit: 2, foes: [] }), more = Number(/\d+/.exec(mark(s, "drinks")!.says)![0]);
      const ends = [0, 1, 2].map((e) => play(withEnergy(structuredClone(s), e), "endTurn:"));
      expect(ends.map(lights)).toEqual([2, 2, 2]);
      expect(ends.map((x) => flame(x) - flame(s))).toEqual([0, spark, 0]);
      const cost = ends.map((x) => s.run.hp - x.run.hp);
      expect([cost[1]! - cost[0]!, cost[2]! - cost[0]!]).toEqual([more, 2 * more]);
      expect(energyOf(ends[1]!)).toBe(ENERGY);
      expect(lit(play(withEnergy(weak(fight(["pilot", ...FILL], { room: "1_cellar", lit: 2 })), 2), "play:1:e1"))).toBe(3);
    },
  },
  // ---- later foes ----------------------------------------------------------------------------------------------------------
  "cantor-not-over": {
    says: "no", shows: "the Precentor felled beside two Choristers: who stands then, what the turn costs, and the win when they fall",
    run: () => {
      const s = fight(["nest", ...FILL, "breakers", ...FILL], { room: "2_stalls", foes: [1], lit: 1 }), [, one, other] = enc(s).enemies.map((e) => e.uid);
      const next = play(s, "play:1:e1"), come = thenOf(CASES.find((c) => c.id === "moth_2_stalls")!)[0]!;
      expect([over(next), names(next)]).toEqual([false, come.map(nameOf)]);
      expect(page(next).enemies.some((e) => e.uid === one || e.uid === other)).toBe(false);
      expect(costs(next)).toBeGreaterThan(0);
      const turn = weak(play(next, "endTurn:"));
      expect(over(play(turn, "play:7"))).toBe(true);
    },
  },
  "spines-block": {
    says: "yes", shows: "two Fireflies on the Black Urchin behind 10 Block, behind less than the spines take, and with none",
    run: () => {
      const s = fight(["firefly", "firefly", ...FILL], { room: "3_trench", lit: 1 }), pricks = mark(s, "spines")!.n!;
      const after = (block: number): readonly number[] => { enc(s).player.block = block; const o = play(s, "play:1:e1", "play:2:e1"); return [s.run.hp - o.run.hp, page(o).block]; };
      expect([after(10), after(pricks), after(0)]).toEqual([[0, 10 - 2 * pricks], [pricks, 0], [2 * pricks, 0]]);
    },
  },
  "whale-draw": {
    says: "no", shows: "twelve turns under the whale with a deck of 14 and nothing done to it: what it takes, and the hand each turn",
    run: () => {
      let s = fight(Array.from({ length: 14 }, () => "fold"), { room: "3_whale", lit: 1, hp: 9000, foes: [] });
      const takes = Number(/top (\d+) cards/.exec(mark(s, "swallows")!.says)![1]), belly = (x: GameState): number => mark(x, "belly")?.n ?? 0;
      let empty = 0;
      expect([belly(s), hand(s).length]).toEqual([takes, DRAW]);
      for (let i = 0; i < 12; i++) {
        const { piles } = enc(s), pile = piles.window.length + piles.unseen.length;
        const next = play(s, "endTurn:");
        expect([belly(next) - belly(s), hand(next).length]).toEqual([Math.min(takes, pile), DRAW]);
        if (pile === 0) empty += 1;
        s = next;
      }
      expect(empty).toBeGreaterThan(5);
    },
  },
  "eclipse-bleeds": {
    says: "fact", shows: "the Last Eclipse bled out after turns ended on 0, 1 and 2 energy",
    run: () => {
      const comes = (energy: number): string[] => names(play(weak(withEnergy(fight([...FILL, ...FILL], { room: "3_beacon", lit: 1 }), energy), 3, { bleeding: 5 }), "endTurn:"));
      expect([0, 1, 2].map(comes)).toEqual([[nameOf("moth_3_total")], [nameOf("moth_3_ring")], [nameOf("moth_3_ring")]]);
    },
  },
  // ---- beacons ---------------------------------------------------------------------------------------------------------------
  "second-form": {
    says: "fact", shows: "a boss with marks on it felled in a turn with Block, Flame and a Power in play: all of it before and after, and who stands then",
    run: () => {
      for (const room of ["2_beacon", "2_organ", "3_beacon", "3_light"]) {
        const s = play(withEnergy(fight(["pilotlight", "fold", "pilot", "fold", "fold", ...FILL], { room, lit: 2 }), 6), "play:1", "play:2");
        weak(s, 1, { bleeding: 9, exposed: 3, shaken: 3 });
        const next = play(s, "play:3:e1"), mine = (x: GameState) => ({ block: page(x).block, flame: flame(x), powers: page(x).habits.length, turn: page(x).turn });
        expect([room, over(next), mine(next)]).toEqual([room, false, mine(s)]);
        expect([mine(s).block > 0, mine(s).flame, mine(s).powers]).toEqual([true, flameOf(2), 1]);
        expect([energyOf(next), hand(next)]).toEqual([energyOf(s) - 1, ["Cocoon", "Cocoon"]]);
        page(next).enemies.forEach((e, i) => expect([e.hp, marks(next, i)]).toEqual([e.maxHp, {}]));
      }
    },
  },
  "same-bosses": {
    says: "no", shows: "three runs of one player, each lost in the first act: its boss by the chart from the first stop, in the dark; and a fourth",
    run: () => {
      for (const a of game.content.acts) expect(1 + (a.others?.bosses?.length ?? 0)).toBe(3);
      for (let i = 1; i <= 12; i++) {
        let profile = NEW_PROFILE;
        const met: string[] = [];
        for (let k = 0; k < 4; k++) {
          const s = act(newRun(game, { seed: seed(100 * i + k), difficulty: "regular", profile }), "leaveRelic"), last = s.run.map!.stops.at(-1)!;
          expect(lit(s)).toBe(0);
          met.push(waitingAt(game, s.run, s.run.mech!["wick"]!, last)!);
          profile = profileAfterRun(profile, s, game);
        }
        expect([new Set(met.slice(0, 3)).size, met[3]]).toEqual([3, met[0]]);
      }
    },
  },
  "new-act": {
    says: "fact", shows: "a beacon won on 1 with three lights and on 2, its page gone through, and the run on the next chart, on both difficulties",
    run: () => {
      for (const difficulty of ["regular", "hard"] as const) for (const [left, stays] of [[1, 1], [2, 0]] as const) {
        const HURT = 30, s = at(LAST_STOP, { lit: 3, relics: ["shell", "kite"], hp: MOST - HURT, gold: 11 });
        Object.assign(s.run, { difficulty });
        const next = onTheChart(wins(s, left));
        expect([difficulty, next.screen.screen, next.run.act]).toEqual([difficulty, "board", 2]);
        expect([lit(next), next.run.relics, Object.keys(next.run.deck)]).toEqual([stays, s.run.relics, Object.keys(s.run.deck)]);
        expect(next.run.gold).toBeGreaterThan(s.run.gold);
        // What the lights give comes before the heal, which is a part of what is still missing.
        const missing = next.run.maxHp - (left === 1 ? MOST - HURT + 4 * beacon : MOST - HURT + 3 * WICK_TUNING.warm);
        expect(next.run.maxHp - next.run.hp).toBe(missing - Math.floor((missing * bossHealMissing[difficulty]) / 10_000));
      }
    },
  },
  // ---- relics ----------------------------------------------------------------------------------------------------------------
  "leave-relic": {
    says: "yes", shows: "a beacon's page with its three relics left, and with one taken",
    run: () => {
      let s = wins(at(LAST_STOP), 1);
      while (!keysOf(s).some((k) => k.startsWith("takeRelic:"))) s = act(s, keysOf(s)[0]!);
      const offered = keysOf(s).filter((k) => k.startsWith("takeRelic:"));
      expect(offered).toHaveLength(game.content.economy.offerSize);
      const left = act(s, "leaveRelic"), took = act(s, offered[0]!);
      expect([left.run.relics, took.run.relics.length]).toEqual([s.run.relics, s.run.relics.length + 1]);
      expect([onTheChart(left).run.act, onTheChart(took).run.act]).toEqual([2, 2]);
    },
  },
  "relic-for-good": {
    says: "no", shows: "all that a shop, a cove and a wreck let you do, every answer in the dark water and a won fight in each act, with two relics held",
    run: () => {
      const HELD = ["dark", "shell"], holds = (s: GameState): boolean => HELD.every((r) => s.run.relics.includes(relicId(`moth_${r}`)));
      let tried = 0;
      const tryAll = (s: GameState): void => {
        for (const key of keysOf(s).filter((k) => !k.startsWith("travel:"))) { expect([key, holds(act(s, key))]).toEqual([key, true]); tried += 1; }
      };
      for (const no of ACTS) {
        for (const kind of ["shop", "cove", "wreck"]) tryAll(at(kind, { act: no, relics: HELD, gold: 200, hp: 20 }));
        expect(holds(wins(at("fight", { act: no, relics: HELD }), 1))).toBe(true);
      }
      for (const c of choices) for (const hp of [30, MOST]) tryAll(at("dark", { act: c.act, choice: c.id, relics: HELD, gold: 200, hp, lit: 3 }));
      expect(tried).toBeGreaterThan(200);
      // None wears out by itself.
      expect(Object.values(game.content.relics).filter((r) => "fights" in r)).toEqual([]);
    },
  },
  "fee-card": {
    says: "yes", shows: "White Flame with two lights, with the relic and without: the lights, the buttons and the Flame after it",
    run: () => {
      const after = (relics: readonly string[]) => {
        const s = withEnergy(fight(["furnace", ...FILL], { relics, lit: 2 }), 5);
        s.run.gold = 9;
        const x = play(s, "play:1");
        return [(enc(x).mech!["wick"] as unknown as { lit: number }).lit, x.run.gold, flame(x)];
      };
      const [without, fee] = [after([]), after(["fee"])];
      expect([without[0], fee[0], fee[1], fee[2]]).toEqual([0, 1, 8, without[2]]);
    },
  },
  "fee-dark-water": {
    says: "yes", shows: "every answer that puts the lantern out, with Lamplighter's Fee and 9 buttons and without the relic",
    run: () => {
      const all = answers((a) => a.does.some((c) => c.do === "lanternOut"));
      expect(all.length).toBeGreaterThan(5);
      for (const a of all) {
        const given = (relics: readonly string[]) => {
          const s = at("dark", { act: a.act, choice: a.choice, lit: 4, gold: 9, hp: 30, relics }), o = act(s, `mech:wick:${a.id}`);
          return { lit: lit(o), gold: o.run.gold - 9, hp: o.run.hp, most: o.run.maxHp, deck: Object.values(o.run.deck).map((c) => `${c.card}${c.tier}`), relics: o.run.relics.length - relics.length };
        };
        const [without, fee] = [given([]), given(["fee"])];
        expect([a.id, without.lit, fee.lit, fee.gold]).toEqual([a.id, 0, 4, without.gold - 1]);
        expect({ ...fee, lit: 0, gold: 0 }).toEqual({ ...without, lit: 0, gold: 0 });
      }
    },
  },
  "stone-bed": {
    says: "yes", shows: "a cove with the Warm Stone: the bed, the bed and the rest, the rest alone; and the bed without the relic",
    run: () => {
      const after = (relics: readonly string[], ...keys: string[]): number => lit(keys.reduce(act, at("cove", { relics, hp: 5, gold: 60 })));
      const puts = Number(/\d+/.exec(Object.values(game.content.relics).find((r) => r.id === "moth_stone")!.says!)![0]);
      expect([after(["stone"], "mech:wick:bed"), after(["stone"], "mech:wick:bed", "offDuty:rest"), after(["stone"], "offDuty:rest"), after([], "mech:wick:bed", "offDuty:rest")]).toEqual([puts, 2 * puts, puts, 0]);
    },
  },
  // ---- lights, health and the dark water ---------------------------------------------------------------------------------------
  "all-lights-go": {
    says: "no", shows: "every answer that asks for a lantern of so many lights, with one light too few, with as many and with five",
    run: () => {
      const all = answers((a) => a.does.some((c) => c.do === "lanternOut" && c.least !== undefined));
      expect(all.length).toBeGreaterThan(3);
      for (const a of all) {
        const least = a.does.flatMap((c) => (c.do === "lanternOut" ? [c.least ?? 1] : []))[0]!, key = `mech:wick:${a.id}`;
        const here = (lights: number): GameState => at("dark", { act: a.act, choice: a.choice, lit: lights, hp: 40 });
        expect([a.id, keysOf(here(least - 1)).includes(key)]).toEqual([a.id, false]);
        expect([a.id, lit(act(here(least), key)), lit(act(here(5), key))]).toEqual([a.id, 0, 0]);
      }
      expect(Math.min(...all.flatMap((a) => a.does.flatMap((c) => (c.do === "lanternOut" ? [c.least!] : []))))).toBe(2);
    },
  },
  "gift-one-light": {
    says: "fact", shows: "every answer that lights a dark lantern with 3 Flame: its lights, the next fight, and the one after a win on 1 and on 2",
    run: () => {
      const all = answers((a) => a.does.some((c) => c.do === "lantern" && c.n === 2));
      expect(all.length).toBeGreaterThan(2);
      for (const a of all) {
        const o = act(at("dark", { act: a.act, choice: a.choice, lit: 0, gold: 20, hp: 40 }), `mech:wick:${a.id}`);
        const first = begin(structuredClone(o), "1_shore", [1]);
        expect([a.id, lit(o), flame(first)]).toEqual([a.id, 1, flameOf(2)]);
        const after = (left: number): readonly number[] => { const won = wins(structuredClone(first), left); return [lit(won), flame(begin(won, "1_mast"))]; };
        expect([after(1), after(2)]).toEqual([[2, flameOf(2)], [0, 0]]);
      }
    },
  },
  "say-no": {
    says: "yes", shows: "every choice in the dark water sailed past: the run before and after, and the way on; and a wreck",
    run: () => {
      for (const c of choices) {
        const s = at("dark", { act: c.act, choice: c.id, lit: 2, gold: 9, hp: 30 }), o = act(s, "mech:wick:on");
        const run = (x: GameState) => ({ hp: x.run.hp, most: x.run.maxHp, gold: x.run.gold, relics: x.run.relics, deck: x.run.deck, lit: lit(x), omens: (lanternOf(x.run) as Lantern).road?.omens ?? [] });
        expect([c.id, run(o)]).toEqual([c.id, run(s)]);
        expect([c.id, keysOf(o).some((k) => k.startsWith("travel:")), keysOf(s).some((k) => k.startsWith("travel:"))]).toEqual([c.id, true, false]);
      }
      expect(keysOf(at("wreck")).filter((k) => !/^mech:wick:(first|second|gold)$/.test(k))).toEqual([]);
      expect(keysOf(at("wreck"))).toHaveLength(3);
    },
  },
  "less-max": {
    says: "fact", shows: "every answer that takes max health, at 40 health and at full",
    run: () => {
      const all = answers((a) => a.does.some((c) => c.do === "mostHealth" && c.n < 0));
      expect(all.map((a) => a.id)).toContain("stand");
      for (const a of all) {
        const cut = -a.does.flatMap((c) => (c.do === "mostHealth" ? [c.n] : []))[0]!;
        const after = (hp: number): readonly number[] => { const { run } = act(at("dark", { act: a.act, choice: a.choice, hp }), `mech:wick:${a.id}`); return [run.hp, run.maxHp]; };
        expect([a.id, after(40), after(MOST)]).toEqual([a.id, [40, MOST - cut], [MOST - cut, MOST - cut]]);
      }
      expect(all.flatMap((a) => a.does)).toContainEqual({ do: "mostHealth", n: -12 });
    },
  },
  "cat-and-boss": {
    says: "no", shows: "the cat followed, then the first act's beacon and the first fight after it; and an ordinary fight at once",
    run: () => {
      const flames = (s: GameState): number[] => enc(s).enemies.map((e) => e.statuses.grit), more = 3;
      const o = act(at("dark", { choice: "cat", lit: 1 }), "mech:wick:follow");
      expect(flames(begin(structuredClone(o), "1_shore"))).toEqual([more]);
      // On to the act's last stop, with what waits.
      const stop = before(o, 1, (_, s) => s.kind === LAST_STOP)!, boss = act(o, `travel:${stop.id}`);
      expect(flames(boss)).toEqual([0]);
      const next = onTheChart(wins(boss, 1));
      expect([next.run.act, lit(next)]).toEqual([2, 1]);
      const first = begin(structuredClone(next), "2_pier");
      expect(flames(first)).toEqual([more, more]);
      // And it is spent then.
      const after = wins(first, 1);
      expect(flames(begin(after, "2_pier"))).toEqual([0, 0]);
    },
  },
  // ---- the chart and the shop ----------------------------------------------------------------------------------------------------
  "no-way-back": {
    says: "no", shows: "every stop of thirty charts: the rows its ways lead to, and what a run standing there can sail to",
    run: () => {
      let stood = 0;
      for (const no of ACTS) for (let i = 1; i <= 10; i++) {
        const s = start(i), map = (s.run.act = no, makeMap(game, s.run, no)), row = (id: string): number => map.stops.find((x) => x.id === id)!.row;
        for (const stop of map.stops) {
          expect(stop.to.every((id) => row(id) === stop.row + 1)).toBe(true);
          if (stop.kind !== "cove" && stop.kind !== "shop" || stop.to.length === 0) continue;
          Object.assign(s.run, { map: { ...map, at: stop.id, taken: [stop.id] }, day: stop.row + 2 });
          const goes = keysOf(s).filter((k) => k.startsWith("travel:")).map((k) => k.slice("travel:".length));
          expect(goes.every((id) => row(id) === stop.row + 1)).toBe(true);
          stood += goes.length;
        }
      }
      expect(stood).toBeGreaterThan(50);
    },
  },
  "way-round": {
    says: "yes", shows: "the ways through 100 charts of each act: those with one past every hard fight, the stops from which none is left, and the sign in the dark",
    run: () => {
      for (const no of ACTS) {
        let round = 0, closed = 0;
        for (let i = 1; i <= 100; i++) {
          const s = start(i);
          s.run.act = no;
          const { stops } = makeMap(game, s.run, no), free = new Map<string, boolean>();
          for (const stop of [...stops].sort((a, b) => b.row - a.row)) free.set(stop.id, stop.kind !== "hard" && (stop.to.length === 0 || stop.to.some((id) => free.get(id) === true)));
          if (stops.some((x) => x.row === 0 && free.get(x.id) === true)) round += 1;
          if (stops.some((x) => x.kind !== "hard" && free.get(x.id) === false)) closed += 1;
        }
        expect([no, round >= 90, closed > 20]).toEqual([no, true, true]);
      }
      const s = start(3), hard = s.run.map!.stops.filter((x) => x.kind === "hard").map((x) => x.id), seen = (observe(game, s).run.map as unknown as { readonly stops: readonly { readonly id: string; readonly kind: string | null }[] }).stops;
      expect([lit(s), hard.length > 1]).toEqual([0, true]);
      for (const id of hard) expect(seen.find((x) => x.id === id)!.kind).toBe("hard");
    },
  },
  "burn-price": {
    says: "no", shows: "a card burned at a shop of each act by one run: the price there, and at the next shop",
    run: () => {
      const prices: number[] = [];
      let s = start(1);
      for (const no of [1, 1, 2, 3] as const) {
        s.run.gold = 200;
        // Another sea each time until it has a shop on it.
        for (let i = 1, stop: MapStop | null = null; stop === null && i < 200; i++) {
          Object.assign(s.run, { seed: seed(1000 * no + i) });
          stop = before(s, no, (_, x) => x.kind === "shop");
          if (stop !== null) s = act(s, `travel:${stop.id}`);
        }
        const key = keysOf(s).find((k) => k.startsWith("removeCard:"))!, sold = act(s, key);
        prices.push(s.run.gold - sold.run.gold);
        s = act(sold, "leaveFence");
      }
      expect(prices).toEqual([0, 1, 2, 3].map((k) => removal.base + k * removal.step));
    },
  },
  // ---- the run -------------------------------------------------------------------------------------------------------------------
  "after-a-loss": {
    says: "no", shows: "a new run after one lost in Act 3 on Hard with a full purse, beside a player's first; and the deals after a loss and after a win",
    run: () => {
      const has = (s: GameState) => ({ deck: Object.values(s.run.deck).map((c) => `${c.card}${c.tier}`), hp: s.run.hp, most: s.run.maxHp, gold: s.run.gold, relics: s.run.relics, lit: lit(s) });
      const began = newRun(game, { seed: seed(7), difficulty: "regular", profile: NEW_PROFILE });
      expect([has(began).deck.length, has(began).hp, has(began).gold]).toEqual([10, MOST, GOLD]);
      const s = fight([...FILL, ...FILL], { room: "3_shore", relics: ["shell"], hp: 1 });
      s.run.gold = 50;
      const fell = play(s, "endTurn:");
      expect(fell.screen).toMatchObject({ screen: "over", result: "lost" });
      const after = profileAfterRun(NEW_PROFILE, fell, game);
      expect(has(newRun(game, { seed: seed(7), difficulty: "regular", profile: after }))).toEqual(has(began));
      const table = dealTable(game)!, won = { ...fell, screen: { ...fell.screen, result: "won" } } as GameState;
      expect([table.offered(NEW_PROFILE).length, table.offered(after).length, table.offered(profileAfterRun(NEW_PROFILE, won, game)).length]).toEqual([0, 0, 3]);
    },
  },
};
