// Tier 0 property tests (bible part 3 section 4; tech-core rec 8). A command is
// an index into legalActions(state), so a shrunk sequence stays legal. Only the
// public functions are used: newRun, step, legalActions, observe, projectView,
// foldEvents. Raise YARD_RUNS for nightly runs.

import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { foldEvents, legalActions, newRun, observe, projectView, seed, step } from "@yard/core";
import type { CardUid, EventBlock, GameState, LegalAction } from "@yard/core";
import { noir } from "@yard/content-noir";

const RUNS = Number(process.env["YARD_RUNS"] ?? 100);
const MAX_ACTIONS = 300;

const runArb = fc.record({
  seed: fc.integer({ min: 0, max: 0xffffffff }),
  hard: fc.boolean(),
  picks: fc.array(fc.nat(), { minLength: 1, maxLength: MAX_ACTIONS }),
});

type Trace = { readonly states: GameState[]; readonly events: (readonly EventBlock[])[]; readonly actions: LegalAction[] };

/** Plays picks[i] mod the number of legal actions until the picks or the run end. */
function play(input: { seed: number; hard: boolean; picks: readonly number[] }, from?: GameState): Trace {
  let state = from ?? newRun(noir, { seed: seed(input.seed), difficulty: input.hard ? "hard" : "regular" });
  const states = [state];
  const events: (readonly EventBlock[])[] = [];
  const actions: LegalAction[] = [];
  for (const pick of input.picks) {
    const legal = legalActions(noir, state);
    if (legal.length === 0) break;
    const chosen = legal[pick % legal.length]!;
    const result = step(noir, state, chosen.action);
    if (!result.ok) throw new Error(`legal action ${chosen.key} was rejected`);
    state = result.state;
    states.push(state);
    events.push(result.events);
    actions.push(chosen);
  }
  return { states, events, actions };
}

/** Every deck card uid, and every uid found in the encounter's zones. */
function cardCensus(state: GameState): { deck: CardUid[]; placed: CardUid[] } {
  // A favor owed is no card of the piles: it lies beside the hand until it is called in, and is gone then (Harrow's rack).
  const deck = Object.values(state.run.deck).filter((c) => c.lifetime !== "favor").map((c) => c.uid);
  if (state.screen.screen !== "encounter") return { deck, placed: deck };
  const { piles, pending, taken } = state.screen.enc;
  const placed = [
    ...piles.window,
    ...piles.unseen,
    ...piles.hand.map((h) => h.uid),
    ...piles.discard,
    ...piles.exhausted,
    ...piles.habits,
    ...(piles.resolving === null ? [] : [piles.resolving]),
    ...(pending?.choice.choice === "scryPlace" ? pending.choice.revealed : []),
    // In the pocket of a foe that took it (Fingers Farrow).
    ...(taken ?? []).map((t) => t.card),
  ];
  return { deck, placed };
}

const byUid = (a: CardUid, b: CardUid) => a - b;

describe("Tier 0 properties", () => {
  // Stays: the promise that the same seed gives the same run.
  it("replays match: the same seed and commands give the same states", () => {
    fc.assert(
      fc.property(runArb, (input) => {
        expect(play(input).states).toEqual(play(input).states);
      }),
      { numRuns: RUNS },
    );
  });

  // Stays: the promise that a save opens and goes on the same.
  it("state survives a save and load at any step, and play continues identically", () => {
    fc.assert(
      fc.property(runArb, fc.nat(), (input, cut) => {
        const full = play(input);
        const at = cut % full.states.length;
        const saved = JSON.parse(JSON.stringify(full.states[at])) as GameState;
        expect(saved).toEqual(full.states[at]);
        const resumed = play({ ...input, picks: input.picks.slice(at) }, saved);
        expect(resumed.states.at(-1)).toEqual(full.states.at(-1));
      }),
      { numRuns: RUNS },
    );
  });

  it("no card is lost: every deck card is in exactly one zone", () => {
    fc.assert(
      fc.property(runArb, (input) => {
        for (const state of play(input).states) {
          const { deck, placed } = cardCensus(state);
          expect([...placed].sort(byUid)).toEqual([...deck].sort(byUid));
        }
      }),
      { numRuns: RUNS },
    );
  });

  // Stays: the promise that a run never has nothing to do.
  it("no state lacks a legal action until the run is over, and every legal action steps", () => {
    fc.assert(
      fc.property(runArb, (input) => {
        for (const state of play(input).states) {
          const legal = legalActions(noir, state);
          expect(legal.length === 0).toBe(state.screen.screen === "over");
          expect(observe(noir, state).legal).toEqual(legal);
        }
      }),
      { numRuns: RUNS },
    );
  });

  // Stays: what the page is told adds up to what is there.
  it("events add up to the new state", () => {
    fc.assert(
      fc.property(runArb, (input) => {
        const { states, events } = play(input);
        events.forEach((blocks, i) => {
          expect(foldEvents(projectView(states[i]!), blocks)).toEqual(projectView(states[i + 1]!));
        });
      }),
      { numRuns: RUNS },
    );
  });

  it("HP stays within 0 and max HP", () => {
    fc.assert(
      fc.property(runArb, (input) => {
        for (const state of play(input).states) {
          expect(state.run.hp).toBeGreaterThanOrEqual(0);
          expect(state.run.hp).toBeLessThanOrEqual(state.run.maxHp);
        }
      }),
      { numRuns: RUNS },
    );
  });

  it("turning the event log off does not change the state", () => {
    fc.assert(
      fc.property(runArb, (input) => {
        const { states, actions } = play(input);
        actions.forEach((chosen, i) => {
          const quiet = step(noir, states[i]!, chosen.action, { events: false });
          expect(quiet.ok && quiet.state).toEqual(states[i + 1]);
        });
      }),
      { numRuns: RUNS },
    );
  });
});
