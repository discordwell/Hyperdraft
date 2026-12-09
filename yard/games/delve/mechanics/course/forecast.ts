// The forecast (2.3; promise 3): before Work is pressed each block shows what will fire there and at which tier, and
// "what is shown is what happens". The Work is public and has no chance in it, so the forecast is the Work itself, run
// on a copy of the fight through the module's own port with each fire recorded (the port's `fired`, which the real
// port ignores). The text game and the client read it; nothing else does. T5 r2 (looker-rules F3, looker-screen S3):
// the port reported each fire and no screen had a source to show it from.

import type { Game, GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim } from "../../../../packages/core/src/index.ts";
import { courseOf, laidCards, rowView, workRules } from "./data.ts";
import { coursePort } from "./port.ts";
import { rowOf, rowProblem } from "./row.ts";
import { work } from "./work.ts";

/** One fire the Work would make: its block (from 0), the card's uid, the tier it fires at, and which fire of the card it is this Work (from 1). */
export type Fire = { readonly at: number; readonly uid: number; readonly tier: number; readonly times: number };

/**
 * What the row `payload` would fire, block by block in the Work's order, laid cards and built things alike; the fires
 * stop where the fight would end. Null for a row the module refuses (`rowProblem`). Reads `state` and writes nothing.
 */
export function forecast(game: Game, state: GameState, payload: string): Fire[] | null {
  const es = encSim({ game, state: cloneState(state), log: createLog(false) });
  const row = rowOf(payload);
  const c = courseOf(es);
  if (row === null || rowProblem(rowView(es, c), row) !== null) return null;
  const r = workRules(game, c.place);
  const fires: Fire[] = [];
  work(c, laidCards(es, row, r.t), { ...coursePort(es), fired: (at, uid, tier, times) => void fires.push({ at, uid, tier, times }) }, r);
  return fires;
}
