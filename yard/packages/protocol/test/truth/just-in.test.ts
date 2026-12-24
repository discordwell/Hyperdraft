// Rule 54's just in (the owner, 2026-12-06, BRIEF 5.8: "when you defeat the current enemy and new enemies come in, they
// should not attack right away."): over random encounters, every enemy the screen marks just in takes no part in the
// enemy turn that ending your turn now plays, Incoming leaves it out, and the move it shows is the one it makes in the
// enemy turn after, never rolled again. Until then such an enemy acted at once on a move rolled as it came in.

import { describe, expect, it } from "vitest";
import type { EncounterView, GameState } from "@yard/core";
import { actionId, cloneState, createLog, encSim, endTurnPlan, endTurnThroughEnemyTurn, legalActions, observe, parseSpendPayload, step } from "@yard/core";
import { encounterOf, noir, rand, randomAction, randomSetup } from "./helpers.ts";

// Random cases of all three acts (the trunk, 2026-12-07): about a third as many encounters bring someone in during your
// turn as Act 1's cases alone did, so three times the encounters.
const ENCOUNTERS = Number(process.env["YARD_TRUTH_ENCOUNTERS"] ?? 360);

/** The enemies that come to act (rule 52) in the enemy turn that ending the turn now with no spend plays, on a copy. */
function actors(s: GameState): Set<number> {
  const out = new Set<number>();
  const sim = encSim({ game: noir, state: cloneState(s), log: createLog(false) });
  endTurnThroughEnemyTurn(sim, "", (_, actor, moment) => {
    if (moment === "comes" && actor.actor === "enemy") out.add(actor.uid);
  });
  return out;
}

const view = (s: GameState): EncounterView | null => {
  const v = observe(noir, s).screen;
  return v.view === "encounter" ? v : null;
};

describe("an enemy just in (rule 54)", () => {
  it("lands nothing in the coming enemy turn, is left out of Incoming, and keeps the move it shows for the turn after", () => {
    let seen = 0;
    const bad: string[] = [];
    for (let i = 0; i < ENCOUNTERS; i++) {
      const r = rand(97_000_000 + i);
      let s: GameState = encounterOf(noir, { ...randomSetup(noir, r), hp: 999 }, 97_000_000 + i);
      for (let n = 0; n < 40 && s.screen.screen === "encounter"; n++) {
        const v = view(s);
        const legal = legalActions(noir, s);
        const justIn = v === null ? [] : v.enemies.filter((e) => e.justIn);
        const idle = legal.find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 0);
        if (justIn.length > 0 && idle !== undefined) {
          seen++;
          const at = `seed ${i} turn ${v!.turn}`;
          const plan = endTurnPlan(noir, s, "")!;
          for (const e of justIn) {
            const a = plan.actors.find((x) => x.uid === e.uid && x.arrival === null);
            if (a === undefined || a.acts || !a.justIn || a.hits !== 0) bad.push(`${at}: the plan has ${e.name} ${e.uid} acting`);
          }
          const acted = actors(s);
          for (const e of justIn) if (acted.has(e.uid)) bad.push(`${at}: ${e.name} ${e.uid} acted in the enemy turn after it came in`);
          const real = step(noir, s, idle.action, { events: false });
          if (!real.ok) throw new Error("rejected");
          const next = view(real.state);
          for (const e of justIn) {
            const later = next?.enemies.find((x) => x.uid === e.uid);
            if (later === undefined || e.intent === null) continue;
            // The Breakwater Light's lamp comes round to him as your turn starts, and a man it dazzles loses his move.
            if (later.intent?.hesitate === true && next!.case.id === "the_breakwater_light") continue;
            // The Roxy's lights come up when the draw pile runs out, and then everybody can see you.
            if (next!.case.id === "the_roxy" && e.intent.action === actionId("looks_for_you")) continue;
            // Both Sides of the Street: each swings at the one across from him, whoever that is by then.
            if (next!.case.id === "both_sides_of_the_street" && ["axe_handle_", "picket_sign_"].some((x) => String(e.intent!.action).startsWith(x) && String(later.intent?.action).startsWith(x))) continue;
            if (later.justIn) bad.push(`${at}: ${e.name} ${e.uid} is still just in a turn later`);
            // Answered the turn he said so, he Hesitates over it.
            if (e.intent.answered === true) {
              if (later.intent?.hesitate !== true) bad.push(`${at}: ${e.name} ${e.uid} was answered and still ${later.intent?.action ?? "nothing"}`);
              continue;
            }
            if (later.intent?.action !== e.intent.action) bad.push(`${at}: ${e.name} ${e.uid} showed ${e.intent.action}, then ${later.intent?.action ?? "nothing"}`);
          }
        }
        // Plays come first, so rooms are cleared and steps filled inside the turn, where people come in just in.
        const plays = legal.filter((l) => l.action.t === "play");
        const res = step(noir, s, (plays.length > 0 && r.chance(0.85) ? randomAction(r, plays) : randomAction(r, legal)).action, { events: false });
        if (!res.ok) throw new Error("rejected");
        s = res.state;
      }
    }
    expect(bad.slice(0, 10)).toEqual([]);
    expect(seen).toBeGreaterThan(20);
  });
});
