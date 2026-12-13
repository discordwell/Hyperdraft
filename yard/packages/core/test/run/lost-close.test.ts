// A lost fight's module state reaches the run (ask beast T7-lost-cells): the third game's lost ending read the cells of
// the fights won and left out the fight it was lost in, since a module's run state closed on a win alone.

import { describe, expect, it } from "vitest";
import type { Game, Json, Mechanic } from "../../src/index.ts";
import { legalActions, newRun, seed, step } from "../../src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

/** A module that counts the fights closed on the run, and what each fight it saw had in it. */
const tally: Mechanic = {
  id: "tally",
  role: "risk",
  secondWay: false,
  writes: ["tally"],
  tuning: {},
  rules: [],
  check: () => [],
  init: () => ({ turns: 0 }) as Json,
  hooks: { turnStart: (_es, s) => void ((s as { turns: number }).turns += 1) },
  run: { init: () => ({ closed: 0, turns: 0 }) as Json, close: (_es, s, r) => ({ closed: (r as { closed: number }).closed + 1, turns: (r as { turns: number }).turns + ((s as { turns: number } | null)?.turns ?? 0) }) as Json },
};

describe("a module's run state", () => {
  it("closes on a lost fight before the run ends, with the lost fight's state", () => {
    const game = { ...(scaffold as unknown as Game), rules: { ...(scaffold as unknown as Game).rules, mechanics: { ...(scaffold as unknown as Game).rules.mechanics, risk: tally } } } as Game;
    let s = newRun(game, { seed: seed(1), difficulty: "hard" });
    s = { ...s, run: { ...s.run, hp: 1 } };
    for (let i = 0; i < 50 && s.screen.screen === "encounter"; i++) {
      const end = legalActions(game, s).find((l) => l.action.t === "endTurn")!;
      const r = step(game, s, end.action);
      if (!r.ok) throw new Error("refused");
      s = r.state;
    }
    expect(s.screen.screen).toBe("over");
    expect(s.run.mech?.["tally"]).toMatchObject({ closed: 1 });
    expect((s.run.mech?.["tally"] as { turns: number }).turns).toBeGreaterThan(0);
  });
});
