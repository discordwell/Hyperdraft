// The King in gold (mechanics/course/foes/kinggold.ts; 2026-12-24): "A hit for less than the number on him comes off the
// number and does him no harm. He hits as hard as the number that is left." Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { GOLD } from "../content/act3/index.ts";
import { game } from "../content/index.ts";
import { KIT } from "../content/kit.ts";
import { CRACKS, RISE, UNDERMINED } from "../content/statuses.ts";
import type { CourseState } from "../mechanics/types.ts";
import { read } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, nextTurn, stateOfFoe } from "./helpers/foe-fight.ts";

const KING: FoePut = { key: "kinggold", move: "First Blow" };
type Opts = { readonly foes?: readonly FoePut[]; readonly n?: number; readonly whole?: number; readonly hp?: number; readonly before?: (es: EncSim, c: CourseState) => void };
const HARD = 1, HP = GOLD.hp[HARD], EACH = GOLD.each[HARD], NOTCH = HP - HP / GOLD.parts;
/** Him with `n` on his breastplate, and `whole` with nothing off it. */
const fight = (row: Row, { n = 20, whole = n, hp = HP, foes = [KING], before }: Opts = {}): FoeFight =>
  foeFight(foes, row, { len: 6, hard: true, lit: true, before: (es, c) => {
    for (const me of Object.values(c.foes!)) if (me.ask === "kinggold") Object.assign(me, { n, whole });
    es.enc.enemies.at(-1)!.hp = hp;
    es.run.hp = es.run.maxHp = 300;
    before?.(es, c);
  } });
const he = (s: Parameters<typeof read>[0]) => read(s, game).enc.enemies.find((e) => e.enemy === "delve_kinggold")!;
const numberOf = (f: FoeFight, s: Parameters<typeof read>[0]) => stateOfFoe(s, f.foes.at(-1)!)?.n;
const tookOf = (f: FoeFight, turn: ReturnType<typeof asShown>) => he(f.s).hp - he(turn.next).hp;
/** What his blow over his head says it strikes for. */
const blowOf = (f: FoeFight) => Number(/\d+/.exec(headOf(f, f.foes.at(-1)!)?.text ?? "")?.[0]);
const cracked = (n: number) => (es: EncSim) => void (es.enc.enemies[0]!.statuses[CRACKS] = n);

