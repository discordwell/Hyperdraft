// The forecast (2.3; promise 3): before Work is pressed each block shows what will fire there and at which tier, and
// "what is shown is what happens". The Work is public and has no chance in it, so the forecast is the Work itself, run
// on a copy of the fight through the module's own port with each fire recorded (the port's `fired`, which the real
// port ignores). The text game and the client read it; nothing else does. T5 r2 (looker-rules F3, looker-screen S3):
// the port reported each fire and no screen had a source to show it from.

import type { CardUid, EncSim, EventBlock, Game, GameState, PayloadFire } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, runTurnEnd } from "../../../../packages/core/src/index.ts";
import type { Laid } from "../types.ts";
import { courseOf, laidCards, rowView, workRules } from "./data.ts";
import { keptRow, withHeld } from "./keepsakes.ts";
import { coursePort } from "./port.ts";
import { rowOf, rowProblem } from "./row.ts";
import { work } from "./work.ts";

/**
 * One fire the Work would make: its block (from 0, or -1 for a thing beside the course, which fires as the Work starts:
 * T4 round 4, Temper), the card's uid, the tier it fires at, and which fire of the card it is this
 * Work (from 1). An edge's tier holds Temper's lift (promise 30).
 */
export type Fire = { readonly at: number; readonly uid: number; readonly tier: number; readonly times: number };

/** The Work of `row` run on `es` through the module's own port, each fire recorded (`fired`, which the real port ignores). */
function workFires(es: EncSim, row: readonly Laid[]): Fire[] {
  const c = courseOf(es);
  const r = withHeld(workRules(es.game, c.place), es.run.relics);
  const out: Fire[] = [];
  work(c, keptRow(es.run.relics, laidCards(es, row, r.t)), { ...coursePort(es), fired: (at, uid, tier, times) => void out.push({ at, uid, tier, times }) }, r);
  return out;
}

/**
 * The course's `endTurn.forecast` (core `EndTurnPayloads.forecast`; LN38, harness HG-B item 1): what the row `payload`
 * would fire on the course, block by block in the Work's order. Core's `payloadForecast` calls it on a copy of the fight
 * drawn from public information, only for a row `problem` takes. A thing beside the course fires from no block, and
 * the contract's fire has a place from 0 (`mechanic.forecast`), so the member leaves those fires out: the edges' tiers
 * still hold Temper's lift, and `forecast` below keeps them for the page's marks beside the course. Ask
 * A1-forecast-bounds (to the harness) asks the contract for a fire from no place; with it, these fires join the member.
 */
export function fires(es: EncSim, payload: string): PayloadFire[] | null {
  const row = rowOf(payload);
  if (row === null) return null;
  return workFires(es, row).flatMap((f) => (f.at < 0 ? [] : [{ at: f.at, card: f.uid as CardUid, tier: f.tier, times: f.times }]));
}

/**
 * What the row `payload` would fire, block by block in the Work's order, laid cards and built things alike, those beside
 * the course at -1; the fires stop where the fight would end. Null for a row the module refuses (`rowProblem`). Reads
 * `state` and writes nothing. Its fires on the course are the contract's member's (`fires`).
 */
export function forecast(game: Game, state: GameState, payload: string): Fire[] | null {
  const es = encSim({ game, state: cloneState(state), log: createLog(false) });
  const row = rowOf(payload);
  if (row === null || rowProblem(rowView(es, courseOf(es)), row) !== null) return null;
  return workFires(es, row);
}

/**
 * The Work of the row `payload` as it would happen, said (T5 r3, LN32 (4); looker-rules R8, looker-first-timer F2,
 * looker-screen S3): its events, as the step's own turn end makes them (the course's Work, then the noise hearing it),
 * on a copy of the fight with the log on, and the state after it, before the foes' turn. Each fire names its block, its
 * card and its tier; each hit, snap, shy, wall, dig and ring is there, and a fire into an empty next block shows as its
 * one fire. The text game narrates them; the session's `forecast` prints them. Null for a row the module refuses.
 * Reads `state` and writes nothing.
 */
export function forecastWork(game: Game, state: GameState, payload: string): { readonly events: readonly EventBlock[]; readonly after: GameState } | null {
  const after = cloneState(state);
  const log = createLog(true);
  const es = encSim({ game, state: after, log });
  const row = rowOf(payload);
  if (row === null || rowProblem(rowView(es, courseOf(es)), row) !== null) return null;
  log.open("endTurn", "Forecast of the Work");
  runTurnEnd(es, payload);
  log.close();
  return { events: log.take(), after };
}
