// Rooms that open in two ways (content/foes/kit.ts `or`), one of them drawn from the run's seed as she walks in.
import { describe, expect, it } from "vitest";
import type { CaseDef } from "../../../packages/core/src/index.ts";
import { createLog, newRun, observe, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { RoomData } from "../mechanics/beasts.ts";
import { MOULT } from "../mechanics/kinds.ts";

/** What stands over the foes' heads on turn 1. */
function overhead(room: CaseDef, n: number): string {
  const state = newRun(game, { seed: seed(n), difficulty: "hard" });
  state.run.act = room.act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: room.id, soured: false, street: null });
  const { screen } = observe(game, state);
  if (screen.view !== "encounter") throw new Error("no fight");
  return JSON.stringify(screen.enemies.map((e) => [e.name, e.intent?.name, e.intent?.parts, (e.traits ?? []).filter((t) => t.n !== undefined).map((t) => [t.id, t.n])]));
}
const rooms = Object.values(game.content.cases), either = rooms.filter((c) => (c.mech?.[MOULT] as RoomData | undefined)?.or !== undefined);
const SEEDS = Array.from({ length: 40 }, (_, n) => n + 1);

describe("A room that opens in two ways", () => {
  it.each(either.map((c) => [c.name, c] as const))("%s: both come over 40 seeds, told apart by what stands over their heads, and a seed keeps to its own", (_name, room) => {
    const seen = SEEDS.map((n) => overhead(room, n));
    expect(new Set(seen).size).toBe(2);
    expect(SEEDS.map((n) => overhead(room, n))).toEqual(seen);
  });

  it("is none of the first two stops of a run", () => {
    expect(either.length).toBeGreaterThan(0);
    expect(either.map((c) => c.id as string)).not.toEqual(expect.arrayContaining(["a1_watchman"]));
    expect(either.map((c) => c.id as string)).not.toEqual(expect.arrayContaining(["a1_trapjaw"]));
  });
});