describe("the King in gold", () => {
  it.each([
    ["small hits first: each comes off the number, and the one that is then enough goes in whole", ["pick", "pick", { kind: "mattock", tier: 3 }], 31, 26, 21],
    ["the same cards the other way round: the large one opens him, and only the small ones get in", [{ kind: "mattock", tier: 3 }, "pick", "pick"], 31, 10, 5],
    ["a card that hits twice for less takes both off", ["hail"], 28, 0, 18],
    ["a hit for as much as the number gets in, and the number stays", [{ kind: "mattock", tier: 3 }], 26, 26, 26],
  ] as const)("%s", (_, row, n, took, left) => {
    const f = fight(row, { n }), turn = asShown(f);
    // Over his head and on his breastplate is what is left of it as the cards lie, and after his move he hangs more on.
    expect([tookOf(f, turn), turn.lost, blowOf(f), numberOf(f, turn.next)]).toEqual([took, left, left, left + EACH]);
  });

  it("each hit too small is said with its card, what it took off and the number he has then", () => {
    const f = fight(["pick", "hail"]), turn = asShown(f);
    const chip = (i: number, n: number) => ({ foe: f.foes[0], kind: "chips", on: { card: f.uids[i] }, n, whole: 20, off: 5 });
    expect(turn.signs).toEqual([chip(0, 15), chip(1, 10), chip(1, 5), { foe: f.foes[0], kind: "gilds", on: { foe: f.foes[0] }, n: 5 + EACH, whole: 20 + EACH }]);
    expect(turn.said).toEqual(["Pick takes 5 off The King's number: 15 now.", "Hail of Stones takes 5 off The King's number: 10 now.", "Hail of Stones takes 5 off The King's number: 5 now.", `The King hangs more plates on: ${5 + EACH} now.`]);
  });

  it("a hit counts with everything that makes it bigger: 24 is no less than 30 once he is Undermined", () => {
    const row: Row = [{ kind: "pick", tier: 4 }], took = (f: FoeFight) => tookOf(f, asShown(f));
    expect(took(fight(row, { n: 30 }))).toBe(0);
    expect(took(fight(row, { n: 30, before: (es) => void (es.enc.enemies[0]!.statuses[UNDERMINED] = 2) }))).toBe(36);
  });

  // Whoever laid them: the lots of three cards are no three small hits.
  it.each([[19, 0, 1], [20, 20, 20]])("%i Cracks against 20 are one hit as his turn starts: %i health, and a blow of %i", (cracks, took, blow) => {
    const f = fight([], { before: cracked(cracks) }), turn = asShown(f);
    expect([tookOf(f, turn), turn.lost, blowOf(f)]).toEqual([took, blow, blow]);
  });
  it("Cracks laid by several cards are still one hit", () => {
    const f = fight(["wedge", "wedge", "wedge"], { n: 15 });
    expect(tookOf(f, asShown(f))).toBe(15);
  });

  it("a wall that strikes back at him goes by the same rule", () => {
    const back = (n: number) => { const f = fight([{ stands: { kind: "buttress", tier: 3 } }, { stands: { kind: "wall", tier: 1, health: 90 } }], { n }), turn = asShown(f); return [tookOf(f, turn), turn.signs.filter((s) => s.kind === "chips").length]; };
    const [through] = back(1) as [number, number];
    expect(through).toBeGreaterThan(1);
    expect(back(through)).toEqual([through, 0]);
    expect(back(through + 1)).toEqual([0, 1]);
  });

  it("a Hall Miner who falls on him gets in whole, or comes off the number", () => {
    const fells = (n: number) => { const f = fight([{ kind: "mattock", tier: 4 }], { n, foes: [{ key: "hallminer", hp: 1, full: 60 }, KING] }), turn = asShown(f); return [tookOf(f, turn), numberOf(f, turn.next)]; };
    expect(fells(60)).toEqual([60, 60 + EACH]);
    expect(fells(61)).toEqual([0, 1 + EACH]);
  });

  describe("at a notch of his health", () => {
    const TWO: Row = [{ kind: "pick", tier: 4 }, { kind: "pick", tier: 4 }];
    const atNotch = (kit = false) => fight(TWO, { hp: NOTCH + 1, whole: 60, before: (es) => void (kit && es.run.flags.push(KIT.dew)) });
    it("the rest of a hit is lost and his number is whole again, in the middle of her Work, and the next hit meets it", () => {
      const f = atNotch(), turn = asShown(f);
      expect(he(turn.next).hp).toBe(NOTCH);
      expect(turn.signs.map((s) => [s.kind, s.n])).toEqual([["closes", 23], ["patched", 60], ["chips", 36], ["gilds", 36 + EACH]]);
      expect(turn.said[0]).toBe("The King closes at a notch: 23 of Pick+++'s hit is lost.");
      expect([turn.lost, blowOf(f)]).toEqual([36, 36]);
    });
    it("but his number stays as low as it is where she has his menders' bucket", () => {
      const f = atNotch(true), turn = asShown(f);
      expect([tookOf(f, turn), turn.lost]).toEqual([25, 20]);
    });
    it("and once a notch, however long the fight goes on", () => {
      const f = atNotch(), next = nextTurn(f, asShown(f).next, []);
      expect(asShown(next).signs.map((s) => s.kind)).toEqual(["gilds"]);
    });
    it("his Cracks take him no further either, and what came off is back on him only after his blow", () => {
      const f = fight([], { hp: NOTCH + 10, whole: 60, before: cracked(40) }), turn = asShown(f);
      expect([he(turn.next).hp, turn.lost, blowOf(f), numberOf(f, turn.next)]).toEqual([NOTCH, 20, 20, 60 + EACH]);
    });
  });

  it("hangs more on after each move, and more each time, from a number no harder to meet than the other King's first blow", () => {
    let f = foeFight([{ key: "kinggold" }], [], { len: 6, hard: true, lit: true, before: (es) => void (es.run.hp = es.run.maxHp = 999) });
    const numbers = [numberOf(f, f.s)], lost: number[] = [];
    for (let i = 0; i < 4; i++) { const turn = asShown(f); lost.push(turn.lost); f = nextTurn(f, turn.next, []); numbers.push(numberOf(f, f.s)); }
    const n = (turn: number) => GOLD.starts[HARD] + (EACH * (GOLD.grows[HARD] ** turn - 1)) / (GOLD.grows[HARD] - 1);
    expect(numbers).toEqual([0, 1, 2, 3, 4].map(n));
    expect(lost).toEqual([0, n(1), n(2), 2 * n(3)]);
  });

  // As asked, 2026-12-24: "A first plate of 16. That a row without a small hit and without Guard loses on the third turn is right on Hard".
  it("on Hard strikes for 72 past her walls on turn three, less each small hit, and on Regular for 24", () => {
    const third = (hard: boolean, rows: readonly Parameters<typeof nextTurn>[2][]) => {
      let f = foeFight([{ key: "kinggold" }], rows[0]!, { len: 6, hard, lit: true, before: (es) => void (es.run.hp = es.run.maxHp = 999) }), lost = 0;
      for (const [i, row] of rows.entries()) { if (i > 0) f = nextTurn(f, f.s, row); const turn = asShown(f); lost = turn.lost; f = { ...f, s: turn.next }; }
      return lost;
    };
    expect([third(true, [[], [], []]), third(true, [[], [], ["pick", "pick"]]), third(false, [[], [], []])]).toEqual([72, 62, 24]);
  });

  it("what would give him Rise puts as much on his number, so that his blow is never another", () => {
    const was = fight([], { before: (es) => void (es.enc.enemies[0]!.statuses[RISE] = 3) }), f = nextTurn(was, asShown(was).next, []);
    const number = 20 + EACH + 3;
    expect([numberOf(f, f.s), he(f.s).statuses[RISE] ?? 0, blowOf(f)]).toEqual([number, 0, number]);
  });

  it("strikes nobody on his first turn, and the shield she carries takes his first blow", () => {
    const first = (move: string, shield = false) => asShown(fight([], { foes: [{ key: "kinggold", move }], before: (es) => void (shield && es.run.flags.push(KIT.warmth)) })).lost;
    expect([first("Put On the Gold"), first("First Blow"), first("First Blow", true)]).toEqual([0, 20, 0]);
  });

  it("his number and his blow are seen in the dark", () => {
    const f = foeFight([KING], [], { hard: true });
    expect([numberOf(f, f.s), blowOf(f)]).toEqual([GOLD.starts[HARD], GOLD.starts[HARD]]);
  });
});
