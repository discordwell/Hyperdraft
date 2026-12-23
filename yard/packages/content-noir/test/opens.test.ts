// A case is there to be played when it opens, whatever the run brings to it: no step may be filled by what it starts with,
// and whoever the run sends along to every case (Strand's policeman) has moves of his own in a room whose rule moves the rest.

import { describe, expect, it } from "vitest";
import type { CaseId, FlagId, GameState } from "@yard/core";
import { buildExampleState, legalActions, observe, step } from "@yard/core";
import { noir } from "../src/index.ts";

const everything = Object.keys(noir.content.flags) as FlagId[];
const deck = noir.content.starterDeck.map((card, i) => ({ label: `c${i}`, card, upgraded: false }));
const cases = Object.keys(noir.content.cases) as CaseId[];
const opened = (id: CaseId, difficulty: "regular" | "hard"): GameState =>
  buildExampleState(noir, { case: id, difficulty, act: noir.content.cases[id]!.act, hp: 900, gold: 50, deck, relics: [], flags: everything, shuffles: [], picks: [], enemies: {} });

/** The turns ended one after another with nothing played, and the first answer given to whatever is asked between. */
function wait(from: GameState, turns: number): void {
  let s = from;
  for (let ended = 0, i = 0; ended < turns && i < 40; i++) {
    if (observe(noir, s).screen.view !== "encounter") return;
    const all = legalActions(noir, s);
    const end = all.find((l) => l.key.startsWith("endTurn"));
    const r = step(noir, s, (end ?? all[0]!).action);
    if (!r.ok) throw new Error(`${(end ?? all[0]!).key} is refused`);
    s = r.state;
    if (end !== undefined) ended++;
  }
}

for (const difficulty of ["regular", "hard"] as const)
  describe(`every case on ${difficulty}, with everything gathered that a run can gather`, () => {
    it("opens on its first turn", () => {
      expect(cases.filter((id) => observe(noir, opened(id, difficulty)).screen.view !== "encounter")).toEqual([]);
    });
    it("plays its first three turns", () => {
      const broken = cases.flatMap((id) => {
        try {
          wait(opened(id, difficulty), 3);
          return [];
        } catch (e) {
          return [`${id}: ${e instanceof Error ? e.message : String(e)}`];
        }
      });
      expect(broken).toEqual([]);
    });
  });
