// The rocks of Bluesilver (mechanics/course/foes/veined.ts; 2026-12-23): each turn played as it was shown, with the ore.

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, enemyId } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { saysOf } from "../mechanics/course/foes/index.ts";
import type { CourseState } from "../mechanics/types.ts";
import { courseIn } from "./helpers/course-fixture.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, stateOfFoe } from "./helpers/foe-fight.ts";

const ROOM = "delve_a1_vein";
const ROCK: FoePut = { key: "pebble", move: "Roll" };
const FRAIL: FoePut = { ...ROCK, hp: 1 };
const vein = (foes: readonly FoePut[], row: Row, before?: (es: EncSim, c: CourseState) => void) => foeFight(foes, row, { meadow: true, room: ROOM, ...(before === undefined ? {} : { before }) });
/** The ore out of the rocks: what the fight pays beyond its seam, and what Burst the Vein counts. */
const out = (s: Parameters<typeof courseIn>[0]) => [courseIn(s, game).loose, courseIn(s, game).beyond ?? 0];

describe("the rocks of Bluesilver", () => {
  it("the second faces block 3: felled from there its 3 ore are hers, and the card says so before Work", () => {
    const t = asShown(vein([ROCK, FRAIL], [null, null, "chisel"]));
    expect(t.signs[0]).toMatchObject({ kind: "opens", n: 3 });
    expect([out(t.next), t.said[0]]).toEqual([[3, 3], "Fieldstone 4 breaks open along the vein, and its ore is yours."]);
  });

  it("felled from any other block it is dust, and the ore with it", () => {
    const t = asShown(vein([ROCK, FRAIL], [null, "chisel"]));
    expect(t.signs[0]).toMatchObject({ kind: "crumbles", n: 3 });
    expect([out(t.next), t.said[0]]).toEqual([[0, 0], "Fieldstone 4 falls to dust, and the ore in it is gone."]);
  });

  it("felled by its Cracks it is dust, though a hit from that block came before", () => {
    const f = vein([ROCK, { ...ROCK, hp: 8 }], [null, null, "chisel"], (es) => void Object.assign(es.enc.enemies[1]!.statuses, { cracks: 7 }));
    const t = asShown(f);
    expect(t.signs.map((s) => s.kind)).toContain("crumbles");
    expect(out(t.next)).toEqual([0, 0]);
  });

  it("the mark moves a block nearer after each Roll, and the block to fell it from with it", () => {
    const f = vein([ROCK, ROCK], [null]);
    const one = asShown(f);
    expect(stateOfFoe(one.next, f.foes[0]!)).toMatchObject({ ask: "pebble", as: "veined", at: 2, n: 3 });
  });

  it("rolls as any Fieldstone does", () => {
    expect(asShown(vein([ROCK], [null, null, "wall", "chisel"])).lost).toBe(9);
    expect(asShown(vein([ROCK], [null, null, null, "wall"])).lost).toBe(0);
  });

  it("one the noise brings there has no ore in it, and one on the meadow neither", () => {
    const f = vein([ROCK], [null], (es) => {
      const id = enemyId("delve_pebble");
      const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null });
      es.enc.enemies.find((e) => e.uid === uid)!.justIn = false;
    });
    expect(f.foes.map((uid) => stateOfFoe(f.s, uid)?.as)).toEqual(["veined", undefined]);
    const m = foeFight([ROCK], [null], { meadow: true });
    expect(stateOfFoe(m.s, m.foes[0]!)?.n).toBeUndefined();
  });

  it("a run saved in the room before its rocks had the vein goes on with plain ones", () => {
    const f = vein([ROCK, FRAIL], [null, null, "chisel"], (es, c) => {
      c.seam = { ...c.seam, ore: 6, start: 6 };
      c.foes = Object.fromEntries(es.enc.enemies.map((e, i) => [e.uid, { ask: "pebble", at: 3 - i }]));
    });
    const t = asShown(f);
    expect([t.signs.some((s) => s.kind === "opens" || s.kind === "crumbles"), out(t.next)]).toEqual([false, [0, 0]]);
    expect(stateOfFoe(t.next, f.foes[0]!)).toEqual({ ask: "pebble", at: 2 });
  });

  it("says its own question in the room, with the ore in it", () => {
    expect(saysOf("veined", true)).toContain("the 3 ore in it");
  });
});
