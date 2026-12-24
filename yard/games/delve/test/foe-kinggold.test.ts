// The King in gold (mechanics/course/foes/kinggold.ts; 2026-12-24): "He wears gold from head to foot, and it has one
// number. A hit for less does nothing to him, but it knocks a piece off, and the number goes down by one. His own blow is
// as hard as that number. Each turn he hangs more plates on." Each turn is played as it was shown (`asShown`).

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

const KING: FoePut = { key: "kinggold", move: "Blow" };
type Opts = { readonly foes?: readonly FoePut[]; readonly n?: number; readonly before?: (es: EncSim, c: CourseState) => void };
const HARD = 1;
/** Him with `n` on his breastplate. */
const fight = (row: Row, { n = 20, foes = [KING], before }: Opts = {}): FoeFight =>
  foeFight(foes, row, { len: 6, hard: true, lit: true, before: (es, c) => (Object.values(c.foes!).forEach((me) => me.ask === "kinggold" && (me.n = n)), before?.(es, c)) });
const he = (s: Parameters<typeof read>[0]) => read(s, game).enc.enemies.find((e) => e.enemy === "delve_kinggold")!;
const numberOf = (f: FoeFight, s: Parameters<typeof read>[0]) => stateOfFoe(s, f.foes.at(-1)!)?.n;
const HP = GOLD.hp[HARD];

