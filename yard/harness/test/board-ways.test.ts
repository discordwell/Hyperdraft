// content.board-ways (ask delve T7-pay-order): the run's own board read through the engine with no page. It passes the
// scaffold's pack, which offers its harder fight beside a plain one, and a map's fixture; it fails the scaffold's pack as
// it stood before harness unit HU (a harder fight only ever alone) and its plant. One way on is fine (BRIEF 5.46, LN379):
// a day with one way on and nothing else, which failed here until 2026-12-14, passes and is named in the evidence.

import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import check from "../checks/content/board-ways.check.ts";
import harder from "../plants/content/harder-never-beside.plant.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { game as stubMap } from "../../games/stub-map/content/index.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nowhere", stamp: STAMP, workers: 0, plant: null };
const codes = (v: { readonly faults?: readonly { readonly code: string }[] }) => [...new Set((v.faults ?? []).map((f) => f.code))].sort();

/** The scaffold's pack as it stood before harness unit HU: no plain lead in its pool, and no rule that goes straight on. */
function bare(): Game {
  const g = scaffold as unknown as Game;
  const c = g.content;
  const acts = c.acts.map((a) => ({ ...a, pool: [] })) as unknown as Game["content"]["acts"];
  const { oneWay: _, ...rest } = c;
  return { ...g, content: { ...rest, acts } as Game["content"] };
}

/** The scaffold's pack as written: two plain leads in its pool and `oneWay: "on"`, so a new game's T4 starts sound. */
const sound = (): Game => scaffold as unknown as Game;

/** The scaffold's pack that no longer goes straight on from a day of one way (`oneWay` unstated): its forced days offer one way. */
function forcedDays(): Game {
  const { oneWay: _, ...content } = sound().content;
  return { ...sound(), content: content as Game["content"] };
}

/** And a board that holds one lead at a time with no day off, so most days offer that lead alone. */
function oneLead(): Game {
  const g = forcedDays();
  return { ...g, content: { ...g.content, economy: { ...g.content.economy, offDutyPerAct: 0, leadsOnDay2: 1, leadCap: 1 } } };
}

describe("content.board-ways", () => {
  it("passes the scaffold's pack as written (a board that goes straight on and offers its harder fight beside a plain one), and the map's fixture", async () => {
    for (const g of [sound(), stubMap as unknown as Game]) {
      const v = await check.run(g, ctx);
      expect(codes(v), v.evidence).toEqual([]);
      expect(v.state).toBe("pass");
      expect(v.examined).toBeGreaterThan(0);
    }
  });

  it("fails the scaffold's pack as it stood before: a harder fight only ever alone", async () => {
    const v = await check.run(bare(), ctx);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(["content.harder-unoffered"]);
  });

  // LN379: red before 2026-12-14 (content.one-way on 20 of 80 boards), green after.
  it("passes days with one way on and nothing else, and names them: one way on is fine", async () => {
    const v = await check.run(forcedDays(), ctx);
    expect(codes(v)).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/[1-9]\d* offer one way on and nothing else, which is fine \(LN379\), the first (regular|hard) run \d+, act 1 day \d+, only /);
    // A board that holds one lead at a time: its days are one way on; the harder fight alone is still read (B5.24).
    const one = await check.run(oneLead(), ctx);
    expect(codes(one).filter((c) => c !== "content.harder-unoffered")).toEqual([]);
  });

  it("fails a harder fight no board offers beside a plain way", async () => {
    const made = await harder.make(sound(), ctx);
    const v = await check.run(made.game, made.ctx);
    expect(codes(v)).toEqual(["content.harder-unoffered"]);
  });
});
