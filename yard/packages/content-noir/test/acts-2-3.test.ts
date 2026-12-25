// Acts 2 and 3 (docs/yard/noir/bible/acts/act2-staged.md, act3-staged.md, run-whole.md, 2026-12-06): the
// mechanisms the acts brought to the engine, each held to the case that uses it.

import { describe, expect, it } from "vitest";
import { createLog, newRun, seed, startDay } from "@yard/core";
import { content } from "../src/index.ts";
import { noir } from "./verify/helpers.ts";

// Story v2 C3, C4 and R2's content (Her Mark 4b): Act 2's spine as the plan rebuilds it, in the words table's words.
describe("Act 2's spine (story v2 C3 and C4, rule 107)", () => {

  // The owner, 2026-12-06 (BRIEF 5.14), of the fight that opened each later act: "Right now it thrusts you after each act
  // straight into a battle". Rules 107 and 114.
  it("Acts 2 and 3 open on their boards, never on a fight: three leads on day 1, two of the act's openings among them, and a fourth on day 2; Act 1 opens on its cold open", () => {
    const morning = (act: 1 | 2 | 3, n: number) => {
      const s = newRun(noir, { seed: seed(n), difficulty: "regular" });
      Object.assign(s.run, { act, day: 1, leads: [], offered: [] });
      startDay({ game: noir, state: s, log: createLog(false) });
      return s;
    };
    for (let n = 1; n <= 20; n++) {
      expect(morning(1, n).screen.screen).toBe("encounter");
      for (const act of [2, 3] as const) {
        const s = morning(act, n);
        expect([s.screen.screen, s.run.leads.length], `act ${act}, seed ${n}`).toEqual(["board", 3]);
        const to = s.run.leads.map((l) => content.leads[l.lead]!.target).flatMap((t) => (t.kind === "case" ? [t.case] : []));
        const opens = (content.acts[act - 1]!.opensOn ?? []).flatMap((l) => { const t = content.leads[l]!.target; return t.kind === "case" ? [t.case] : []; });
        expect(to.filter((c) => opens.includes(c)), `act ${act}, seed ${n}`).toHaveLength(2);
        s.run.day = 2;
        startDay({ game: noir, state: s, log: createLog(false) });
        expect([s.screen.screen, s.run.leads.length], `act ${act}, seed ${n}, day 2`).toEqual(["board", 4]);
      }
    }
  });
});
