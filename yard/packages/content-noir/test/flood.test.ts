// Sluice Gate Nine's water (story v2 BUILD C5 with R6's check; Her Mark stage 4, wave b): the Scene Black Water hurts
// you and the kinds it names, the Deep Shift and the Torpedoes, by the rival's filled boxes, and spares Mayor Hale and
// the Divers (rule 188's traits say so) and the strikers, who are no enemies (rule 184); only Hale's Open the Gate raises
// it (lint 18), on turn 7 at the fastest; its result, the paymaster's book asking 6, happens once (rule 61); and from
// Close the gate's fill Draining hurts the same kinds 2 a filled box and takes a box off (rule 60). Scripted on the real
// rules through `step`.

import { describe, expect, it } from "vitest";
import type { CaseDef, EnemyId, GameState } from "@yard/core";
import { caseId, createLog, encSim, observe, refreshSwappedIntents } from "@yard/core";
import { content } from "../src/index.ts";
import { DEEP_SHIFT, DIVER, MAYOR_HALE, TORPEDO } from "../src/act2/enemies.ts";
import { CLOSE_IT, GET_THE_MEN_OUT, SLUICE_GATE_NINE } from "../src/act2/spine.ts";
import { STRIKERS } from "../src/act2/people.ts";
import { blow, edit, enc, end, gameWith, start } from "./verify/helpers.ts";

const DUCKS = Array<string>(12).fill("duck");
const gate = content.cases[SLUICE_GATE_NINE]!;
const slot = (enemy: EnemyId) => ({ enemy, cast: null, ownStep: null });

/** Sluice Gate Nine with every kind the water reads in the first wave, and no later wave: Hale, his Divers, a Deep Shift and a Torpedo. */
const room: CaseDef = { ...gate, id: caseId("verify_flood_room"), enemies: [slot(MAYOR_HALE), slot(DIVER), slot(DIVER), slot(DEEP_SHIFT), slot(TORPEDO)], waves: [] };
const game = gameWith({ cases: [room] });

const hpOf = (s: GameState) => Object.fromEntries(enc(s).enemies.map((e) => [`${e.enemy}#${e.uid}`, e.hp]));
const meter = (s: GameState) => enc(s).progress.meter!.filled;
/** Fills the first two beats (the wheel, the book and Close the gate), so Draining is the water's move from now on. */
const gateClosed = (s: GameState, filled: number): GameState => {
  const out = edit(s, (c) => {
    const e = enc(c);
    for (const b of e.progress.beats.slice(0, 2)) for (const st of b.steps) st.filled = true;
    e.progress.meter!.filled = filled;
  });
  refreshSwappedIntents(encSim({ game, state: out, log: createLog(false) }));
  return out;
};

