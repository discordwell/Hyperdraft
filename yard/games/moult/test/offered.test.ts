// A relic that what she owns makes empty is never handed out, and one she left in a chest does not come again in that act.
// A player on the stairs of Act 2 met both (2026-12-23): Boot-jack as the only pay of a hard fight while the Horn of the
// Stag made every moult free, and Drover's Blanket the stop after he had left it in a chest.

import { describe, expect, it } from "vitest";
import type { GameState, RelicId } from "../../../packages/core/src/index.ts";
import { legalActions, newRun, relicId, relicPool, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { asks } from "../content/relics.ts";
import { MOULT } from "../mechanics/kinds.ts";

const EVERY = ["common", "uncommon", "rare", "boss", "fence"] as const;
const begun = (over: number, relics: readonly string[] = []): GameState => {
  const state = newRun(game, { seed: seed(over), difficulty: "hard" });
  state.run.relics.push(...relics.map((r) => relicId(r)));
  return state;
};

describe("a relic that what she owns makes empty", () => {
  for (const [id, { emptiedBy = [] }] of Object.entries(asks)) {
    for (const by of emptiedBy) {
      it(`${id} is not handed to her while she owns ${by}`, () => {
        expect(game.content.relics[relicId(by)]).toBeDefined();
        const { run } = begun(1, [by]);
        run.act = 2;
        expect(relicPool(game, run, EVERY)).not.toContain(id);
      });
    }
  }

  it("a relic for hits that miss waits until something of hers makes one miss", () => {
    const without = begun(1), silk = begun(1, ["silk"]);
    expect(relicPool(game, without.run, EVERY)).not.toContain("blanket");
    expect(relicPool(game, silk.run, EVERY)).toContain("blanket");
  });
});

/** Puts a run at the door of the first chest of its act and opens it. */
function atChest(over: number): GameState | null {
  const state = begun(over);
  const { map } = state.run;
  const chest = map?.stops.find((s) => s.kind === "chest");
  if (map === undefined || chest === undefined) return null;
  map.at = map.stops.find((s) => s.to.includes(chest.id))!.id;
  state.screen = { screen: "board" };
  const go = legalActions(game, state).find((l) => l.action.t === "travel" && l.action.stop === chest.id);
  if (go === undefined) return null;
  const done = step(game, state, go.action);
  return done.ok ? done.state : null;
}

describe("a relic left in a chest", () => {
  const opened = [1, 2, 3, 4, 5, 6].flatMap((n) => atChest(n) ?? []);
  it("is found on some of these maps", () => expect(opened.length).toBeGreaterThan(0));
  for (const [i, state] of opened.entries()) {
    for (const take of [0, 1, 2, null]) {
      it(`chest ${i + 1}, ${take === null ? "none taken" : `number ${take + 1} taken`}: the others do not come again before the next act`, () => {
        if (state.screen.screen !== "reward") throw new Error("no chest");
        const shown = (state.screen.queue[0] as { options: readonly RelicId[] }).options;
        const took = take === null ? null : shown[take]!;
        const done = step(game, state, took === null ? { t: "leaveRelic" } : { t: "takeRelic", relic: took });
        if (!done.ok) throw new Error("refused");
        const { run } = done.state;
        const left = shown.filter((r) => r !== took);
        expect((run.mech?.[MOULT] as { refused?: { relics: RelicId[] } }).refused?.relics).toEqual(left);
        const pool = relicPool(game, run, EVERY);
        for (const r of left) expect(pool).not.toContain(r);
        run.act = 2;
        for (const r of left) expect(relicPool(game, run, EVERY)).toContain(r);
      });
    }
  }
});
