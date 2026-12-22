// Encounter v2's A3 (2026-12-04): a spend over a beat of steps open together
// (rule 183) lands where the plan and END TURN's forecast say. Each position
// opens a together beat of an Act 1 case (Big Sal's ledger beside Defeat Big
// Sal, the Jungle's bedroll beside Out before dark, the Peacoat, the boss
// cases); every spend of up to two cards from a random hand is planned as the
// client plans it (core's endTurnPlan, the client's receipt) and played for real.

import { describe, expect, it } from "vitest";
import type { Action, CardUid, EncounterView, GameState, StepKey } from "@yard/core";
import { observe, progressSteps, spendAction, spendPayload, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { edit, enc, start } from "../../../content-noir/test/verify/helpers.ts";
import { endTurnPlan } from "@yard/core";
import { eventsOf } from "../../src/shared/preview/preview.ts";
import { receiptRows } from "../../src/encounter/plan.ts";

/** Each case with the beats before its together beat filled. */
const POSITIONS: readonly (readonly [string, number])[] = [
  ["big_sals_back_office", 1],
  ["twelve_dollars_and_a_watch", 1],
  ["the_jungle_under_the_viaduct", 1],
  // Batch B3 (2026-12-04): the boy and the teacher together after the one step outside, and on the roofs the debts
  // beside the Ragman after the chase.
  ["the_school_on_cable_street", 1],
  ["sorkins_vault", 2],
  ["the_roofs", 1],
  ["the_ledger_cage", 2],
];

const CARDS = Object.values(noir.content.cards).filter((c) => c.type !== "junk").map((c) => c.id as string);

/** What the real step put on each step in its spend block, and the steps it filled. */
function landed(events: Parameters<typeof eventsOf>[0]): { placed: Map<StepKey, number>; filled: Set<StepKey> } {
  const placed = new Map<StepKey, number>();
  const filled = new Set<StepKey>();
  for (const { e, within } of eventsOf(events)) {
    if (!within.includes("spend")) continue;
    if (e.e === "placed") placed.set(e.step, e.after);
    if (e.e === "stepFilled") filled.add(e.step);
  }
  return { placed, filled };
}

function spends(hand: readonly CardUid[]): CardUid[][] {
  const out: CardUid[][] = [[]];
  hand.forEach((a, i) => {
    out.push([a]);
    for (const b of hand.slice(i + 1)) out.push([a, b]);
  });
  return out;
}

describe("a spend over steps open together lands where the plan says (rules 27, 33, 183)", () => {
  it("the plan's placed and filled steps, and END TURN's forecast of them, are the real step's", () => {
    // Decks drawn from the cards by a fixed stride: the same decks every run, and no sim module in the client's tests.
    let drawn = 183;
    let compared = 0;
    let together = 0;
    for (const [id, open] of POSITIONS) {
      for (let trial = 0; trial < 6; trial++) {
        const deck = Array.from({ length: 10 }, () => CARDS[(drawn = (drawn * 7919 + 13) % 104729) % CARDS.length]!);
        let s: GameState = start(noir, { case: id, deck, hp: 999 });
        s = edit(s, (c) => {
          const beats = enc(c).progress.beats;
          beats.forEach((b, i) => {
            for (const st of b.steps) if (i < open) st.filled = true;
          });
        });
        const view = observe(noir, s).screen as EncounterView;
        expect(view.beats.map((b) => b.state).slice(0, open + 1), id).toEqual([...Array<string>(open).fill("done"), "open"]);
        const beatOf = new Map(view.beats.flatMap((b, i) => b.steps.map((st) => [st.key, i] as const)));
        for (const spend of spends(enc(s).piles.hand.map((h) => h.uid))) {
          const action: Action = spendAction(spend, false);
          const p = endTurnPlan(noir, s, spendPayload(spend, false));
          const real = step(noir, s, action, { events: true });
          if (p === null || !real.ok) throw new Error(`${id}: a spend was refused`);
          const truth = landed(real.events);
          expect(p.landing.steps.map((x) => [x.step, x.after] as const).sort(), id).toEqual([...truth.placed].sort());
          expect(p.landing.filled.map((x) => x.step).sort(), id).toEqual([...truth.filled].sort());
          // END TURN's forecast names the steps that fill in its CASE row.
          const steps = view.beats.flatMap((b) => b.steps);
          const named = (k: StepKey) => `${steps.findIndex((st) => st.key === k) + 1} ${steps.find((st) => st.key === k)!.name}`;
          const kase = new Map(receiptRows(p, view, spend, [], (u) => `Enemy ${u}`)).get("CASE")!;
          for (const st of steps) expect(kase.includes(`${named(st.key)}, which fills`), `${id} ${st.key}`).toBe(truth.filled.has(st.key) && truth.placed.has(st.key));
          // The screen after the step shows the progress the preview promised on every step still open.
          if (real.state.screen.screen === "encounter") {
            const after = progressSteps(real.state.screen.enc.progress);
            for (const [k, n] of truth.placed) {
              // What the case has no use for goes on its optional step by itself (rule 42).
              const optional = real.state.screen.enc.progress.optional;
              const st = after.find((x) => x.key === k) ?? optional!;
              if (!st.filled) expect(st.placed, `${id} ${k}`).toBe(n);
            }
          }
          compared++;
          const sameBeat = [...truth.placed.keys()].map((k) => beatOf.get(k));
          if (sameBeat.length > 1 && new Set(sameBeat).size < sameBeat.length) together++;
        }
      }
    }
    expect(compared).toBeGreaterThan(300);
    // Some spends put symbols on two steps of one open beat.
    expect(together).toBeGreaterThan(10);
  });
});
