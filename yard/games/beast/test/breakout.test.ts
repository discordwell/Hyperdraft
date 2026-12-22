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
import { fightId } from "../content/keys.ts";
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
const block = (f: Fight): number => sim(f).enc.player.block;

describe("the breakout", () => {
  // Hall Moths: the first moth runs in, pushing 12 against 9 bars, and the cage bursts. It gets out Cornered, and
  // its Batter, 6, breaks 6 of the 9 bars; the two loose moths' Batters, 4 each, break none and reach him.
  it("breaks a bar for each point of a hit of what got out, leaves the bars past it up, and lets loose things' hits through", () => {
    const f = fight(fightId("moths"), [["SurpriseA", "surprise"], ["SurpriseB", "surprise"], ["Hello", "hello"], ["BigBars", "put_up_bars", true], ["Bars", "put_up_bars"], ["SurpriseC", "surprise"], ["BarsB", "put_up_bars"], ["BarsC", "put_up_bars"], ["Duck", "duck"], ["DuckB", "duck"]], { Moth1: 1, Moth2: 2, Moth3: 3 });
    play(f, "SurpriseA", "Moth1");
    play(f, "SurpriseB", "Moth1");
    play(f, "Hello");
    play(f, "BigBars");
    expect(bars(f)).toBe(9);
    const plan = endTurnPlan(game, f.state, "press")!;
    expect({ total: plan.total, taken: plan.taken, afterBlock: plan.afterBlock }).toEqual({ total: 14, taken: 6, afterBlock: 8 });
    expect(press(f)).toEqual(["burst:1", "breaks:6"]);
    expect(bars(f)).toBe(3);
    expect(f.state.run.hp).toBe(70 - 8);
    // The forecast was the fight: what it said the bars take and what reaches him.
    expect(70 - f.state.run.hp).toBe(plan.afterBlock);
  });

  // The Tenant: Hold Still puts up 4 bars and Duck is 5 Block; the moth bursts out and its Cornered Batter, 6, breaks the 4
  // bars, and the 2 left of it land on his Block.
  it("sends what the bars could not take to his Block", () => {
    const f = fight(pieceCaseId({ key: "tenant" }), [["Still", "hold_still"], ["Duck", "duck"], ["SurpriseA", "surprise"], ["SurpriseB", "surprise"], ["Hello", "hello"]], { Moth: 1 });
    play(f, "Still");
    play(f, "Duck");
    play(f, "SurpriseA", "Moth");
    play(f, "SurpriseB", "Moth");
    const plan = endTurnPlan(game, f.state, "press")!;
    expect({ total: plan.total, taken: plan.taken, afterBlock: plan.afterBlock }).toEqual({ total: 6, taken: 4, afterBlock: 0 });
    expect(block(f)).toBe(5);
    const r = step(game, f.state, { t: "endTurn", payload: "press" });
    if (!r.ok) throw new Error("refused");
    f.state = r.state;
    const events = leaves(r.events);
    expect(events.flatMap((e) => (e.e === "mech" && e.by === CAGE ? [`${e.ev}:${e.n}`] : []))).toEqual(["burst:1", "breaks:4"]);
    // The hit itself: 6, 4 of it taken by the bars before Block, 2 into Block, none past.
    const hits = events.flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [{ amount: e.amount, taken: e.taken ?? 0, absorbed: e.absorbed }] : []));
    expect(hits).toEqual([{ amount: 6, taken: 4, absorbed: 2 }]);
    expect(bars(f)).toBe(0);
    expect(f.state.run.hp).toBe(70);
  });

  // Only the things' turn right after the burst: next turn the moth is loose, and its hit goes past the bars standing.
  it("breaks bars only on the things' turn right after the burst", () => {
    const f = fight(fightId("moths"), [["SurpriseA", "surprise"], ["SurpriseB", "surprise"], ["Hello", "hello"], ["BigBars", "put_up_bars", true], ["Bars", "put_up_bars"], ["SurpriseC", "surprise"], ["BarsB", "put_up_bars"], ["BarsC", "put_up_bars"], ["Duck", "duck"], ["DuckB", "duck"]], { Moth1: 1, Moth2: 2, Moth3: 3 });
    play(f, "SurpriseA", "Moth1");
    play(f, "SurpriseB", "Moth1");
    play(f, "Hello");
    play(f, "BigBars");
    press(f);
    play(f, "Bars");
    expect(bars(f)).toBe(9);
    const hp = f.state.run.hp;
    // The Cornered moth's Dive at the Light 9 and the two others' 6: all of it reaches him, and every bar stays up.
    expect(press(f)).toEqual([]);
    expect(hp - f.state.run.hp).toBe(21);
    expect(bars(f)).toBe(9);
    expect(block(f)).toBe(0);
  });
});
