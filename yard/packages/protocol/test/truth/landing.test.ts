// Where a staged spend lands (core's endTurnPlan, its `landing`; ui-v2 D9 and
// 7.5, A4 2026-12-04): the screen's ghost pips are the engine's own placement, so
// over random encounters every spend's landing is what ending the turn with
// it puts on each step, the steps it fills, Hunch, the Floor and what is lost.
// It does not stop at an arrival: a step's call that brings a wave mid-spend
// leaves the rest of the spend to land as it would.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent, GameState } from "@yard/core";
import { endTurnPlan, legalActions, step } from "@yard/core";
import { encounterOf, noir, rand, randomAction, randomSetup, start } from "./helpers.ts";

const ENCOUNTERS = Number(process.env["YARD_TRUTH_ENCOUNTERS"] ?? 120);

/** The events of the end of the turn, before the enemy turn: rule 21's steps. */
function endOfTurn(blocks: readonly EventBlock[]): GameEvent[] {
  const out: GameEvent[] = [];
  const walk = (entries: EventBlock["children"]) => {
    for (const x of entries) {
      if ("block" in x) walk(x.children);
      else out.push(x);
    }
  };
  for (const b of blocks) if (b.block === "endTurn") walk(b.children);
  return out;
}

function landed(events: readonly GameEvent[], heldBefore: { readonly symbols: readonly string[]; readonly wilds: number }) {
  const steps: { step: string; optional: boolean; adds: number; after: number }[] = [];
  const filled: { step: string; optional: boolean }[] = [];
  let hunch = 0;
  let floor = 0;
  const lost = { symbols: [] as string[], wilds: 0 };
  let held = { symbols: [...heldBefore.symbols], wilds: heldBefore.wilds };
  for (const e of events) {
    if (e.e === "placed") {
      let s = steps.find((x) => x.step === e.step && x.optional === e.optional);
      if (s === undefined) steps.push((s = { step: e.step, optional: e.optional, adds: 0, after: e.after }));
      s.adds += e.n;
      s.after = e.after;
    } else if (e.e === "stepFilled") filled.push({ step: e.step, optional: e.optional });
    else if (e.e === "hunch") hunch += e.wilds;
    else if (e.e === "floor") floor += e.wilds;
    else if (e.e === "symbolsLost") {
      lost.symbols.push(...e.symbols);
      lost.wilds += e.wilds;
    } else if (e.e === "held") held = { symbols: [...e.symbols], wilds: e.wilds };
  }
  // Rule 1's order, as the landing gives them.
  const order = ["boot", "lens", "lips", "key", "book"];
  lost.symbols.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return { steps, filled, hunch, floor, lost, held };
}

describe("a staged spend lands where the engine says", () => {
  it("over random encounters, every legal spend's landing is what ending the turn with it does", () => {
    let checked = 0;
    let uncertain = 0;
    const bad: string[] = [];
    for (let i = 0; i < ENCOUNTERS; i++) {
      const r = rand(91_000_000 + i);
      let s: GameState = encounterOf(noir, { ...randomSetup(noir, r), hp: 999 }, 91_000_000 + i);
      for (let n = 0; n < 60 && s.screen.screen === "encounter"; n++) {
        const legal = legalActions(noir, s);
        for (const l of legal.filter((x) => x.action.t === "endTurn").slice(0, 4)) {
          if (l.action.t !== "endTurn") continue;
          const plan = endTurnPlan(noir, s, l.action.spend, l.action.optionalFirst);
          const shown = plan?.landing ?? null;
          if (plan === null || shown === null) {
            bad.push(`seed ${i}: a legal end of turn had no landing`);
            continue;
          }
          if (!shown.certain) {
            uncertain++;
            continue;
          }
          const real = step(noir, s, l.action);
          if (!real.ok) throw new Error("rejected");
          const enc = s.screen.screen === "encounter" ? s.screen.enc : null;
          const got = landed(endOfTurn(real.events), enc?.progress.held ?? { symbols: [], wilds: 0 });
          // Screen T1 (2026-12-04): the landing names the symbols held and lost, which the table draws as symbols.
          const want = { steps: shown.steps, filled: shown.filled, hunch: shown.hunch, floor: shown.floor, lost: shown.lost, held: shown.held };
          if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`seed ${i}: ${l.key}: shown ${JSON.stringify(want)}, landed ${JSON.stringify(got)}`);
          const closed = real.state.screen.screen !== "encounter" && real.events.some((b) => JSON.stringify(b).includes('"result":"victory"'));
          if (plan.closes && !closed) bad.push(`seed ${i}: ${l.key}: shown closing the case, and it did not`);
          checked++;
        }
        const res = step(noir, s, randomAction(r, legal).action, { events: false });
        if (!res.ok) throw new Error("rejected");
        s = res.state;
      }
    }
    expect(checked).toBeGreaterThan(2000);
    expect(uncertain).toBeLessThan(checked);
    expect(bad.slice(0, 10)).toEqual([]);
  }, 120_000);

  it("is null for an end of turn that is not legal", () => {
    const s = start(noir, { case: "wine_cellar", deck: ["jab", "duck", "rough_up", "snoop", "shot_of_rye"] });
    // Three spends against a limit of 2 (rule 23).
    expect(endTurnPlan(noir, s, [1, 2, 3] as never, false)).toBeNull();
    expect(endTurnPlan(noir, s, [4, 5] as never, false)?.landing).toMatchObject({ steps: [{ step: "calm_her", adds: 1, after: 1 }, { step: "find_the_bottle", adds: 1, after: 1 }], certain: true });
  });
});
