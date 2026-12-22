// The Horn-blower (mechanics/course/foes/hornblower.ts; 2026-12-22, the foes' round): each turn played as it was shown,
// with the design's own numbers.

import { describe, expect, it } from "vitest";
import { endTurnPlan } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { read } from "./helpers/course-fixture.ts";
import { bareTurn, opening } from "./helpers/first-turn.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, press, shown } from "./helpers/foe-fight.ts";

const HORN: FoePut = { key: "hornblower" };
const MINER: FoePut = { key: "household" };
/** What the turn cost her, and the room after it, front to back. */
const turn = (foes: readonly FoePut[], row: Row) => {
  const t = asShown(foeFight(foes, row, { hard: true }));
  return [t.lost, read(t.next, game).enc.enemies.map((e) => e.enemy.replace("delve_", ""))];
};
/** Digs on the face, and digs none left of it. */
const DIG = { kind: "pick", tier: 3 } as const;
const LOUD: Row = [null, null, null, null, DIG];
const QUIET: Row = ["pick"];

describe("Horn-blower", () => {
  it("calls a King's Miner in front of him after a Work with no noise in it, and Jabs for 12 after a loud one", () => {
    expect(turn([HORN], QUIET)).toEqual([0, ["household", "hornblower"]]);
    expect(turn([HORN], LOUD)).toEqual([12, ["hornblower"]]);
    // A Muffle takes the noise off the dig: a quiet Work.
    expect(turn([HORN], [null, null, null, "muffle", DIG])).toEqual([0, ["household", "hornblower"]]);
  });

  it("the Miner he calls stands right in front of him, behind whoever stands there; with two standing he Jabs", () => {
    expect(turn([{ key: "watch", stilled: true }, HORN], QUIET)[1]).toEqual(["watch", "household", "hornblower"]);
    expect(turn([{ ...MINER, stilled: true }, { ...MINER, stilled: true }, HORN], QUIET)).toEqual([12, ["household", "household", "hornblower"]]);
  });

  it("says whom he calls, before Work and as he does it", () => {
    expect(asShown(foeFight([HORN], QUIET, { hard: true })).signs).toEqual([{ foe: 2, kind: "calls", on: { foe: 3 } }]);
    expect(asShown(foeFight([HORN], LOUD, { hard: true })).signs).toEqual([]);
  });

  // Regression (2026-12-22, a run played through in the browser): in the dark his call is not shown, so nobody comes in the
  // forecast, and it threw looking for the one he called; the page stopped there.
  it("in the dark nothing is said of his call before Work, and the Miner comes all the same", () => {
    const f = foeFight([HORN], QUIET, { hard: true, before: (_es, c) => void Object.assign(c, { place: "hall" }) });
    expect(shown(f).signs).toEqual([]);
    const { next, signs } = press(f);
    expect([read(next, game).enc.enemies.map((e) => e.enemy), signs.map((x) => x.kind)]).toEqual([["delve_household", "delve_hornblower"], ["calls"]]);
  });

  // 2026-12-22: with one of these held the page said, in the dark, that he would sound his horn, and he struck for 12.
  it.each(["everlit", "doublehook", "frostwedge", "mallet"])("shows the Jab as the Horn Hall opens, in the dark too, where the %s she holds rings at every Work", (key) => {
    const s = opening("delve_fight_302" as never, { deck: [], relics: [`delve_${key}`], flags: [] }, 1);
    const head = endTurnPlan(game, s, "")!.actors.find((a) => a.uid === read(s, game).enc.enemies[1]!.uid)!;
    expect(head.intent?.text).toBe("Jab 12");
    const pick = key === "mallet" ? 24 : 18;
    expect(s.run.hp - bareTurn(s).run.hp, "the Miner's pick and the Jab").toBe(pick + 12);
  });

  it("calls nobody when he has lost his move", () => {
    expect(turn([{ ...HORN, stilled: true }], QUIET)).toEqual([0, ["hornblower"]]);
  });

  it("his two fights lie on a seam a metal softer than their act's, so a stone Pick is heard there and its Work calls nobody", () => {
    const [stair, hall] = ["delve_a2_horn", "delve_fight_302"].map((id) => (game.content.cases[id as never]!.mech as unknown as { course: { seam: { metal: 2 | 3; ore: number } } }).course.seam);
    expect([stair!.metal, hall!.metal]).toEqual([2, 3]);
    const f = foeFight([HORN], [null, null, null, null, "pick"], { hard: true, before: (_es, c) => void (c.seam = { ...stair!, start: stair!.ore }) });
    expect(asShown(f).signs).toEqual([]);
  });
});
