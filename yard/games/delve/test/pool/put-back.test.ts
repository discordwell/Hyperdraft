// Put It Back (2026-12-24): the ore dug this fight lies in the seam again, and Guard for each. Every turn is held to what
// the page was given before it (helpers/foe-fight.ts `asShown`).

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { preview } from "../../mechanics/course/forecast.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { oreWonOf } from "../../mechanics/course/ops/dig.ts";
import { magnitudeAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { cardText } from "../../mechanics/course/words.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { fightsIn } from "../../content/act2/fights.ts";
import { courseIn, flat, read } from "../helpers/course-fixture.ts";
import type { FoePut, Row, Thing } from "../helpers/foe-fight.ts";
import { asShown, foeFight } from "../helpers/foe-fight.ts";

const M = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);
const STURDY: readonly FoePut[] = [{ key: "tender2", hp: 4000, full: 4000 }];
const back = (tier: number): Thing => ({ kind: "putback", tier });

type Opts = NonNullable<Parameters<typeof foeFight>[2]> & { readonly foes?: readonly FoePut[]; /** The ore dug of the seam's four before this turn, and what else its books hold. */ readonly dug?: number; readonly books?: Partial<CourseState> };
/** The turn of a row in a fight on the meadow, whose seam held 4: the course as the Work leaves it, her Guard, and what each event of the seam said. */
function play(row: Row, { foes = STURDY, dug = 0, books = {}, ...opts }: Opts = {}) {
  const f = foeFight(foes, row, { meadow: true, lit: true, ...opts, before: (_, c) => void Object.assign(c, { dug, ...books, seam: { ...c.seam, ore: c.seam.ore - dug } }) });
  const p = preview(f.game, f.s, f.payload)!, turn = asShown(f), c = courseIn(p.after, f.game);
  return { f, c, turn, seam: c.seam.ore, won: oreWonOf(c), guard: read(p.after, f.game).enc.player.block, exhausted: read(p.after, f.game).enc.piles.exhausted, said: flat(p.events).flatMap((e) => (e.e === "mech" && ["putBack", "dug", "burnt"].includes(e.ev) ? [[e.ev, e.n]] : [])) };
}

describe("Put It Back", () => {
  it("puts all the ore dug back in the seam, for Guard M each at every level, and is used up", () => {
    for (const tier of [0, 1, 2, 3, 4]) {
      const t = play([back(tier), null, null, null], { dug: 4 });
      expect([tier, t.seam, t.won, t.guard, t.c.dug]).toEqual([tier, 4, 0, 4 * M(tier), 4]);
      expect(t.exhausted).toContain(t.f.uids[0]);
    }
    expect([1, 2, 3, 4].map((tier) => cardText(game, game.content.cards[kindId("putback")]!, tier))).toEqual([5, 8, 12, 24].map((n) => `Put the ore you dug this fight back in the seam. Guard ${n} for each. Once a fight.`));
  });

  it("with no ore dug it does nothing", () => {
    const t = play([back(1), null, null, null]);
    expect([t.seam, t.won, t.guard, t.said]).toEqual([4, 0, 0, []]);
  });

  it("a digger on the last block digs the same ore again in the same Work, and that is hers", () => {
    const t = play([null, "putback", "mattock"], { dug: 4, len: 4 });
    expect([t.seam, t.won, t.guard, t.c.dug, t.said]).toEqual([0, 4, 4 * M(1), 8, [["putBack", 4], ["dug", 4]]]);
    // Dug a second time, it is ore beyond the seam's own.
    expect(t.c.beyond).toBe(4);
  });

  it("ore dug earlier in the same Work goes back too, ore shaken loose with it, and Ore Cart's stays in the pack", () => {
    expect(play([{ stands: "claimcairn" }, "putback", null, null]).said).toEqual([["dug", 2], ["putBack", 2]]);
    const t = play([back(1), null, null, null], { dug: 3, books: { loose: 2, extra: 5 } });
    expect([t.seam, t.won, t.guard]).toEqual([4 + 2, 5, 5 * M(1)]);
  });

  it("what went up in a blast is not there to put back, and what lies in the seam again goes up in none", () => {
    expect(play([back(1), null, null, null], { dug: 4, books: { burnt: 1 } }).said).toEqual([["putBack", 3]]);
    // Two dug in this Work and put back; the blast after them shakes one loose, and that one is all it finds to burn of three.
    const t = play([{ stands: "claimcairn" }, "putback", "burst", null]);
    expect([t.said, t.c.loose, t.won]).toEqual([[["dug", 2], ["putBack", 2], ["burnt", 1]], 1, 0]);
  });

  it("going twice, or a second copy, puts nothing back but what was dug between", () => {
    expect(play(["swing", "putback", null, null], { dug: 4 }).said).toEqual([["putBack", 4]]);
    const two = play([back(1), back(1), null, null], { dug: 4 });
    expect([two.said, two.guard, two.won]).toEqual([[["putBack", 4]], 4 * M(1), 0]);
  });

  it("a fight won in that Work pays four less for the four", () => {
    const pays = (row: Row) => {
      const { turn } = play(row, { dug: 4, foes: [{ key: "tender2", hp: 1, full: 40 }] });
      return Object.values((turn.next.run.mech?.["course"] as unknown as { readonly ore: Record<string, number> }).ore).reduce((a, n) => a + n, 0);
    };
    expect(pays([null, "chisel", null, null]) - pays(["putback", "chisel", null, null])).toBe(4);
  });

  it("under a Geode it goes back into the stone, which shuts on it", () => {
    const f = foeFight([{ key: "geode", hp: 4000, full: 4000 }], ["putback"], { len: 5, room: fightsIn("boss").find((x) => x.foes.includes("geode"))!.id, before: (_, c) => void Object.assign(c, { dug: 2, seam: { ...c.seam, ore: 1 } }) });
    expect(courseIn(preview(f.game, f.s, f.payload)!.after, f.game).seam.ore).toBe(3);
  });
});