describe("the flood (story v2 C5, rules 60, 61 and 188)", () => {
  it("rising: the tick hurts Augie, the Deep Shift and the Torpedo, and not Hale or the Divers", () => {
    const s0 = start(game, { case: room.id, deck: DUCKS, hp: 500 });
    const before = hpOf(s0);
    const s = end(game, s0);
    // Hale's Open the Gate fills a box before the water moves: 4 + 2 to each kind it names, 3 + 2 to Augie.
    expect(meter(s)).toBe(1);
    const after = hpOf(s);
    expect(Object.fromEntries(Object.keys(before).map((k) => [k, before[k]! - after[k]!]))).toEqual({
      "mayor_hale#1": 0, "diver#2": 0, "diver#3": 0, "deep_shift#4": 6, "torpedo#5": 6,
    });
    // And none of it spent on Block: the Divers' Stand Between gives Hale 12 from each Diver (ruling 10), which would hide
    // a tick that hurt him (a plant of the water naming Hale passed the HP alone, 2026-12-10).
    expect(Object.fromEntries(enc(s).enemies.map((e) => [`${e.enemy}#${e.uid}`, e.block]))).toEqual({
      "mayor_hale#1": 24, "diver#2": 0, "diver#3": 0, "deep_shift#4": 0, "torpedo#5": 0,
    });
    // Augie: the Deep Shift, the Torpedo and the water's 5; Hale opens the gate and the Divers stand between.
    expect(s0.run.hp - s.run.hp).toBe(blow("deep_shift", "dig") + blow("torpedo", "spray") + 5);
  });

  // The task's item 2 (Her Mark 4b): the step names the fight the plan built, Mayor Hale's, not the old Dunne's.
  it("ends on Defeat Mayor Hale, beside Get the men out", () => {
    expect(gate.beats[2]!.steps.map((x) => [x.key, x.name])).toEqual([["get_the_men_out", "Get the men out"], ["defeat_mayor_hale", "Defeat Mayor Hale"]]);
  });

  it("shows Hale's and the Divers' traits from turn 1, and the strikers as bystanders until Get the men out fills", () => {
    const s = start(game, { case: SLUICE_GATE_NINE, deck: DUCKS });
    const view = observe(game, s).screen;
    if (view.view !== "encounter") throw new Error("not in the encounter");
    expect(view.enemies.map((e) => [e.enemy, (e.traits ?? []).map((t) => `${t.name}: ${t.says}`)])).toEqual([
      [MAYOR_HALE, ["Amphibious: The water doesn't hurt him."]],
      [DIVER, ["Diving Dress: The water can't reach him."]],
      [DIVER, ["Diving Dress: The water can't reach him."]],
    ]);
    // In the water by the far wall, on its floor a step back (the Her Mark 4b look, finding 5: at lift 0.2 they stood on
    // the gate's wheel); the client draws them to their waist (client test/stage/wading.test.ts).
    expect(gate.people).toEqual([{ who: STRIKERS, at: { x: 0.2, lift: 0.12 }, until: GET_THE_MEN_OUT }]);
  });

  it("Hale alone raises the water, a box each third action: full on turn 7, and the book asks 6, once", () => {
    let s = start(game, { case: SLUICE_GATE_NINE, deck: DUCKS, hp: 5000 });
    const filled: number[] = [];
    for (let turn = 1; turn <= 7; turn++) {
      s = end(game, s);
      filled.push(meter(s));
    }
    expect(filled).toEqual([1, 1, 1, 2, 2, 2, 3]);
    expect(enc(s).progress.meter!.done).toBe(true);
    const book = enc(s).progress.beats[0]!.steps.find((x) => x.key === "the_payroll_book")!;
    expect([book.def.name, book.def.goals]).toEqual(["The paymaster's book", [{ goal: "symbols", accepts: ["lens", "book"], count: 6 }]]);
    // The water is full; Hale's next Open the Gate on turn 10 adds nothing, and the book is not rewritten again.
    for (let turn = 8; turn <= 10; turn++) s = end(game, s);
    expect(meter(s)).toBe(3);
    expect(enc(s).progress.beats[0]!.steps.find((x) => x.key === "the_payroll_book")!.def.goals).toEqual([{ goal: "symbols", accepts: ["lens", "book"], count: 6 }]);
  });

  it("draining, after Close the gate: no water on Augie, 2 a filled box on the kinds it names, a box off, and nothing at none", () => {
    const s0 = gateClosed(start(game, { case: room.id, deck: DUCKS, hp: 500 }), 2);
    expect(enc(s0).progress.beats[1]!.steps[0]!.key).toBe(CLOSE_IT);
    const before = hpOf(s0);
    const s1 = end(game, s0);
    const after = hpOf(s1);
    expect(Object.fromEntries(Object.keys(before).map((k) => [k, before[k]! - after[k]!]))).toEqual({
      "mayor_hale#1": 0, "diver#2": 0, "diver#3": 0, "deep_shift#4": 4, "torpedo#5": 4,
    });
    expect(meter(s1)).toBe(1);
    // Augie: Hale's Hold Him Under in place of Open the Gate, the Dig and the Spray; no water.
    expect(s0.run.hp - s1.run.hp).toBe(blow("mayor_hale", "hold_him_under") + blow("deep_shift", "dig") + blow("torpedo", "spray"));
    // At none the water does nothing: no hurt, and the meter stays at 0.
    const dry = gateClosed(s1, 0);
    const dryBefore = hpOf(dry);
    const s2 = end(game, dry);
    expect(meter(s2)).toBe(0);
    expect(hpOf(s2)["deep_shift#4"]).toBe(dryBefore["deep_shift#4"]);
    expect(hpOf(s2)["torpedo#5"]).toBe(dryBefore["torpedo#5"]);
  });

  it("the observation's meter follows the water both ways", () => {
    const view = (s: GameState) => {
      const v = observe(game, s).screen;
      if (v.view !== "encounter") throw new Error("not in the encounter");
      return v.meter?.filled;
    };
    const s0 = start(game, { case: room.id, deck: DUCKS, hp: 500 });
    const up = end(game, s0);
    expect(view(up)).toBe(1);
    const closed = gateClosed(up, 3);
    expect(view(closed)).toBe(3);
    expect(view(end(game, closed))).toBe(2);
  });
});
