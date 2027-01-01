// The proofs of what the wiki answers about debts to the dark gods: when somebody comes, where he stands, and how it ends (docs/yard/only-skating/daemons.md).

import { expect } from "vitest";
import type { ActNo, GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, initialRun, makeMap, seed } from "../../../../packages/core/src/index.ts";
import { DEBTS } from "../../client/doors.ts";
import { game } from "../../content/index.ts";
import { PARK_LEVEL } from "../../content/park-level.ts";
import { giftPrice } from "../../mechanics/debt/price.ts";
import { FREE, hisStops } from "../../mechanics/debt/road.ts";
import { debtTuning } from "../../mechanics/debt/tuning.ts";
import type { Kind } from "../../mechanics/types.ts";
import { KINDS } from "../../mechanics/types.ts";
import { debtIn, debtRunIn, edit, endTurn, giftOf, hadTurn, holding, inHand, lineIn, plantHand, play, read } from "../helpers/fight.ts";
import type { Proofs } from "../helpers/proof.ts";
import { spotFight, standing, tricksFor, unhurt, viewOf } from "../helpers/spots.ts";
import { keysOf, stepped, wonHere } from "../helpers/stops.ts";
import { standsAt } from "./first.ts";

const ACTS: readonly ActNo[] = [1, 2, 3];
const into = (s: GameState): GameState => stepped(s, keysOf(s).find((k) => k.startsWith("travel:"))!);
/** In a fight of his, with the one turn he gets before his trick counts behind him. */
const before = (s: GameState): GameState => hadTurn(game, into(s));
const owed = (s: GameState): number => (s.screen.screen === "encounter" ? debtIn(game, s) : debtRunIn(s.run)).owed.length;
/** The line landed on one of them, by his place in the row: so many points each trick. */
const lands = (s: GameState, tricks: readonly Kind[], points = 1, i = 0): GameState => endTurn(game, tricksFor(unhurt(s), tricks.map((k) => [points, k] as const)), `land:${standing(s)[i]!.uid}`).state;
const four = (k: Kind, times = 1): readonly Kind[] => Array.from({ length: 4 * times }, () => k);
/** Everybody with so much health. */
const all = (s: GameState, hp: number): GameState => edit(game, s, (es) => es.enc.enemies.forEach((e) => void (e.hp = hp)));
const his = (s: GameState): readonly number[] => debtIn(game, s).standing.map((x) => x.uid);

