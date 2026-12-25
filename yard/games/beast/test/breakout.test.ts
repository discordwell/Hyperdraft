// The breakout (A4 r3, the integrator, 2026-12-21; LN704, LN717, LN719): a burst no longer takes every bar. On the
// things' turn right after it, each hit of a thing that got out breaks the bars still up first, a bar for each point,
// and only the rest reaches his Block; bars past its hits stay up (cage/rules.ts `burst`, `breakBars`; index.ts
// `beforeBlock`). The end of the turn's forecast and plan say the same before the press (core `endTurnPlan` `taken`).
// Each test is a regression of the rule: under the old one every burst left no bars, and a thing's hit went straight
// at him.

import { describe, expect, it } from "vitest";
import type { Action, CaseId, DeckEntry, EnemyUid, ExampleSetup, GameEvent, GameState } from "../../../packages/core/src/index.ts";
import { buildExampleState, createLog, encSim, endTurnPlan, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

type Fight = { state: GameState; readonly labels: readonly string[]; readonly enemies: Readonly<Record<string, number>> };

/** A fight of the pack on Regular, the deck drawn in its listed order (as the door examples deal one). */
function fight(room: CaseId, cards: readonly (readonly [string, KindKey, true?])[], enemies: Readonly<Record<string, number>>): Fight {
  const deck: DeckEntry[] = cards.map(([label, k, better]) => ({ label, card: kindId(k), upgraded: better === true }));
  const setup: ExampleSetup = { case: room, difficulty: "regular", hp: 70, gold: 0, deck, relics: [], flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies };
  return { state: buildExampleState(game, setup), labels: deck.map((d) => d.label), enemies };
}

const leaves = (xs: readonly unknown[]): GameEvent[] => xs.flatMap((x) => ("children" in (x as object) ? leaves((x as { children: unknown[] }).children) : [x as GameEvent]));

/** Takes an action; the cage's events it told, as `ev:n`. */
function act(f: Fight, a: Action): string[] {
  const r = step(game, f.state, a);
  if (!r.ok) throw new Error(`refused: ${JSON.stringify(a)}`);
  f.state = r.state;
  return leaves(r.events).flatMap((e) => (e.e === "mech" && e.by === CAGE ? [`${e.ev}:${e.n}`] : []));
}
const play = (f: Fight, card: string, target: string | null = null): string[] =>
  act(f, { t: "play", card: (f.labels.indexOf(card) + 1) as never, target: target === null ? null : (f.enemies[target] as unknown as EnemyUid) });
const press = (f: Fight): string[] => act(f, { t: "endTurn", payload: "press" });

const sim = (f: Fight) => encSim({ game, state: f.state, log: createLog(false) });
const bars = (f: Fight): number => (sim(f).enc.mech![CAGE] as unknown as CageState).bars;

describe("the breakout", () => {
  // Four Maz Hatters: the first runs in, pushing 8 against 7 bars, and the cage bursts. It gets out Cornered, and its
  // Nip, 4, breaks 4 of the 7 bars; the three loose ones' Nips, 3 each, break none and reach him.
  it("breaks a bar for each point of a hit of what got out, leaves the bars past it up, and lets loose things' hits through", () => {
    const f = fight(pieceCaseId({ key: "a2_lab" }), [["SurpriseA", "surprise"], ["SurpriseB", "surprise"], ["Hello", "hello"], ["BigBars", "carry_set"], ["Bars", "put_up_bars"], ["SurpriseC", "surprise"], ["BarsB", "put_up_bars"], ["BarsC", "put_up_bars"], ["Duck", "duck"], ["DuckB", "duck"]], { S1: 1, S2: 2, S3: 3, S4: 4 });
    play(f, "SurpriseA", "S1");
    play(f, "SurpriseB", "S1");
    play(f, "Hello");
    play(f, "BigBars");
    expect(bars(f)).toBe(7);
    const plan = endTurnPlan(game, f.state, "press")!;
    expect({ total: plan.total, taken: plan.taken, afterBlock: plan.afterBlock }).toEqual({ total: 13, taken: 4, afterBlock: 9 });
    expect(press(f)).toEqual(["burst:1", "breaks:4"]);
    expect(bars(f)).toBe(3);
    expect(f.state.run.hp).toBe(70 - 9);
    // The forecast was the fight: what it said the bars take and what reaches him.
    expect(70 - f.state.run.hp).toBe(plan.afterBlock);
  });
});
