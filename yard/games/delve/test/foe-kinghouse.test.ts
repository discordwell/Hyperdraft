// The King in his walking house (mechanics/course/foes/kinghouse.ts; 2026-12-24): "Each turn it steps on two of your
// blocks. If a wall holds a foot, the house falls over, and in its next turn it only kicks with the other foot." Each turn
// is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { HOUSE, stepOf } from "../content/act3/index.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { KIT } from "../content/kit.ts";
import { CRACKS, RISE } from "../content/statuses.ts";
import { saysNow } from "../mechanics/course/foes/index.ts";
import { feetAt } from "../mechanics/course/foes/kinghouse.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import type { CourseState } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { courseIn, read } from "./helpers/course-fixture.ts";
import type { FoeFight, Row } from "./helpers/foe-fight.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { asShown, foeFight, headOf, nextTurn, stateOfFoe } from "./helpers/foe-fight.ts";

type State = Parameters<typeof read>[0];
const HARD = 1;
/** What a foot strikes for `k` turns after its first step. */
const weighs = (k: number): number => stepOf(true, k);
/** A wall's health that holds a foot of its first turn of steps. */
const HOLDS = 2 * weighs(0);
const PIECE = weighs(0) + HOUSE.piece[HARD];
/** The house `k` turns after its first step, none of which it lay, over blocks 1 and 3 where nothing else is said. */
const fight = (row: Row, { k = 0, move = "Step", before }: { readonly k?: number; readonly move?: "Step" | "Kick"; readonly before?: (es: EncSim, c: CourseState) => void } = {}): FoeFight =>
  foeFight([{ key: "kinghouse", move }], row, {
    len: 5, hard: true, lit: true,
    before: (es, c) => {
      es.run.hp = es.run.maxHp = 300;
      for (const me of Object.values(c.foes!)) Object.assign(me, { at: 0, next: 2, n: weighs(k), own: { past: 0, stepped: k } });
      before?.(es, c);
    },
  });
const house = (s: State) => read(s, game).enc.enemies.find((e) => e.enemy === "delve_kinghouse")!;
const me = (f: FoeFight, s: State = f.s) => stateOfFoe(s, f.foes[0]!);
const stands = (s: State) => courseIn(s, game).built.map((b) => [b.at, b.health]);
const kinds = (t: ReturnType<typeof asShown>) => t.signs.map((s) => [s.kind, "block" in s.on ? s.on.block + 1 : null, s.n ?? null]);

/** What the page is told of it. */
const seen = (f: FoeFight): CourseView["foes"][number] => {
  const o = observe(f.game, f.s).screen;
  if (o.view !== "encounter") throw new Error("the fight goes on");
  return (o.mech![COURSE] as unknown as CourseView).foes[0]!;
};
/** What its rule says a foot strikes for. */
const says = (f: FoeFight, s: State = f.s): number => Number(/for (\d+)/.exec(saysNow(read(s, game), courseIn(s, game), house(s)).says!)![1]);

