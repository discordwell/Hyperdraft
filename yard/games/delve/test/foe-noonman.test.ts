// The Digger (mechanics/course/foes/noonman.ts; 2026-12-22, the foes' round): each turn played as it was shown, with the
// design's own numbers.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { plainPay } from "../mechanics/course/forge.ts";
import { orePaid } from "../mechanics/course/value.ts";
import { oreBeyondOf } from "../mechanics/course/ops/dig.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import { courseIn, flat, read, work } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, nextTurn, press, stateOfFoe } from "./helpers/foe-fight.ts";

const DIGGER: FoePut = { key: "noonman", move: "Strike" };
const meadow = (foes: readonly FoePut[], row: Row, before: NonNullable<Parameters<typeof foeFight>[2]>["before"] = () => undefined) => foeFight(foes, row, { meadow: true, before });
const seam = (s: Parameters<typeof courseIn>[0]) => courseIn(s, game).seam.ore;
/** The hit over the front foe's head with the row laid. */
const hitOf = (f: FoeFight) => headOf(f)?.parts.flatMap((p) => (p.part === "hit" ? [[p.perHit, p.hits]] : []))[0];

describe("Digger", () => {
  it("digs an ore as its turn starts, a covered face too, and each it carries makes every hit 2 harder", () => {
    const f = meadow([DIGGER], [null, null, null, "wall"]);
    expect([seam(f.s), hitOf(f)]).toEqual([4, [11, 1]]);
    const one = asShown(f);
    expect([seam(one.next), stateOfFoe(one.next, f.foes[0]!)?.n, one.said]).toEqual([3, 1, ["Digger digs 1 ore out of your seam."]]);
    // Two Blows, with two ore by then: 4 and twice 2 more, twice.
    const g = nextTurn(f, one.next, [null]);
    expect(hitOf(g)).toEqual([8, 2]);
    // Stand Firm digs too, and strikes nobody.
    const two = asShown(nextTurn(g, asShown(g).next, [null]));
    expect([two.lost, seam(two.next), stateOfFoe(two.next, f.foes[0]!)?.n]).toEqual([0, 1, 3]);
  });

  it("two each dig their own, front to back, and with the seam empty they dig none and strike as they are", () => {
    const f = meadow([DIGGER, DIGGER], [null], (_es, c) => void (c.seam.ore = 1));
    expect(hitOf(f)).toEqual([11, 1]);
    const t = press(f);
    expect([seam(t.next), t.lost, f.foes.map((uid) => stateOfFoe(t.next, uid)?.n ?? 0)]).toEqual([0, 20, [1, 0]]);
  });

  it("one that has lost its move digs nothing, and leaves the ore to the one behind it", () => {
    const f = meadow([{ ...DIGGER, stilled: true }, DIGGER], [null], (_es, c) => void (c.seam.ore = 1));
    const t = press(f);
    expect([t.lost, f.foes.map((uid) => stateOfFoe(t.next, uid)?.n ?? 0)]).toEqual([11, [0, 1]]);
  });

  it("felled, all its ore is hers at once: loose ore, with no noise, and the last to fall pays it with the fight", () => {
    const f = meadow([{ ...DIGGER, hp: 1 }, DIGGER], ["pick"], (es, c) => void (c.foes = { [es.enc.enemies[0]!.uid]: { ask: "noonman", n: 3 } }));
    const before = courseIn(f.s, game);
    expect(orePaid(before, COURSE_TUNING), "the test player counts what it carries").toBe(3);
    const { state, events } = work(f.s, f.payload, game);
    const c = courseIn(state, game);
    expect([c.loose, oreBeyondOf(c), orePaid(c, COURSE_TUNING) - (stateOfFoe(state, f.foes[1]!)?.n ?? 0)]).toEqual([3, 3, 3]);
    const told = flat(events).flatMap((e) => (e.e === "mech" && (e.ev === "packed" || e.ev === "rang") ? [e.told] : []));
    expect(told).toEqual([expect.stringMatching(/^The 3 ore .+ carried are yours\.$/)]);
    const last = meadow([{ ...DIGGER, hp: 1 }], ["pick"], (es, k) => void (k.foes = { [es.enc.enemies[0]!.uid]: { ask: "noonman", n: 2 } }));
    const ore = (s: typeof last.s): number => Object.values((s.run.mech?.["course"] as { ore?: Record<string, number> } | undefined)?.ore ?? {}).reduce((a, b) => a + b, 0);
    // Won, a Fight pays its own ore on top (course/forge.ts `plainPay`).
    expect(ore(work(last.s, last.payload, game).state) - ore(last.s)).toBe(2 + plainPay(game, read(last.s, game).enc.caseId)!.n);
  });
});
