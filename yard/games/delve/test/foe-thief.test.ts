// The Lamp-thief (mechanics/course/foes/thief.ts, his line in `says`; 2026-12-22). Each turn is played as it was shown
// (`asShown`).

import { describe, expect, it } from "vitest";
import type { CourseState } from "../mechanics/types.ts";
import type { CardUid, EncSim } from "../../../packages/core/src/index.ts";
import { toHandOrDiscard } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { dataFn } from "../mechanics/course/data.ts";
import { FOES } from "../mechanics/course/foes/index.ts";
import { lightsLit } from "../mechanics/course/ops/counts.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, press, stateOfFoe } from "./helpers/foe-fight.ts";

type Opts = { readonly hard?: boolean; readonly move?: string; readonly len?: number; readonly foes?: readonly FoePut[]; readonly before?: (es: EncSim, c: CourseState) => void };
const fight = (row: Row, o: Opts = {}): FoeFight =>
  foeFight(o.foes ?? [{ key: "thief", ...(o.move === undefined ? {} : { move: o.move }) }], row, { hard: o.hard ?? true, len: o.len ?? 6, ...(o.before === undefined ? {} : { before: o.before }) });
const sack = (s: FoeFight["s"], f: FoeFight) => stateOfFoe(s, f.foes[0]!)?.n;
const lights = (s: FoeFight["s"]) => lightsLit(courseIn(s, game), dataFn(game));
const uid = (f: FoeFight, i: number): number => f.uids[i]! as number;
const signs = (f: FoeFight) => asShown(f).signs.map((s) => [s.kind, s.on]);
/** The sack with this many lights in it, all his own. */
const holding = (n: number) => (es: EncSim, c: CourseState): void => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { n, own: { sack: Array.from({ length: n }, () => null) } });