describe("the King in his walking house", () => {
  it("strikes nobody on turn one on Regular, and from then on two blocks lie in its shadow, one block between them, a block further each turn and back again", () => {
    const f = foeFight([{ key: "kinghouse", move: "Come Nearer" }], [], { len: 5, lit: true });
    expect([me(f)?.at, me(f)?.next]).toEqual([undefined, undefined]);
    const turn = asShown(f);
    expect([turn.lost, turn.signs, me(f, turn.next)?.at, me(f, turn.next)?.next, me(f, turn.next)?.n]).toEqual([0, [], 0, 2, stepOf(false, 0)]);
    expect(Array.from({ length: 6 }, (_, k) => feetAt(5, k))).toEqual([[0, 2], [1, 3], [2, 4], [1, 3], [0, 2], [1, 3]]);
    expect([feetAt(3, 4), feetAt(4, 1), feetAt(7, 5)]).toEqual([[0, 2], [1, 3], [3, 5]]);
  });

  // As asked, 2026-12-24: "on Hard one foot comes down on turn one, for 30, on a marked block".
  describe("on turn one on Hard", () => {
    const NEARS = HOUSE.nears[HARD];
    const first = (row: Row, more: Parameters<typeof foeFight>[2] = {}): FoeFight => foeFight([{ key: "kinghouse", move: "Come Nearer" }], row, { len: 5, hard: true, lit: true, ...more, before: (es, c) => { es.run.hp = es.run.maxHp = 300; more.before?.(es, c); } });

    it("has its left foot up over block 1 as the room opens, with its number, and its rule says so", () => {
      const f = { ...first([]), s: encounterState(game, { caseId: fightId(308), difficulty: "hard", soured: false, deck: [], relics: [], flags: [], hp: 70 }, 1) }, him = house(f.s).uid as unknown as number;
      expect(NEARS).toBe(30);
      expect(stateOfFoe(f.s, him)).toMatchObject({ at: 0, n: NEARS });
      expect(stateOfFoe(f.s, him)?.next).toBeUndefined();
      expect([saysNow(read(f.s, game), courseIn(f.s, game), house(f.s)).says, saysNow(read(f.s, game), courseIn(f.s, game), house(f.s)).brief].map((x) => x!.slice(0, 42))).toEqual(["This turn only its left foot comes down, f", "This turn only its left foot comes down. I"]);
      expect(headOf({ ...f, foes: [him] })?.text).toBe(`Come Nearer ${NEARS}`);
    });

    it("comes down for 30 on what lies there, and on turn two both feet step a block further, for 60 each", () => {
      const f = first([{ stands: "lamp" }]), turn = asShown(f);
      expect([kinds(turn), turn.lost]).toEqual([[["stomps", 1, NEARS], ["throws", null, null]], NEARS]);
      expect(me(f, turn.next)).toMatchObject({ at: 1, next: 3, n: weighs(0) });
      const two = asShown(nextTurn(f, turn.next, []));
      expect([kinds(two), two.lost]).toEqual([[["stomps", 2, weighs(0)], ["stomps", 4, weighs(0)]], 2 * weighs(0)]);
    });

    it("is met by her Guard, and by no wall that stands elsewhere", () => {
      expect(asShown(first([null, { stands: { kind: "wall", health: 500 } }])).lost).toBe(NEARS);
      const guard = asShown(first([null, "brace"])).lost;
      expect([guard < NEARS, guard > 0]).toEqual([true, true]);
    });

    it("a wall that holds it has the house fall over at once, and on turn two its right foot kicks block 3 and it gets up", () => {
      const f = first([{ stands: { kind: "wall", health: 90 } }]), turn = asShown(f);
      expect([kinds(turn), turn.lost]).toEqual([[["stomps", 1, NEARS], ["trips", 1, null], ["falls", null, null]], 0]);
      expect(me(f, turn.next)).toMatchObject({ down: true, next: 2, n: weighs(0), feet: [1, 3], feetFor: weighs(1) });
      expect(me(f, turn.next)?.at).toBeUndefined();
      const two = asShown(nextTurn(f, turn.next, []));
      expect([kinds(two), two.lost]).toEqual([[["kicks", 3, weighs(0)], ["stands", null, null]], weighs(0)]);
      expect(me(f, two.next)).toMatchObject({ at: 1, next: 3, n: weighs(1) });
    });

    it("the shield-bearer's shield holds that foot, and no later one", () => {
      const f = first([], { before: (es) => void es.run.flags.push(KIT.warmth) }), turn = asShown(f);
      expect([kinds(turn), turn.lost, me(f, turn.next)?.down]).toEqual([[["trips", 1, null], ["falls", null, null]], 0, true]);
      const two = asShown(nextTurn(f, turn.next, [])), three = asShown(nextTurn(f, two.next, []));
      expect([two.lost, three.lost]).toEqual([weighs(0), 2 * weighs(1)]);
    });

    it("where it loses its move, comes down on turn two with both feet, for 60 each, as is said over its head", () => {
      const f = foeFight([{ key: "kinghouse", move: "Come Nearer", stilled: true }], [], { len: 5, hard: true, lit: true, before: (es) => void (es.run.hp = es.run.maxHp = 300) }), turn = asShown(f);
      expect([kinds(turn), turn.lost]).toEqual([[], 0]);
      const g = nextTurn(f, turn.next, []), two = asShown(g);
      expect([kinds(two), two.lost]).toEqual([[["stomps", 1, weighs(0)], ["stomps", 3, weighs(0)]], 2 * weighs(0)]);
      expect(headOf(g)?.text).toContain(`Step ${weighs(0)}x2`);
    });

    it("a fight saved on turn one before there was such a foot has it strike nobody then, and step on turn two", () => {
      const f = first([], { before: (_es, c) => void Object.assign(c.foes!, { [Object.keys(c.foes!)[0]!]: { ask: "kinghouse", own: { past: 0, stepped: 0 }, n: weighs(0) } }) }), turn = asShown(f);
      expect([kinds(turn), turn.lost]).toEqual([[], 0]);
      expect(me(f, turn.next)).toMatchObject({ at: 0, next: 2, n: weighs(0) });
    });
  });

  // Regression (2026-12-24): with a Rise of 1 the rule said 45 where the blocks said 46, and the first 45 while it lay before a blow of 90.
  it("says in its rule what a foot strikes for next as it lands, on every turn", () => {
    const first = foeFight([{ key: "kinghouse", move: "Come Nearer" }], [], { len: 5, hard: true, lit: true, before: (es) => void Object.assign(es.enc.enemies[0]!.statuses, { [RISE]: 1 }) });
    const lies = fight([{ stands: { kind: "wall", health: HOLDS } }]);
    expect([says(first), says(fight([])), says(lies, asShown(lies).next)]).toEqual([HOUSE.nears[HARD] + 1, weighs(0), weighs(1)]);
    // While it lies there are two numbers, and both have the Rise.
    const kicks = fight([], { k: 1, move: "Kick", before: (es, c) => { es.enc.enemies[0]!.statuses[RISE] = 1; Object.assign(Object.values(c.foes!)[0]!, { down: true, next: undefined, feet: [1, 3], feetFor: weighs(2) }); } });
    expect([seen(kicks).n, seen(kicks).feetFor]).toEqual([weighs(1) + 1, weighs(2) + 1]);
  });

  // Regression (2026-12-24): only a turn of steps made them harder, so whoever tripped it every time met 45 and, two turns later, 90.
  it("strikes twice as hard every turn, also through the ones it lies in, and its rule, its blocks and its blow say the same number on each of turns 2 to 6", () => {
    const told = (row: Row): unknown[] => {
      let f = foeFight([{ key: "kinghouse", move: "Come Nearer" }], row, { room: fightId(308), len: 5, hard: true, lit: true, before: (es) => void (es.run.hp = es.run.maxHp = 5000) });
      const turns: unknown[] = [];
      for (let turn = 2; turn <= 6; turn++) {
        f = nextTurn(f, asShown(f).next, []);
        const view = seen(f), struck = asShown(f).signs.filter((s) => s.kind === "stomps" || s.kind === "kicks").map((s) => s.n);
        turns.push([turn, says(f), view.n, view.feetFor ?? null, struck, headOf(f)?.text.replace(/ and heals.*/, "")]);
      }
      return turns;
    };
    const up = (turn: number): unknown[] => [turn, weighs(turn - 2), weighs(turn - 2), null, [weighs(turn - 2), weighs(turn - 2)], `Step ${weighs(turn - 2)}x2`];
    const lies = (turn: number): unknown[] => [turn, weighs(turn - 2), weighs(turn - 2), weighs(turn - 1), [weighs(turn - 2)], `Kick: ${weighs(turn - 2)} damage`];
    expect(told([])).toEqual([2, 3, 4, 5, 6].map(up));
    expect(told(Array.from({ length: 5 }, () => ({ stands: { kind: "wall", health: 5000 } })))).toEqual([lies(2), up(3), lies(4), up(5), lies(6)]);
  });

  it("a fight saved before its first step was kept goes on from the steps it has made", () => {
    const f = fight([], { k: 1 }), turn = asShown(f);
    expect([me(f)?.n, me(f, turn.next)?.n]).toEqual([weighs(1), weighs(2)]);
  });

  it("with nothing there both feet strike her, and the next turn's are heavier", () => {
    const f = fight([]), turn = asShown(f);
    expect(kinds(turn)).toEqual([["stomps", 1, weighs(0)], ["stomps", 3, weighs(0)]]);
    expect([turn.lost, headOf(f)?.text]).toEqual([2 * weighs(0), `Step ${weighs(0)}x2`]);
    expect(me(f, turn.next)).toMatchObject({ at: 1, next: 3, n: weighs(1) });
  });

  it("a wall under the left foot that has more health holds it: the right foot still strikes, and then the house falls over, kicks once with that one, and gets up", () => {
    const f = fight([{ stands: { kind: "wall", health: HOLDS } }]), turn = asShown(f);
    const left = stands(turn.next)[0]![1]!;
    expect([kinds(turn), turn.lost, left > 0]).toEqual([[["stomps", 1, weighs(0)], ["trips", 1, null], ["stomps", 3, weighs(0)], ["falls", null, null]], weighs(0), true]);
    // 2026-12-24, as asked: "while the house lies it does not rest, it KICKS".
    expect(me(f, turn.next)).toMatchObject({ down: true, next: 2, n: weighs(1), feet: [1, 3], feetFor: weighs(2) });
    expect(me(f, turn.next)?.at).toBeUndefined();
    const lying = asShown(nextTurn(f, turn.next, []));
    expect([kinds(lying), lying.lost]).toEqual([[["kicks", 3, weighs(1)], ["stands", null, null]], weighs(1)]);
    // It goes on from where it was, and is as heavy as if that turn had struck too.
    expect(me(f, lying.next)).toMatchObject({ at: 1, next: 3, n: weighs(2) });
    expect([me(f, lying.next)?.down, me(f, lying.next)?.feet, me(f, lying.next)?.feetFor]).toEqual([undefined, undefined, undefined]);
  });

  /** The house as it lies in the turn after its first step, over blocks 1 and 3: the foot over `kicks` is free. */
  const lies = (row: Row, kicks: { readonly at: 0 } | { readonly next: 2 }, before?: (es: EncSim, c: CourseState) => void): FoeFight =>
    fight(row, { k: 1, move: "Kick", before: (es, c) => {
      const him = Object.values(c.foes!)[0]!;
      delete him.at;
      delete him.next;
      Object.assign(him, { down: true, ...kicks, feet: [1, 3], feetFor: weighs(2) });
      before?.(es, c);
    } });

  it("a kick is held by a wall on its block as a step is, trips nothing, and the house gets up after it", () => {
    const f = lies([null, null, { stands: { kind: "wall", health: 2 * weighs(1) } }], { next: 2 }), turn = asShown(f);
    expect([kinds(turn), turn.lost, headOf(f)?.text]).toEqual([[["kicks", 3, weighs(1)], ["trips", 3, null], ["stands", null, null]], 0, `Kick: ${weighs(1)} damage and heals 0`]);
    expect(me(f, turn.next)).toMatchObject({ at: 1, next: 3, n: weighs(2) });
    expect(me(f, turn.next)?.down).toBeUndefined();
  });

  it("a kick meets no wall but the one on its block; what that can't take goes on to her Guard, and what is no wall there is thrown down", () => {
    const beside = asShown(lies([{ stands: { kind: "wall", health: 500 } }], { next: 2 }));
    expect([kinds(beside), beside.lost]).toEqual([[["kicks", 3, weighs(1)], ["stands", null, null]], weighs(1)]);
    const thin = asShown(lies([{ stands: { kind: "wall", tier: 0, health: 5 } }], { at: 0 }));
    expect([kinds(thin), thin.lost < weighs(1), stands(thin.next)]).toEqual([[["kicks", 1, weighs(1)], ["stands", null, null]], true, []]);
    const lamp = asShown(lies([{ stands: "lamp" }, "brace"], { at: 0 }));
    expect([lamp.signs.map((s) => s.kind), lamp.lost < weighs(1)]).toEqual([["kicks", "throws", "stands"], true]);
  });

  it("a piece that falls while it lies falls under the foot that kicks, and holds that", () => {
    const f = lies(["pick"], { next: 2 }, (es) => void (es.enc.enemies[0]!.hp = Math.floor((HOUSE.hp[HARD] * 3) / 4) + 1)), turn = asShown(f), health = weighs(2) + HOUSE.piece[HARD];
    expect([kinds(turn), turn.lost, stands(turn.next)]).toEqual([[["sheds", 3, health], ["kicks", 3, weighs(1)], ["trips", 3, null], ["stands", null, null]], 0, [[2, health - weighs(1)]]]);
  });

  it("a fight saved while it lay and lost that turn has it lie still for that turn, and goes on from there", () => {
    const f = fight([], { k: 1, move: "Kick", before: (_es, c) => {
      const him = Object.values(c.foes!)[0]!;
      delete him.at;
      delete him.next;
      Object.assign(him, { down: true, feet: [1, 3], n: weighs(2), own: { past: 0, stepped: 1, first: 0 } });
    } });
    const turn = asShown(f);
    expect([kinds(turn), turn.lost]).toEqual([[["stands", null, null]], 0]);
    expect(me(f, turn.next)).toMatchObject({ at: 1, next: 3 });
    expect(me(f, turn.next)?.down).toBeUndefined();
  });

  it("a wall under the right foot holds that one, and the left one has struck her and kicks next: a wall meets only the foot that comes down on it", () => {
    const f = fight([null, { stands: { kind: "wall", health: 90 } }, { stands: { kind: "wall", health: HOLDS } }]), turn = asShown(f);
    expect([kinds(turn).map(([kind, at]) => [kind, at]), turn.lost]).toEqual([[["stomps", 1], ["stomps", 3], ["trips", 3], ["falls", null]], weighs(0)]);
    expect([me(f, turn.next)?.down, me(f, turn.next)?.at, me(f, turn.next)?.next, stands(turn.next)[0]![1]! >= 90]).toEqual([true, 0, undefined, true]);
  });

  it("a wall under each foot spares her both, and the left one kicks next", () => {
    const wall = { stands: { kind: "wall", health: HOLDS } } as const, f = fight([wall, null, wall]), turn = asShown(f);
    expect([kinds(turn).map(([kind, at]) => [kind, at]), turn.lost, me(f, turn.next)?.down, me(f, turn.next)?.at, me(f, turn.next)?.next]).toEqual([[["stomps", 1], ["trips", 1], ["stomps", 3], ["trips", 3], ["falls", null]], 0, true, 0, undefined]);
  });

  it("a wall it breaks takes its health off the step, and the rest goes on to her; exactly as much is no hold", () => {
    const thin = asShown(fight([{ stands: { kind: "wall", tier: 0, health: 5 } }]));
    expect(kinds(thin).map(([kind]) => kind)).toEqual(["stomps", "stomps"]);
    expect(stands(thin.next)).toEqual([]);
    const took = 2 * weighs(0) - thin.lost;
    expect(took).toBeGreaterThanOrEqual(5);
    // The wall mends in her Work before the foot comes: what it had then is what the step lost.
    const even = fight([{ stands: { kind: "wall", tier: 0, health: weighs(0) - (took - 5) } }]), turn = asShown(even);
    expect([turn.lost, me(even, turn.next)?.down]).toEqual([weighs(0), undefined]);
  });

  it("her Guard meets what comes through, and what is no wall is thrown down to the discard pile", () => {
    const f = fight([{ stands: "cairn" }, "brace", { stands: "lamp" }]), turn = asShown(f);
    expect(turn.signs.filter((s) => s.kind === "throws").map((s) => ("card" in s.on ? s.on.card : null))).toEqual([f.uids[0], f.uids[2]].filter((_, i) => i === 0 || courseIn(f.s, game).built.some((b) => b.uid === f.uids[2] && b.at === 2)));
    expect(turn.lost).toBeLessThan(2 * weighs(0));
    expect(read(turn.next, game).enc.piles.discard.concat(read(turn.next, game).enc.piles.hand.map((h) => h.uid), read(turn.next, game).enc.piles.unseen)).toContain(f.uids[0]);
  });

  it("a card her Work is done with loses nothing under a foot", () => {
    const f = fight(["pick", null, "pick"]), turn = asShown(f);
    expect(turn.signs.map((s) => s.kind)).toEqual(["stomps", "stomps"]);
    expect(turn.hits.length).toBe(2);
  });

  it("at each notch a piece falls as the Work ends, under the right foot, then the left, then on the last free block, and what holds the step trips it", () => {
    const to = (left: number) => (es: EncSim): void => void (es.enc.enemies[0]!.hp = left);
    const top = HOUSE.hp[HARD], notch = (i: number): number => Math.floor((top * (HOUSE.parts - i)) / HOUSE.parts) + 1;
    const one = fight(["pick"], { before: to(notch(1)) }), turn = asShown(one);
    expect(kinds(turn)).toEqual([["sheds", 3, PIECE], ["stomps", 1, weighs(0)], ["stomps", 3, weighs(0)], ["trips", 3, null], ["falls", null, null]]);
    expect(stands(turn.next)).toEqual([[2, PIECE - weighs(0)]]);
    // Down to its last quarter in one Work: three pieces.
    const three = asShown(fight([null, "pick"], { before: to(60) }));
    expect(kinds(three)).toEqual([["sheds", 3, PIECE], ["sheds", 1, PIECE], ["sheds", 5, PIECE], ["stomps", 1, weighs(0)], ["trips", 1, null], ["stomps", 3, weighs(0)], ["trips", 3, null], ["falls", null, null]]);
    expect(courseIn(three.next, game).pieces).toEqual(Object.fromEntries(stands(three.next).map((_, i) => [courseIn(three.next, game).built[i]!.uid, [1, 0, 2][i]])));
  });

  it("a piece that breaks is gone, and is in none of her piles", () => {
    const f = fight([{ stands: { kind: "wall", tier: 0, health: 5 } }], { before: (_es, c) => void (c.pieces = { [c.built[0]!.uid]: 0 }) }), turn = asShown(f), uid = f.uids[0]!;
    const { enc } = read(turn.next, game);
    expect(courseIn(turn.next, game).built).toEqual([]);
    expect([...enc.piles.discard, ...enc.piles.unseen, ...enc.piles.window, ...enc.piles.hand.map((h) => h.uid)].map(Number)).not.toContain(Number(uid));
  });

  it("a notch its Cracks take it past drops a piece before the feet come down", () => {
    const f = fight([], { before: (es) => void Object.assign(es.enc.enemies[0]!, { hp: Math.floor((HOUSE.hp[HARD] * 3) / 4) + 3, statuses: { [CRACKS]: 5 } }) });
    expect(kinds(asShown(f)).map(([kind]) => kind)).toEqual(["sheds", "stomps", "stomps", "trips", "falls"]);
  });

  it("the shield-bearer's shield holds the first foot, and no later one; the bucket keeps its menders off as it gets up", () => {
    const has = (piece: "warmth" | "dew") => (es: EncSim): void => void es.run.flags.push(KIT[piece]);
    const first = fight([], { before: has("warmth") }), held = asShown(first);
    expect([kinds(held), held.lost, me(first, held.next)?.down, me(first, held.next)?.next]).toEqual([[["trips", 1, null], ["stomps", 3, weighs(0)], ["falls", null, null]], weighs(0), true, 2]);
    expect(asShown(fight([], { k: 1, before: has("warmth") })).lost).toBe(2 * weighs(1));
    const up = (bucket: boolean): number => {
      const f = foeFight([{ key: "kinghouse", move: "Kick" }], [], { len: 5, hard: true, lit: true, before: (es, c) => {
        es.enc.enemies[0]!.hp = 100;
        es.run.hp = es.run.maxHp = 300;
        Object.assign(Object.values(c.foes!)[0]!, { down: true, at: 0, n: weighs(1), own: { past: 3, stepped: 1 } });
        if (bucket) has("dew")(es);
      } });
      return house(asShown(f).next).hp - 100;
    };
    expect([up(false), up(true)]).toEqual([HOUSE.patch[HARD], 0]);
  });
});
