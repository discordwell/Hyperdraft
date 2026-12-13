// content.board-ways (ask delve T7-pay-order; WORDS.md rule 8): the run's own board read through the engine with no
// page. It passes the scaffold's pack, which goes straight on from a day with one way and offers its harder fight beside
// a plain one, and a map's fixture; it fails the scaffold's pack as it stood before harness unit HU (a day of one way, a
// harder fight only ever alone: every new game failed T4's gate first) and both of its plants.

import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import check from "../checks/content/board-ways.check.ts";
import oneWay from "../plants/content/one-way-day.plant.ts";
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

describe("content.board-ways", () => {
  it("passes the scaffold's pack as written (a board that goes straight on and offers its harder fight beside a plain one), and the map's fixture", async () => {
    for (const g of [sound(), stubMap as unknown as Game]) {
      const v = await check.run(g, ctx);
      expect(codes(v), v.evidence).toEqual([]);
      expect(v.state).toBe("pass");
      expect(v.examined).toBeGreaterThan(0);
    }
  });

  it("fails the scaffold's pack as it stood before: a day of one way and nothing else, and a harder fight only ever alone", async () => {
    const v = await check.run(bare(), ctx);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(["content.harder-unoffered", "content.one-way"]);
    expect(v.faults!.find((f) => f.code === "content.one-way")!.fix).toMatch(/oneWay: "on"/);
  });

  it("fails a board that holds one lead and no day off", async () => {
    const made = await oneWay.make(sound(), ctx);
    const v = await check.run(made.game, made.ctx);
    expect(codes(v)).toContain("content.one-way");
    expect(v.faults!.find((f) => f.code === "content.one-way")!.message).toMatch(/offer one way on and nothing else/);
  });

  it("fails a harder fight no board offers beside a plain way", async () => {
    const made = await harder.make(sound(), ctx);
    const v = await check.run(made.game, made.ctx);
    expect(codes(v)).toEqual(["content.harder-unoffered"]);
  });
});
