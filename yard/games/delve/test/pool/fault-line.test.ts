// Fault Line passes on the Cracks of every foe that falls, and not only of one the Work fells (2026-12-22): to the front
// foe, or to the next to come in where none stands. Played with the pack's own foes, each turn as it is shown before Work.

import { describe, expect, it } from "vitest";
import type { EncSim, EnemyUid, GameState } from "../../../../packages/core/src/index.ts";
import { defeatEnemies } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { courseIn, deckOf, edit, flat, raise, read, work } from "../helpers/course-fixture.ts";
import type { FoePut, Row } from "../helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn } from "../helpers/foe-fight.ts";

type Held = Record<string, number>;
const cracksOf = (s: GameState): number[] => read(s, game).enc.enemies.map((e) => (e.statuses as Held)["cracks"] ?? 0);
const hpOf = (s: GameState): number[] => read(s, game).enc.enemies.map((e) => e.hp);
/** The front foes' Cracks, in the line's order. */
const cracked = (...ns: number[]) => (es: EncSim): void => ns.forEach((n, i) => void ((es.enc.enemies[i]!.statuses as Held)["cracks"] = n));
const passed = (events: Parameters<typeof flat>[0]) => flat(events).flatMap((e) => (e.e === "mech" && e.ev === "passedOn" ? [[e.n, e.about?.foe, e.told]] : []));

const WATCH: FoePut = { key: "watch", full: 40 };
const STANDS: Row = [{ stands: "faultline" }];
const fight = (foes: readonly FoePut[], row: Row, before: (es: EncSim, c: CourseState) => void) => foeFight(foes, row, { lit: true, before });

describe("Fault Line: a foe its own Cracks fell as its turn starts", () => {
  it("leaves them to the next, which they bite in the same turn, as shown before Work", () => {
    const f = fight([{ ...WATCH, hp: 6 }, WATCH], STANDS, cracked(6));
    const t = asShown(f);
    expect([cracksOf(t.next), hpOf(t.next), t.bites]).toEqual([[6], [34], [[f.foes[0], 6], [f.foes[1], 6]]]);
    const { events } = work(f.s, f.payload, game);
    expect(passed(events)).toEqual([[6, f.foes[1], "The 6 Cracks of what fell go on to Stair Watch."]]);
  });

  it("runs down the line: each that falls to them hands on all it held", () => {
    const t = asShown(fight([{ ...WATCH, hp: 6 }, { ...WATCH, hp: 9 }, WATCH], STANDS, cracked(6, 4)));
    expect([cracksOf(t.next), hpOf(t.next)]).toEqual([[10], [30]]);
  });

  // Regression (2026-12-22, seen in a Cracks deck's Crawlers): nobody stood in the line, so the Cracks lay there until the next wave.
  it("leaves them to a Crawler, which stands in no line, felled by the Cracks or by the Work", () => {
    const crawlers = (row: Row) => asShown(fight([{ key: "crawler", hp: 5, full: 40 }, { key: "crawler", full: 40 }], row, (es, c) => {
      cracked(6)(es);
      es.enc.enemies.forEach((e, i) => void (c.foes![e.uid]!.at = [3, 4][i]!));
    }));
    expect(cracksOf(crawlers(STANDS).next)).toEqual([6]);
    expect(cracksOf(crawlers([...STANDS, null, null, "pick"]).next)).toEqual([6]);
  });

  it("break: without a Fault Line standing they are lost with it", () => {
    const t = asShown(fight([{ ...WATCH, hp: 6 }, WATCH], [null], cracked(6)));
    expect([cracksOf(t.next), hpOf(t.next)]).toEqual([[0], [40]]);
  });
});

// 2026-12-22: on its block it cost a block for the whole fight, and a deck did worse with it than without.
it("Fault Line leaves its block after the Work it is laid in, and passes the Cracks on from beside the course", () => {
  const f = fight([{ ...WATCH, hp: 6 }, WATCH], ["faultline"], () => undefined);
  const laid = asShown(f);
  // It gave each 5 as it was laid, which bit both; the first has 1 left.
  expect([courseIn(laid.next, game).built.map((b) => b.at), cracksOf(laid.next), hpOf(laid.next)]).toEqual([[-1], [5, 5], [1, 35]]);
  const on = nextTurn(f, laid.next, ["brace"]);
  expect(on.payload).toMatch(/@0$/);
  const t = asShown(on);
  expect([cracksOf(t.next), hpOf(t.next)]).toEqual([[10], [25]]);
});

describe("Fault Line: with no other foe standing", () => {
  /** Watch on the Shelf: one Watch, and another as the room is cleared. The first is at 1 health with 6 Cracks. */
  const shelf = (standing: boolean): GameState => {
    const s = encounterState(game, { caseId: fightId(11), difficulty: "regular", soured: false, deck: ["faultline", "pick", "brace", "brace", "brace"].map((k) => ({ card: kindId(k as "pick"), upgraded: true, tier: 1 })), relics: [], flags: [], hp: 70 }, 3);
    return edit(s, (es, c) => {
      if (standing) raise(es, c, deckOf(s, "faultline")[0]!, 0);
      es.enc.enemies[0]!.hp = 1;
      cracked(6)(es);
    }, game);
  };

  it("the first of the next wave comes in with them, felled by the Cracks or by the Work", () => {
    const bitten = work(shelf(true), "", game).state;
    expect([read(bitten, game).enc.enemies.length, cracksOf(bitten)]).toEqual([1, [6]]);
    const s = shelf(true);
    const struck = work(s, `${deckOf(s, "pick")[0]}@1`, game).state;
    expect([read(struck, game).enc.enemies.length, cracksOf(struck)]).toEqual([1, [6]]);
    expect([courseIn(bitten, game).adrift, courseIn(struck, game).adrift, courseIn(struck, game).atWork]).toEqual([undefined, undefined, undefined]);
  });

  it("break: without a Fault Line standing the next comes in clean", () => {
    expect(cracksOf(work(shelf(false), "", game).state)).toEqual([0]);
  });
});

it("Fault Line: a foe that fled takes its Cracks with it, and one struck down between Works leaves them", () => {
  const f = fight([WATCH, WATCH], STANDS, cracked(6));
  const gone = (how: "fled" | "killed") =>
    cracksOf(edit(f.s, (es) => {
      if (how === "killed") es.enc.enemies[0]!.hp = 0;
      defeatEnemies(es, [f.foes[0]! as EnemyUid], how);
    }, game));
  expect([gone("fled"), gone("killed")]).toEqual([[0], [6]]);
});