describe("the King in gold", () => {
  it.each([
    ["small hits first: each knocks a piece off, and the one that is then enough goes in whole", ["pick", "pick", { kind: "mattock", tier: 3 }], 26, 26],
    ["the same cards the other way round: none is enough", [{ kind: "mattock", tier: 3 }, "pick", "pick"], 0, 25],
    ["a card that hits twice for less knocks two pieces off", ["hail"], 0, 26],
  ] as const)("%s", (_, row, took, number) => {
    const f = fight(row, { n: 28 });
    const turn = asShown(f);
    expect([HP - he(turn.next).hp, turn.lost]).toEqual([took, number]);
    // Over his head and on his breastplate is what is left of it as the cards lie, and after his move he hangs more on.
    expect(headOf(f)?.text).toBe(`Blow ${number}`);
    expect(numberOf(f, turn.next)).toBe(number + GOLD.each[HARD]);
  });

  it("each piece is said with the card that knocked it off and the number he has then", () => {
    const f = fight(["pick", "hail"]), turn = asShown(f);
    const chip = (i: number, n: number) => ({ foe: f.foes[0], kind: "chips", on: { card: f.uids[i] }, n });
    expect(turn.signs).toEqual([chip(0, 19), chip(1, 18), chip(1, 17), { foe: f.foes[0], kind: "gilds", on: { foe: f.foes[0] }, n: 17 + GOLD.each[HARD] }]);
    expect(turn.said).toEqual(["Pick knocks a plate off The King: 19 now.", "Hail of Stones knocks a plate off The King: 18 now.", "Hail of Stones knocks a plate off The King: 17 now.", `The King hangs more plates on: ${17 + GOLD.each[HARD]} now.`]);
  });

  it("a hit counts with everything that makes it bigger: 24 is no less than 30 once he is Undermined", () => {
    const row: Row = [{ kind: "pick", tier: 4 }];
    expect(HP - he(asShown(fight(row, { n: 30 })).next).hp).toBe(0);
    expect(HP - he(asShown(fight(row, { n: 30, before: (es) => void (es.enc.enemies[0]!.statuses[UNDERMINED] = 2) })).next).hp).toBe(36);
  });

  // Whoever laid them: the lots of three cards are no three small hits.
  it.each([[19, 0, 19], [20, 20, 20]])("%i Cracks against 20 are one hit as his turn starts: %i health, and a blow of %i", (cracks, took, blow) => {
    const f = fight([], { before: (es) => void (es.enc.enemies[0]!.statuses[CRACKS] = cracks) }), turn = asShown(f);
    expect([HP - he(turn.next).hp, turn.lost, headOf(f)?.text]).toEqual([took, blow, `Blow ${blow}`]);
  });
  it("Cracks laid by several cards are still one hit", () => {
    const f = fight(["wedge", "wedge", "wedge"], { n: 15 });
    expect(HP - he(asShown(f).next).hp).toBe(15);
  });

  it("a wall that strikes back at him goes by the same rule", () => {
    const back = (n: number) => { const f = fight([{ stands: { kind: "buttress", tier: 3 } }, { stands: { kind: "wall", tier: 1, health: 90 } }], { n }), turn = asShown(f); return [HP - he(turn.next).hp, turn.signs.filter((s) => s.kind === "chips").length]; };
    const [through] = back(1) as [number, number];
    expect(through).toBeGreaterThan(1);
    expect(back(through)).toEqual([through, 0]);
    expect(back(through + 1)).toEqual([0, 1]);
  });

  it("a Hall Miner who falls on him falls whole, or knocks one piece off", () => {
    const fells = (n: number) => { const f = fight([{ kind: "mattock", tier: 4 }], { n, foes: [{ key: "hallminer", hp: 1, full: 60 }, KING] }), turn = asShown(f); return [HP - he(turn.next).hp, numberOf(f, turn.next)]; };
    expect(fells(60)).toEqual([60, 60 + GOLD.each[HARD]]);
    expect(fells(61)).toEqual([0, 60 + GOLD.each[HARD]]);
  });

  describe("at a notch of his health", () => {
    const atNotch = (kit: boolean) => fight([{ kind: "pick", tier: 4 }, { kind: "pick", tier: 4 }], { before: (es) => { es.enc.enemies[0]!.hp = Math.ceil((HP * (GOLD.parts - 1)) / GOLD.parts) + 1; if (kit) es.run.flags.push(KIT.dew); } });
    it("his menders hang more on him in the middle of her Work, and the next hit meets it", () => {
      const f = atNotch(false), turn = asShown(f);
      expect(he(f.s).hp - he(turn.next).hp).toBe(24);
      expect(turn.signs.map((s) => [s.kind, s.n])).toEqual([["patched", 20 + GOLD.patch[HARD]], ["chips", 19 + GOLD.patch[HARD]], ["gilds", 19 + GOLD.patch[HARD] + GOLD.each[HARD]]]);
    });
    it("but not where she has their bucket", () => {
      const f = atNotch(true), turn = asShown(f);
      expect(he(f.s).hp - he(turn.next).hp).toBe(48);
      expect(turn.lost).toBe(20);
    });
    it("and once a notch, however long the fight goes on", () => {
      const f = atNotch(false), next = nextTurn(f, asShown(f).next, []);
      expect(asShown(next).signs.map((s) => s.kind)).toEqual(["gilds"]);
    });
  });

  it("what would give him Rise puts as much on his number, so that his blow is never another", () => {
    const was = fight([], { before: (es) => void (es.enc.enemies[0]!.statuses[RISE] = 3) }), f = nextTurn(was, asShown(was).next, []);
    const number = 20 + GOLD.each[HARD] + 3;
    expect([numberOf(f, f.s), he(f.s).statuses[RISE] ?? 0]).toEqual([number, 0]);
    expect(headOf(f)?.text).toContain(`: ${number} damage`);
  });

  it("strikes nobody on his first turn, and the shield she carries takes his first blow", () => {
    const first = (move: string, shield = false) => asShown(fight([], { foes: [{ key: "kinggold", move }], before: (es) => void (shield && es.run.flags.push(KIT.warmth)) })).lost;
    expect([first("Put On the Gold"), first("First Blow"), first("First Blow", true)]).toEqual([0, 20, 0]);
  });

  it("his number and his blow are seen in the dark", () => {
    const f = foeFight([KING], [], { hard: true });
    expect([numberOf(f, f.s), headOf(f)?.text]).toEqual([GOLD.starts[HARD], `Blow ${GOLD.starts[HARD]}`]);
  });
});
