// The Work stops as the last foe falls, and the card that felled it still pays the run what it pays for any other foe.
// Regression (2026-12-22, a player's Hard run, twice): Lucky Find's ore never came for the last foe of a fight, since the
// Work dropped the rest of the card's words with the fight over. Here every card of the pack strikes the killing blow.

import { describe, expect, it } from "vitest";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS } from "../../mechanics/course/kinds.ts";
import { oreWonBy, oreWonOf } from "../../mechanics/course/ops/dig.ts";
import { stepsAt } from "../../mechanics/course/tiers.ts";
import type { CourseCardData, CourseRun, CourseState } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { fight } from "../helpers/pack-fight.ts";
import type { Card, Fight, Foe, Setup } from "../helpers/pack-fight.ts";

const TIERS = [0, 1, 2, 3, 4, 5] as const;
const METAL = 0;
const FRAIL: Foe = { hp: 1 };

const courseRun = (f: Fight) => f.s.run.mech?.[COURSE] as unknown as CourseRun & { readonly free?: number };
const oreIn = (f: Fight): number => courseRun(f).ore[METAL] ?? 0;
const freeIn = (f: Fight): number => courseRun(f).free ?? 0;
/** What a fight still on will pay the run as it closes: what a blast took is paid no more (Burst the Vein). */
const owed = (c: CourseState): number => oreWonOf(c);
const won = (f: Fight): boolean => f.s.screen.screen !== "encounter";
/** The ore the Work said it won: dug, shaken loose or put in the pack, less what went up in a blast. */
const said = (f: Fight): number => f.told.reduce((n, e) => (e.e === "mech" && e.by === COURSE ? n + oreWonBy(e.ev, e.n) : n), 0);

/** The row laid against `foes` as the whole fight, and against them with one more behind who outlives it. */
function both(deck: readonly Card[], row: string, foes: readonly Foe[], setup: Setup = {}): { readonly last: Fight; readonly on: Fight } {
  const seam = { metal: METAL, ore: 5000 };
  return { last: fight(deck, { seam, ...setup, foes }).work(row), on: fight(deck, { seam, ...setup, foes: [...foes, {}] }).work(row) };
}

describe("the killing blow of a fight pays the run what the same blow pays with a foe left", () => {
  it("every card of the pack, alone in its row, at every tier", () => {
    const killers = new Set<string>();
    for (const key of Object.keys(KINDS) as KindKey[])
      for (const t of TIERS) {
        // Never alone in a row: one that is never laid, and one that goes on what stands.
        const { unlaid, on: goesOn }: CourseCardData = KINDS[key].course;
        if (unlaid === true || goesOn !== undefined) continue;
        const { last, on } = both([[key, t]], "0@0", [FRAIL]);
        if (!won(last)) continue;
        killers.add(key);
        expect([key, t, oreIn(last), said(last)]).toEqual([key, t, owed(on.course), said(on)]);
        expect([key, t, freeIn(last)]).toEqual([key, t, on.course.freeRaise === true ? 1 : 0]);
      }
    // The cards that pay the run after their own hit are among them, so the class is played and not only named.
    const pays = new Set(["oreOnFall", "loose", "forgeFree", "mend"]);
    const after = (Object.keys(KINDS) as KindKey[]).filter((k) => {
      const ops = KINDS[k].course.ops;
      const hit = ops.findIndex((o) => "who" in o && o.op.startsWith("hit"));
      return hit >= 0 && ops.slice(hit + 1).some((o) => pays.has(o.op));
    });
    expect(after).toEqual(expect.arrayContaining(["luckyfind", "lode"]));
    for (const k of after) expect([...killers]).toContain(k);
  });

  it("Lucky Find: its ore for the last foe, and for each foe before it, said as it lands", () => {
    for (const t of TIERS) {
      const op = KINDS.luckyfind.course.ops.find((o) => o.op === "oreOnFall")!;
      const n = stepsAt((op as Extract<typeof op, { readonly op: "oreOnFall" }>).n, t);
      const { last, on } = both([["luckyfind", t]], "0@0", [FRAIL]);
      expect([oreIn(last), said(last), on.course.extra, said(on)]).toEqual([n, n, n, n]);
    }
    const two = fight(["luckyfind", "luckyfind"], { seam: { metal: METAL, ore: 9 }, foes: [FRAIL, FRAIL] }).work("0@0 1@1");
    expect([won(two), oreIn(two)]).toEqual([true, 2]);
  });

  it("a dig that fells the last foe by Struck Lode, with an Ore Cart standing and a Pick Strap held", () => {
    // Struck Lode's own hit leaves the foe at 1, and the dig on the face fells it.
    const { last, on } = both(["lode", "cart", "pick"], "0@0 1@1 2@3", [{ hp: 4 }], { relics: ["delve_strap"] });
    expect([won(last), won(on)]).toEqual([true, false]);
    expect(on.course.extra).toBeGreaterThan(0);
    expect(on.course.loose).toBeGreaterThan(1);
    expect(oreIn(last)).toBe(owed(on.course));
  });
});
