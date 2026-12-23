// A run of the pack played past its fights, for a page test that wants a page far into the mountain: no foe's strength
// ends it, so a foe made harder moves no test that reads a page. Three tests each walked a run of their own on Wren's
// health alone, raised to 999 a step, and the day Act 2's Foreman hit harder the longer he stood, every one of them
// ended before Act 3 (2026-12-22).

import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Legal } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { oreOf } from "../../mechanics/course/forge.ts";
import type { DelveObs, Shape } from "../shape.tsx";
import { once } from "../../../../packages/tmp/src/once.ts";

/** The pack's observation as the client's engine gives it off the row: the row empty, no turn, every action wrapped. */
export function obsOf(s: GameState): DelveObs {
  const inner = observe(game, s);
  const legal = inner.legal.map((l): Legal<Shape> => ({ key: l.key as unknown as ActionKey, action: { t: "inner", action: l.action } }));
  return { inner, row: [], ore: oreOf((s.run.mech?.["course"] ?? null) as never), turn: null, legal };
}

/** What a stop of the map does, by its kind (content/map.ts `MAP.kinds`). */
export const doesOf = (kind: string) => game.content.map?.kinds[kind]?.does;

/** The way on a player who wants to get on takes: cards and keepsakes left, the trader left, a fight's stop where one is open. */
export function onward(o: DelveObs): string {
  const legal = o.inner.legal;
  const of = (t: string) => legal.find((l) => l.action.t === t)?.key;
  const travel = legal.filter((l) => l.action.t === "travel");
  const kind = (k: string) => o.inner.run.map?.stops.find((x) => `travel:${x.id}` === k)?.kind ?? "";
  const fight = travel.find((l) => doesOf(kind(l.key))?.does === "fight") ?? travel[0];
  return of("skipCard") ?? of("leaveRelic") ?? of("leaveFence") ?? fight?.key ?? legal[0]!.key;
}

/** The turns a fight is fought at its foes' own health; from the next on, the first hit fells each. */
const FOUGHT = 5;

/** `s` with Wren's health topped up, and past a fight's first `fought` turns each foe down to its last point. */
export function eased(s: GameState, fought = FOUGHT): GameState {
  const run = { ...s.run, hp: 999, maxHp: 999 };
  if (s.screen.screen !== "encounter" || s.screen.enc.turn <= fought) return { ...s, run };
  const enc = { ...s.screen.enc, enemies: s.screen.enc.enemies.map((e) => ({ ...e, hp: Math.min(e.hp, 1) })) };
  return { ...s, run, screen: { ...s.screen, enc } };
}

/** The hand laid left to right, each card on the first block that keeps the row one the pack takes. */
export function rowOf(s: GameState, o: DelveObs): string {
  if (o.inner.screen.view !== "encounter") throw new Error("no fight");
  const len = (o.inner.screen.mech?.["course"] as { readonly len: number }).len;
  const said = (row: readonly { readonly uid: number; readonly at: number }[]) => row.map((l) => `${l.uid}@${l.at}`).join(",");
  let row: { readonly uid: number; readonly at: number }[] = [];
  for (const h of o.inner.screen.hand)
    for (let at = 0; at < len; at++) {
      const next = [...row, { uid: h.uid as unknown as number, at }].sort((a, b) => a.at - b.at);
      if (legalAction(game, s, `endTurn:${said(next)}`) !== null) {
        row = next;
        break;
      }
    }
  return said(row);
}

/**
 * Every state of a run from a new run on seed `n`, up to and with the first `until` holds of, or the run's end: a fight's
 * turns by `rowOf`, between fights by `way`.
 */
export function played(n: number, until: (o: DelveObs, s: GameState) => boolean, way: (o: DelveObs) => string = onward): { readonly states: readonly GameState[]; readonly met: boolean } {
  const states: GameState[] = [];
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 1500; i++) {
    s = eased(s);
    states.push(s);
    const o = obsOf(s);
    if (until(o, s)) return { states, met: true };
    if (s.screen.screen === "over") return { states, met: false };
    if (o.inner.screen.view === "encounter") {
      const r = step(game, s, { t: "endTurn", payload: rowOf(s, o) });
      if (!r.ok) throw new Error(`a row the pack took was refused: ${JSON.stringify(r.rejected)}`);
      s = r.state;
      continue;
    }
    const a = legalAction(game, s, way(o));
    if (a === null) throw new Error(`not legal: ${way(o)}`);
    const r = step(game, s, a.action);
    if (!r.ok) throw new Error(`refused: ${JSON.stringify(r.rejected)}`);
    s = r.state;
  }
  return { states, met: false };
}

/** Every state of the run of seed `n` up to its first run page of the last act, walked once in a run of the tests. */
export const toLastAct = (n: number): readonly GameState[] =>
  once(`last-act-${n}`, () => {
    const last = Math.max(...game.content.acts.map((a) => a.act));
    const { states, met } = played(n, (o) => o.inner.run.act === last && o.inner.screen.view === "board");
    if (!met) throw new Error(`the run of seed ${n} ended in act ${states.at(-1)!.run.act}, before act ${last}`);
    return states;
  });