describe("the Lamp-thief takes the brightest light each turn", () => {
  // 2026-12-22 (the first turn): as his first move the Snatch was 36 past every wall.
  it("he slips in, and from turn two every other move of his on Hard is the Snatch, on Regular one in three", () => {
    const moves = (hard: boolean): string[] => {
      const alone = fight([], { hard });
      let f = { ...alone, s: encounterState(game, { caseId: fightId(306), difficulty: hard ? "hard" : "regular", soured: false, deck: [], relics: [], flags: [], hp: 900 }, 1) };
      const out: string[] = [];
      for (let i = 0; i < 7; i++) {
        const es = read(f.s, game);
        const e = es.enc.enemies[0]!;
        out.push(game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.id === e.intent!.action)!.name);
        f = { ...f, s: press({ ...f, payload: "" }).next };
      }
      return out;
    };
    expect(moves(true)).toEqual(["Slip In", "Snatch", "Cosh", "Snatch", "Cosh", "Snatch", "Slip Away"]);
    expect(moves(false)).toEqual(["Slip In", "Snatch", "Cosh", "Slip Away", "Snatch", "Cosh", "Slip Away"]);
  });

  it.each([[false, 570, [24, 22, 8]], [true, 1349, [36, 36, 14]]] as const)("on Hard %s: %i health, and moves of %j", (hard, hp, blows) => {
    expect(read(fight([], { hard }).s, game).enc.enemies[0]!.hp).toBe(hp);
    expect(["Snatch", "Cosh", "Slip Away"].map((move) => asShown(fight(["lamp"], { hard, move, before: (_es, c) => void Object.assign(c, { litAlways: true }) })).lost)).toEqual(blows);
  });

  it("his Snatch strikes past walls once for each light in the sack, three times at most on Hard and four on Regular, and shows its number in the dark", () => {
    const lost = (n: number, row: Row = [], hard = true) => asShown(fight(row, { hard, before: holding(n) })).lost;
    expect([0, 1, 3, 4, 6].map((n) => lost(n, ["lamp"]))).toEqual([0, 12, 36, 36, 36]);
    expect([3, 4, 6].map((n) => lost(n, ["lamp"], false))).toEqual([24, 32, 32]);
    expect(lost(3, ["lamp", "wall"]), "past the wall").toBe(36);
    expect(headOf(fight([]))).not.toBeNull();
  });

  it("he makes his move, then takes the light that counts as most, and the newest of two alike", () => {
    const f = fight(["moonstone", "lamp"]);
    const turn = asShown(f);
    expect(turn.signs).toEqual([{ foe: f.foes[0], kind: "takes", on: { light: uid(f, 0) } }]);
    expect([sack(f.s, f), sack(turn.next, f), lights(turn.next)], "five as he comes in on Hard").toEqual([5, 6, 1]);
    expect(sack(fight([], { hard: false }).s, f), "on Regular").toBe(3);
    const alike = fight(["lamp", "lamp"]);
    const took = asShown(alike);
    expect([took.signs.map((x) => x.on), took.lost], "the light he took is not in it").toEqual([[{ light: uid(alike, 1) }], 36]);
    expect(signs(fight(["pick"])), "no light of hers").toEqual([]);
    expect(signs(fight(["lamp"], { foes: [{ key: "thief", stilled: true }] })), "no move").toEqual([]);
  });

  it("one card that takes 40 from him, 30 on Regular, shakes one light out at once, one a Work, and many small cards none", () => {
    const f = fight([{ kind: "mattock", tier: 4 }], { before: holding(3) });
    const turn = asShown(f);
    // It falls out in the Work, so his Snatch strikes twice; he takes it again after.
    expect(turn.signs.map((x) => x.kind)).toEqual(["shakes", "gives", "takes"]);
    expect([turn.lost, sack(turn.next, f), courseIn(turn.next, game).built]).toEqual([24, 3, []]);
    const shaken = (row: Row, hard = true) => asShown(fight(row, { hard })).signs.filter((x) => x.kind === "shakes").length;
    const pick36: Row = [{ kind: "pick", tier: 5 }];
    expect([shaken(pick36), shaken(pick36, false)]).toEqual([0, 1]);
    expect(shaken([{ kind: "hail", tier: 4 }]), "24 twice").toBe(1);
    expect(shaken([{ kind: "mattock", tier: 4 }, { kind: "mattock", tier: 4 }]), "the first of two").toBe(1);
    expect(shaken(Array.from({ length: 5 }, () => ({ kind: "pick", tier: 4 }) as const)), "24 five times").toBe(0);
    expect(asShown(fight([{ kind: "mattock", tier: 4 }], { before: holding(0) })).signs, "an empty sack").toEqual([]);
  });

  it("each light shaken loose this fight makes the next take 40 more from one card on Hard, and a light he takes back does not make it less; on Regular it is 30 every time", () => {
    // A Mattock of `tier` in Work after Work, against a thief who always has a light to lose: what he asked before each, and whether one fell.
    const works = (hard: boolean, tier: 5 | 6, times: number) => {
      const f = fight([{ kind: "mattock", tier }], { hard, foes: [{ key: "thief", hp: 5000 }], before: (es, c) => (holding(9)(es, c), void (es.run.hp = es.run.maxHp = 900)) });
      const did = asShown(f).hits[0]![1];
      const out: [number | undefined, boolean][] = [];
      for (let s = f.s, i = 0; i < times; i++) {
        const asks = stateOfFoe(s, f.foes[0]!)?.asks;
        const turn = asShown({ ...f, s });
        out.push([asks, turn.signs.some((x) => x.kind === "shakes")]);
        s = edit(turn.next, (es) => void toHandOrDiscard(es, uid(f, 0) as CardUid), game);
      }
      return { did, out };
    };
    const hard = works(true, 6, 5);
    expect(hard.did).toBeGreaterThanOrEqual(80);
    expect(hard.did).toBeLessThan(120);
    expect(hard.out).toEqual([[40, true], [80, true], [120, false], [120, false], [120, false]]);
    expect(works(false, 5, 3).out).toEqual([[30, true], [30, true], [30, true]]);
  });

  it("what he took last falls out first, and when he falls the whole sack is hers, lit beside the course", () => {
    const f = fight(["lamp", "moonstone", "pick"], { foes: [{ key: "thief" }, { key: "hound" }], before: (es) => void (es.run.hp = es.run.maxHp = 500) });
    const first = press(f);
    expect(stateOfFoe(first.next, f.foes[0]!)?.holds).toEqual([uid(f, 1)]);
    const s = edit(first.next, (es) => {
      es.enc.enemies[0]!.hp = 1;
      toHandOrDiscard(es, uid(f, 2) as CardUid);
    }, game);
    const turn = asShown({ ...f, s, payload: `${uid(f, 2)}@0` });
    const gives = turn.signs.filter((x) => x.kind === "gives").map((x) => x.on);
    // The Moonstone, then the five he came with, each a Lampstone made for the fight.
    expect(gives[0]).toEqual({ light: uid(f, 1) });
    expect(gives).toHaveLength(6);
    expect([lights(s), lights(turn.next)]).toEqual([1, 8]);
  });

  it("a wall's light goes dark while he has it, and burns again on its wall", () => {
    const f = fight(["wall", "niche"], { move: "Slip Away" });
    const turn = asShown(f);
    expect(turn.signs.map((x) => [x.kind, x.on])).toEqual([["takes", { light: uid(f, 0) }]]);
    expect([lights(turn.next), courseIn(turn.next, game).built.map((b) => b.uid), sack(turn.next, f)]).toEqual([0, [uid(f, 0)], 6]);
  });

  // As asked, 2026-12-24, a question a standing row of walls does not answer: with none of her lights lit he takes the thickest.
  describe("on Hard, with no light of hers lit", () => {
    const WALLS: Row = [{ stands: { kind: "wall", health: 9 } }, { stands: { kind: "wall", health: 40 } }, { stands: { kind: "wall", health: 40 } }];
    const from = (turn: number) => (es: EncSim): void => void ((es.enc.turn = turn), (es.run.hp = es.run.maxHp = 500));
    const third = (f: FoeFight) => [["takes", { card: uid(f, 2) }]];

    it("he takes her thickest wall from turn two, of two alike the one further right, and it is no light in his sack", () => {
      const f = fight(WALLS, { move: "Snatch", before: from(2) }), turn = asShown(f);
      expect(turn.signs.map((x) => [x.kind, x.on])).toEqual(third(f));
      expect([courseIn(turn.next, game).built.map((b) => b.uid), sack(turn.next, f), stateOfFoe(turn.next, f.foes[0]!)?.holds]).toEqual([[uid(f, 0), uid(f, 1)], 5, [uid(f, 2)]]);
      expect(FOES["thief"]!.has!(stateOfFoe(turn.next, f.foes[0]!)!, () => "", false)).toBe("His sack holds 5 lights. He has a wall of yours.");
    });

    it("no wall on turn one, none while a light burns or he has lost his move, and never on Regular", () => {
      expect(signs(fight(WALLS, { move: "Slip Away", before: from(1) }))).toEqual([]);
      const lit = fight([...WALLS, "lamp"], { move: "Slip Away", before: from(2) });
      expect(signs(lit)).toEqual([["takes", { light: uid(lit, 3) }]]);
      expect(signs(fight(WALLS, { before: from(2), foes: [{ key: "thief", stilled: true }] }))).toEqual([]);
      expect(signs(fight(WALLS, { move: "Slip Away", hard: false, before: from(4) }))).toEqual([]);
    });

    it("every wall he took is in her hand as her next turn starts once he has fallen", () => {
      const f = fight([...WALLS, "pick"], { move: "Slip Away", foes: [{ key: "thief", move: "Slip Away" }, { key: "hound" }], before: from(2) });
      const one = asShown(f), two = press({ ...f, s: one.next, payload: "" });
      const held = stateOfFoe(two.next, f.foes[0]!)!.holds!;
      expect([...held].sort()).toEqual([uid(f, 1), uid(f, 2)]);
      const s = edit(two.next, (es) => {
        es.enc.enemies[0]!.hp = 1;
        toHandOrDiscard(es, uid(f, 3) as CardUid);
      }, game);
      const last = asShown({ ...f, s, payload: `${uid(f, 3)}@5` });
      expect(last.signs.filter((x) => x.kind === "gives" && "card" in x.on).map((x) => x.on)).toEqual(held.map((card) => ({ card })));
      expect(read(last.next, game).enc.piles.hand.map((h) => h.uid)).toEqual(expect.arrayContaining([...held]));
    });
  });

  // The design's own fight against him (its fight 20), turn 1.
  it("the Chisel beside Light the Room strikes for 60 and Hail for 48 a hit, and the Chisel, the first, shakes one light out", () => {
    const f = fight([{ kind: "moonstone", tier: 2 }, { kind: "lightroom", tier: 2 }, { kind: "chisel", tier: 2 }, { kind: "hail", tier: 2 }, { kind: "wall", tier: 2 }, { kind: "brace", tier: 2 }], { len: 7 });
    const turn = asShown(f);
    expect(turn.signs.filter((x) => x.kind === "shakes").map((x) => x.on)).toEqual([{ card: uid(f, 2) }]);
    expect([turn.hits.map(([, n]) => n), sack(turn.next, f)]).toEqual([[60, 48, 48], 5]);
  });
});
