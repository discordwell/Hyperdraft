// The end of a turn that closes the case by what others do: a blow of somebody else's in the enemies' own turn, or what a
// foe has on him, takes the last of them. END TURN says so as it does when the spend closes it.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { caseId, cloneState, endTurnPlan, legalActions, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { start } from "../../../content-noir/test/verify/helpers.ts";
import { checkEnd } from "./checks.ts";
import { instrument } from "./instrument.ts";

const on = instrument(noir);
const DECK = ["snoop", "duck", "sweet_talk", "clipping", "jab", "snoop", "duck", "sweet_talk", "clipping", "jab", "snoop", "sweet_talk"];

/** The same fight with everybody one blow from the floor, each with this much Bleeding: with all of them there, and with each in turn gone already. */
function frail(s: GameState, bleeding: number): GameState[] {
  const men = s.screen.screen === "encounter" ? s.screen.enc.enemies.map((e) => e.uid) : [];
  return [null, ...(men.length > 1 ? men : [])].map((gone) => {
    const t = cloneState(s, noir);
    if (t.screen.screen !== "encounter") return t;
    t.screen.enc.enemies = t.screen.enc.enemies.filter((e) => e.uid !== gone);
    for (const e of t.screen.enc.enemies) [e.hp, (e.statuses as { bleeding: number }).bleeding] = [1, bleeding];
    return t;
  });
}

const does = (s: GameState, key: string): GameState | null => {
  const l = legalActions(noir, s).find((x) => x.key === key);
  const r = l === undefined ? null : step(noir, s, l.action);
  return r?.ok === true ? r.state : null;
};

// Regression (Mrs. Abernathy Goes In, 2026-12-24): her hatchet took the last man in the enemies' turn and the case was over,
// and END TURN had said END TURN.
describe("the end of a turn closes the case where it says so, and says so where it does", () => {
  const closed = new Set<string>();
  for (const difficulty of ["regular", "hard"] as const)
    it(`in every case on ${difficulty}, with one of them given what stops him and with nobody, everybody a blow from the floor`, () => {
      const bad: string[] = [];
      for (const id of Object.keys(noir.content.cases)) {
        let s: GameState | null = start(noir, { case: id, deck: DECK, hp: 900, difficulty });
        for (let turn = 1; turn <= 3 && s !== null && s.screen.screen === "encounter"; turn++) {
          const given = legalActions(noir, s).flatMap((l) => (l.action.t === "answer" ? [does(s!, l.key)] : [])).filter((x) => x !== null);
          for (const t of [s, ...given])
            for (const [bleeding, f] of [0, 2].flatMap((n) => frail(t, n).map((x) => [n, x] as const))) {
              const end = legalActions(noir, f).find((l) => l.key === "endTurn:");
              if (end === undefined || end.action.t !== "endTurn") continue;
              bad.push(...checkEnd(on, f, end).bad.map((b) => `${id}, turn ${turn}, Bleeding ${bleeding}: ${b}`));
              if (bleeding === 0 && endTurnPlan(noir, f, end.action.payload)?.closesThen === true) closed.add(id);
            }
          s = does(s, "endTurn:");
        }
      }
      expect(bad.slice(0, 12)).toEqual([]);
      expect([...closed].sort()).toEqual(expect.arrayContaining([caseId("mrs_abernathy_goes_in")]));
    });
});
