// X4c check (asks T4-fold-scaffold, T4-fold-client): the client template's engine (harness/scaffold/client/engine.tsx)
// with the second game's pack in place of the scaffold's, played through whole runs by the searching player. After
// every step the template's fold of the events a player is shown, from the view before, must equal the engine's own
// view after: so a fight's start and every arrival hold the game's statuses (delve's rise and ravenous, an arrival's
// Rise), not the classic four. The same runs folded with no status table (the defect the asks named) must differ, or
// the check proves nothing. And an arrival with Rise draws a Rise chip on its plate.

import { describe, expect, it, vi } from "vitest";
import type { EventBlock, GameEvent, GameState, LogEntry, View } from "../../../packages/core/src/index.ts";
import { foldEvents } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";

vi.mock("../../../harness/scaffold/content/index.ts", async (orig) => {
  const m = await orig<Record<string, unknown>>();
  const delve = await import("../../../games/delve/content/index.ts");
  return { ...m, game: delve.game };
});

const { engine } = await import("../../../harness/scaffold/client/engine.tsx");
const { enemyPlate } = await import("../../../harness/scaffold/client/table.tsx");
const { game } = await import("../../../games/delve/content/index.ts");

const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x as GameEvent]));
const bare = (v: View, e: GameEvent): View => foldEvents(v, [{ block: "play", label: "", children: [e] }]);

describe("the client template's fold on the second game", () => {
  it("every step of three whole runs folds to the engine's own view; with no status table it would not", () => {
    const tally = { steps: 0, starts: 0, arrivals: 0, risen: 0, differ: 0, bareDiffer: 0, riseChips: 0 };
    for (const s0 of [1, 2, 3]) {
      let state = engine.newRun({ seed: s0, difficulty: "regular", variant: null }, undefined as never) as GameState;
      const bot = makeBot(game, { bot: "t2" });
      for (let i = 0; i < 4000 && state.screen.screen !== "over"; i++) {
        const key = bot.decide(engine.observe(state), publicModel(game, state)).key;
        const r = engine.step(state, key as never);
        if (!r.ok) throw new Error(r.reason);
        const events = flat(engine.shown(r.log, state, r.state) as unknown as EventBlock[]);
        let v = engine.present(state) as View;
        let b = v;
        for (const e of events) {
          v = engine.fold(v as never, e as never) as View;
          b = bare(b, e);
          if (e.e === "encounterStarted") tally.starts++;
          if (e.e === "arrived") tally.arrivals++;
        }
        const after = engine.present(r.state) as View;
        if (engine.differ(v as never, after as never) !== null) tally.differ++;
        if (engine.differ(b as never, after as never) !== null) tally.bareDiffer++;
        const obs = engine.observe(r.state);
        if (obs.screen.view === "encounter")
          for (const e of obs.screen.enemies) {
            if ((e.statuses as Record<string, number>)["rise"]! > 0) {
              tally.risen++;
              if (enemyPlate(e, null, false).statuses.some((c) => c.glyph === "rise")) tally.riseChips++;
            }
          }
        tally.steps++;
        state = r.state;
      }
    }
    process.stderr.write(`tally ${JSON.stringify(tally)}\n`);
    expect(tally.starts).toBeGreaterThan(0);
    expect(tally.arrivals).toBeGreaterThan(0);
    expect(tally.differ).toBe(0);
    expect(tally.bareDiffer).toBeGreaterThan(0);
    expect(tally.riseChips).toBe(tally.risen);
  });
});