export const PROOFS: Proofs = {
  "take-a-blessing": {
    says: "fact",
    shows: "a gift of energy gives it in the next fight, which is nobody's; the same act has a fight of his own on the road, and the boss with him beside",
    run: () => {
      const s = DEBTS["gift-2-spin"]!(1), free = spotFight("a2-gap", { debt: holding([giftOf("spin")]) });
      expect(read(game, free).enc.player.energy).toBe(game.content.economy.energy + 1);
      expect(debtIn(game, free).standing).toEqual([]);
      expect([...hisStops(s.run).values()].flat().map((x) => x.is).filter((x) => x !== "mark").sort()).toEqual(["gate", "him"]);
    },
  },
  "right-before-the-boss": {
    says: "fact",
    shows: "a gift at the last Rest of each act: no stop of it is his, the offer says so, and he stands beside the boss and is not small",
    run: () => {
      for (const act of ACTS) {
        const s = DEBTS[`right-${act}`]!(1), price = giftPrice(game, s.run, "spin");
        expect([price.bossNext, price.him, price.signs], `act ${act}`).toEqual([true, null, ["gate"]]);
        const taken = stepped(s, keysOf(s).find((k) => k.startsWith("mech:debt:take:"))!);
        expect([...hisStops(taken.run)].map(([id, xs]) => [taken.run.map!.stops.find((x) => x.id === id)!.kind, xs.map((x) => x.is)])).toEqual([[LAST_STOP, ["gate"]]]);
        expect(debtIn(game, into(DEBTS[`gate-${act}-spin`]!(1))).standing.map((x) => x.size)).not.toContain("small");
      }
    },
  },
  "when-does-he-come": {
    says: "fact",
    shows: "over many maps of each act: no stop of the first three after the gift is his, one a row at the most after them, and one of them his own",
    run: (a) => {
      expect(a).toContain("Not for three stops");
      expect(FREE).toBe(3);
      for (const act of ACTS) for (let n = 1; n <= 12; n++) {
        const s = DEBTS[`gift-${act}-flip`]!(n), { map } = s.run, here = map!.stops.find((x) => x.id === map!.at)!.row, { his: him, marks } = debtRunIn(s.run).owed[0]!.road;
        const rows = [...marks, ...(him === null ? [] : [him])].map((id) => map!.stops.find((x) => x.id === id)!.row);
        expect([Math.min(...rows, 99) > here + FREE, new Set(rows).size], `act ${act}, ${n}`).toEqual([true, rows.length]);
      }
    },
  },
  "pay-a-debt": {
    says: "fact",
    shows: "his own fight won and the debt is gone with the gift still hers; the boss with him beside won, the same; and the trick before the last of his small ones",
    run: () => {
      for (const door of ["him-1-grind", "gate-1-grind"]) {
        const s = into(DEBTS[door]!(1)), gifts = debtRunIn(s.run).blessings.length, after = wonHere(s);
        expect([owed(s), owed(after), debtRunIn(after.run).blessings.length], door).toEqual([1, 0, gifts]);
      }
      const last = edit(game, before(DEBTS["him-1-spin"]!(1)), (es) => void es.enc.enemies.splice(1));
      expect(owed(lands(all(last, 900), four("spin")))).toBe(0);
    },
  },
  "stronger-each-time": {
    says: "fact",
    shows: "the same debt owed with none held and with three: he has as much more health on the road and at the boss as the answer says, whoever of his people comes before him has what he had, and a blessing paid for counts as one owed for",
    run: () => {
      const t = debtTuning(game), held = (s: GameState, n: number): GameState => { const x = structuredClone(s); for (const d of debtRunIn(x.run).owed) (d as { held?: number }).held = n; return into(x); };
      const hps = (s: GameState): readonly number[] => debtIn(game, s).standing.map((x) => standing(s).find((e) => e.uid === x.uid)!.hp);
      for (const door of ["him-1-spin", "gate-2-hands", "gate-3-flip"]) expect(hps(held(DEBTS[door]!(1), 3)), door).toEqual(hps(held(DEBTS[door]!(1), 0)).map((n) => Math.round(n * (1 + 3 * t.perHeld))));
      expect(hps(held(DEBTS["him-2-spin"]!(1), 3))).toEqual(hps(held(DEBTS["him-2-spin"]!(1), 0)));
      const paid = structuredClone(DEBTS["offer-2"]!(1)), n = debtRunIn(paid.run).blessings.length;
      expect([n > 0, debtRunIn(paid.run).owed.length, giftPrice(game, paid.run, "spin").held]).toEqual([true, 0, n]);
    },
  },
  "go-round-him": {
    says: "yes",
    shows: "a road that misses everything of his, walked to the act's end: he stands beside the boss, bigger than who stood on the road, and the boss felled leaves him to be beaten",
    run: () => {
      for (const act of [1, 2] as const) {
        const road = into(DEBTS[`him-${act}-hands`]!(1)), gate = into(DEBTS[`gate-${act}-hands`]!(1));
        const size = { small: 1, middle: 2, great: 3 }, biggest = (s: GameState): number => Math.max(...debtIn(game, s).standing.map((x) => size[x.size]));
        expect(biggest(gate)).toBeGreaterThan(act === 1 ? biggest(road) : 2);
        expect(standing(gate).length).toBeGreaterThan(1);
      }
    },
  },
  "my-trick-did-not-pay": {
    says: "fact",
    shows: "a 720 in a fight of nobody's, and under his mark, and the debt stands; the same before one of his own, and he goes; before the middle one it does nothing; and on the turn he comes, nobody goes",
    run: () => {
      const free = all(spotFight("a1-label", { debt: holding([giftOf("spin")]) }), 900), mark = all(into(DEBTS["mark-1-spin"]!(1)), 900), own = all(before(DEBTS["him-1-spin"]!(1)), 900), comes = all(into(DEBTS["him-1-spin"]!(1)), 900);
      expect([free, mark].map((s) => owed(lands(s, four("spin"))))).toEqual([1, 1]);
      expect(standing(lands(own, four("spin"))).length).toBe(standing(own).length - 1);
      expect(standing(lands(comes, four("spin"))).length).toBe(standing(comes).length);
      const gate = edit(game, all(before(DEBTS["gate-1-spin"]!(1)), 9000), (es) => void (lineIn(game, es.state).spot.trick = null)), at = (s: GameState): number => standing(s).findIndex((e) => his(s).includes(e.uid));
      expect(owed(lands(gate, four("spin"), 1, at(gate)))).toBe(1);
      expect(owed(lands(gate, [...four("spin"), "grind", "hands", "flip"], 1, at(gate)))).toBe(0);
    },
  },
  "two-debts-one-landing": {
    says: "yes",
    shows: "three Skinners: four spins in a line send one home and the debt stands, eight send two; two felled and the last sent home, and it is gone; two debts have no stop in common",
    run: () => {
      const s = all(before(DEBTS["him-1-spin"]!(1)), 900);
      expect([1, 2].map((k) => ((x) => [standing(x).length, owed(x)])(lands(s, four("spin", k))))).toEqual([[2, 1], [1, 1]]);
      const one = edit(game, s, (es) => void (es.enc.enemies[0]!.hp = 1, es.enc.enemies[1]!.hp = 1)), felled = lands(one, ["grind", "grind"], 2);
      expect([standing(felled).length, owed(felled), owed(lands(felled, four("spin")))]).toEqual([1, 1, 0]);
      for (let n = 1; n <= 12; n++) {
        const { owed: both } = debtRunIn(DEBTS["two-2-spin-hands"]!(n).run), stops = both.flatMap((d) => [...d.road.marks, ...(d.road.his === null ? [] : [d.road.his])]);
        expect(new Set(stops).size).toBe(stops.length);
      }
    },
  },
  "what-he-wants": {
    says: "fact",
    shows: "before a small one, a middle one and a great one of each god: what the answer says of his size sends him home, and a symbol less of any kind does not",
    run: () => {
      for (const k of KINDS) {
        const others = KINDS.filter((x) => x !== k), by: readonly (readonly [string, readonly (readonly Kind[])[]])[] = [
          [`him-1-${k}`, [four(k), [k, others[0]!, others[1]!]]], [`gate-1-${k}`, [[...four(k), ...others]]], [`gate-2-${k}`, [KINDS.flatMap((x) => four(x))]],
        ];
        for (const [door, lines] of by) {
          const s = edit(game, all(before(DEBTS[door]!(1)), 90_000), (es) => void (lineIn(game, es.state).spot.trick = null)), at = standing(s).findIndex((e) => his(s).includes(e.uid));
          const many = (x: GameState): number => debtIn(game, x).standing.reduce((n, y) => n + y.bodies, 0), gone = (x: readonly Kind[]): boolean => many(lands(s, x, 1, at)) < many(s);
          for (const line of lines) expect([gone(line), line.every((_, i) => !gone(line.filter((__, n) => n !== i)))], `${door}: ${line.join(" ")}`).toEqual([true, true]);
        }
      }
    },
  },
  "marks": {
    says: "fact",
    shows: "a fight under each mark on turn 2: under the axe nobody felled costs her and one felled nothing; a landing that leaves one has the other up again with all his health, one that fells both wins; landing twice running costs and riding after it nothing; the turn's first trick is out of the line, lies there twice after a ride, and is out of the fight after a landing",
    run: () => {
      const under = (god: Kind): GameState => edit(game, unhurt(into(DEBTS[`mark-2-${god}`]!(1))), (es) => {
        lineIn(game, es.state).spot.trick = null;
        es.enc.enemies.splice(2);
        for (const e of es.enc.enemies) (e.hp = 50), (e.maxHp = 80), (e.block = 0), (e.justIn = true);
      });
      const takes = (s: GameState, tricks: readonly (readonly [number, Kind])[], how: "ride" | "land"): number => ((v) => (how === "ride" ? v.ride : v.lands[0]!).mark?.n ?? 0)(viewOf(tricksFor(s, tricks)));
      const axe = lands(edit(game, under("spin"), (es) => es.enc.enemies.forEach((e) => void (e.hp = 500))), ["flip"]);
      expect([takes(axe, [[1, "flip"]], "land") > 0, takes(axe, [[1, "flip"]], "ride") > 0, takes(axe, [[600, "flip"]], "land")]).toEqual([true, true, 0]);
      const flies = lands(under("grind"), ["flip"], 60);
      expect(standing(flies).map((e) => e.hp).sort((a, b) => a - b)[1]).toBe(80);
      expect(standing(lands(under("grind"), ["flip"], 101)).some((e) => e.hp === 80)).toBe(false);
      const whip = lands(under("flip"), ["spin"]);
      expect([takes(whip, [[1, "spin"]], "land") > 0, takes(whip, [[1, "spin"]], "ride")]).toEqual([true, 0]);
      const hand = plantHand(game, under("hands"), ["kickflip", "ollie_180", "ollie_flip"]), uid = inHand(game, hand, "kickflip")[0]!;
      const has = viewOf(play(game, hand, uid).state), two = play(game, play(game, hand, uid).state, inHand(game, hand, "ollie_180")[0]!).state;
      expect([has.cards, has.bar.flip, has.mark!.has!.uid]).toEqual([[], 0, uid]);
      const rode = viewOf(endTurn(game, two).state), landed = endTurn(game, two, `land:${standing(two)[0]!.uid}`).state;
      expect([rode.cards.find((c) => c.uid === uid)!.points, read(game, landed).enc.piles.exhausted.includes(uid as never)]).toEqual([2 * has.mark!.has!.points, true]);
    },
  },
  "his-own-fight": {
    says: "fact",
    shows: "each god's fight in each act, one lot after another: his small ones, then the middle one, then the great one, and no rule of the place",
    run: () => {
      for (const act of ACTS) for (const k of KINDS) {
        let s = all(into(DEBTS[`him-${act}-${k}`]!(1)), 1);
        const sizes: string[] = [];
        for (let i = 0; i < 12 && s.screen.screen === "encounter"; i++) {
          sizes.push(...debtIn(game, s).standing.map((x) => x.size));
          expect(lineIn(game, s).spot.trick).toBeNull();
          s = lands(all(s, 1), ["flip"], 9999);
        }
        const many = sizes.filter((x) => x === "small").length;
        expect([many > 0, sizes.slice(many)], `${act} ${k}`).toEqual([true, ["middle", "great"].slice(0, act - 1)]);
      }
    },
  },
  "beside-the-boss": {
    says: "yes",
    shows: "a boss of each act felled with one of the gods' beside him: whoever else stood there has gone, he stands, and the fight is won as he falls",
    run: () => {
      for (const key of ["a1-giant", "a2-ring", "a3-boss"]) {
        const s = spotFight(key, { debt: (r, run) => { const d = holding([giftOf("grind")])(r, run); return { ...d, owed: d.owed.map((x) => ({ ...x, act: run.act })) }; } });
        const [him] = his(s), i = standing(s).findIndex((e) => (game.content.enemies[e.enemy as never] as { readonly role: string }).role === "boss");
        // The boss at his last, wherever his place has him out of reach.
        const near = edit(game, unhurt(s), (es) => { const line = lineIn(game, es.state), boss = es.enc.enemies[i]!; boss.hp = 1; boss.block = 0; if (key === "a3-boss") line.spot.trick = { ...line.spot.trick!, n: 9, on: [2] }; });
        const down = lands(near, ["flip"], 3, i);
        expect([down.screen.screen, standing(down).map((e) => e.uid)], key).toEqual(["encounter", [him]]);
        expect(lands(all(down, 1), ["flip"], 9999).screen.screen, key).not.toBe("encounter");
      }
    },
  },
  "debt-into-the-next-act": {
    says: "no",
    shows: "at each act's boss with a debt open: the boss down and the fight goes on, and with him down too nothing is owed",
    run: () => {
      for (const act of ACTS) for (const k of KINDS) {
        const s = into(DEBTS[`gate-${act}-${k}`]!(1));
        expect([owed(s), owed(wonHere(s))], `${act} ${k}`).toEqual([1, 0]);
      }
    },
  },
  "gift-in-the-last-act": {
    says: "fact",
    shows: "the offer of the pump room names the Block the answer does, on both settings, and nobody of his; it is what Her Highness wears (debts-at-the-last)",
    run: (a) => {
      const rest = makeMap(game, initialRun(game, { seed: seed(3), difficulty: "regular" }), 4).stops.find((x) => x.kind === "rest")!.id;
      for (const difficulty of ["regular", "hard"] as const) {
        const s = standsAt(3, 4, rest, (run) => void Object.assign(run, { difficulty })), price = giftPrice(game, s.run, "spin");
        expect([price.him, price.gate, price.block]).toEqual([null, null, PARK_LEVEL[difficulty].owed]);
        expect(a).toContain(difficulty === "hard" ? `${price.block} on Hard` : `${price.block} more Block`);
      }
    },
  },
  "debts-at-the-last": {
    says: "no",
    shows: "with two debts Velvet stands alone; what is in her comes out in the answer's Block for each; four of every kind in the landing that brings it out pay one, and eight both",
    run: (a) => {
      for (const difficulty of ["regular", "hard"] as const) {
        const out = (n: number, tricks: readonly Kind[]): GameState => {
          const s = spotFight("a4-park", { difficulty, debt: (r, run) => { const d = holding([giftOf("spin"), giftOf("hands")], n)(r, run); return { ...d, owed: d.owed.map((x) => ({ ...x, act: 4 })) }; } });
          expect(standing(s)).toHaveLength(1);
          const held = lands(s, ["flip"], 999);
          return lands(edit(game, held, (es) => void (es.enc.player.block = 0)), tricks, 3);
        };
        const wears = (s: GameState): number => read(game, s).enc.enemies[0]!.block, each = PARK_LEVEL[difficulty].owed, groove = (n: number): readonly Kind[] => KINDS.flatMap((k) => four(k, n));
        const none = wears(out(0, ["flip"]));
        expect([out(2, ["flip"]), out(2, groove(1)), out(2, groove(2))].map((s) => wears(s) - none)).toEqual([2 * each, each, 0]);
        expect(a).toContain(difficulty === "hard" ? `${each} on Hard` : `stands on ${each} Block`);
      }
    },
  },
};
