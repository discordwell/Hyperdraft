// The doors to the bosses (doors.ts; the owner, 2026-12-24): each boss the content lists has a start by its fight's key,
// which opens on his act's map with his stop alone before her; one press goes in to him, with what a run brings on Hard;
// and whatever it opens with is in the pack.

import { describe, expect, it } from "vitest";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import { BOSSES, fight } from "../../content/keys.ts";
import { DOORS } from "../doors.ts";
import { engine } from "../engine.tsx";

describe("the doors to the bosses", () => {
  it("are one for each boss, by his fight's key", () => {
    expect(Object.keys(engine.starts ?? {})).toEqual(expect.arrayContaining(Object.keys(BOSSES)));
  });

  it("open on the map with him alone to go to, whichever deck is dealt, and one press goes in to him", () => {
    for (const [key, open] of Object.entries(DOORS))
      for (const of of [0, 1, 2]) {
        const state = open(of), at = `${key} with deck ${of}`;
        const map = engine.observe(state).run.map!, ways = engine.legal(engine.observe(state)).filter((l) => (l.key as string).startsWith("travel:"));
        expect([map.stops.find((s) => s.kind === LAST_STOP)!.case, ways.length, state.run.difficulty], at).toEqual([fight(key), 1, "hard"]);
        const r = engine.step(state, ways[0]!.key);
        expect(r.ok && r.state.screen.screen === "encounter" && r.state.screen.enc.caseId, at).toBe(fight(key));
        for (const c of Object.values(state.run.deck)) expect(engine.observe(state).run.deck.find((d) => d.uid === c.uid)?.name, `${at}: ${c.card}`).toBeTruthy();
      }
  });
});
