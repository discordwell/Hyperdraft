// Both Hands (2026-12-24): a hit, and the one card on both sides of it goes again. Every turn is held to what the page was
// given before it (helpers/foe-fight.ts `asShown`).

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { preview } from "../../mechanics/course/forecast.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { magnitudeAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { cardText } from "../../mechanics/course/words.ts";
import { courseIn, read } from "../helpers/course-fixture.ts";
import type { FoePut, Row, Thing } from "../helpers/foe-fight.ts";
import { asShown, foeFight } from "../helpers/foe-fight.ts";

const M = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);
/** How often more its twins go, wood to level 4. */
const MORE = [1, 1, 2, 3, 4] as const;
const STURDY: readonly FoePut[] = [{ key: "tender2", hp: 4000, full: 4000 }];
const both = (tier: number): Thing => ({ kind: "bothhands", tier });

type Opts = NonNullable<Parameters<typeof foeFight>[2]> & { readonly foes?: readonly FoePut[] };
/** The turn of a row: each fire as `block:time`, the tier each block fired at, the hits, Wren's Guard, the ore dug. */
function play(row: Row, { foes = STURDY, ...opts }: Opts = {}) {
  const f = foeFight(foes, row, { lit: true, ...opts });
  const p = preview(f.game, f.s, f.payload)!;
  const turn = asShown(f);
  const c = courseIn(p.after, f.game);
  return {
    f, c, turn,
    order: p.fires.map((x) => `${x.at + 1}:${x.times}`).join(" "),
    tiers: (block: number) => p.fires.filter((x) => x.at === block - 1).map((x) => x.tier),
    goes: (block: number) => p.fires.filter((x) => x.at === block - 1).length,
    hits: turn.hits.map(([, n]) => n),
    guard: read(p.after, f.game).enc.player.block,
    dug: c.dug,
    exhausted: read(p.after, f.game).enc.piles.exhausted,
  };
}

describe("Both Hands", () => {
  it("between two Picks the left one goes again at once and the right one twice as the row comes to it", () => {
    const t = play(["pick", "bothhands", "pick", null, null]);
    expect([t.order, t.hits]).toEqual(["1:1 2:1 1:2 3:1 3:2", [5, 5, 5, 5, 5]]);
    // The right one on the last block digs twice.
    const d = play([null, null, "pick", "bothhands", "pick"], { meadow: true });
    expect([d.order, d.hits.length, d.dug]).toEqual(["3:1 4:1 3:2 5:1 5:2", 3, 4]);
  });

  it("at each level it hits for M, and both go as often more as it says", () => {
    for (const tier of [0, 1, 2, 3, 4]) {
      const t = play(["pick", both(tier), "pick", null, null]);
      expect([tier, t.goes(1), t.goes(2), t.goes(3), t.hits.filter((n) => n === M(tier)).length > 0]).toEqual([tier, 1 + MORE[tier]!, 1, 1 + MORE[tier]!, true]);
    }
    const said = (tier: number) => cardText(game, game.content.cards[kindId("bothhands")]!, tier);
    expect([1, 2, 3, 4].map(said)).toEqual([
      "Hit 5. If the two cards beside it are the same, both activate again.",
      "Hit 8. If the two cards beside it are the same, both activate twice more.",
      "Hit 12. If the two cards beside it are the same, both activate 3 times more.",
      "Hit 24. If the two cards beside it are the same, both activate 4 times more.",
    ]);
  });

  it("the levels of the two may differ; two cards that are not the same, or a block left empty, are nothing to it", () => {
    expect(play(["pick", "bothhands", { kind: "pick", tier: 2 }, null, null]).order).toBe("1:1 2:1 1:2 3:1 3:2");
    for (const row of [["pick", "bothhands", "brace"], ["pick", "bothhands", null], [null, "bothhands", "pick"], ["bothhands", "pick", "pick"]] as const) expect(play([...row, null, null]).order).not.toMatch(/:2/);
  });

  it("Brace, Both Hands, Brace and a Pick on the last block: 36 Guard and 2 ore", () => {
    const t = play([null, "brace", "bothhands", "brace", "pick"], { meadow: true });
    expect([t.guard, t.dug, t.hits]).toEqual([36, 2, [5]]);
  });

  it("two Cairns: everything to their right gains 4 levels, and both stay", () => {
    const t = play(["cairn", "bothhands", "cairn", "pick", null]);
    expect([t.tiers(4), t.c.built.length]).toEqual([[1 + 4], 2]);
    // What stood before this turn counts as a card beside it.
    expect(play([{ stands: "cairn" }, "bothhands", { stands: "cairn" }, "pick", null]).tiers(4)).toEqual([1 + 4]);
  });

  it("two wide cards: each is beside it by the block that touches it", () => {
    expect(play(["mattock", "bothhands", "mattock"], { len: 6 }).order).toBe("1:1 3:1 1:2 4:1 4:2");
  });

  it("a twin that is used up goes again and leaves the fight once", () => {
    const t = play(["prop", "bothhands", "prop", null, null]);
    expect([t.goes(1), t.goes(3), t.c.len]).toEqual([2, 2, 5 + 4]);
    expect(t.exhausted.filter((u) => u === t.f.uids[0])).toHaveLength(1);
  });

  it("a wall on each side that hits with it hits once for it, and heals as it goes again", () => {
    const t = play([{ stands: { kind: "turf", health: 9 } }, "bothhands", { stands: { kind: "turf", health: 9 } }, null, null]);
    expect([t.goes(1), t.goes(3)]).toEqual([2, 2]);
    expect(t.hits.length).toBeGreaterThanOrEqual(3);
  });

  // The hunt for a turn without end (2026-12-24): it pairs once a Work, however often it goes.
  it("ends: a Once More on each side, a Double Shift on each side, five in a row, and Long Shift after two Cairns", () => {
    expect(play(["swing", "bothhands", "swing", "pick", null]).order).toBe("1:1 2:1 1:2 2:2 2:3 3:1 3:2 4:1 4:2 4:3");
    expect(play(["doubleshift", "bothhands", "doubleshift", "pick"], { len: 7 }).goes(6)).toBeLessThan(12);
    const five = play(["bothhands", "bothhands", "bothhands", "bothhands", "bothhands"]);
    expect([1, 2, 3, 4, 5].map(five.goes)).toEqual([2, 2, 3, 2, 2]);
    expect(play(["cairn", "bothhands", "cairn", "longshift", "pick"]).goes(1)).toBe(3);
  });

  it("under the Shield-bearer's shield it does nothing, and a twin of its that lies there does not go", () => {
    const up = (from: number, to: number): Opts => ({ foes: [{ key: "bearer" }], len: 6, before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { from, to }) });
    expect(play([null, null, "pick", "bothhands", "pick", null], up(3, 5)).order).toBe("3:1");
    expect(play([null, null, "pick", "bothhands", "pick", null], up(0, 2)).order).toBe("4:1 5:1 5:2");
  });

  it("a Hatchet that goes again and fells a foe goes on as it would have", () => {
    const t = play(["hatchet", "bothhands", "hatchet", null, null], { foes: [...STURDY, { key: "tender2", hp: 20, full: 40 }] });
    // Its second go fells the one it struck first, and that gives it a third.
    expect([t.goes(1), t.order]).toEqual([3, "1:1 2:1 1:2 1:3 3:1 3:2"]);
  });
});
